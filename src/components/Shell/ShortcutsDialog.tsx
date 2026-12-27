import { useShortcutHint } from "@ui-sdk/solid/shortcuts";
import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "../Dialog/Dialog";
import { Switch } from "../Switch/Switch";
import { SettingSection } from "./SettingsDialogShell";
import { isSingleKeyShortcut } from "./shortcuts";

export { isSingleKeyShortcut };

export interface ShortcutHintChipProps {
  shortcut: string;
  disabled?: boolean;
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
}

/** Platform-formatted keyboard shortcut chip powered by `@ui-sdk/solid/shortcuts`. */
export function ShortcutHintChip(props: ShortcutHintChipProps) {
  const hint = useShortcutHint(() => props.shortcut);
  const accessibleText = () => hint.ariaKeyshortcuts();
  const hasDistinctAccessibleText = () =>
    Boolean(accessibleText()) && accessibleText() !== hint.text();
  return (
    <kbd
      class={[
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-st-border bg-st-surface px-1.5 font-sans text-[11px] font-medium leading-none tabular-nums text-st-muted",
        props.disabled ? "opacity-50 line-through" : "",
        props.class,
      ]}
    >
      <Show when={hasDistinctAccessibleText()} fallback={hint.text()}>
        <span aria-hidden="true">{hint.text()}</span>
        <span class="sr-only">{accessibleText()}</span>
      </Show>
    </kbd>
  );
}

export interface ShortcutItem {
  keys: readonly string[];
  label: string;
  /** Override automatic `isSingleKeyShortcut` detection for this row. */
  singleKey?: boolean;
}

export interface ShortcutGroup {
  title: string;
  description?: string;
  items: readonly ShortcutItem[];
}

export interface ShortcutsDialogLabels {
  title?: string;
  singleKeyToggle?: string;
  singleKeyToggleAriaLabel?: string;
  disabledBadge?: string;
  enabledHint?: string;
  disabledHint?: string;
}

export interface ShortcutsDialogProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  groups: readonly ShortcutGroup[];
  singleKeyEnabled?: boolean;
  onSingleKeyEnabledChange?: (next: boolean) => void;
  footer?: JSX.Element;
  labels?: ShortcutsDialogLabels;
  class?: string;
}

/** Data-driven keyboard shortcut cheatsheet dialog with optional WCAG 2.2 single-key toggle. */
export function ShortcutsDialog(props: ShortcutsDialogProps) {
  const commandHint = useShortcutHint("mod+k");
  const settingsHint = useShortcutHint("mod+,");

  const hasToggle = () => props.onSingleKeyEnabledChange !== undefined;
  const isSingleKeyEnabled = () => props.singleKeyEnabled ?? true;

  return (
    <Dialog open={props.open} onOpenChange={(next) => props.onOpenChange(next)}>
      <DialogBackdrop />
      <DialogContent
        class={
          props.class
            ? `flex max-h-[min(560px,84dvh)] w-[540px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-st-surface p-0 ${props.class}`
            : "flex max-h-[min(560px,84dvh)] w-[540px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-st-surface p-0"
        }
      >
        <header class="flex shrink-0 items-center justify-between gap-3 border-b border-st-separator/70 px-5 py-3.5">
          <DialogTitle
            lang={props.labels?.title === undefined ? "zh-CN" : undefined}
            class="text-[15px] font-semibold tracking-[-0.015em] text-st-foreground"
          >
            {props.labels?.title ?? "快捷键"}
          </DialogTitle>
          <Show when={hasToggle()}>
            <label class="flex shrink-0 cursor-pointer items-center gap-2 text-xs text-st-muted">
              <span lang={props.labels?.singleKeyToggle === undefined ? "zh-CN" : undefined}>
                {props.labels?.singleKeyToggle ?? "单键快捷键"}
              </span>
              <Switch
                aria-label={props.labels?.singleKeyToggleAriaLabel ?? "启用单键快捷键"}
                lang={props.labels?.singleKeyToggleAriaLabel === undefined ? "zh-CN" : undefined}
                checked={isSingleKeyEnabled()}
                onCheckedChange={(next) => props.onSingleKeyEnabledChange?.(next)}
              />
            </label>
          </Show>
        </header>

        <div class="st-scroll-gutter-balanced flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain py-4 [--st-scroll-px:1.25rem]">
          <For each={props.groups}>
            {(group) => (
              <SettingSection title={group.title} description={group.description}>
                <For each={group.items}>
                  {(item) => {
                    const isSingleKeyItem = () =>
                      item.singleKey ??
                      (item.keys.length > 0 && item.keys.every(isSingleKeyShortcut));
                    const isDisabled = () =>
                      hasToggle() && isSingleKeyItem() && !isSingleKeyEnabled();
                    return (
                      <div
                        data-shortcut-disabled={isDisabled() ? "" : undefined}
                        class={[
                          "flex items-center justify-between gap-3 px-4 py-2.5 text-sm",
                          isDisabled() ? "opacity-60" : "",
                        ]}
                      >
                        <span class="flex min-w-0 items-center gap-2">
                          <span
                            class={
                              isDisabled() ? "text-st-subtle-foreground" : "text-st-foreground"
                            }
                          >
                            {item.label}
                          </span>
                          <Show when={isDisabled()}>
                            <span
                              lang={props.labels?.disabledBadge === undefined ? "zh-CN" : undefined}
                              class="shrink-0 rounded-md bg-st-surface-subtle px-1.5 py-0.5 text-[11px] text-st-subtle-foreground"
                            >
                              {props.labels?.disabledBadge ?? "已关闭"}
                            </span>
                          </Show>
                        </span>
                        <span class="flex shrink-0 items-center gap-1">
                          <For each={item.keys}>
                            {(key) => <ShortcutHintChip shortcut={key} disabled={isDisabled()} />}
                          </For>
                        </span>
                      </div>
                    );
                  }}
                </For>
              </SettingSection>
            )}
          </For>

          <Show
            when={props.footer !== undefined}
            fallback={
              <Show when={hasToggle()}>
                <p
                  lang={
                    (
                      isSingleKeyEnabled()
                        ? props.labels?.enabledHint === undefined
                        : props.labels?.disabledHint === undefined
                    )
                      ? "zh-CN"
                      : undefined
                  }
                  class="px-1 text-xs text-st-subtle-foreground"
                >
                  {isSingleKeyEnabled()
                    ? (props.labels?.enabledHint ??
                      "在输入框或弹窗内编辑时，单键快捷键会自动避让。")
                    : (props.labels?.disabledHint ??
                      `单键快捷键已关闭；组合键（${commandHint.text()} / ${settingsHint.text()}）与方向键、Esc 仍保持可用。`)}
                </p>
              </Show>
            }
          >
            {props.footer}
          </Show>
        </div>
      </DialogContent>
    </Dialog>
  );
}
