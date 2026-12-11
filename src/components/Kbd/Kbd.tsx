import {
  ariaKeyshortcuts,
  formatShortcut,
  registerShortcut,
  shortcuts,
  useShortcut,
  useShortcutHint,
  type MaybeAccessor,
  type ShortcutHandler,
  type ShortcutInfo,
  type ShortcutKeys,
  type ShortcutOptions,
  type Shortcuts,
  type UseShortcutOptions,
} from "@ui-sdk/solid/shortcuts";
import type { JSX } from "@solidjs/web";
import { For, omit, Show } from "solid-js";

export type KbdSize = "sm" | "md";

export interface KbdProps extends JSX.HTMLAttributes<HTMLElement> {
  shortcut?: string;
  keys?: readonly string[];
  size?: KbdSize;
  hideOnMobile?: boolean;
  class?: string;
  children?: JSX.Element;
}

export function Kbd(props: KbdProps) {
  const rest = omit(props, "shortcut", "keys", "size", "hideOnMobile", "class", "children");
  const hint = useShortcutHint(() => props.shortcut ?? "");

  return (
    <Show
      when={props.shortcut !== undefined}
      fallback={
        <Show
          when={props.keys !== undefined}
          fallback={
            <kbd
              {...rest}
              data-size={props.size ?? "md"}
              data-hide-mobile={props.hideOnMobile ? "true" : undefined}
              class={props.class ? `st-kbd ${props.class}` : "st-kbd"}
            >
              {props.children}
            </kbd>
          }
        >
          <span
            {...rest}
            data-size={props.size ?? "md"}
            data-hide-mobile={props.hideOnMobile ? "true" : undefined}
            class={props.class ? `st-kbd-group ${props.class}` : "st-kbd-group"}
          >
            <For each={props.keys}>
              {(key) => (
                <kbd data-size={props.size ?? "md"} class="st-kbd">
                  {key}
                </kbd>
              )}
            </For>
          </span>
        </Show>
      }
    >
      <kbd
        {...rest}
        aria-keyshortcuts={props["aria-keyshortcuts"] ?? (hint.ariaKeyshortcuts() || undefined)}
        data-size={props.size ?? "md"}
        data-hide-mobile={props.hideOnMobile ? "true" : undefined}
        class={props.class ? `st-kbd ${props.class}` : "st-kbd"}
      >
        {props.children ?? hint.text()}
      </kbd>
    </Show>
  );
}

export {
  ariaKeyshortcuts,
  formatShortcut,
  registerShortcut,
  shortcuts,
  useShortcut,
  useShortcutHint,
  type MaybeAccessor,
  type ShortcutHandler,
  type ShortcutInfo,
  type ShortcutKeys,
  type ShortcutOptions,
  type Shortcuts,
  type UseShortcutOptions,
};
