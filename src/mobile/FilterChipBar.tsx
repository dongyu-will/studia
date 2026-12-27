import type { JSX } from "@solidjs/web";
import { Toggle, ToggleGroup } from "@ui-sdk/solid/toggle";
import { createMemo, For, Show } from "solid-js";

export interface FilterChipItem<T extends string = string> {
  id: T;
  label: string;
  icon?: JSX.Element;
  active: boolean;
  tone?: "accent" | "warning";
  onClick: () => void;
}

export interface FilterChipBarProps<T extends string = string> {
  items: readonly FilterChipItem<T>[];
  ariaLabel?: string;
  multiple?: boolean;
  deselectable?: boolean;
  surface?: "canvas" | "sheet";
  bleed?: boolean;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

/** Horizontally scrollable capsule filter chip strip with right-edge fade mask. */
export function FilterChipBar<T extends string = string>(props: FilterChipBarProps<T>) {
  const itemIds = createMemo<readonly T[]>(() => props.items.map((item) => item.id), {
    equals: (prev, next) =>
      prev.length === next.length && prev.every((id, idx) => id === next[idx]),
  });

  const itemById = createMemo(() => {
    const map = new Map<T, FilterChipItem<T>>();
    for (const item of props.items) {
      map.set(item.id, item);
    }
    return map;
  });

  const activeIds = createMemo(() =>
    props.items.filter((item) => item.active).map((item) => item.id),
  );

  return (
    <ToggleGroup
      aria-label={props.ariaLabel ?? "Filter items"}
      multiple={props.multiple}
      deselectable={props.deselectable ?? false}
      value={activeIds()}
      onValueChange={(next) => {
        const prevSet = new Set(activeIds());
        const nextSet = new Set(next);
        for (const id of next) {
          if (!prevSet.has(id)) {
            itemById()
              .get(id as T)
              ?.onClick();
            return;
          }
        }
        for (const id of activeIds()) {
          if (!nextSet.has(id)) {
            itemById().get(id)?.onClick();
            return;
          }
        }
      }}
      class={[
        "st-no-scrollbar st-scroll-fade-x flex flex-nowrap items-center gap-1.5 overflow-x-auto border-0 bg-transparent pr-7",
        props.bleed !== false ? "-mx-4 px-4" : "ps-0",
        props.class,
      ]}
    >
      <For each={itemIds()}>
        {(id) => {
          const item = () => itemById().get(id);
          const pillClass = () => {
            const cur = item();
            if (cur?.active) {
              return cur.tone === "warning"
                ? "text-st-warning font-semibold"
                : "bg-st-accent text-st-on-accent font-semibold";
            }
            return props.surface === "sheet"
              ? "bg-st-surface-subtle text-st-muted font-medium"
              : "bg-st-surface text-st-muted shadow-2xs font-medium";
          };
          const pillStyle = () => {
            const cur = item();
            if (cur?.active && cur.tone === "warning") {
              return { "background-color": "var(--st-warning-bg)" };
            }
            return undefined;
          };

          return (
            <Toggle
              value={id}
              class="st-plain-button ms-0! inline-flex! min-h-11! shrink-0 cursor-pointer items-center! rounded-full! border-0! bg-transparent! px-0! py-1.5! shadow-none! data-pressed:bg-transparent!"
            >
              <span
                style={pillStyle()}
                class={[
                  "inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs transition-colors",
                  pillClass(),
                ]}
              >
                <Show when={item()?.icon}>{(icon) => icon()}</Show>
                <span>{item()?.label}</span>
              </span>
            </Toggle>
          );
        }}
      </For>
    </ToggleGroup>
  );
}
