import { renderToString } from "@solidjs/web";
import { createRoot } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AiByokForm,
  AiSettingsSection,
  createAiServiceStore,
  extractByokOrigin,
  extractByokUpstreamErrorMessage,
  normalizeByokEndpointBinding,
  normalizeChatCompletionsEndpoint,
  redactByokSecrets,
  requestOpenAiCompletionStream,
  sanitizeByokUpstreamDetail,
  validateByokEndpoint,
} from "../src/ai";
import { ChatInlinePromptsDialog, createInlinePromptsStore } from "../src/chat";
import { StudiaProvider } from "../src/provider";

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    setItem: (k: string, v: string) => {
      map.set(k, String(v));
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
    clear: () => map.clear(),
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    get length() {
      return map.size;
    },
  };
}

const origFetch = globalThis.fetch;
const origLocalStorage = globalThis.localStorage;

afterEach(() => {
  globalThis.fetch = origFetch;
  if (origLocalStorage === undefined) {
    Reflect.deleteProperty(globalThis, "localStorage");
  } else {
    Object.defineProperty(globalThis, "localStorage", {
      value: origLocalStorage,
      configurable: true,
      writable: true,
    });
  }
  vi.restoreAllMocks();
});

describe("studia-ui/ai/core & byokSecurity", () => {
  it("normalizes origins, bindings, endpoints, and redacts secrets", () => {
    expect(extractByokOrigin("https://api.deepseek.com/v1/chat")).toBe("https://api.deepseek.com");
    expect(extractByokOrigin("ftp://example.com/v1")).toBe("");
    expect(normalizeByokEndpointBinding("https://proxy.example/v1/")).toBe(
      "https://proxy.example/v1",
    );
    expect(normalizeChatCompletionsEndpoint("https://proxy.example/v1/models")).toBe(
      "https://proxy.example/v1/chat/completions",
    );
    expect(redactByokSecrets("err sk-1234567890abcdef here", ["sk-1234567890abcdef"])).toBe(
      "err *** here",
    );
    expect(sanitizeByokUpstreamDetail("Unauthorized")).toBeUndefined();
    expect(
      extractByokUpstreamErrorMessage({ error: { message: "bad key sk-secretkey12345" } }, [
        "sk-secretkey12345",
      ]),
    ).toBe("bad key ***");
    expect(
      validateByokEndpoint({
        baseUrl: "https://api.openai.com/v1",
        apiKey: "sk-ok",
        model: "gpt-4o-mini",
      }).valid,
    ).toBe(true);
    expect(
      validateByokEndpoint({ baseUrl: "javascript:alert(1)", apiKey: "sk", model: "m" }).valid,
    ).toBe(false);
  });

  it("streams SSE deltas + reasoning deltas, falls back to JSON, and enforces shouldContinue", async () => {
    const encoder = new TextEncoder();
    const chunks = [
      'data: {"choices":[{"delta":{"reasoning_content":"Think "}}]}\n\n',
      'data: {"choices":[{"delta":{"content":"Hel',
      'lo "}}]}\n\ndata: {"choices":[{"delta":{"content":"world"}}]}\n\ndata: [DONE]\n\n',
    ];
    let idx = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (idx >= chunks.length) {
          controller.close();
          return;
        }
        controller.enqueue(encoder.encode(chunks[idx++]!));
      },
    });
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(stream, {
        status: 200,
        headers: { "content-type": "text/event-stream" },
      }),
    );

    const deltas: string[] = [];
    const reasonings: string[] = [];
    const full = await requestOpenAiCompletionStream(
      { baseUrl: "https://api.example/v1", apiKey: "sk-test", model: "demo" },
      [{ role: "user", content: "hi" }],
      new AbortController().signal,
      {
        onDelta: (d) => deltas.push(d),
        onReasoningDelta: (r) => reasonings.push(r),
      },
    );
    expect(full).toBe("Hello world");
    expect(deltas).toEqual(["Hello ", "world"]);
    expect(reasonings).toEqual(["Think "]);

    // JSON fallback
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: "Plain JSON" } }] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    const fallbackDeltas: string[] = [];
    const jsonRes = await requestOpenAiCompletionStream(
      { baseUrl: "https://api.example/v1", apiKey: "sk-test", model: "demo" },
      [{ role: "user", content: "hi" }],
      new AbortController().signal,
      { onDelta: (d) => fallbackDeltas.push(d) },
    );
    expect(jsonRes).toBe("Plain JSON");
    expect(fallbackDeltas).toEqual(["Plain JSON"]);

    // Mid-stream config invalidation cancels cleanly
    const abortStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"first"}}]}\n\n'));
        controller.enqueue(
          encoder.encode('data: {"choices":[{"delta":{"content":"second"}}]}\n\n'),
        );
        controller.close();
      },
    });
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(abortStream, {
        status: 200,
        headers: { "content-type": "text/event-stream" },
      }),
    );
    let checks = 0;
    await expect(
      requestOpenAiCompletionStream(
        { baseUrl: "https://api.example/v1", apiKey: "sk-test", model: "demo" },
        [{ role: "user", content: "hi" }],
        new AbortController().signal,
        { shouldContinue: () => ++checks <= 1 },
      ),
    ).rejects.toThrow("配置已变更");
  });

  it("enforces origin-binding and official fail-closed routing in createAiServiceStore", async () => {
    const mem = createMemoryStorage();
    Object.defineProperty(globalThis, "localStorage", {
      value: mem,
      configurable: true,
      writable: true,
    });

    await createRoot(async (dispose) => {
      const store = createAiServiceStore({
        byokStorageKey: "test:byok",
        serviceModeStorageKey: "test:mode",
      });
      store.updateByokConfig({
        preset: "deepseek",
        baseUrl: "https://api.deepseek.com/v1",
        model: "deepseek-chat",
        apiKey: "sk-abc",
        enabled: true,
      });
      expect(store.isByokReady()).toBe(true);

      // Official mode must NEVER leak to BYOK key
      store.setAiServiceMode("official");
      expect(store.isAiReady()).toBe(false);
      expect(store.activeAiEngine()).toBe("none");
      await expect(
        store.requestAiCompletion([{ role: "user", content: "hi" }], new AbortController().signal),
      ).rejects.toThrow("官方服务");

      // Official bridge routes cleanly
      store.setOfficialAiBridge({
        isReady: () => true,
        modelLabel: () => "cloud-pro",
        requestCompletion: async () => "from official",
      });
      expect(store.activeAiEngine()).toBe("official");
      expect(store.activeAiModelLabel()).toBe("cloud-pro");
      expect(
        await store.requestAiCompletion(
          [{ role: "user", content: "hi" }],
          new AbortController().signal,
        ),
      ).toBe("from official");

      // Switching origin clears key
      const sw = store.updateByokConfig({
        preset: "openai",
        baseUrl: "https://api.openai.com/v1",
        model: "gpt-4o-mini",
      });
      expect(sw.credentialsCleared).toBe(true);
      expect(store.aiByokConfig().apiKey).toBe("");
      expect(store.isByokReady()).toBe(false);

      const html = renderToString(() => (
        <StudiaProvider platform="desktop">
          <AiSettingsSection store={store} />
        </StudiaProvider>
      ));
      expect(html).toContain("官方服务");
      expect(html).toContain("自带 API Key");
      dispose();
    });
  });
});

describe("studia-ui/chat inline prompts", () => {
  it("supports CRUD, sanitization, restore, and reset in createInlinePromptsStore", () => {
    const map = new Map<string, string>();
    const storage = {
      get: () => map.get("prompts") ?? null,
      set: (v: string) => map.set("prompts", v),
      remove: () => map.delete("prompts"),
    };
    const defaults = [{ id: "hint", label: "思路提示", prompt: "给我提示" }];

    createRoot((dispose) => {
      const store = createInlinePromptsStore({ storage, defaults, maxItems: 3 });
      expect(store.isDefault()).toBe(true);

      const created = store.add({ label: "  考点拆解  ", prompt: "拆解这道题考点" });
      expect(created?.label).toBe("考点拆解");
      expect(store.prompts).toHaveLength(2);
      expect(store.isDefault()).toBe(false);

      expect(store.update(created!.id, { label: "易错点", prompt: "总结易错点" })).toBe(true);
      expect(store.prompts[1]?.label).toBe("易错点");

      const removed = store.prompts[1]!;
      expect(store.remove(removed.id)).toBe(true);
      expect(store.prompts).toHaveLength(1);
      expect(store.restore(removed, 1)).toBe(true);
      expect(store.prompts).toHaveLength(2);

      store.reset();
      expect(store.isDefault()).toBe(true);

      const html = renderToString(() => (
        <StudiaProvider platform="desktop">
          <ChatInlinePromptsDialog
            open
            onOpenChange={() => {}}
            items={store.prompts}
            isDefault={store.isDefault()}
            onAdd={store.add}
            onUpdate={store.update}
            onRemove={(id) => {
              store.remove(id);
            }}
            onReset={store.reset}
          />
        </StudiaProvider>
      ));
      expect(html).toContain("自定义快捷提示词");
      expect(html).toContain("思路提示");
      dispose();
    });
  });

  it("renders AiByokForm with provider presets, saved presets, reasoning efforts, and mobile mode", () => {
    const providerHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <AiByokForm
          providerPresets={{
            presets: [
              {
                id: "deepseek",
                label: "DeepSeek",
                baseUrl: "https://api.deepseek.com/v1",
                model: "deepseek-chat",
              },
            ],
            selectedId: "deepseek",
            onSelect: () => {},
          }}
          baseUrl="https://api.deepseek.com/v1"
          onBaseUrlChange={() => {}}
          apiKey=""
          onApiKeyChange={() => {}}
          model="deepseek-chat"
          onModelChange={() => {}}
          modelSuggestions={[]}
          modelOpen={false}
          onModelOpenChange={() => {}}
          testResult={null}
          onTest={() => {}}
          onSave={() => {}}
        />
      </StudiaProvider>
    ));
    expect(providerHtml).toContain("服务商预设");
    expect(providerHtml).toContain("DeepSeek");

    const savedHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <AiByokForm
          markSecret
          savedPresets={{
            name: "主力预设",
            onNameChange: () => {},
            presets: [{ id: "p1", label: "主力预设" }],
            activeId: "p1",
            canDelete: true,
            onSwitch: () => {},
            onNew: () => {},
            onDelete: () => {},
          }}
          reasoningEfforts={{
            open: true,
            onOpenChange: () => {},
            available: ["low", "medium", "high"],
            selected: ["medium"],
            onChange: () => {},
            formatLabel: (e) => ({ none: "关", low: "低", medium: "中", high: "高" })[e],
          }}
          baseUrl="https://example.com/v1"
          onBaseUrlChange={() => {}}
          apiKey="sk-test"
          onApiKeyChange={() => {}}
          canClearApiKey
          onClearApiKey={() => {}}
          model="gpt-4o-mini"
          onModelChange={() => {}}
          modelSuggestions={[]}
          modelOpen={false}
          onModelOpenChange={() => {}}
          testResult={{ ok: true, message: "连接正常" }}
        />
      </StudiaProvider>
    ));
    expect(savedHtml).toContain("切换预设");
    expect(savedHtml).toContain("data-agent-secret");
    expect(savedHtml).toContain("支持的思考档位");
    expect(savedHtml).toContain("连接正常");

    const mobileHtml = renderToString(() => (
      <StudiaProvider platform="mobile">
        <AiByokForm
          mobile
          savedPresets={{
            name: "隐藏预设栏",
            onNameChange: () => {},
            presets: [],
            onSwitch: () => {},
            onNew: () => {},
            onDelete: () => {},
          }}
          baseUrl=""
          onBaseUrlChange={() => {}}
          apiKey=""
          onApiKeyChange={() => {}}
          model=""
          onModelChange={() => {}}
          modelSuggestions={[]}
          modelOpen={false}
          onModelOpenChange={() => {}}
          testResult={null}
        />
      </StudiaProvider>
    ));
    expect(mobileHtml).not.toContain("切换预设");
    expect(mobileHtml).toContain("h-11");
  });
});
