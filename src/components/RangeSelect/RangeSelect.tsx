import { createMemo, For, Show } from "solid-js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../Select/Select";

export interface RangeSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RangeSelectProps {
  options: readonly RangeSelectOption[];
  from: string | null;
  to: string | null;
  onFromChange: (value: string | null) => void;
  onToChange: (value: string | null) => void;
  fromPlaceholder?: string;
  toPlaceholder?: string;
  emptyLabel?: string;
  fromEmptyLabel?: string;
  toEmptyLabel?: string;
  fromAriaLabel?: string;
  toAriaLabel?: string;
  separator?: string;
  modal?: boolean;
  disabled?: boolean;
  class?: string;
}

const NONE_VALUE = "__st_range_none__";

export function RangeSelect(props: RangeSelectProps) {
  const fromItems = createMemo<RangeSelectOption[]>(() => [
    {
      value: NONE_VALUE,
      label: props.fromEmptyLabel ?? props.emptyLabel ?? props.fromPlaceholder ?? "From",
    },
    ...props.options,
  ]);

  const toItems = createMemo<RangeSelectOption[]>(() => [
    {
      value: NONE_VALUE,
      label: props.toEmptyLabel ?? props.emptyLabel ?? props.toPlaceholder ?? "To",
    },
    ...props.options,
  ]);

  return (
    <div
      data-slot="range-select"
      data-disabled={props.disabled ? "" : undefined}
      class={props.class ? `st-range-select ${props.class}` : "st-range-select"}
    >
      <Select
        items={fromItems()}
        value={props.from ?? NONE_VALUE}
        modal={props.modal ?? false}
        disabled={props.disabled}
        onValueChange={(next) => {
          props.onFromChange(next && next !== NONE_VALUE ? next : null);
        }}
      >
        <SelectTrigger
          aria-label={props.fromAriaLabel ?? "Range start"}
          class="st-range-select-trigger"
        >
          <SelectValue placeholder={props.fromPlaceholder ?? "From"} />
        </SelectTrigger>
        <SelectContent side="bottom" align="start" sideOffset={6} class="st-range-select-content">
          <For each={fromItems()}>
            {(opt) => (
              <SelectItem value={opt.value} disabled={opt.disabled} class="st-range-select-item">
                {opt.label}
              </SelectItem>
            )}
          </For>
        </SelectContent>
      </Select>

      <Show when={props.separator !== ""}>
        <span class="st-range-select-separator" aria-hidden="true">
          {props.separator ?? "–"}
        </span>
      </Show>

      <Select
        items={toItems()}
        value={props.to ?? NONE_VALUE}
        modal={props.modal ?? false}
        disabled={props.disabled}
        onValueChange={(next) => {
          props.onToChange(next && next !== NONE_VALUE ? next : null);
        }}
      >
        <SelectTrigger
          aria-label={props.toAriaLabel ?? "Range end"}
          class="st-range-select-trigger"
        >
          <SelectValue placeholder={props.toPlaceholder ?? "To"} />
        </SelectTrigger>
        <SelectContent side="bottom" align="start" sideOffset={6} class="st-range-select-content">
          <For each={toItems()}>
            {(opt) => (
              <SelectItem value={opt.value} disabled={opt.disabled} class="st-range-select-item">
                {opt.label}
              </SelectItem>
            )}
          </For>
        </SelectContent>
      </Select>
    </div>
  );
}
