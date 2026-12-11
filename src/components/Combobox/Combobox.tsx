import {
  Combobox as UiCombobox,
  ComboboxArrow as UiComboboxArrow,
  ComboboxChip as UiComboboxChip,
  ComboboxChipRemove as UiComboboxChipRemove,
  ComboboxChips as UiComboboxChips,
  ComboboxChipsOverflow as UiComboboxChipsOverflow,
  ComboboxClear as UiComboboxClear,
  ComboboxContent as UiComboboxContent,
  ComboboxCreate as UiComboboxCreate,
  ComboboxEmpty as UiComboboxEmpty,
  ComboboxGroup as UiComboboxGroup,
  ComboboxGroupLabel as UiComboboxGroupLabel,
  ComboboxInput as UiComboboxInput,
  ComboboxItem as UiComboboxItem,
  ComboboxItemIcon as UiComboboxItemIcon,
  ComboboxItemIndicator as UiComboboxItemIndicator,
  ComboboxItems as UiComboboxItems,
  ComboboxItemText as UiComboboxItemText,
  ComboboxLabel as UiComboboxLabel,
  ComboboxList as UiComboboxList,
  ComboboxSelectAll as UiComboboxSelectAll,
  ComboboxSeparator as UiComboboxSeparator,
  ComboboxStatus as UiComboboxStatus,
  ComboboxTrigger as UiComboboxTrigger,
  ComboboxValue as UiComboboxValue,
  ComboboxValueIcon as UiComboboxValueIcon,
  createComboboxController,
  type ComboboxArrowState,
  type ComboboxChangeOptions,
  type ComboboxChipState,
  type ComboboxChipsOverflowState,
  type ComboboxClearState,
  type ComboboxContentState,
  type ComboboxController,
  type ComboboxCreateState,
  type ComboboxDismissReason,
  type ComboboxEmptyState,
  type ComboboxInputState,
  type ComboboxItemIconState,
  type ComboboxItemIndicatorState,
  type ComboboxItemState,
  type ComboboxItemTextState,
  type ComboboxOpenChangeReason,
  type ComboboxOptions,
  type ComboboxProps as UiComboboxProps,
  type ComboboxQueryChangeReason,
  type ComboboxSelectAllState,
  type ComboboxStatusState,
  type ComboboxTriggerState,
  type ComboboxValueChangeReason,
  type ComboboxValueData,
  type ComboboxValueState,
  type ListData as ComboboxListData,
  type ListFilter as ComboboxListFilter,
  type MatchSegment,
} from "@ui-sdk/solid/combobox";
import type { JSX } from "@solidjs/web";
import { createMemo, omit, Show } from "solid-js";
import { composeRefs, liquidGlass } from "../../optics";
import { useStudia } from "../../provider";
import { resolveSelectPresentation } from "../Select/presentation";

function ChevronDownIcon() {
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

function CheckIcon() {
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

function ClearIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.75em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export type ComboboxProps<
  T = string,
  Multiple extends boolean | undefined = false,
> = UiComboboxProps<T, Multiple>;

export function Combobox<T = string, Multiple extends boolean | undefined = false>(
  props: ComboboxProps<T, Multiple>,
) {
  const studia = useStudia();
  const resolvedPresentation = createMemo(() =>
    resolveSelectPresentation(props.presentation, studia.platform()),
  );

  return <UiCombobox<T, Multiple> {...props} presentation={resolvedPresentation()} />;
}

export interface ComboboxLabelProps extends Omit<Parameters<typeof UiComboboxLabel>[0], "class"> {
  class?: string;
}

export function ComboboxLabel(props: ComboboxLabelProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxLabel
      {...rest}
      class={() => (props.class ? `st-select-label ${props.class}` : "st-select-label")}
    />
  );
}

export interface ComboboxInputProps extends Omit<Parameters<typeof UiComboboxInput>[0], "class"> {
  invalid?: boolean;
  class?: string;
}

export function ComboboxInput(props: ComboboxInputProps) {
  const rest = omit(props, "invalid", "class");

  return (
    <UiComboboxInput
      {...rest}
      data-invalid={props.invalid ? "" : undefined}
      class={() =>
        props.class ? `st-combobox-input st-input ${props.class}` : "st-combobox-input st-input"
      }
    />
  );
}

export interface ComboboxTriggerProps extends Omit<
  Parameters<typeof UiComboboxTrigger>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: ComboboxTriggerState) => JSX.Element);
}

export function ComboboxTrigger(props: ComboboxTriggerProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiComboboxTrigger
      {...rest}
      aria-label={props["aria-label"] ?? "Toggle options"}
      class={() =>
        props.class
          ? `st-combobox-trigger st-focus-ring ${props.class}`
          : "st-combobox-trigger st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <ChevronDownIcon />
        </Show>
      )}
    </UiComboboxTrigger>
  );
}

export interface ComboboxClearProps extends Omit<
  Parameters<typeof UiComboboxClear>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: ComboboxClearState) => JSX.Element);
}

export function ComboboxClear(props: ComboboxClearProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiComboboxClear
      {...rest}
      aria-label={props["aria-label"] ?? "Clear selection"}
      class={() =>
        props.class
          ? `st-input-clear st-combobox-clear st-focus-ring ${props.class}`
          : "st-input-clear st-combobox-clear st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <ClearIcon />
        </Show>
      )}
    </UiComboboxClear>
  );
}

export interface ComboboxContentProps extends Omit<
  Parameters<typeof UiComboboxContent>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: ComboboxContentState) => JSX.Element);
}

export function ComboboxContent(props: ComboboxContentProps) {
  const studia = useStudia();
  const glassRef = liquidGlass({
    get enabled() {
      return studia.material() === "expressive";
    },
    bezelWidth: 16,
    strength: 0.9,
    blur: 2.0,
    dispersion: 0.06,
    get radius() {
      return studia.platform() === "mobile" ? 26 : 18;
    },
  });
  const rest = omit(props, "class", "children", "ref");

  return (
    <UiComboboxContent
      {...rest}
      ref={composeRefs(props.ref as ((el: HTMLDivElement) => void) | undefined, glassRef)}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class
          ? `st-select-content st-combobox-content st-popover ${props.class}`
          : "st-select-content st-combobox-content st-popover"
      }
    >
      {(state) => (
        <>
          <Show when={state.presentation === "sheet"}>
            <div aria-hidden="true" class="st-select-sheet-handle" />
          </Show>
          {typeof props.children === "function" ? props.children(state) : props.children}
        </>
      )}
    </UiComboboxContent>
  );
}

export interface ComboboxListProps extends Omit<Parameters<typeof UiComboboxList>[0], "class"> {
  class?: string;
}

export function ComboboxList(props: ComboboxListProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxList
      {...rest}
      class={() => (props.class ? `st-combobox-list ${props.class}` : "st-combobox-list")}
    />
  );
}

export interface ComboboxItemProps<T = string> extends Omit<
  Parameters<typeof UiComboboxItem<T>>[0],
  "class" | "children"
> {
  hideIndicator?: boolean;
  class?: string;
  children?: JSX.Element | ((state: ComboboxItemState) => JSX.Element);
}

export function ComboboxItem<T = string>(props: ComboboxItemProps<T>) {
  const rest = omit(props, "hideIndicator", "class", "children");

  return (
    <UiComboboxItem
      {...rest}
      class={() => (props.class ? `st-select-item ${props.class}` : "st-select-item")}
    >
      {(state) => (
        <>
          <span class="min-w-0 flex-1 truncate">
            {typeof props.children === "function" ? props.children(state) : props.children}
          </span>
          <Show when={!props.hideIndicator}>
            <UiComboboxItemIndicator class="inline-flex shrink-0 text-st-accent-text">
              <CheckIcon />
            </UiComboboxItemIndicator>
          </Show>
        </>
      )}
    </UiComboboxItem>
  );
}

export interface ComboboxItemTextProps extends Omit<
  Parameters<typeof UiComboboxItemText>[0],
  "class"
> {
  class?: string;
}

export function ComboboxItemText(props: ComboboxItemTextProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxItemText
      {...rest}
      class={() => (props.class ? `st-combobox-item-text ${props.class}` : "st-combobox-item-text")}
    />
  );
}

export interface ComboboxSelectAllProps extends Omit<
  Parameters<typeof UiComboboxSelectAll>[0],
  "class"
> {
  class?: string;
}

export function ComboboxSelectAll(props: ComboboxSelectAllProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxSelectAll
      {...rest}
      class={() =>
        props.class
          ? `st-select-item st-combobox-select-all ${props.class}`
          : "st-select-item st-combobox-select-all"
      }
    />
  );
}

export interface ComboboxCreateProps extends Omit<Parameters<typeof UiComboboxCreate>[0], "class"> {
  class?: string;
}

export function ComboboxCreate(props: ComboboxCreateProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxCreate
      {...rest}
      class={() =>
        props.class
          ? `st-select-item st-combobox-create ${props.class}`
          : "st-select-item st-combobox-create"
      }
    />
  );
}

export interface ComboboxEmptyProps extends Omit<Parameters<typeof UiComboboxEmpty>[0], "class"> {
  class?: string;
}

export function ComboboxEmpty(props: ComboboxEmptyProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxEmpty
      {...rest}
      class={() => (props.class ? `st-combobox-empty ${props.class}` : "st-combobox-empty")}
    />
  );
}

export interface ComboboxStatusProps extends Omit<Parameters<typeof UiComboboxStatus>[0], "class"> {
  class?: string;
}

export function ComboboxStatus(props: ComboboxStatusProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxStatus
      {...rest}
      class={() => (props.class ? `st-combobox-status ${props.class}` : "st-combobox-status")}
    />
  );
}

export interface ComboboxGroupLabelProps extends Omit<
  Parameters<typeof UiComboboxGroupLabel>[0],
  "class"
> {
  class?: string;
}

export function ComboboxGroupLabel(props: ComboboxGroupLabelProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxGroupLabel
      {...rest}
      class={() => (props.class ? `st-select-group-label ${props.class}` : "st-select-group-label")}
    />
  );
}

export interface ComboboxSeparatorProps extends Omit<
  Parameters<typeof UiComboboxSeparator>[0],
  "class"
> {
  class?: string;
}

export function ComboboxSeparator(props: ComboboxSeparatorProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxSeparator
      {...rest}
      class={() => (props.class ? `st-select-separator ${props.class}` : "st-select-separator")}
    />
  );
}

export interface ComboboxChipsProps extends Omit<Parameters<typeof UiComboboxChips>[0], "class"> {
  class?: string;
}

export function ComboboxChips(props: ComboboxChipsProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxChips
      {...rest}
      class={() => (props.class ? `st-combobox-chips ${props.class}` : "st-combobox-chips")}
    />
  );
}

export type ComboboxChipProps<T = string> = Omit<
  Parameters<typeof UiComboboxChip<T>>[0],
  "class"
> & {
  class?: string;
};

export function ComboboxChip<T = string>(props: ComboboxChipProps<T>) {
  const rest = omit(props, "class");

  return (
    <UiComboboxChip
      {...rest}
      class={() => (props.class ? `st-combobox-chip ${props.class}` : "st-combobox-chip")}
    />
  );
}

export interface ComboboxChipRemoveProps extends Omit<
  Parameters<typeof UiComboboxChipRemove>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: ComboboxClearState) => JSX.Element);
}

export function ComboboxChipRemove(props: ComboboxChipRemoveProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiComboboxChipRemove
      {...rest}
      aria-label={props["aria-label"] ?? "Remove item"}
      class={() =>
        props.class
          ? `st-combobox-chip-remove st-focus-ring ${props.class}`
          : "st-combobox-chip-remove st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <ClearIcon />
        </Show>
      )}
    </UiComboboxChipRemove>
  );
}

export interface ComboboxChipsOverflowProps extends Omit<
  Parameters<typeof UiComboboxChipsOverflow>[0],
  "class"
> {
  class?: string;
}

export function ComboboxChipsOverflow(props: ComboboxChipsOverflowProps) {
  const rest = omit(props, "class");

  return (
    <UiComboboxChipsOverflow
      {...rest}
      class={() =>
        props.class ? `st-combobox-chips-overflow ${props.class}` : "st-combobox-chips-overflow"
      }
    />
  );
}

export {
  createComboboxController,
  UiComboboxArrow as ComboboxArrow,
  UiComboboxGroup as ComboboxGroup,
  UiComboboxItemIcon as ComboboxItemIcon,
  UiComboboxItemIndicator as ComboboxItemIndicator,
  UiComboboxItems as ComboboxItems,
  UiComboboxValue as ComboboxValue,
  UiComboboxValueIcon as ComboboxValueIcon,
  type ComboboxArrowState,
  type ComboboxChangeOptions,
  type ComboboxChipState,
  type ComboboxChipsOverflowState,
  type ComboboxClearState,
  type ComboboxContentState,
  type ComboboxController,
  type ComboboxCreateState,
  type ComboboxDismissReason,
  type ComboboxEmptyState,
  type ComboboxInputState,
  type ComboboxItemIconState,
  type ComboboxItemIndicatorState,
  type ComboboxItemState,
  type ComboboxItemTextState,
  type ComboboxListData,
  type ComboboxListFilter,
  type ComboboxOpenChangeReason,
  type ComboboxOptions,
  type ComboboxQueryChangeReason,
  type ComboboxSelectAllState,
  type ComboboxStatusState,
  type ComboboxTriggerState,
  type ComboboxValueChangeReason,
  type ComboboxValueData,
  type ComboboxValueState,
  type MatchSegment,
};
