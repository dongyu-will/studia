import {
  createSelectController,
  Select as UiSelect,
  SelectClear as UiSelectClear,
  SelectContent as UiSelectContent,
  SelectGroup as UiSelectGroup,
  SelectGroupLabel as UiSelectGroupLabel,
  SelectItem as UiSelectItem,
  SelectItemIndicator as UiSelectItemIndicator,
  SelectLabel as UiSelectLabel,
  SelectList as UiSelectList,
  SelectSeparator as UiSelectSeparator,
  SelectTrigger as UiSelectTrigger,
  SelectValue as UiSelectValue,
  type ListData,
  type SelectContentState,
  type SelectController,
  type SelectItemState,
  type SelectProps as UiSelectProps,
  type SelectTriggerState,
  type SelectValueChangeReason,
} from "@ui-sdk/solid/select";
import type { JSX } from "@solidjs/web";
import { createMemo, omit, Show } from "solid-js";
import { forwardComposedRef } from "../../internal/compose";
import { liquidGlass } from "../../optics";
import { useOptionalStudia, useStudia } from "../../provider";
import { resolveSelectPresentation, type SelectPresentation } from "./presentation";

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

export type SelectProps<T = string, Multiple extends boolean | undefined = false> = UiSelectProps<
  T,
  Multiple
>;

export function Select<T = string, Multiple extends boolean | undefined = false>(
  props: SelectProps<T, Multiple>,
) {
  const studia = useStudia();

  const resolvedPresentation = createMemo(() =>
    resolveSelectPresentation(props.presentation, studia.platform()),
  );

  return <UiSelect<T, Multiple> {...props} presentation={resolvedPresentation()} />;
}

export interface SelectLabelProps extends Omit<Parameters<typeof UiSelectLabel>[0], "class"> {
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

export function SelectLabel(props: SelectLabelProps) {
  const rest = omit(props, "class");
  return <UiSelectLabel {...rest} class={["st-select-label", props.class]} />;
}

export interface SelectTriggerProps extends Omit<
  Parameters<typeof UiSelectTrigger>[0],
  "class" | "children"
> {
  hideIndicator?: boolean;
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
  children?: JSX.Element | ((state: SelectTriggerState) => JSX.Element);
}

export function SelectTrigger(props: SelectTriggerProps) {
  const rest = omit(props, "hideIndicator", "class", "children");
  return (
    <UiSelectTrigger {...rest} class={["st-select-trigger st-focus-ring", props.class]}>
      {(state) => (
        <>
          {typeof props.children === "function" ? props.children(state) : props.children}
          <Show when={!props.hideIndicator}>
            <ChevronDownIcon />
          </Show>
        </>
      )}
    </UiSelectTrigger>
  );
}

export interface SelectValueProps extends Omit<Parameters<typeof UiSelectValue>[0], "class"> {
  class?: JSX.HTMLAttributes<HTMLSpanElement>["class"];
}

export function SelectValue(props: SelectValueProps) {
  const rest = omit(props, "class");
  return <UiSelectValue {...rest} class={["st-select-value", props.class]} />;
}

export interface SelectContentProps extends Omit<
  Parameters<typeof UiSelectContent>[0],
  "class" | "children"
> {
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
  children?: JSX.Element | ((state: SelectContentState) => JSX.Element);
}

export function SelectContent(props: SelectContentProps) {
  const studia = useOptionalStudia();
  const platform = () => studia?.platform() ?? "desktop";
  const glassRef = liquidGlass({
    get enabled() {
      return platform() === "mobile";
    },
    bezelWidth: 16,
    strength: 0.9,
    blur: 2.0,
    dispersion: 0.06,
    get radius() {
      return platform() === "mobile" ? 26 : 18;
    },
  });
  const rest = omit(props, "class", "children", "ref");

  return (
    <UiSelectContent
      {...rest}
      {...studia?.scopeAttrs()}
      ref={forwardComposedRef(() => props.ref as JSX.Ref<HTMLDivElement> | undefined, glassRef)}
      class={["st-select-content st-popover", props.class]}
    >
      {(state) => (
        <>
          <Show when={state.presentation === "sheet"}>
            <div aria-hidden="true" class="st-select-sheet-handle" />
          </Show>
          {typeof props.children === "function" ? props.children(state) : props.children}
        </>
      )}
    </UiSelectContent>
  );
}

export interface SelectItemProps<T = string> extends Omit<
  Parameters<typeof UiSelectItem<T>>[0],
  "class" | "children"
> {
  hideIndicator?: boolean;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
  children?: JSX.Element | ((state: SelectItemState) => JSX.Element);
}

export function SelectItem<T = string>(props: SelectItemProps<T>) {
  const rest = omit(props, "hideIndicator", "class", "children");
  return (
    <UiSelectItem {...rest} class={["st-select-item", props.class]}>
      {(state) => (
        <>
          <span class="st-select-item-label">
            {typeof props.children === "function" ? props.children(state) : props.children}
          </span>
          <Show when={!props.hideIndicator}>
            <UiSelectItemIndicator class="st-select-item-indicator">
              <CheckIcon />
            </UiSelectItemIndicator>
          </Show>
        </>
      )}
    </UiSelectItem>
  );
}

export interface SelectGroupLabelProps extends Omit<
  Parameters<typeof UiSelectGroupLabel>[0],
  "class"
> {
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

export function SelectGroupLabel(props: SelectGroupLabelProps) {
  const rest = omit(props, "class");
  return <UiSelectGroupLabel {...rest} class={["st-select-group-label", props.class]} />;
}

export interface SelectSeparatorProps extends Omit<
  Parameters<typeof UiSelectSeparator>[0],
  "class"
> {
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

export function SelectSeparator(props: SelectSeparatorProps) {
  const rest = omit(props, "class");
  return <UiSelectSeparator {...rest} class={["st-select-separator", props.class]} />;
}

export {
  matchesSelectOption,
  SearchableSelect,
  type SearchableSelectProps,
  type SelectOptionGroup,
  type SelectOptionItem,
} from "./SearchableSelect";
export {
  createSelectController,
  resolveSelectPresentation,
  UiSelectClear as SelectClear,
  UiSelectGroup as SelectGroup,
  UiSelectList as SelectList,
  type ListData,
  type SelectContentState,
  type SelectController,
  type SelectItemState,
  type SelectPresentation,
  type SelectTriggerState,
  type SelectValueChangeReason,
};
