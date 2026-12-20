import { NumberInput, NumberInputControl, NumberInputGroup } from "@ui-sdk/solid/number-input";
import { createSignal, For, Show } from "solid-js";
import { Toggle, ToggleGroup } from "../Toggle/Toggle";

export type GroupPickerPreset = number | "all";
export type GroupPickerValue = number | "all";

export interface GroupPickerProps {
  presets?: readonly GroupPickerPreset[];
  value: GroupPickerValue;
  onValueChange: (next: GroupPickerValue) => void;
  label?: string;
  ariaLabel?: string;
  allLabel?: string;
  customLabel?: string;
  customPrefix?: string;
  customSuffix?: string;
  customPlaceholder?: string;
  customAriaLabel?: string;
  formatPreset?: (value: number) => string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  class?: string;
}

const DEFAULT_PRESETS: readonly GroupPickerPreset[] = [5, 10, 20, "all"];

export function GroupPicker(props: GroupPickerProps) {
  const [editing, setEditing] = createSignal<GroupPickerValue | undefined>(undefined);
  const presets = () => props.presets ?? DEFAULT_PRESETS;
  const choices = () => [...presets().map(String), "custom"] as const;
  const isCustom = () =>
    editing() === props.value || !presets().some((preset) => preset === props.value);
  const numberValue = () => (props.value === "all" ? null : props.value);
  const minValue = () => props.min ?? 1;
  const stepValue = () => props.step ?? 1;

  const formatChoice = (choice: string) => {
    if (choice === "all") return props.allLabel ?? "All";
    if (choice === "custom") return props.customLabel ?? "Custom";
    const num = Number(choice);
    return props.formatPreset ? props.formatPreset(num) : String(num);
  };

  return (
    <div
      data-slot="group-picker"
      data-disabled={props.disabled ? "" : undefined}
      class={props.class ? `st-group-picker ${props.class}` : "st-group-picker"}
    >
      <Show when={props.label !== undefined}>
        <span class="st-group-picker-label">{props.label}</span>
      </Show>
      <ToggleGroup
        aria-label={props.ariaLabel ?? props.label ?? "Group size"}
        deselectable={false}
        disabled={props.disabled}
        value={[isCustom() ? "custom" : String(props.value)]}
        onValueChange={([next]) => {
          if (!next) return;
          if (next === "custom") {
            setEditing(props.value);
            return;
          }
          setEditing(undefined);
          props.onValueChange(next === "all" ? "all" : Number(next));
        }}
        class="st-group-picker-choices"
      >
        <For each={choices()}>
          {(choice) => (
            <Toggle value={choice} class="st-group-picker-item">
              {formatChoice(choice)}
            </Toggle>
          )}
        </For>
      </ToggleGroup>
      <Show when={isCustom()}>
        <div class="st-group-picker-custom">
          <Show when={props.customPrefix !== undefined}>
            <span>{props.customPrefix}</span>
          </Show>
          <NumberInput
            min={minValue()}
            max={props.max}
            step={stepValue()}
            disabled={props.disabled}
            value={numberValue()}
            onValueChange={(next) => {
              if (next === null || !Number.isSafeInteger(next) || next < minValue()) return;
              if (props.max !== undefined && next > props.max) return;
              setEditing(next);
              props.onValueChange(next);
            }}
            class="st-group-picker-number"
          >
            <NumberInputGroup class="st-group-picker-number-group">
              <NumberInputControl
                aria-label={props.customAriaLabel ?? `Custom ${props.label ?? "group size"}`}
                inputmode="numeric"
                placeholder={props.customPlaceholder ?? "Enter count"}
                class="st-group-picker-number-control"
              />
            </NumberInputGroup>
          </NumberInput>
          <Show when={props.customSuffix !== undefined}>
            <span>{props.customSuffix}</span>
          </Show>
        </div>
      </Show>
    </div>
  );
}
