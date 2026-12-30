import type { JSX } from "@solidjs/web";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@ui-sdk/solid/autocomplete";
import { Field, FieldLabel } from "@ui-sdk/solid/field";
import { Input } from "@ui-sdk/solid/input";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/solid/password-input";
import { createEffect, createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "../components/SegmentedControl/SegmentedControl";
import { SettingRow, SettingSection } from "../components/Shell/SettingsDialogShell";
import { StatusDot } from "../components/Shell/StatusDot";
import { extractByokOrigin } from "./byokSecurity";
import type { AiServiceMode } from "./byokTypes";
import type { createAiServiceStore } from "./createAiServiceStore";

function EyeInlineIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="size-4 shrink-0"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffInlineIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="size-4 shrink-0"
    >
      <path d="m3 3 18 18" />
      <path d="M10.58 10.58a2 2 0 1 0 2.84 2.84" />
      <path d="M9.88 5.09A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.16 3.19" />
      <path d="M6.61 6.61A17.7 17.7 0 0 0 2 12s3.5 7 10 7a10.9 10.9 0 0 0 4.39-.9" />
    </svg>
  );
}

export interface AiSettingsSectionController {
  isDirty: () => boolean;
  resetDraft: () => void;
}

export interface AiSettingsSectionProps {
  store: ReturnType<typeof createAiServiceStore>;
  title?: string;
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

  function cancelProbes() {
    fetchSeq += 1;
    testSeq += 1;
    fetchAbort?.abort();
    testAbort?.abort();
    fetchAbort = null;
    testAbort = null;
    setFetchingModels(false);
    setTestingKey(false);
  }

  onCleanup(() => cancelProbes());

  function notifyHost(message: string, type: "success" | "info" | "warning" | "error") {
    props.onNotify?.(message, type);
  }

  function syncDraftFromSaved() {
    const saved = props.store.aiByokConfig();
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

  createEffect(
    () => ({
      active: props.active ?? true,
      version: props.store.byokConfigVersion(),
    }),
    ({ active }) => {
      if (active) {
        syncDraftFromSaved();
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
            <div class="flex min-w-0 flex-col gap-3 rounded-xl bg-st-surface/75 p-3.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-medium text-st-muted">服务商预设</span>
                <SegmentedControl
                  aria-label="服务商预设"
                  class="h-7.5"
                  value={draftPreset()}
                  onValueChange={(next) => {
                    if (next) handlePresetSelect(next);
                  }}
                >
                  <For each={props.store.presets}>
                    {(preset) => (
                      <SegmentedControlItem value={preset.id}>{preset.label}</SegmentedControlItem>
                    )}
                  </For>
                  <SegmentedControlItem value="custom">自定义</SegmentedControlItem>
                </SegmentedControl>
              </div>

              <Field>
                <FieldLabel class="text-xs font-medium text-st-muted">Base URL</FieldLabel>
                <Input
                  value={draftBaseUrl()}
                  onValueChange={(v) => {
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
                  placeholder={props.store.presets[0]?.baseUrl ?? "https://api.openai.com/v1"}
                  class="h-9 w-full rounded-lg font-mono text-xs"
                />
              </Field>

              <Field>
                <FieldLabel class="text-xs font-medium text-st-muted">API Key</FieldLabel>
                <div class="flex items-center gap-1.5">
                  <PasswordInput
                    autoComplete="off"
                    value={draftApiKey()}
                    onValueChange={(v) => {
                      setTestResult(null);
                      setDraftApiKey(v);
                      if (v.trim().length > 0) setKeyClearedNotice(false);
                    }}
                    class="flex h-9 min-w-0 flex-1 items-center gap-1 rounded-lg pr-1"
                  >
                    <PasswordInputControl
                      placeholder="sk-..."
                      class="h-full min-w-0 flex-1 font-mono text-xs"
                    />
                    <PasswordInputToggle aria-label="显示 API Key">
                      {(state) => (
                        <Show when={state.visible} fallback={<EyeInlineIcon />}>
                          <EyeOffInlineIcon />
                        </Show>
                      )}
                    </PasswordInputToggle>
                  </PasswordInput>
                  <Show
                    when={
                      props.store.aiByokConfig().apiKey.trim().length > 0 ||
                      draftApiKey().trim().length > 0
                    }
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      class="h-9 shrink-0 px-2 text-xs text-st-muted [@media(hover:hover)]:hover:text-st-destructive"
                      onClick={() => {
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
                    >
                      清空
                    </Button>
                  </Show>
                </div>
                <Show when={keyClearedNotice()}>
                  <p class="mt-1 text-xs text-st-warning">地址已变更，请重填 API Key</p>
                </Show>
              </Field>

              <div class="flex min-w-0 flex-col gap-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-medium text-st-muted">模型名称</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    disabled={fetchingModels()}
                    onClick={() => void handleFetchModels()}
                    class="h-5! min-h-0! shrink-0 px-1.5 text-xs! text-st-accent-text!"
                  >
                    {fetchingModels() ? "拉取中…" : "拉取列表"}
                  </Button>
                </div>
                <Show
                  when={modelSuggestions().length > 0}
                  fallback={
                    <Input
                      aria-label="模型名称"
                      value={draftModel()}
                      onValueChange={(v) => {
                        setTestResult(null);
                        setDraftModel(v);
                      }}
                      placeholder={props.store.presets[0]?.model ?? "gpt-4o-mini"}
                      class="h-9 w-full rounded-lg font-mono text-xs"
                    />
                  }
                >
                  <Autocomplete
                    items={modelSuggestions()}
                    value={draftModel()}
                    onValueChange={(v) => {
                      setTestResult(null);
                      setDraftModel(v);
                    }}
                    open={modelOpen()}
                    onOpenChange={setModelOpen}
                    openOnFocus
                    modal={false}
                  >
                    <AutocompleteInput
                      aria-label="模型名称"
                      placeholder="输入或选择模型 ID"
                      class="h-9 w-full rounded-lg font-mono text-xs"
                    />
                    <AutocompleteContent
                      side="bottom"
                      align="start"
                      sideOffset={4}
                      class="st-floating z-60 max-h-56 w-(--anchor-width) overflow-y-auto overscroll-contain rounded-xl bg-st-surface p-1 shadow-floating"
                    >
                      <AutocompleteEmpty class="px-2.5 py-2 text-xs text-st-subtle-foreground">
                        无匹配项，可直接输入
                      </AutocompleteEmpty>
                      <AutocompleteList class="flex flex-col gap-0.5">
                        {(state) => (
                          <For each={state.items as string[]}>
                            {(id) => (
                              <AutocompleteItem
                                value={id}
                                class="flex min-h-8 cursor-pointer items-center rounded-lg px-2.5 text-xs text-st-foreground data-highlighted:bg-st-surface-subtle data-highlighted:text-st-foreground"
                              >
                                <span class="min-w-0 flex-1 truncate font-mono">{id}</span>
                              </AutocompleteItem>
                            )}
                          </For>
                        )}
                      </AutocompleteList>
                    </AutocompleteContent>
                  </Autocomplete>
                </Show>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div class="min-w-0 flex-1 break-words">
                  <Show
                    when={testResult()}
                    fallback={
                      <span class="text-xs text-st-subtle-foreground">
                        兼容 OpenAI 接口 · 密钥仅存本机
                      </span>
                    }
                  >
                    {(res) => (
                      <StatusDot tone={res().ok ? "success" : "danger"} label={res().message} />
                    )}
                  </Show>
                </div>
                <div class="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={testingKey()}
                    onClick={() => void handleTestByok()}
                  >
                    {testingKey()
                      ? "测试中…"
                      : byokDirty() || !props.store.aiByokConfig().enabled
                        ? "测试并保存"
                        : "测试连接"}
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={!byokDirty() && props.store.aiByokConfig().enabled}
                    onClick={() => saveByokDraft(true)}
                  >
                    {!byokDirty() && !props.store.aiByokConfig().enabled ? "启用" : "保存"}
                  </Button>
                </div>
              </div>
            </div>
          </Show>
        }
      />
    </SettingSection>
  );
}
