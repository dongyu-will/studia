import { useShortcutHint } from "@ui-sdk/solid/shortcuts";
import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "../Dialog/Dialog";
import { Switch } from "../Switch/Switch";
import { SettingSection } from "./SettingsDialogShell";

const NON_PRINTABLE_MODIFIERS = new Set([
  "mod",
  "ctrl",
  "control",
  "alt",
  "option",
  "meta",
  "cmd",
  "command",
]);

const NON_PRINTABLE_KEYS = new Set([
  "escape",
  "esc",
  "enter",
  "return",
  "tab",
  "backspace",
  "delete",
  "del",
  "insert",
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "up",
  "down",
  "left",
  "right",
  "home",
  "end",
  "pageup",
  "pagedown",
  "capslock",
  "numlock",
  "scrolllock",
  "pause",
  "printscreen",
  "contextmenu",
  "f1",
  "f2",
  "f3",
  "f4",
  "f5",
  "f6",
  "f7",
  "f8",
  "f9",
  "f10",
  "f11",
  "f12",
]);

function parseShortcutChord(chord: string): { modifiers: string[]; key: string } {
  const trimmed = chord.trim().toLowerCase();
  if (!trimmed) return { modifiers: [], key: "" };
  if (trimmed === "+") return { modifiers: [], key: "+" };

  const endsWithPlus = trimmed.endsWith("++");
  const rawParts = (endsWithPlus ? trimmed.slice(0, -1) : trimmed).split("+");
  const parts = rawParts.filter(Boolean);
  if (endsWithPlus) {
    parts.push("+");
  }
  if (parts.length === 0) return { modifiers: [], key: "" };
  return {
    modifiers: parts.slice(0, -1),
    key: parts[parts.length - 1] ?? "",
  };
}

/**
 * Returns true when a shortcut binding relies solely on printable character keys
 * (optionally combined only with Shift) without a non-printable modifier
 * (`mod`, `ctrl`, `alt`, `meta`). Per WCAG 2.2 SC 2.1.4, these shortcuts should
 * be turn-offable while modifier and non-printable navigation keys stay active.
 */
export function isSingleKeyShortcut(keys: string): boolean {
  const chords = keys.trim().split(/\s+/).filter(Boolean);
  if (chords.length === 0) return false;

  return chords.every((chord) => {
    const { modifiers, key } = parseShortcutChord(chord);
    if (!key) return false;
    if (modifiers.some((mod) => NON_PRINTABLE_MODIFIERS.has(mod))) {
      return false;
    }
    if (NON_PRINTABLE_KEYS.has(key)) {
      return false;
    }
    return key === "space" || key.length === 1;
  });
}

export interface ShortcutHintChipProps {
  shortcut: string;
  disabled?: boolean;
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
}

/** Platform-formatted keyboard shortcut chip powered by `@ui-sdk/solid/shortcuts`. */
export function ShortcutHintChip(props: ShortcutHintChipProps) {
  const hint = useShortcutHint(() => props.shortcut);
  return (
    <kbd
      aria-label={hint.ariaKeyshortcuts() || undefined}
      class={[
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-st-border bg-st-surface px-1.5 font-sans text-[11px] font-medium leading-none tabular-nums text-st-muted",
        props.disabled ? "opacity-50 line-through" : "",
        props.class,
      ]}
    >
      {hint.text()}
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
          <DialogTitle class="text-[15px] font-semibold tracking-[-0.015em] text-st-foreground">
            {props.labels?.title ?? "快捷键"}
          </DialogTitle>
          <Show when={hasToggle()}>
            <label class="flex shrink-0 cursor-pointer items-center gap-2 text-xs text-st-muted">
              <span>{props.labels?.singleKeyToggle ?? "单键快捷键"}</span>
              <Switch
                aria-label={props.labels?.singleKeyToggleAriaLabel ?? "启用单键快捷键"}
                checked={isSingleKeyEnabled()}
                onCheckedChange={(next) => props.onSingleKeyEnabledChange?.(next)}
              />
            </label>
          </Show>
        </header>

        <div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5 py-4">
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
                            <span class="shrink-0 rounded-md bg-st-surface-subtle px-1.5 py-0.5 text-[11px] text-st-subtle-foreground">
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
                <p class="px-1 text-xs text-st-subtle-foreground">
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
