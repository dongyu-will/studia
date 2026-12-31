import type { JSX } from "@solidjs/web";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@ui-sdk/solid/autocomplete";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/solid/collapsible";
import { Field, FieldLabel } from "@ui-sdk/solid/field";
import { Input } from "@ui-sdk/solid/input";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/solid/password-input";
import { createMemo, For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuItemIndicator,
  MenuSeparator,
  MenuTrigger,
} from "../components/Menu/Menu";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "../components/SegmentedControl/SegmentedControl";
import { StatusDot } from "../components/Shell/StatusDot";
import { useOptionalStudia } from "../provider";
import type { AiByokPresetOption, AiReasoningEffort } from "./byokTypes";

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

function ChevronDownInlineIcon(props: { class?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class={props.class ?? "size-3.5 shrink-0"}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export interface AiByokSavedPresetOption {
  id: string;
  label: string;
}

export interface AiByokProviderPresetsConfig {
  presets: readonly AiByokPresetOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  customLabel?: string;
  label?: string;
}

export interface AiByokSavedPresetsConfig {
  name: string;
  onNameChange: (name: string) => void;
  creating?: boolean;
  namePlaceholder?: string;
  nameAriaLabel?: string;
  maxNameLength?: number;
  presets: readonly AiByokSavedPresetOption[];
  activeId?: string;
  switchLabel?: string;
  currentLabel?: string;
  newLabel?: string;
  deleteLabel?: string;
  canDelete?: boolean;
  onSwitch: (id: string) => void;
  onNew: () => void;
  onDelete: () => void;
}

export interface AiByokReasoningEffortsConfig {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  available: readonly AiReasoningEffort[];
  selected: readonly AiReasoningEffort[];
  onChange: (next: AiReasoningEffort[]) => void;
  formatLabel: (effort: AiReasoningEffort) => string;
  triggerLabel?: string;
  label?: string;
  hint?: string;
  emptyLabel?: string;
}

export interface AiByokFormProps {
  mobile?: boolean;
  providerPresets?: AiByokProviderPresetsConfig;
  savedPresets?: AiByokSavedPresetsConfig;
  reasoningEfforts?: AiByokReasoningEffortsConfig;
  baseUrl: string;
  onBaseUrlChange: (value: string) => void;
  baseUrlLabel?: string;
  baseUrlPlaceholder?: string;
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  apiKeyLabel?: string;
  apiKeyPlaceholder?: string;
  apiKeyToggleAriaLabel?: string;
  canClearApiKey?: boolean;
  onClearApiKey?: () => void;
  clearApiKeyLabel?: string;
  keyClearedNotice?: boolean;
  keyClearedText?: string;
  markSecret?: boolean;
  model: string;
  onModelChange: (value: string) => void;
  modelLabel?: string;
  modelPlaceholder?: string;
  modelAriaLabel?: string;
  fetchingModels?: boolean;
  fetchModelsDisabled?: boolean;
  onFetchModels?: () => void;
  fetchModelsLabel?: string;
  fetchingModelsLabel?: string;
  modelSuggestions: readonly string[];
  modelOpen: boolean;
  onModelOpenChange: (open: boolean) => void;
  modelAutocompletePlaceholder?: string;
  modelEmptyText?: string;
  testing?: boolean;
  testDisabled?: boolean;
  testLabel?: string;
  testingLabel?: string;
  onTest?: () => void;
  testResult: { ok: boolean; message: string } | null;
  footerHint?: string;
  saveLabel?: string;
  saveDisabled?: boolean;
  onSave?: () => void;
  eyeIcon?: JSX.Element;
  eyeOffIcon?: JSX.Element;
  chevronIcon?: JSX.Element;
  class?: string;
}

/** Reusable OpenAI-compatible BYOK configuration form supporting provider presets, saved multi-presets, reasoning efforts, and mobile sizing. */
export function AiByokForm(props: AiByokFormProps) {
  const studia = useOptionalStudia();
  const inputClass = () => (props.mobile ? "h-11 rounded-xl text-base" : "h-9 rounded-lg text-xs");
  const secretAttr = () => (props.markSecret ? "" : undefined);

  const selectedEffortsText = createMemo(() => {
    const cfg = props.reasoningEfforts;
    if (!cfg) return "";
    return (
      cfg.selected.map((effort) => cfg.formatLabel(effort)).join("、") ||
      (cfg.emptyLabel ?? "不指定")
    );
  });

  const autocompleteItemClass = () => [
    "flex cursor-pointer items-center rounded-lg px-2.5 text-st-foreground data-highlighted:bg-st-surface-subtle data-highlighted:text-st-foreground",
    props.mobile ? "min-h-11 text-sm" : "min-h-8 text-xs",
  ];

  return (
    <div
      class={[
        "flex min-w-0 flex-col gap-3",
        props.mobile ? "" : "rounded-xl bg-st-surface p-3.5",
        props.class,
      ]}
    >
      <Show when={props.providerPresets}>
        {(presetCfg) => (
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-medium text-st-muted">
              {presetCfg().label ?? "服务商预设"}
            </span>
            <SegmentedControl
              aria-label={presetCfg().label ?? "服务商预设"}
              class="h-7.5"
              value={presetCfg().selectedId}
              onValueChange={(next) => {
                if (next) presetCfg().onSelect(next);
              }}
            >
              <For each={presetCfg().presets}>
                {(preset) => (
                  <SegmentedControlItem value={preset.id}>{preset.label}</SegmentedControlItem>
                )}
              </For>
              <SegmentedControlItem value="custom">
                {presetCfg().customLabel ?? "自定义"}
              </SegmentedControlItem>
            </SegmentedControl>
          </div>
        )}
      </Show>

      <Show when={!props.mobile && props.savedPresets}>
        {(saved) => (
          <div class="flex min-w-0 items-center gap-2">
            <Input
              aria-label={saved().nameAriaLabel ?? "预设名称"}
              placeholder={
                saved().namePlaceholder ??
                (saved().creating ? "新预设名称" : "预设名称（默认使用模型名）")
              }
              maxlength={saved().maxNameLength ?? 32}
              value={saved().name}
              onValueChange={(v) => saved().onNameChange(v)}
              class="h-9 min-w-0 flex-1 rounded-lg text-xs"
            />
            <Menu>
              <MenuTrigger class="st-button-secondary st-focus-ring inline-flex h-9 w-max shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-st-foreground">
                <span>{saved().switchLabel ?? "切换预设"}</span>
                <Show
                  when={props.chevronIcon}
                  fallback={<ChevronDownInlineIcon class="size-3.5 shrink-0" />}
                >
                  {props.chevronIcon}
                </Show>
              </MenuTrigger>
              <MenuContent
                side="bottom"
                align="end"
                sideOffset={4}
                class="max-h-64 max-w-60 overflow-y-auto"
              >
                <For each={saved().presets}>
                  {(item) => (
                    <MenuItem
                      disabled={!saved().creating && item.id === saved().activeId}
                      onSelect={() => saved().onSwitch(item.id)}
                    >
                      <span class="truncate">{item.label}</span>
                      <Show when={item.id === saved().activeId}>
                        <span class="ml-auto shrink-0 text-xs text-st-subtle-foreground">
                          {saved().currentLabel ?? "当前"}
                        </span>
                      </Show>
                    </MenuItem>
                  )}
                </For>
                <MenuSeparator />
                <MenuItem onSelect={() => saved().onNew()}>
                  {saved().newLabel ?? "新建预设"}
                </MenuItem>
                <Show when={saved().canDelete}>
                  <MenuItem destructive onSelect={() => saved().onDelete()}>
                    {saved().deleteLabel ?? "删除当前预设"}
                  </MenuItem>
                </Show>
              </MenuContent>
            </Menu>
          </div>
        )}
      </Show>

      <Field>
        <FieldLabel class="text-xs font-medium text-st-muted">
          {props.baseUrlLabel ?? "Base URL"}
        </FieldLabel>
        <Input
          value={props.baseUrl}
          onValueChange={(v) => props.onBaseUrlChange(v)}
          placeholder={props.baseUrlPlaceholder ?? "https://api.openai.com/v1"}
          class={["w-full font-mono", inputClass()]}
        />
      </Field>

      <Field>
        <FieldLabel class="text-xs font-medium text-st-muted">
          {props.apiKeyLabel ?? "API Key"}
        </FieldLabel>
        <div data-agent-secret={secretAttr()} class="flex items-center gap-1.5">
          <PasswordInput
            data-agent-secret={secretAttr()}
            autoComplete="off"
            value={props.apiKey}
            onValueChange={(v) => props.onApiKeyChange(v)}
            class={[
              "flex min-w-0 flex-1 items-center gap-1",
              props.mobile ? "h-11 rounded-xl pr-0" : "h-9 rounded-lg pr-1",
            ]}
          >
            <PasswordInputControl
              data-agent-secret={secretAttr()}
              placeholder={props.apiKeyPlaceholder ?? "sk-..."}
              class={[
                "min-w-0 flex-1 font-mono",
                props.mobile ? "h-full text-base" : "h-full text-xs",
              ]}
            />
            <PasswordInputToggle
              aria-label={props.apiKeyToggleAriaLabel ?? "显示 API Key"}
              class={props.mobile ? "size-11 rounded-xl" : undefined}
            >
              {(state) => (
                <Show when={state.visible} fallback={props.eyeIcon ?? <EyeInlineIcon />}>
                  {props.eyeOffIcon ?? <EyeOffInlineIcon />}
                </Show>
              )}
            </PasswordInputToggle>
          </PasswordInput>
          <Show when={props.canClearApiKey && props.onClearApiKey}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              class={[
                "shrink-0 px-2 text-xs text-st-muted hover:text-st-destructive-text",
                props.mobile ? "size-11" : "h-9",
              ]}
              onClick={() => props.onClearApiKey?.()}
            >
              {props.clearApiKeyLabel ?? "清空"}
            </Button>
          </Show>
        </div>
        <Show when={props.keyClearedNotice}>
          <p class="mt-1 text-xs text-st-warning">
            {props.keyClearedText ?? "地址已变更，请重填 API Key"}
          </p>
        </Show>
      </Field>

      <div class="flex min-w-0 flex-col gap-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-st-muted">{props.modelLabel ?? "模型名称"}</span>
          <Show when={props.onFetchModels}>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={props.fetchingModels || props.fetchModelsDisabled}
              onClick={() => props.onFetchModels?.()}
              class={
                props.mobile
                  ? "h-7 shrink-0 px-2 text-xs text-st-accent-text"
                  : "h-6 shrink-0 px-1.5 text-xs text-st-accent-text"
              }
            >
              {props.fetchingModels
                ? (props.fetchingModelsLabel ?? "拉取中…")
                : (props.fetchModelsLabel ?? "拉取列表")}
            </Button>
          </Show>
        </div>
        <Show
          when={props.modelSuggestions.length > 0}
          fallback={
            <Input
              aria-label={props.modelAriaLabel ?? "模型名称"}
              value={props.model}
              onValueChange={(v) => props.onModelChange(v)}
              placeholder={props.modelPlaceholder ?? "gpt-4o-mini"}
              class={["w-full font-mono", inputClass()]}
            />
          }
        >
          <Autocomplete
            items={[...props.modelSuggestions]}
            value={props.model}
            onValueChange={(v) => props.onModelChange(v)}
            open={props.modelOpen}
            onOpenChange={(next) => props.onModelOpenChange(next)}
            openOnFocus
            modal={false}
          >
            <AutocompleteInput
              aria-label={props.modelAriaLabel ?? "模型名称"}
              placeholder={props.modelAutocompletePlaceholder ?? "输入或选择模型 ID"}
              class={["w-full font-mono", inputClass()]}
            />
            <AutocompleteContent
              {...studia?.scopeAttrs()}
              side="bottom"
              align="start"
              sideOffset={4}
              class="st-floating z-60 max-h-56 w-(--anchor-width) overflow-y-auto overscroll-contain rounded-xl bg-st-surface p-1 shadow-floating"
            >
              <AutocompleteEmpty class="px-2.5 py-2 text-xs text-st-subtle-foreground">
                {props.modelEmptyText ?? "无匹配项，可直接输入"}
              </AutocompleteEmpty>
              <AutocompleteList class="flex flex-col gap-0.5">
                {(state) => (
                  <For each={state.items as string[]}>
                    {(id) => (
                      <AutocompleteItem value={id} class={autocompleteItemClass()}>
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

      <Show when={!props.mobile && props.reasoningEfforts}>
        {(cfg) => (
          <Collapsible
            open={cfg().open}
            onOpenChange={(next) => cfg().onOpenChange(next)}
            class="pt-0.5"
          >
            <CollapsibleTrigger class="flex w-full cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-left text-xs font-medium text-st-subtle-foreground shadow-none">
              <span>{cfg().triggerLabel ?? "高级选项"}</span>
              <ChevronDownInlineIcon
                class={
                  cfg().open
                    ? "size-3 shrink-0 rotate-180 transition-transform duration-150"
                    : "size-3 shrink-0 transition-transform duration-150"
                }
              />
            </CollapsibleTrigger>
            <CollapsiblePanel class="mt-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-medium text-st-muted">
                  {cfg().label ?? "支持的思考档位"}
                </span>
                <Menu>
                  <MenuTrigger
                    aria-label={cfg().label ?? "支持的思考档位"}
                    class="st-button-secondary st-focus-ring inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs"
                  >
                    <span>{selectedEffortsText()}</span>
                    <ChevronDownInlineIcon class="size-3 shrink-0" />
                  </MenuTrigger>
                  <MenuContent side="top" align="end" sideOffset={4}>
                    <Show when={cfg().hint}>
                      <div class="px-2 py-1 text-xs text-st-subtle-foreground">{cfg().hint}</div>
                    </Show>
                    <For each={cfg().available}>
                      {(effort) => (
                        <MenuCheckboxItem
                          value={effort}
                          checked={cfg().selected.includes(effort)}
                          closeOnSelect={false}
                          hideIndicator
                          onCheckedChange={(checked) => {
                            const cur = cfg().selected;
                            cfg().onChange(
                              cfg().available.filter((e) =>
                                e === effort ? checked : cur.includes(e),
                              ),
                            );
                          }}
                        >
                          <MenuItemIndicator />
                          {cfg().formatLabel(effort)}
                        </MenuCheckboxItem>
                      )}
                    </For>
                  </MenuContent>
                </Menu>
              </div>
            </CollapsiblePanel>
          </Collapsible>
        )}
      </Show>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div class="min-w-0 flex-1 break-words">
          <Show
            when={props.testResult}
            fallback={
              <span class="text-xs text-st-subtle-foreground">
                {props.footerHint ?? "兼容 OpenAI 接口 · 密钥仅存本机"}
              </span>
            }
          >
            {(res) => <StatusDot tone={res().ok ? "success" : "danger"} label={res().message} />}
          </Show>
        </div>
        <div class="flex shrink-0 items-center gap-1.5">
          <Show when={props.onTest}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              class={props.mobile ? "min-h-11 rounded-full px-4" : undefined}
              disabled={props.testing || props.testDisabled}
              onClick={() => props.onTest?.()}
            >
              {props.testing ? (props.testingLabel ?? "测试中…") : (props.testLabel ?? "测试连接")}
            </Button>
          </Show>
          <Show when={props.onSave}>
            <Button
              type="button"
              variant="primary"
              size="sm"
              class={props.mobile ? "min-h-11 rounded-full px-4" : undefined}
              disabled={props.saveDisabled}
              onClick={() => props.onSave?.()}
            >
              {props.saveLabel ?? "保存"}
            </Button>
          </Show>
        </div>
      </div>
    </div>
  );
}
