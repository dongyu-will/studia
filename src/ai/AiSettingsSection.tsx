import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, onCleanup, Show } from "solid-js";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "../components/SegmentedControl/SegmentedControl";
import { SettingRow, SettingSection } from "../components/Shell/SettingsDialogShell";
import { StatusDot } from "../components/Shell/StatusDot";
import { AiByokForm } from "./AiByokForm";
import { extractByokOrigin } from "./byokSecurity";
import type { AiServiceMode } from "./byokTypes";
import type { createAiServiceStore } from "./createAiServiceStore";

export interface AiSettingsSectionController {
  isDirty: () => boolean;
  resetDraft: () => void;
}

export interface AiSettingsSectionProps {
  store: ReturnType<typeof createAiServiceStore>;
  title?: string;
  mobile?: boolean;
  officialBadge?: JSX.Element;
  officialSlot?: JSX.Element;
  active?: boolean;
  confirmDiscard?: (actionLabel: string) => Promise<boolean>;
  onNotify?: (message: string, type: "success" | "info" | "warning" | "error") => void;
  onDirtyChange?: (dirty: boolean) => void;
  onControllerReady?: (controller: AiSettingsSectionController) => void;
}

export function AiSettingsSection(props: AiSettingsSectionProps) {
  const [draftPreset, setDraftPreset] = createSignal("custom");
  const [draftBaseUrl, setDraftBaseUrl] = createSignal("");
  const [draftModel, setDraftModel] = createSignal("");
  const [draftApiKey, setDraftApiKey] = createSignal("");
  const [keyClearedNotice, setKeyClearedNotice] = createSignal(false);
  const [fetchingModels, setFetchingModels] = createSignal(false);
  const [fetchedModels, setFetchedModels] = createSignal<{
    baseUrl: string;
    models: string[];
  } | null>(null);
  const [modelOpen, setModelOpen] = createSignal(false);
  const [testingKey, setTestingKey] = createSignal(false);
  const [testResult, setTestResult] = createSignal<{ ok: boolean; message: string } | null>(null);

  let fetchAbort: AbortController | null = null;
  let testAbort: AbortController | null = null;
  let fetchSeq = 0;
  let testSeq = 0;

  function abortProbes() {
    fetchSeq += 1;
    testSeq += 1;
    fetchAbort?.abort();
    testAbort?.abort();
    fetchAbort = null;
    testAbort = null;
  }

  function cancelProbes() {
    abortProbes();
    setFetchingModels(false);
    setTestingKey(false);
  }

  onCleanup(() => abortProbes());

  function notifyHost(message: string, type: "success" | "info" | "warning" | "error") {
    props.onNotify?.(message, type);
  }

  function applySavedConfig(saved: {
    preset: string;
    baseUrl: string;
    model: string;
    apiKey: string;
  }) {
    cancelProbes();
    setDraftPreset(saved.preset);
    setDraftBaseUrl(saved.baseUrl);
    setDraftModel(saved.model);
    setDraftApiKey(saved.apiKey);
    setKeyClearedNotice(false);
    setTestResult(null);
    setFetchedModels(null);
    setModelOpen(false);
  }

  function syncDraftFromSaved() {
    const saved = props.store.aiByokConfig();
    applySavedConfig({
      preset: saved.preset,
      baseUrl: saved.baseUrl,
      model: saved.model,
      apiKey: saved.apiKey,
    });
  }

  createEffect(
    () => {
      const active = props.active ?? true;
      const version = props.store.byokConfigVersion();
      if (!active) {
        return { active: false as const, version, saved: null };
      }
      const saved = props.store.aiByokConfig();
      return {
        active: true as const,
        version,
        saved: {
          preset: saved.preset,
          baseUrl: saved.baseUrl,
          model: saved.model,
          apiKey: saved.apiKey,
        },
      };
    },
    (state) => {
      if (state.active) {
        applySavedConfig(state.saved);
      } else {
        cancelProbes();
      }
    },
  );

  const byokDirty = createMemo(() => {
    const saved = props.store.aiByokConfig();
    return (
      draftPreset() !== saved.preset ||
      draftBaseUrl().trim() !== saved.baseUrl.trim() ||
      draftModel().trim() !== saved.model.trim() ||
      draftApiKey() !== saved.apiKey
    );
  });

  createEffect(byokDirty, (dirty) => {
    props.onDirtyChange?.(dirty);
  });

  createEffect(
    () => props.onControllerReady,
    (cb) => {
      cb?.({
        isDirty: byokDirty,
        resetDraft: syncDraftFromSaved,
      });
    },
  );

  const modelSuggestions = createMemo<string[]>(() => {
    const cache = fetchedModels();
    if (!cache) return [];
    return cache.baseUrl === draftBaseUrl().trim() ? cache.models : [];
  });

  function handlePresetSelect(presetId: string) {
    setTestResult(null);
    setDraftPreset(presetId);
    if (presetId === "custom") return;
    const hit = props.store.presets.find((item) => item.id === presetId);
    if (!hit) return;
    const prevOrigin = extractByokOrigin(draftBaseUrl());
    const nextOrigin = extractByokOrigin(hit.baseUrl);
    setDraftBaseUrl(hit.baseUrl);
    setDraftModel(hit.model);
    if (prevOrigin && prevOrigin !== nextOrigin && draftApiKey().trim().length > 0) {
      setDraftApiKey("");
      setKeyClearedNotice(true);
    }
  }

  function saveByokDraft(enableIfReady = true): boolean {
    const nextUrl = draftBaseUrl().trim();
    const nextKey = draftApiKey().trim();
    const nextModel = draftModel().trim();
    const origin = extractByokOrigin(nextUrl);
    const ready = Boolean(origin && nextKey && nextModel);
    const res = props.store.updateByokConfig({
      preset: draftPreset(),
      baseUrl: nextUrl || draftBaseUrl(),
      model: nextModel || draftModel(),
      apiKey: draftApiKey(),
      enabled: enableIfReady && ready,
    });
    if (!res.persisted) {
      notifyHost(
        `本地存储写入失败（${res.error ?? "未知错误"}），请检查浏览器存储权限后重试`,
        "error",
      );
      return false;
    }
    setKeyClearedNotice(false);
    if (ready && enableIfReady) {
      props.store.setAiServiceMode("byok");
      notifyHost("已保存并启用 API Key", "success");
    } else {
      notifyHost("已保存草稿，补充完整后将自动启用", "info");
    }
    return true;
  }

  async function handleSelectMode(next: AiServiceMode) {
    if (next === props.store.aiServiceMode()) return;
    if (next === "official" && byokDirty() && props.confirmDiscard) {
      const ok = await props.confirmDiscard("放弃并切回");
      if (!ok) return;
      syncDraftFromSaved();
    }
    props.store.setAiServiceMode(next);
  }

  async function handleFetchModels() {
    fetchAbort?.abort();
    const ctrl = new AbortController();
    fetchAbort = ctrl;
    const seq = ++fetchSeq;
    const baseUrl = draftBaseUrl().trim();
    setFetchingModels(true);
    const res = await props.store.fetchByokModels({ baseUrl, apiKey: draftApiKey() }, ctrl.signal);
    if (seq !== fetchSeq || ctrl.signal.aborted) return;
    fetchAbort = null;
    setFetchingModels(false);
    if (!res.ok) {
      notifyHost(res.message, "warning");
      return;
    }
    if (res.models.length === 0) {
      notifyHost("接口未返回可用模型列表，可手动输入", "warning");
      return;
    }
    setFetchedModels({ baseUrl, models: res.models });
    setModelOpen(true);
    notifyHost(`已拉取 ${res.models.length} 个可用模型`, "success");
  }

  async function handleTestByok() {
    testAbort?.abort();
    const ctrl = new AbortController();
    testAbort = ctrl;
    const seq = ++testSeq;
    setTestingKey(true);
    setTestResult(null);
    const res = await props.store.testByokCredentials(
      {
        baseUrl: draftBaseUrl(),
        apiKey: draftApiKey(),
        model: draftModel(),
      },
      ctrl.signal,
    );
    if (seq !== testSeq || ctrl.signal.aborted) return;
    testAbort = null;
    setTestingKey(false);
    setTestResult(res);
    if (res.ok && (byokDirty() || !props.store.aiByokConfig().enabled)) {
      saveByokDraft(true);
      return;
    }
    notifyHost(res.message, res.ok ? "success" : "warning");
  }

  return (
    <SettingSection>
      <SettingRow
        title={props.title ?? "AI 服务"}
        badge={
          <Show
            when={props.store.aiServiceMode() === "byok"}
            fallback={
              <Show
                when={props.officialBadge}
                fallback={<StatusDot tone="neutral" label="待联调" />}
              >
                {props.officialBadge}
              </Show>
            }
          >
            <StatusDot
              tone={props.store.isByokReady() ? "success" : "warning"}
              label={props.store.isByokReady() ? "已就绪" : "待配置"}
            />
          </Show>
        }
        control={
          <SegmentedControl
            aria-label={props.title ?? "AI 服务"}
            class="h-7.5"
            value={props.store.aiServiceMode()}
            onValueChange={(next) => {
              if (next === "official" || next === "byok") {
                void handleSelectMode(next);
              }
            }}
          >
            <SegmentedControlItem value="official">官方服务</SegmentedControlItem>
            <SegmentedControlItem value="byok">自带 API Key</SegmentedControlItem>
          </SegmentedControl>
        }
        footer={
          <Show
            when={props.store.aiServiceMode() === "byok"}
            fallback={
              <Show
                when={props.officialSlot}
                fallback={
                  <div class="rounded-[10px] bg-st-surface/85 px-3 py-2.5 text-xs text-st-subtle-foreground">
                    当前站内云端 AI 服务尚未连接，可切至「自带 API Key」使用。
                  </div>
                }
              >
                {props.officialSlot}
              </Show>
            }
          >
            <AiByokForm
              mobile={props.mobile}
              providerPresets={{
                presets: props.store.presets,
                selectedId: draftPreset(),
                onSelect: handlePresetSelect,
              }}
              baseUrl={draftBaseUrl()}
              onBaseUrlChange={(v) => {
                const prevOrigin = extractByokOrigin(draftBaseUrl());
                const nextOrigin = extractByokOrigin(v);
                setTestResult(null);
                setDraftBaseUrl(v);
                if (
                  prevOrigin &&
                  nextOrigin &&
                  prevOrigin !== nextOrigin &&
                  draftApiKey().trim().length > 0
                ) {
                  setDraftApiKey("");
                  setKeyClearedNotice(true);
                }
              }}
              baseUrlPlaceholder={props.store.presets[0]?.baseUrl ?? "https://api.openai.com/v1"}
              apiKey={draftApiKey()}
              onApiKeyChange={(v) => {
                setTestResult(null);
                setDraftApiKey(v);
                if (v.trim().length > 0) setKeyClearedNotice(false);
              }}
              canClearApiKey={
                props.store.aiByokConfig().apiKey.trim().length > 0 ||
                draftApiKey().trim().length > 0
              }
              onClearApiKey={() => {
                setTestResult(null);
                const ok = props.store.clearByokApiKey();
                if (!ok) {
                  notifyHost("无法清空本机 API Key，请检查存储权限", "warning");
                  return;
                }
                setDraftApiKey("");
                setKeyClearedNotice(false);
                notifyHost("已清空 API Key", "success");
              }}
              keyClearedNotice={keyClearedNotice()}
              model={draftModel()}
              onModelChange={(v) => {
                setTestResult(null);
                setDraftModel(v);
              }}
              modelPlaceholder={props.store.presets[0]?.model ?? "gpt-4o-mini"}
              fetchingModels={fetchingModels()}
              onFetchModels={() => void handleFetchModels()}
              modelSuggestions={modelSuggestions()}
              modelOpen={modelOpen()}
              onModelOpenChange={setModelOpen}
              testing={testingKey()}
              testLabel={
                byokDirty() || !props.store.aiByokConfig().enabled ? "测试并保存" : "测试连接"
              }
              onTest={() => void handleTestByok()}
              testResult={testResult()}
              saveLabel={!byokDirty() && !props.store.aiByokConfig().enabled ? "启用" : "保存"}
              saveDisabled={!byokDirty() && props.store.aiByokConfig().enabled}
              onSave={() => saveByokDraft(true)}
            />
          </Show>
        }
      />
    </SettingSection>
  );
}
