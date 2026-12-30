import { createSignal, createStore, flush } from "solid-js";
import { extractByokOrigin } from "./byokSecurity";
import {
  DEFAULT_BYOK_PROVIDER_PRESETS,
  type AiByokPresetOption,
  type AiChatMessage,
  type AiCompletionOptions,
  type AiServiceMode,
  type AiStreamOptions,
  type OfficialAiBridge,
} from "./byokTypes";
import {
  fetchOpenAiModels,
  requestOpenAiCompletion,
  requestOpenAiCompletionStream,
  testOpenAiConnection,
} from "./openaiClient";

export interface AiByokConfigState {
  enabled: boolean;
  preset: string;
  baseUrl: string;
  model: string;
  apiKey: string;
  keyOrigin: string;
}

export interface UpdateByokConfigResult {
  ok: boolean;
  persisted: boolean;
  credentialsCleared: boolean;
  error?: string;
}

export interface CreateAiServiceStoreOptions {
  byokStorageKey?: string;
  serviceModeStorageKey?: string;
  presets?: readonly AiByokPresetOption[];
  defaultPresetId?: string;
  officialUnavailableHint?: string;
  byokUnavailableHint?: string;
}

function safeReadLocal(
  key: string,
): { ok: true; raw: string | null } | { ok: false; error: string } {
  try {
    if (typeof localStorage === "undefined") {
      return { ok: true, raw: null };
    }
    return { ok: true, raw: localStorage.getItem(key) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "storage unavailable" };
  }
}

function safeWriteVerifiedLocal(
  key: string,
  value: string,
): { ok: true } | { ok: false; error: string } {
  try {
    if (typeof localStorage === "undefined") {
      return { ok: false, error: "storage unavailable" };
    }
    localStorage.setItem(key, value);
    const readBack = localStorage.getItem(key);
    if (readBack !== value) {
      return { ok: false, error: "storage write verification failed" };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "storage write failed" };
  }
}

export function createAiServiceStore(options?: CreateAiServiceStoreOptions) {
  const byokStorageKey = options?.byokStorageKey ?? "studia:ai-byok:v1";
  const serviceModeStorageKey = options?.serviceModeStorageKey ?? "studia:ai-service-mode:v1";
  const presets =
    options?.presets && options.presets.length > 0
      ? options.presets
      : DEFAULT_BYOK_PROVIDER_PRESETS;
  const defaultPreset = presets.find((item) => item.id === options?.defaultPresetId) ?? presets[0]!;
  const presetIds = new Set(presets.map((p) => p.id));

  const officialHint =
    options?.officialUnavailableHint ??
    "当前选择「官方服务」，站内云端 AI 网关暂未联调；可前往「设置 → AI 服务」切至「自带 API Key」立即使用大模型能力。";
  const byokHint =
    options?.byokUnavailableHint ??
    "请在「设置 → AI 服务」启用并配置自己的 API Key 后使用大模型能力。";

  const defaultConfig: AiByokConfigState = {
    enabled: false,
    preset: defaultPreset.id,
    baseUrl: defaultPreset.baseUrl,
    model: defaultPreset.model,
    apiKey: "",
    keyOrigin: "",
  };

  function parseByokRaw(raw: string): AiByokConfigState | null {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
      const obj = parsed as Partial<AiByokConfigState>;
      const baseUrl =
        typeof obj.baseUrl === "string" && obj.baseUrl.trim()
          ? obj.baseUrl.trim()
          : defaultConfig.baseUrl;
      const apiKey = typeof obj.apiKey === "string" ? obj.apiKey : "";
      const keyOrigin =
        typeof obj.keyOrigin === "string"
          ? obj.keyOrigin
          : apiKey.trim()
            ? extractByokOrigin(baseUrl)
            : "";
      const presetRaw = typeof obj.preset === "string" ? obj.preset : defaultConfig.preset;
      return {
        enabled: Boolean(obj.enabled),
        preset:
          presetIds.has(presetRaw) || presetRaw === "custom" ? presetRaw : defaultConfig.preset,
        baseUrl,
        model:
          typeof obj.model === "string" && obj.model.trim()
            ? obj.model.trim()
            : defaultConfig.model,
        apiKey,
        keyOrigin,
      };
    } catch {
      return null;
    }
  }

  function loadInitialByok(): { config: AiByokConfigState; storageFailed: boolean } {
    const read = safeReadLocal(byokStorageKey);
    if (!read.ok) {
      return { config: { ...defaultConfig }, storageFailed: true };
    }
    if (read.raw === null) {
      return { config: { ...defaultConfig }, storageFailed: false };
    }
    const parsed = parseByokRaw(read.raw);
    if (!parsed) {
      return { config: { ...defaultConfig }, storageFailed: true };
    }
    return { config: parsed, storageFailed: false };
  }

  const initialByok = loadInitialByok();
  const [byokState, setByokState] = createStore<AiByokConfigState>(initialByok.config);
  const [byokConfigVersion, setByokConfigVersion] = createSignal(0);
  const [byokStorageFailed, setByokStorageFailed] = createSignal(initialByok.storageFailed);
  const [officialBridge, setOfficialBridge] = createSignal<OfficialAiBridge | null>(null);
  const [serviceModeVersion, setServiceModeVersion] = createSignal(0);

  function loadInitialServiceMode(): AiServiceMode {
    const read = safeReadLocal(serviceModeStorageKey);
    if (read.ok && (read.raw === "official" || read.raw === "byok")) {
      return read.raw;
    }
    return initialByok.config.enabled ? "byok" : "official";
  }

  const [aiServiceMode, setAiServiceModeSignal] =
    createSignal<AiServiceMode>(loadInitialServiceMode());

  function setAiServiceMode(next: AiServiceMode): void {
    setAiServiceModeSignal(next);
    setServiceModeVersion((v) => v + 1);
    safeWriteVerifiedLocal(serviceModeStorageKey, next);
  }

  function setOfficialAiBridge(bridge: OfficialAiBridge | null): void {
    setOfficialBridge(() => bridge);
    setServiceModeVersion((v) => v + 1);
  }

  function applyByokToStore(next: AiByokConfigState): void {
    setByokState((draft) => {
      draft.enabled = next.enabled;
      draft.preset = next.preset;
      draft.baseUrl = next.baseUrl;
      draft.model = next.model;
      draft.apiKey = next.apiKey;
      draft.keyOrigin = next.keyOrigin;
    });
  }

  function syncByokFromDisk(): void {
    const read = safeReadLocal(byokStorageKey);
    if (!read.ok) {
      applyByokToStore({ ...defaultConfig });
      setByokStorageFailed(true);
      setByokConfigVersion((v) => v + 1);
      return;
    }
    if (read.raw === null) {
      applyByokToStore({ ...defaultConfig });
      setByokStorageFailed(false);
      setByokConfigVersion((v) => v + 1);
      return;
    }
    const parsed = parseByokRaw(read.raw);
    if (!parsed) {
      applyByokToStore({ ...defaultConfig });
      setByokStorageFailed(true);
      setByokConfigVersion((v) => v + 1);
      return;
    }
    applyByokToStore(parsed);
    setByokStorageFailed(false);
    setByokConfigVersion((v) => v + 1);
  }

  function syncServiceModeFromDisk(): void {
    setAiServiceModeSignal(loadInitialServiceMode());
    setServiceModeVersion((v) => v + 1);
  }

  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("storage", (ev: StorageEvent) => {
      if (ev.key === null || ev.key === byokStorageKey) {
        syncByokFromDisk();
      }
      if (ev.key === null || ev.key === serviceModeStorageKey) {
        syncServiceModeFromDisk();
      }
    });
  }

  const aiByokConfig = (): AiByokConfigState => byokState;

  const isByokReady = (): boolean => {
    if (byokStorageFailed()) return false;
    const origin = extractByokOrigin(byokState.baseUrl);
    return Boolean(
      byokState.enabled &&
      origin &&
      byokState.keyOrigin === origin &&
      byokState.model.trim() &&
      byokState.apiKey.trim(),
    );
  };

  function activeAiEngine(): "official" | "byok" | "none" {
    if (aiServiceMode() === "byok") {
      return isByokReady() ? "byok" : "none";
    }
    const bridge = officialBridge();
    return bridge && bridge.isReady() ? "official" : "none";
  }

  function isAiReady(): boolean {
    return activeAiEngine() !== "none";
  }

  function activeAiModelLabel(): string {
    const engine = activeAiEngine();
    if (engine === "official") {
      return officialBridge()?.modelLabel().trim() || "LLM";
    }
    if (engine === "byok") {
      return byokState.model.trim() || "LLM";
    }
    return "LLM";
  }

  function activeAiConfigVersion(): string {
    return `${aiServiceMode()}:${serviceModeVersion()}:${byokConfigVersion()}`;
  }

  function activeAiUnavailableHint(): string {
    if (aiServiceMode() === "official" && !officialBridge()?.isReady()) {
      return officialHint;
    }
    return byokHint;
  }

  function updateByokConfig(patch: Partial<AiByokConfigState>): UpdateByokConfigResult {
    const prevPreset = byokState.preset;
    const prevOrigin = extractByokOrigin(byokState.baseUrl);
    const hadKey = Boolean(byokState.apiKey.trim());
    const wasEnabled = byokState.enabled;

    const nextPreset = patch.preset ?? prevPreset;
    const nextBaseUrl = patch.baseUrl ?? byokState.baseUrl;
    const nextModel = patch.model ?? byokState.model;
    const nextOrigin = extractByokOrigin(nextBaseUrl);
    const presetChanged = patch.preset !== undefined && nextPreset !== prevPreset;
    const originChanged = patch.baseUrl !== undefined && nextOrigin !== prevOrigin;

    const next: AiByokConfigState = {
      enabled: byokState.enabled,
      preset: nextPreset,
      baseUrl: nextBaseUrl,
      model: nextModel,
      apiKey: byokState.apiKey,
      keyOrigin: byokState.keyOrigin,
    };

    let wouldClearCredentials = false;
    let clearingOrDisabling = false;

    if (patch.apiKey !== undefined) {
      next.apiKey = patch.apiKey;
      next.keyOrigin = patch.apiKey.trim() ? nextOrigin : "";
      if (!patch.apiKey.trim()) clearingOrDisabling = true;
      if (patch.enabled !== undefined) {
        next.enabled = patch.enabled;
        if (!patch.enabled) clearingOrDisabling = true;
      }
    } else if (presetChanged || originChanged) {
      if (hadKey || wasEnabled) {
        next.apiKey = "";
        next.keyOrigin = "";
        next.enabled = false;
        wouldClearCredentials = hadKey;
        clearingOrDisabling = true;
      }
    } else if (patch.enabled !== undefined) {
      next.enabled = patch.enabled;
      if (!patch.enabled) clearingOrDisabling = true;
    }

    const writeRes = safeWriteVerifiedLocal(byokStorageKey, JSON.stringify(next));
    if (!writeRes.ok) {
      setByokStorageFailed(true);
      setByokConfigVersion((v) => v + 1);
      if (clearingOrDisabling) {
        setByokState((draft) => {
          draft.apiKey = "";
          draft.keyOrigin = "";
          draft.enabled = false;
        });
      }
      flush();
      return { ok: false, persisted: false, credentialsCleared: false, error: writeRes.error };
    }

    applyByokToStore(next);
    setByokStorageFailed(false);
    setByokConfigVersion((v) => v + 1);
    flush();
    return { ok: true, persisted: true, credentialsCleared: wouldClearCredentials };
  }

  function clearByokApiKey(): boolean {
    const next: AiByokConfigState = {
      enabled: false,
      preset: byokState.preset,
      baseUrl: byokState.baseUrl,
      model: byokState.model,
      apiKey: "",
      keyOrigin: "",
    };
    applyByokToStore(next);
    setByokConfigVersion((v) => v + 1);
    const writeRes = safeWriteVerifiedLocal(byokStorageKey, JSON.stringify(next));
    setByokStorageFailed(!writeRes.ok);
    flush();
    return writeRes.ok;
  }

  function verifyByokDiskMatch(): { baseUrl: string; apiKey: string; model: string } {
    if (!isByokReady()) {
      throw new Error("尚未启用或配置完整的自有 API Key");
    }
    const snapApiKey = byokState.apiKey.trim();
    const snapBaseUrl = byokState.baseUrl.trim();
    const snapModel = byokState.model.trim();
    const snapOrigin = extractByokOrigin(snapBaseUrl);

    const disk = safeReadLocal(byokStorageKey);
    if (!disk.ok || disk.raw === null) {
      syncByokFromDisk();
      throw new Error("本地 API Key 状态已变更或失效，已中止本次请求");
    }
    const diskParsed = parseByokRaw(disk.raw);
    if (
      !diskParsed ||
      !diskParsed.enabled ||
      diskParsed.apiKey.trim() !== snapApiKey ||
      extractByokOrigin(diskParsed.baseUrl) !== snapOrigin ||
      diskParsed.keyOrigin !== snapOrigin
    ) {
      syncByokFromDisk();
      throw new Error("本地 API Key 状态已变更或失效，已中止本次请求");
    }
    return { baseUrl: snapBaseUrl, apiKey: snapApiKey, model: snapModel };
  }

  async function requestByokCompletion(
    messages: AiChatMessage[],
    signal: AbortSignal,
    reqOptions?: AiCompletionOptions,
  ): Promise<string> {
    const endpoint = verifyByokDiskMatch();
    const startVersion = byokConfigVersion();
    const result = await requestOpenAiCompletion(endpoint, messages, signal, reqOptions);
    if (byokConfigVersion() !== startVersion) {
      throw new Error("请求期间 API Key 配置已变更，结果已丢弃");
    }
    return result;
  }

  async function requestByokCompletionStream(
    messages: AiChatMessage[],
    signal: AbortSignal,
    reqOptions?: AiStreamOptions,
  ): Promise<string> {
    const endpoint = verifyByokDiskMatch();
    const startVersion = activeAiConfigVersion();
    const upstreamShouldContinue = reqOptions?.shouldContinue ?? (() => true);
    return requestOpenAiCompletionStream(endpoint, messages, signal, {
      ...reqOptions,
      shouldContinue: () => activeAiConfigVersion() === startVersion && upstreamShouldContinue(),
    });
  }

  async function requestAiCompletion(
    messages: AiChatMessage[],
    signal: AbortSignal,
    reqOptions?: AiCompletionOptions,
  ): Promise<string> {
    if (aiServiceMode() === "official") {
      const bridge = officialBridge();
      if (!bridge || !bridge.isReady()) {
        throw new Error(activeAiUnavailableHint());
      }
      return bridge.requestCompletion(messages, signal, reqOptions);
    }
    return requestByokCompletion(messages, signal, reqOptions);
  }

  async function requestAiCompletionStream(
    messages: AiChatMessage[],
    signal: AbortSignal,
    reqOptions?: AiStreamOptions,
  ): Promise<string> {
    if (aiServiceMode() === "official") {
      const bridge = officialBridge();
      if (!bridge || !bridge.isReady()) {
        throw new Error(activeAiUnavailableHint());
      }
      if (bridge.requestStream) {
        return bridge.requestStream(messages, signal, reqOptions);
      }
      const content = await bridge.requestCompletion(messages, signal, reqOptions);
      reqOptions?.onDelta?.(content, content);
      return content;
    }
    return requestByokCompletionStream(messages, signal, reqOptions);
  }

  return {
    presets,
    aiServiceMode,
    setAiServiceMode,
    setOfficialAiBridge,
    byokConfigVersion,
    byokStorageFailed,
    aiByokConfig,
    isByokReady,
    activeAiEngine,
    isAiReady,
    activeAiModelLabel,
    activeAiConfigVersion,
    activeAiUnavailableHint,
    updateByokConfig,
    clearByokApiKey,
    requestByokCompletion,
    requestByokCompletionStream,
    requestAiCompletion,
    requestAiCompletionStream,
    fetchByokModels: fetchOpenAiModels,
    testByokCredentials: testOpenAiConnection,
  };
}
