import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, omit, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { Input } from "../components/Input/Input";
import type { CardLayout } from "./cardGridSize";

export interface QuickSearchChip {
  value: string;
  label?: string;
}

export interface QuickSearchGroup {
  id: string;
  label?: string;
  items: readonly (string | QuickSearchChip)[];
}

export type QuickSearchLayout = CardLayout;

export interface QuickSearchCardProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  "title" | "onSubmit"
> {
  title?: JSX.Element;
  icon?: JSX.Element | null;
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  onSubmit?: (query: string) => void;
  onSelectSuggestion?: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  clearLabel?: string;
  submitLabel?: JSX.Element | null;
  suggestions?: readonly (string | QuickSearchChip)[];
  groups?: readonly QuickSearchGroup[];
  layout?: QuickSearchLayout;
  surface?: "card" | "plain";
  class?: string;
}

/**
 * Normalizes a string or chip object into `{ value, label }`.
 */
export function normalizeQuickSearchChip(item: string | QuickSearchChip): {
  value: string;
  label: string;
} {
  if (typeof item === "string") {
    return { value: item, label: item };
  }
  return {
    value: item.value,
    label: item.label ?? item.value,
  };
}

function DefaultSearchSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function QuickSearchCard(props: QuickSearchCardProps) {
  const rest = omit(
    props,
    "title",
    "icon",
    "value",
    "defaultValue",
    "onValueChange",
    "onSubmit",
    "onSelectSuggestion",
    "placeholder",
    "ariaLabel",
    "clearLabel",
    "submitLabel",
    "suggestions",
    "groups",
    "layout",
    "surface",
    "class",
  );

  const [internalValue, setInternalValue] = createSignal(props.defaultValue ?? "");
  const isControlled = () => props.value !== undefined;
  const currentValue = () => (isControlled() ? (props.value ?? "") : internalValue());

  function updateValue(next: string) {
    if (!isControlled()) {
      setInternalValue(next);
    }
    props.onValueChange?.(next);
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    props.onSubmit?.(currentValue().trim());
  }

  function handleChipClick(value: string) {
    if (props.onSelectSuggestion) {
      props.onSelectSuggestion(value);
      return;
    }
    updateValue(value);
    props.onSubmit?.(value);
  }

  const surfaceMode = () => props.surface ?? "card";
  const layoutMode = () => props.layout ?? "auto";
  const is1x1 = () => layoutMode() === "1x1";
  const is1x2 = () => layoutMode() === "1x2";
  const is2x1 = () => layoutMode() === "2x1";
  const is2x2 = () => layoutMode() === "2x2";
  const isSingleRowChips = () => is1x1() || is1x2();
  const isCompactControls = () => is1x1() || is1x2() || is2x1();

  const flatChips = createMemo(() => (props.suggestions ?? []).map(normalizeQuickSearchChip));
  const normalizedGroups = createMemo(() =>
    (props.groups ?? []).map((group) => ({
      id: group.id,
      label: group.label,
      items: group.items.map(normalizeQuickSearchChip),
    })),
  );

  const renderChip = (chip: { value: string; label: string }) => (
    <Button
      unstyled
      type="button"
      onClick={() => handleChipClick(chip.value)}
      class="st-plain-button st-home-chip shrink-0"
    >
      {chip.label}
    </Button>
  );

  const renderIcon = () => (
    <Show when={props.icon !== null}>
      <span class="flex shrink-0 items-center text-st-accent-text" aria-hidden="true">
        <Show when={props.icon !== undefined} fallback={<DefaultSearchSvg />}>
          {props.icon}
        </Show>
      </span>
    </Show>
  );

  return (
    <section
      {...rest}
      data-slot="quick-search-card"
      data-surface={surfaceMode()}
      data-layout={layoutMode()}
      class={[
        "@container/st-card st-home-card justify-between",
        isSingleRowChips() ? "gap-2" : "gap-3",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <Show when={props.title !== undefined}>
        <div class="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
          {renderIcon()}
          <span class="truncate">{props.title}</span>
        </div>
      </Show>

      <form
        onSubmit={handleSubmit}
        class={[
          "flex shrink-0 gap-2",
          is2x1() ? "flex-col items-stretch" : "flex-nowrap items-center",
        ]}
      >
        <div class="min-w-0 flex-1">
          <Input
            type="search"
            size={isCompactControls() ? "md" : "lg"}
            aria-label={
              props.ariaLabel ?? (typeof props.title === "string" ? props.title : "Quick search")
            }
            leading={props.title === undefined && props.icon !== null ? renderIcon() : undefined}
            clearable
            clearLabel={props.clearLabel ?? "Clear search"}
            placeholder={props.placeholder ?? "Search…"}
            value={currentValue()}
            onValueChange={(next) => updateValue(next)}
          />
        </div>
        <Show when={!is1x1() && props.submitLabel !== null}>
          <Button
            type="submit"
            variant="primary"
            size={isCompactControls() ? "md" : "lg"}
            class={["shrink-0 whitespace-nowrap", is2x1() ? "w-full" : ""]}
          >
            {props.submitLabel ?? "Search"}
          </Button>
        </Show>
      </form>

      <Show when={normalizedGroups().length > 0}>
        <Show
          when={!isSingleRowChips()}
          fallback={
            <div class="st-no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto">
              <For each={normalizedGroups().flatMap((g) => g.items)}>
                {(chip) => renderChip(chip)}
              </For>
            </div>
          }
        >
          <div
            class={[
              "flex flex-col gap-2",
              is2x1() || is2x2() ? "min-h-0 flex-1 overflow-y-auto pr-0.5" : "",
            ]}
          >
            <For each={normalizedGroups()}>
              {(group) => (
                <div class="flex flex-wrap items-center gap-1.5">
                  <Show when={group.label !== undefined}>
                    <span class="mr-0.5 text-xs text-st-subtle-foreground">{group.label}</span>
                  </Show>
                  <For each={group.items}>{(chip) => renderChip(chip)}</For>
                </div>
              )}
            </For>
          </div>
        </Show>
      </Show>

      <Show when={normalizedGroups().length === 0 && flatChips().length > 0}>
        <div
          class={
            isSingleRowChips()
              ? "st-no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto"
              : [
                  "flex flex-wrap content-start items-center gap-1.5",
                  is2x1() || is2x2() ? "min-h-0 flex-1 overflow-y-auto pr-0.5" : "",
                ].join(" ")
          }
        >
          <For each={flatChips()}>{(chip) => renderChip(chip)}</For>
        </div>
      </Show>
    </section>
  );
}
