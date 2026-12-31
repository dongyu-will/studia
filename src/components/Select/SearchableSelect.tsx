import type { JSX } from "@solidjs/web";
import { createMemo, createProjection, createSignal, createUniqueId, For, Show } from "solid-js";
import { HighlightedText } from "../HighlightedText/HighlightedText";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type ListData,
} from "./Select";

export interface SelectOptionItem {
  value: string;
  label: string;
  disabled?: boolean;
  keywords?: readonly string[];
}

export interface SelectOptionGroup {
  label: string;
  options: readonly SelectOptionItem[];
}

export interface SearchableSelectProps {
  value: string;
  onValueChange: (next: string) => void;
  options?: readonly SelectOptionItem[];
  groups?: readonly SelectOptionGroup[];
  emptyLabel?: string;
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
  searchIcon?: JSX.Element;
  class?: string;
  contentClass?: string;
}

const EMPTY_VALUE = "__st_empty__";

/** Case-insensitive multi-term matcher over an option label and optional keywords. */
export function matchesSelectOption(
  label: string,
  keywords: readonly string[] | undefined,
  query: string,
): boolean {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return true;
  const haystack = [label, ...(keywords ?? [])].join(" ").toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}

function DefaultChevronDownIcon() {
  return (
    <svg
      aria-hidden="true"
      class="st-select-chevron size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function DefaultCheckIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.95em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function DefaultSearchIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[15px] shrink-0 text-st-subtle-foreground"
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

function SearchablePopoverSelect(props: SearchableSelectProps) {
  const [open, setOpen] = createSignal(false);
  const [query, setQuery] = createSignal("");
  const [highlightedValue, setHighlightedValue] = createSignal<string | null>(null);
  const listId = createUniqueId();
  let listRef: HTMLDivElement | undefined;

  const flatOptions = createMemo<readonly SelectOptionItem[]>(() => props.options ?? []);
  const groupList = createMemo<readonly SelectOptionGroup[]>(() => props.groups ?? []);

  const selectedLabel = createMemo(() => {
    const val = props.value;
    if (!val) return props.emptyLabel ?? "";
    const flatHit = flatOptions().find((opt) => opt.value === val);
    if (flatHit) return flatHit.label;
    for (const group of groupList()) {
      const hit = group.options.find((opt) => opt.value === val);
      if (hit) return hit.label;
    }
    return "";
  });

  const trimmedQuery = createMemo(() => query().trim());
  const isPlaceholder = () => !props.value && props.emptyLabel === undefined;
  const placeholderText = () => props.placeholder ?? props.emptyLabel ?? "Select…";
  const showEmptyOption = () => props.emptyLabel !== undefined && trimmedQuery() === "";

  const filteredFlat = createMemo(() => {
    const q = trimmedQuery();
    if (!q) return flatOptions();
    return flatOptions().filter((opt) => matchesSelectOption(opt.label, opt.keywords, q));
  });

  const filteredGroups = createMemo(() =>
    groupList()
      .map((group) => ({
        label: group.label,
        options: group.options.filter((opt) =>
          matchesSelectOption(opt.label, opt.keywords, query()),
        ),
      }))
      .filter((group) => group.options.length > 0),
  );

  const visibleValues = createMemo(() => [
    ...(showEmptyOption() ? [EMPTY_VALUE] : []),
    ...filteredFlat()
      .filter((opt) => !opt.disabled)
      .map((opt) => opt.value),
    ...filteredGroups().flatMap((group) =>
      group.options.filter((opt) => !opt.disabled).map((opt) => opt.value),
    ),
  ]);

  const effectiveHighlighted = createMemo<string | null>(() => {
    const values = visibleValues();
    if (!values.length) return null;
    const current = highlightedValue();
    if (current !== null && values.includes(current)) return current;
    return values[0];
  });

  let prevHighlighted: string | null = null;
  const highlightedMap = createProjection<Record<string, boolean>>((draft) => {
    const next = effectiveHighlighted();
    if (prevHighlighted !== null && prevHighlighted !== next) delete draft[prevHighlighted];
    if (next !== null) draft[next] = true;
    prevHighlighted = next;
  }, {});

  const hasResults = () =>
    showEmptyOption() || filteredFlat().length > 0 || filteredGroups().length > 0;

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    setQuery("");
    if (next) {
      setHighlightedValue(props.value || (props.emptyLabel !== undefined ? EMPTY_VALUE : null));
    } else {
      setHighlightedValue(null);
    }
  };

  const selectValue = (val: string) => {
    props.onValueChange(val === EMPTY_VALUE ? "" : val);
    handleOpenChange(false);
  };

  const scrollOptionIntoView = (val: string) => {
    const container = listRef;
    if (!container) return;
    for (const el of container.querySelectorAll<HTMLElement>("[data-option-value]")) {
      if (el.dataset.optionValue === val) {
        el.scrollIntoView({ block: "nearest" });
        return;
      }
    }
  };

  const handleInputKeyDown = (e: KeyboardEvent) => {
    const values = visibleValues();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!values.length) return;
      const current = effectiveHighlighted();
      const idx = current === null ? -1 : values.indexOf(current);
      const next = values[(idx + 1) % values.length];
      setHighlightedValue(next);
      scrollOptionIntoView(next);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!values.length) return;
      const current = effectiveHighlighted();
      const idx = current === null ? 0 : values.indexOf(current);
      const next = values[(idx - 1 + values.length) % values.length];
      setHighlightedValue(next);
      scrollOptionIntoView(next);
      return;
    }
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      const target = effectiveHighlighted();
      if (target !== null) selectValue(target);
    }
  };

  const OptionRow = (rowProps: { option: SelectOptionItem }) => {
    const selected = () =>
      rowProps.option.value === EMPTY_VALUE
        ? props.value === ""
        : props.value === rowProps.option.value;
    const highlighted = () =>
      !rowProps.option.disabled && highlightedMap[rowProps.option.value] === true;

    return (
      <div
        role="option"
        data-option-value={rowProps.option.value}
        data-selected={selected() ? "" : undefined}
        data-highlighted={highlighted() ? "" : undefined}
        data-disabled={rowProps.option.disabled ? "" : undefined}
        aria-selected={selected() ? "true" : "false"}
        aria-disabled={rowProps.option.disabled ? "true" : undefined}
        class="st-select-item"
        onMouseDown={(e) => e.preventDefault()}
        onPointerMove={() => {
          if (!rowProps.option.disabled && highlightedValue() !== rowProps.option.value) {
            setHighlightedValue(rowProps.option.value);
          }
        }}
        onClick={() => {
          if (!rowProps.option.disabled) selectValue(rowProps.option.value);
        }}
      >
        <span class="st-select-item-label">
          <span>
            <HighlightedText text={rowProps.option.label} query={trimmedQuery()} />
          </span>
        </span>
        <Show when={selected()}>
          <span class="st-select-item-indicator" data-selected="" aria-hidden="true">
            <DefaultCheckIcon />
          </span>
        </Show>
      </div>
    );
  };

  return (
    <Popover open={open()} onOpenChange={handleOpenChange} modal={false}>
      <PopoverTrigger
        type="button"
        disabled={props.disabled}
        aria-label={props.ariaLabel}
        aria-controls={open() ? listId : undefined}
        data-placeholder={isPlaceholder() ? "" : undefined}
        class={["st-select-trigger st-focus-ring", props.class]}
      >
        <span
          class="st-select-value min-w-0 truncate"
          data-placeholder={isPlaceholder() ? "" : undefined}
        >
          {selectedLabel() || placeholderText()}
        </span>
        <DefaultChevronDownIcon />
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="start"
        sideOffset={6}
        initialFocus="[data-autofocus]"
        class={
          props.contentClass ??
          "st-select-content flex max-h-[min(20rem,var(--available-height,20rem))] w-[min(max(17.5rem,var(--anchor-width)),var(--available-width,calc(100vw-1rem)))] min-w-0 max-w-none flex-col gap-0 overflow-hidden p-0"
        }
      >
        <div class="flex shrink-0 items-center gap-2 border-b border-st-separator px-3 py-2 focus-within:border-st-accent">
          <Show when={props.searchIcon !== undefined} fallback={<DefaultSearchIcon />}>
            {props.searchIcon}
          </Show>
          <input
            data-autofocus=""
            form=""
            type="text"
            role="combobox"
            autocomplete="off"
            spellcheck="false"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls={listId}
            aria-label={props.searchPlaceholder ?? `Search ${props.ariaLabel ?? "options"}`}
            placeholder={props.searchPlaceholder ?? "Type keywords to filter…"}
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={handleInputKeyDown}
            class="min-w-0 flex-1 border-0 bg-transparent text-sm text-st-foreground placeholder:text-st-subtle-foreground focus-visible:outline-none"
          />
        </div>
        <Show when={!hasResults()}>
          <div role="status" class="px-3.5 py-6 text-center text-xs text-st-subtle-foreground">
            {props.emptyMessage ?? "No matching options"}
          </div>
        </Show>
        <Show when={hasResults()}>
          <div
            ref={(el) => {
              listRef = el;
            }}
            id={listId}
            role="listbox"
            aria-label={props.ariaLabel}
            class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1"
          >
            <Show when={showEmptyOption()}>
              <OptionRow option={{ value: EMPTY_VALUE, label: props.emptyLabel! }} />
            </Show>
            <For each={filteredFlat()} keyed={(opt) => opt.value}>
              {(opt) => <OptionRow option={opt()} />}
            </For>
            <For each={filteredGroups()} keyed={(g) => g.label}>
              {(group) => (
                <div role="group" aria-label={group().label}>
                  <div class="st-select-group-label">{group().label}</div>
                  <For each={group().options} keyed={(opt) => opt.value}>
                    {(opt) => <OptionRow option={opt()} />}
                  </For>
                </div>
              )}
            </For>
          </div>
        </Show>
      </PopoverContent>
    </Popover>
  );
}

function BasicSelect(props: SearchableSelectProps) {
  const flatOptions = createMemo<readonly SelectOptionItem[]>(() => props.options ?? []);
  const groupList = createMemo<readonly SelectOptionGroup[]>(() => props.groups ?? []);

  const allItems = createMemo<ListData<string>>(() => [
    ...(props.emptyLabel !== undefined ? [{ value: EMPTY_VALUE, label: props.emptyLabel }] : []),
    ...flatOptions().map((opt) => ({
      value: opt.value,
      label: opt.label,
      disabled: opt.disabled,
    })),
    ...groupList().flatMap((g) =>
      g.options.map((opt) => ({
        value: opt.value,
        label: opt.label,
        disabled: opt.disabled,
      })),
    ),
  ]);

  const resolvedValue = () => {
    if (props.value) return props.value;
    if (props.emptyLabel !== undefined) return EMPTY_VALUE;
    return null;
  };

  const placeholderText = () => props.placeholder ?? props.emptyLabel ?? "Select…";

  return (
    <Select
      items={allItems()}
      value={resolvedValue()}
      placeholder={placeholderText()}
      disabled={props.disabled}
      modal={false}
      onValueChange={(next) => {
        if (next === null) {
          props.onValueChange("");
        } else if (typeof next === "string") {
          props.onValueChange(next === EMPTY_VALUE ? "" : next);
        }
      }}
    >
      <SelectTrigger aria-label={props.ariaLabel} class={props.class}>
        <SelectValue class="min-w-0 truncate" placeholder={placeholderText()} />
      </SelectTrigger>
      <SelectContent
        side="bottom"
        align="start"
        sideOffset={6}
        class={props.contentClass ?? "max-h-72 overflow-y-auto"}
      >
        <Show when={props.emptyLabel !== undefined}>
          <SelectItem value={EMPTY_VALUE}>{props.emptyLabel}</SelectItem>
        </Show>
        <For each={flatOptions()} keyed={(opt) => opt.value}>
          {(opt) => (
            <SelectItem value={opt().value} disabled={opt().disabled}>
              {opt().label}
            </SelectItem>
          )}
        </For>
        <For each={groupList()} keyed={(g) => g.label}>
          {(group) => (
            <SelectGroup>
              <SelectGroupLabel>{group().label}</SelectGroupLabel>
              <For each={group().options} keyed={(opt) => opt.value}>
                {(opt) => (
                  <SelectItem value={opt().value} disabled={opt().disabled}>
                    {opt().label}
                  </SelectItem>
                )}
              </For>
            </SelectGroup>
          )}
        </For>
      </SelectContent>
    </Select>
  );
}

/** Adaptive grouped select with optional keyword search, highlight matching, and keyboard navigation. */
export function SearchableSelect(props: SearchableSelectProps) {
  return (
    <Show when={props.searchable} fallback={<BasicSelect {...props} />}>
      <SearchablePopoverSelect {...props} />
    </Show>
  );
}
