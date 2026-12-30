import {
  extractByokOrigin,
  extractByokUpstreamErrorMessage,
  normalizeChatCompletionsEndpoint,
  normalizeModelsEndpoint,
} from "./byokSecurity";
import type {
  AiByokEndpointConfig,
  AiChatMessage,
  AiCompletionOptions,
  AiStreamOptions,
} from "./byokTypes";

async function readSafeErrorMessage(response: Response, secret: string): Promise<string> {
  if (response.status === 401 || response.status === 403) {
    return `API Key 鉴权失败（HTTP ${response.status}），请检查设置中的凭证`;
  }
  if (response.status === 429) {
    return "触发服务商限流（HTTP 429），请稍后重试";
  }
  try {
    const payload = (await response.json()) as unknown;
    const detail = extractByokUpstreamErrorMessage(payload, [secret]);
    if (detail) {
      return `服务商返回错误（HTTP ${response.status}）：${detail}`;
    }
  } catch {
    // Keep status-only error when upstream body is not JSON.
  }
  return `服务商返回错误（HTTP ${response.status}）`;
}

function mapFetchError(err: unknown, timeoutMs: number): never {
  if (err instanceof DOMException && err.name === "TimeoutError") {
    throw new Error(`大模型响应超时（${Math.round(timeoutMs / 1000)} 秒），请稍后重试`, {
      cause: err,
    });
  }
  if (err instanceof DOMException && err.name === "AbortError") {
    throw err;
  }
  throw new Error("网络请求失败，可能是接口地址不可达或浏览器 CORS 限制", { cause: err });
}

export async function requestOpenAiCompletion(
  endpointConfig: AiByokEndpointConfig,
  messages: AiChatMessage[],
  userSignal: AbortSignal,
  options?: AiCompletionOptions,
): Promise<string> {
  const apiKey = endpointConfig.apiKey.trim();
  const model = endpointConfig.model.trim();
  const endpoint = normalizeChatCompletionsEndpoint(endpointConfig.baseUrl);
  const timeoutMs = options?.timeoutMs ?? 45_000;
  const temperature = options?.temperature ?? 0.2;
  const signal = AbortSignal.any([userSignal, AbortSignal.timeout(timeoutMs)]);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
      }),
    });
  } catch (err) {
    mapFetchError(err, timeoutMs);
  }

  if (!response.ok) {
    throw new Error(await readSafeErrorMessage(response, apiKey));
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("服务商未返回有效的文本内容");
  }
  return content;
}

export async function requestOpenAiCompletionStream(
  endpointConfig: AiByokEndpointConfig,
  messages: AiChatMessage[],
  userSignal: AbortSignal,
  options?: AiStreamOptions,
): Promise<string> {
  const apiKey = endpointConfig.apiKey.trim();
  const model = endpointConfig.model.trim();
  const endpoint = normalizeChatCompletionsEndpoint(endpointConfig.baseUrl);
  const timeoutMs = options?.timeoutMs ?? 45_000;
  const temperature = options?.temperature ?? 0.2;
  const signal = AbortSignal.any([userSignal, AbortSignal.timeout(timeoutMs)]);
  const shouldContinue = options?.shouldContinue ?? (() => true);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        stream: true,
      }),
    });
  } catch (err) {
    mapFetchError(err, timeoutMs);
  }

  if (!response.ok) {
    throw new Error(await readSafeErrorMessage(response, apiKey));
  }

  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  if (contentType.includes("application/json") || !response.body) {
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string; reasoning_content?: string } }>;
    };
    if (!shouldContinue()) {
      throw new Error("请求期间 AI 配置已变更，结果已丢弃");
    }
    const reasoning = data.choices?.[0]?.message?.reasoning_content;
    if (typeof reasoning === "string" && reasoning.length > 0) {
      options?.onReasoningDelta?.(reasoning, reasoning);
    }
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new Error("服务商未返回有效的文本内容");
    }
    options?.onDelta?.(content, content);
    return content;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let accumulated = "";
  let accumulatedReasoning = "";
  let sawDone = false;

  const consumeLine = (rawLine: string): boolean => {
    const line = rawLine.trim();
    if (!line || !line.startsWith("data:")) return false;
    const payload = line.slice(5).trim();
    if (!payload) return false;
    if (payload === "[DONE]") {
      sawDone = true;
      return true;
    }
    let chunk: {
      choices?: Array<{
        delta?: { content?: unknown; reasoning_content?: unknown };
      }>;
    };
    try {
      chunk = JSON.parse(payload) as typeof chunk;
    } catch {
      return false;
    }
    const delta = chunk.choices?.[0]?.delta;
    if (typeof delta?.reasoning_content === "string" && delta.reasoning_content.length > 0) {
      if (!shouldContinue()) {
        throw new Error("请求期间 AI 配置已变更，结果已丢弃");
      }
      accumulatedReasoning += delta.reasoning_content;
      options?.onReasoningDelta?.(delta.reasoning_content, accumulatedReasoning);
    }
    if (typeof delta?.content === "string" && delta.content.length > 0) {
      if (!shouldContinue()) {
        throw new Error("请求期间 AI 配置已变更，结果已丢弃");
      }
      accumulated += delta.content;
      options?.onDelta?.(delta.content, accumulated);
    }
    return false;
  };

  try {
    while (!sawDone) {
      let readResult: ReadableStreamReadResult<Uint8Array>;
      try {
        readResult = await reader.read();
      } catch (err) {
        mapFetchError(err, timeoutMs);
      }
      const { value, done } = readResult;
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (consumeLine(line)) break;
      }
    }
    if (!sawDone) {
      buffer += decoder.decode();
      if (buffer.trim()) {
        consumeLine(buffer);
      }
    }
  } catch (err) {
    try {
      await reader.cancel();
    } catch {
      // Ignore reader cancellation error.
    }
    throw err;
  }

  if (!shouldContinue()) {
    throw new Error("请求期间 AI 配置已变更，结果已丢弃");
  }
  if (!accumulated.trim()) {
    throw new Error("服务商未返回有效的文本内容");
  }
  return accumulated;
}

export async function fetchOpenAiModels(
  input: { baseUrl: string; apiKey: string },
  userSignal: AbortSignal,
): Promise<{ ok: true; models: string[] } | { ok: false; message: string }> {
  const origin = extractByokOrigin(input.baseUrl);
  if (!origin) {
    return { ok: false, message: "请先填入有效的 Base URL（http:// 或 https://）" };
  }
  const key = input.apiKey.trim();
  if (!key) {
    return { ok: false, message: "请先填入 API Key 再拉取模型列表" };
  }
  const endpoint = normalizeModelsEndpoint(input.baseUrl);
  const signal = AbortSignal.any([userSignal, AbortSignal.timeout(15_000)]);
  try {
    const res = await fetch(endpoint, {
      method: "GET",
      signal,
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!res.ok) {
      return { ok: false, message: `拉取模型失败（HTTP ${res.status}）` };
    }
    const body = (await res.json()) as { data?: Array<{ id?: unknown }> };
    const ids = Array.isArray(body.data)
      ? body.data
          .map((item) => (typeof item?.id === "string" ? item.id.trim() : ""))
          .filter(Boolean)
      : [];
    const unique = [...new Set(ids)].sort((a, b) => a.localeCompare(b));
    return { ok: true, models: unique };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { ok: false, message: "已取消拉取" };
    }
    return { ok: false, message: "网络请求失败或跨域受限，可手动输入模型 ID" };
  }
}

export async function testOpenAiConnection(
  input: { baseUrl: string; apiKey: string; model: string },
  userSignal: AbortSignal,
): Promise<{ ok: boolean; message: string }> {
  const origin = extractByokOrigin(input.baseUrl);
  if (!origin) {
    return { ok: false, message: "请输入有效的 Base URL" };
  }
  const key = input.apiKey.trim();
  if (!key) {
    return { ok: false, message: "请输入 API Key" };
  }
  const model = input.model.trim();
  if (!model) {
    return { ok: false, message: "请输入模型名称" };
  }
  const endpoint = normalizeChatCompletionsEndpoint(input.baseUrl);
  const signal = AbortSignal.any([userSignal, AbortSignal.timeout(15_000)]);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Reply OK" }],
        max_tokens: 8,
        temperature: 0,
      }),
    });
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: `鉴权失败（HTTP ${res.status}）` };
    }
    if (res.status === 429) {
      return { ok: false, message: "触发服务商限流（HTTP 429）" };
    }
    if (!res.ok) {
      return { ok: false, message: `连接失败（HTTP ${res.status}）` };
    }
    return { ok: true, message: "连接成功" };
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") {
      return { ok: false, message: "请求超时，请检查接口地址" };
    }
    if (err instanceof DOMException && err.name === "AbortError") {
      return { ok: false, message: "已取消测试" };
    }
    return { ok: false, message: "网络错误或浏览器 CORS 限制" };
  }
}
