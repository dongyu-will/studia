import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, omit, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { Input } from "../components/Input/Input";
import { createCardBoxSize, mergeElementRefs } from "./cardContainerSize";

export interface QuickSearchChip {
  value: string;
  label?: string;
}

export interface QuickSearchGroup {
  id: string;
  label?: string;
  items: readonly (string | QuickSearchChip)[];
}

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
    "surface",
    "class",
  );

  const [internalValue, setInternalValue] = createSignal<string>((prev) =>
    prev === undefined ? (props.defaultValue ?? "") : prev,
  );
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
  const cardBox = createCardBoxSize();
  const isTall = () => cardBox.size().height >= 170;

  const chips = createMemo(() => {
    const groups = props.groups ?? [];
    if (groups.length > 0) {
      return groups.flatMap((group) => group.items.map(normalizeQuickSearchChip));
    }
    return (props.suggestions ?? []).map(normalizeQuickSearchChip);
  });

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
      ref={mergeElementRefs(rest.ref, cardBox.ref)}
      data-slot="quick-search-card"
      data-surface={surfaceMode()}
      class={[
        "@container/st-card st-home-card gap-1.5",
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
          "flex shrink-0 flex-nowrap items-center gap-1.5",
          chips().length === 0 ? "my-auto" : "",
        ]}
      >
        <div class="min-w-0 flex-1">
          <Input
            type="search"
            size="md"
            aria-label={
              props.ariaLabel ?? (typeof props.title === "string" ? props.title : "Quick search")
            }
            lang={
              props.placeholder === undefined ||
              (props.ariaLabel === undefined && typeof props.title !== "string")
                ? "en"
                : undefined
            }
            leading={props.title === undefined && props.icon !== null ? renderIcon() : undefined}
            clearable
            clearLabel={props.clearLabel ?? "Clear search"}
            placeholder={props.placeholder ?? "Search…"}
            value={currentValue()}
            onValueChange={(next) => updateValue(next)}
          />
        </div>
        <Show when={props.submitLabel !== null}>
          <Button
            type="submit"
            variant="primary"
            size="md"
            lang={props.submitLabel === undefined ? "en" : undefined}
            class="shrink-0 whitespace-nowrap px-2.5 @[300px]/st-card:px-3.5"
          >
            {props.submitLabel ?? "Search"}
          </Button>
        </Show>
      </form>

      <Show when={chips().length > 0}>
        <div
          class={
            isTall()
              ? "flex min-h-0 flex-1 flex-wrap content-start gap-1.5 overflow-y-auto"
              : "st-no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto"
          }
        >
          <For each={chips()}>{(chip) => renderChip(chip)}</For>
        </div>
      </Show>
    </section>
  );
}
