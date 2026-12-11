import type { JSX } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";
import { composeRefs, createLoupeTrack, liquidGlass } from "../../optics";
import { useStudia } from "../../provider";
import { resolveNextTabIndex } from "./navigation";

export interface TabBarItem<T extends string = string> {
  value: T;
  label: JSX.Element;
  icon?: JSX.Element;
  badge?: JSX.Element;
  disabled?: boolean;
}

export interface TabBarProps<T extends string = string> {
  items: readonly TabBarItem<T>[];
  value: T;
  onValueChange?: (value: T) => void;
  action?: JSX.Element;
  floating?: boolean;
  optics?: boolean;
  "aria-label"?: string;
  class?: string;
}

export function TabBar<T extends string = string>(props: TabBarProps<T>) {
  const studia = useStudia();
  let tablistEl: HTMLDivElement | undefined;

  const opticsActive = createMemo(() => props.optics !== false && studia.optics());
  const activeIndex = createMemo(() => props.items.findIndex((item) => item.value === props.value));
  const focusableIndex = createMemo(() => {
    const active = activeIndex();
    if (active >= 0 && !props.items[active]?.disabled) {
      return active;
    }
    return props.items.findIndex((item) => !item.disabled);
  });

  const track = createLoupeTrack({
    count: () => props.items.length,
    activeIndex,
    paddingPx: 4,
    onCommit: (index) => {
      const item = props.items[index];
      if (item && !item.disabled) {
        props.onValueChange?.(item.value);
      }
    },
  });

  const barGlassRef = liquidGlass({
    get enabled() {
      return opticsActive();
    },
    bezelWidth: 16,
    strength: 1.05,
    blur: 1.8,
    dispersion: 0.08,
    get radius() {
      return props.floating === false ? 18 : 9999;
    },
  });

  const loupeGlassRef = liquidGlass({
    get enabled() {
      return opticsActive() && track.dragging();
    },
    bezelWidth: 10,
    strength: 1.2,
    blur: 0.9,
    dispersion: 0.09,
    radius: 9999,
  });

  const handleTrackRef = composeRefs<HTMLDivElement>(
    (el) => {
      tablistEl = el;
    },
    track.trackRef,
    barGlassRef,
  );

  return (
    <div class={["st-tabbar-shell", props.class]}>
      <div
        ref={handleTrackRef}
        role="tablist"
        aria-label={props["aria-label"] ?? "Primary navigation"}
        data-floating={props.floating === false ? "false" : "true"}
        onPointerDown={(e) => track.handlers.onPointerDown(e)}
        onPointerMove={(e) => track.handlers.onPointerMove(e)}
        onPointerUp={(e) => track.handlers.onPointerUp(e)}
        onPointerCancel={(e) => track.handlers.onPointerCancel(e)}
        class="st-tabbar st-glass"
      >
        <div
          ref={composeRefs<HTMLDivElement>(track.loupeRef, loupeGlassRef)}
          aria-hidden="true"
          data-dragging={track.dragging() ? "true" : "false"}
          class={["st-tabbar-loupe", { hidden: !track.visible() }]}
        />

        <For each={props.items}>
          {(item, index) => (
            <button
              type="button"
              role="tab"
              aria-selected={track.visualActiveIndex() === index() ? "true" : "false"}
              tabindex={index() === focusableIndex() ? 0 : -1}
              disabled={item.disabled}
              onClick={() => {
                if (track.shouldSuppressClick() || item.disabled) return;
                props.onValueChange?.(item.value);
              }}
              onKeyDown={(event) => {
                const nextIdx = resolveNextTabIndex(props.items, index(), event.key);
                if (nextIdx === null) return;
                event.preventDefault();
                const nextItem = props.items[nextIdx];
                if (nextItem) {
                  props.onValueChange?.(nextItem.value);
                  const tabs = tablistEl?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
                  tabs?.[nextIdx]?.focus();
                }
              }}
              class="st-tabbar-item st-focus-ring"
            >
              <Show when={item.icon !== undefined || item.badge !== undefined}>
                <span class="st-tabbar-icon">
                  {item.icon}
                  {item.badge}
                </span>
              </Show>
              <span class="st-tabbar-label">{item.label}</span>
            </button>
          )}
        </For>
      </div>

      <Show when={props.action !== undefined}>{props.action}</Show>
    </div>
  );
}

export interface TabBarActionProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  optics?: boolean;
  "aria-label": string;
  class?: string;
  children?: JSX.Element;
}

export function TabBarAction(props: TabBarActionProps) {
  const rest = omit(props, "active", "optics", "class", "children", "ref");
  const glassRef = liquidGlass({
    get enabled() {
      return props.optics !== false;
    },
    bezelWidth: 14,
    strength: 1.1,
    blur: 1.5,
    dispersion: 0.08,
    radius: 9999,
    interactive: true,
  });

  return (
    <button
      {...rest}
      type="button"
      ref={composeRefs(props.ref as ((el: HTMLButtonElement) => void) | undefined, glassRef)}
      data-active={props.active ? "true" : undefined}
      aria-pressed={props.active !== undefined ? (props.active ? "true" : "false") : undefined}
      class={["st-tabbar-orb", "st-glass", "st-focus-ring", props.class]}
    >
      {props.children}
    </button>
  );
}

export { resolveNextTabIndex };
