import type { JSX } from "@solidjs/web";
import { Checkbox, CheckboxIndicator } from "@ui-sdk/solid/checkbox";
import { createMemo, createSignal, Show } from "solid-js";
import { Button } from "../Button/Button";

export interface ScopedSelectionController {
  selectedIds: () => string[];
  selectedSet: () => Set<string>;
  count: () => number;
  allSelected: () => boolean;
  headerChecked: () => boolean | "indeterminate";
  has: (id: string) => boolean;
  toggle: (id: string, checked?: boolean) => void;
  toggleAll: (checked?: boolean) => void;
  clear: () => void;
}

/** Reactive multi-selection state automatically scoped to the currently visible/filtered item IDs. */
export function createScopedSelection(
  filteredIds: () => readonly string[],
): ScopedSelectionController {
  const [rawSelected, setRawSelected] = createSignal<ReadonlySet<string>>(new Set());
  const selectedIds = createMemo(() => {
    const selected = rawSelected();
    if (selected.size === 0) return [] as string[];
    return filteredIds().filter((id) => selected.has(id));
  });
  const selectedSet = createMemo(() => new Set(selectedIds()));
  const count = () => selectedIds().length;
  const allSelected = createMemo(() => {
    const total = filteredIds().length;
    return total > 0 && selectedIds().length === total;
  });
  const headerChecked = (): boolean | "indeterminate" =>
    count() === 0 ? false : allSelected() ? true : "indeterminate";

  function has(id: string): boolean {
    return selectedSet().has(id);
  }

  function toggle(id: string, checked?: boolean) {
    setRawSelected((old) => {
      const next = new Set(old);
      const shouldAdd = checked ?? !next.has(id);
      if (shouldAdd) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleAll(checked?: boolean) {
    const shouldSelectAll = checked ?? !allSelected();
    setRawSelected(shouldSelectAll ? new Set(filteredIds()) : new Set<string>());
  }

  function clear() {
    setRawSelected((old) => (old.size === 0 ? old : new Set<string>()));
  }

  return {
    selectedIds,
    selectedSet,
    count,
    allSelected,
    headerChecked,
    has,
    toggle,
    toggleAll,
    clear,
  };
}

export interface SelectableListHeaderProps {
  ref?: (el: HTMLDivElement) => void;
  checked: boolean | "indeterminate";
  selectedCount: number;
  selectAllLabel: string;
  onToggleAll: (checked: boolean) => void;
  onClear: () => void;
  title: JSX.Element;
  columns?: JSX.Element;
  bulkActions?: JSX.Element;
  formatSelectedCount?: (count: number) => JSX.Element;
  clearLabel?: string;
  style?: JSX.CSSProperties;
  class?: JSX.ClassValue;
}

/** List header bar featuring a tri-state select-all checkbox and contextual bulk action slot. */
export function SelectableListHeader(props: SelectableListHeaderProps) {
  return (
    <div
      ref={props.ref}
      data-selectable-header=""
      data-selecting={props.selectedCount > 0 ? "true" : undefined}
      style={props.style}
      class={[
        "flex min-h-11 shrink-0 items-center gap-3 border-b border-st-separator py-1.5 text-xs font-medium transition-colors",
        props.selectedCount > 0
          ? "bg-st-accent-bg text-st-foreground"
          : "bg-st-surface text-st-subtle-foreground",
        props.class,
      ]}
    >
      <Checkbox
        checked={props.checked}
        aria-label={props.selectAllLabel}
        onCheckedChange={(checked) => props.onToggleAll(checked === true)}
        class={[
          "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded border p-0 transition-colors",
          props.checked
            ? "border-st-accent bg-st-accent text-st-on-accent"
            : "border-st-border-strong bg-st-surface",
        ]}
      >
        <CheckboxIndicator class="flex items-center justify-center">
          <Show
            when={props.checked === "indeterminate"}
            fallback={
              <Show when={props.checked === true}>
                <svg
                  aria-hidden="true"
                  class="size-3"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M2.5 6.2 4.8 8.5 9.5 3.5" />
                </svg>
              </Show>
            }
          >
            <svg
              aria-hidden="true"
              class="size-3"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            >
              <path d="M2.5 6h7" />
            </svg>
          </Show>
        </CheckboxIndicator>
      </Checkbox>
      <Show
        when={props.selectedCount > 0}
        fallback={
          <>
            <div class="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-0.5">
              {props.title}
            </div>
            {props.columns}
          </>
        }
      >
        <div class="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-st-foreground tabular-nums">
              {props.formatSelectedCount
                ? props.formatSelectedCount(props.selectedCount)
                : `${props.selectedCount} selected`}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => props.onClear()}
              class="h-7 px-2 text-xs text-st-muted [@media(hover:hover)]:hover:text-st-foreground"
            >
              {props.clearLabel ?? "Clear"}
            </Button>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">{props.bulkActions}</div>
        </div>
      </Show>
    </div>
  );
}
