export function normalizeBaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, "");
}

export function extractByokOrigin(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    return parsed.origin.toLowerCase();
  } catch {
    return "";
  }
}

export function normalizeByokEndpointBinding(rawBaseUrl: string): string {
  const clean = normalizeBaseUrl(rawBaseUrl);
  if (!clean) return "";
  try {
    const parsed = new URL(clean);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, "")}`;
  } catch {
    return "";
  }
}

export function normalizeChatCompletionsEndpoint(baseUrl: string): string {
  const clean = normalizeBaseUrl(baseUrl);
  if (!clean) return "";
  if (/\/chat\/completions$/i.test(clean)) return clean;
  const prefix = clean.replace(/\/(?:models|responses)$/i, "").replace(/\/+$/, "");
  return `${prefix}/chat/completions`;
}

export function normalizeModelsEndpoint(baseUrl: string): string {
  const clean = normalizeBaseUrl(baseUrl);
  if (!clean) return "";
  if (/\/models$/i.test(clean)) return clean;
  const prefix = clean.replace(/\/(?:chat\/completions|responses)$/i, "").replace(/\/+$/, "");
  return `${prefix}/models`;
}

const GENERIC_UPSTREAM_PHRASES = new Set([
  "bad request",
  "unauthorized",
  "forbidden",
  "not found",
  "too many requests",
  "internal server error",
  "bad gateway",
  "service unavailable",
  "unprocessable entity",
  "gateway timeout",
]);

export function redactByokSecrets(text: string, secrets?: readonly string[]): string {
  if (!secrets || secrets.length === 0) return text;
  const needles = new Set<string>();
  for (const rawSecret of secrets) {
    if (typeof rawSecret !== "string") continue;
    const trimmed = rawSecret.trim();
    const normalized = trimmed.replace(/\s+/g, " ");
    if (trimmed.length < 6 || normalized.length < 6) continue;
    needles.add(normalized);
    const encoded = encodeURIComponent(trimmed);
    if (encoded !== normalized && encoded.length >= 6) {
      needles.add(encoded);
      const lowerEncoded = encoded.replace(/%[0-9A-F]{2}/g, (m) => m.toLowerCase());
      if (lowerEncoded !== encoded) {
        needles.add(lowerEncoded);
      }
    }
  }
  if (needles.size === 0) return text;
  let out = text;
  for (const needle of Array.from(needles).sort((a, b) => b.length - a.length)) {
    out = out.replaceAll(needle, "***");
  }
  return out;
}

export function sanitizeByokUpstreamDetail(
  raw: string | undefined,
  secrets?: readonly string[],
): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.replace(/\s+/g, " ").trim();
  if (!cleaned) return undefined;
  if (GENERIC_UPSTREAM_PHRASES.has(cleaned.toLowerCase())) return undefined;
  cleaned = redactByokSecrets(cleaned, secrets)
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer ***")
    .replace(/\bsk-[A-Za-z0-9_-]{8,}\b/g, "sk-***")
    .replace(/\bAIza[A-Za-z0-9_-]{8,}\b/g, "AIza***");
  if (cleaned.length > 160) {
    cleaned = `${cleaned.slice(0, 159)}…`;
  }
  return cleaned;
}

export function extractByokUpstreamErrorMessage(
  payload: unknown,
  secrets?: readonly string[],
): string | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const rec = payload as {
    error?: unknown;
    message?: unknown;
    detail?: unknown;
  };
  if (rec.error && typeof rec.error === "object") {
    const nested = (rec.error as { message?: unknown }).message;
    if (typeof nested === "string") {
      const sanitized = sanitizeByokUpstreamDetail(nested, secrets);
      if (sanitized) return sanitized;
    }
  } else if (typeof rec.error === "string") {
    const sanitized = sanitizeByokUpstreamDetail(rec.error, secrets);
    if (sanitized) return sanitized;
  }
  if (typeof rec.message === "string") {
    const sanitized = sanitizeByokUpstreamDetail(rec.message, secrets);
    if (sanitized) return sanitized;
  }
  if (typeof rec.detail === "string") {
    const sanitized = sanitizeByokUpstreamDetail(rec.detail, secrets);
    if (sanitized) return sanitized;
  }
  return undefined;
}

export function validateByokEndpoint(endpoint: {
  baseUrl: string;
  apiKey: string;
  model: string;
}): {
  valid: boolean;
  reason?: string;
} {
  const cleanBase = normalizeBaseUrl(endpoint.baseUrl);
  if (!cleanBase) {
    return { valid: false, reason: "请填写 Base URL" };
  }
  try {
    const parsed = new URL(cleanBase);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { valid: false, reason: "Base URL 需使用 http:// 或 https://" };
    }
  } catch {
    return { valid: false, reason: "Base URL 格式无效" };
  }
  if (!endpoint.apiKey.trim()) {
    return { valid: false, reason: "请填写 API Key" };
  }
  if (!endpoint.model.trim()) {
    return { valid: false, reason: "请填写模型名称" };
  }
  return { valid: true };
}
