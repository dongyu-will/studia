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
import { composeRefs, liquidGlass } from "../../optics";
import { useStudia } from "../../provider";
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
  class?: string;
}

export function SelectLabel(props: SelectLabelProps) {
  const rest = omit(props, "class");
  return (
    <UiSelectLabel
      {...rest}
      class={() => (props.class ? `st-select-label ${props.class}` : "st-select-label")}
    />
  );
}

export interface SelectTriggerProps extends Omit<
  Parameters<typeof UiSelectTrigger>[0],
  "class" | "children"
> {
  hideIndicator?: boolean;
  class?: string;
  children?: JSX.Element | ((state: SelectTriggerState) => JSX.Element);
}

export function SelectTrigger(props: SelectTriggerProps) {
  const rest = omit(props, "hideIndicator", "class", "children");
  return (
    <UiSelectTrigger
      {...rest}
      class={() =>
        props.class
          ? `st-select-trigger st-focus-ring ${props.class}`
          : "st-select-trigger st-focus-ring"
      }
    >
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
  class?: string;
}

export function SelectValue(props: SelectValueProps) {
  const rest = omit(props, "class");
  return (
    <UiSelectValue
      {...rest}
      class={() => (props.class ? `st-select-value ${props.class}` : "st-select-value")}
    />
  );
}

export interface SelectContentProps extends Omit<
  Parameters<typeof UiSelectContent>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: SelectContentState) => JSX.Element);
}

export function SelectContent(props: SelectContentProps) {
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
    <UiSelectContent
      {...rest}
      ref={composeRefs(props.ref as ((el: HTMLDivElement) => void) | undefined, glassRef)}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class ? `st-select-content st-popover ${props.class}` : "st-select-content st-popover"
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
    </UiSelectContent>
  );
}

export interface SelectItemProps<T = string> extends Omit<
  Parameters<typeof UiSelectItem<T>>[0],
  "class" | "children"
> {
  hideIndicator?: boolean;
  class?: string;
  children?: JSX.Element | ((state: SelectItemState) => JSX.Element);
}

export function SelectItem<T = string>(props: SelectItemProps<T>) {
  const rest = omit(props, "hideIndicator", "class", "children");
  return (
    <UiSelectItem
      {...rest}
      class={() => (props.class ? `st-select-item ${props.class}` : "st-select-item")}
    >
      {(state) => (
        <>
          <span>
            {typeof props.children === "function" ? props.children(state) : props.children}
          </span>
          <Show when={!props.hideIndicator}>
            <UiSelectItemIndicator>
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
  class?: string;
}

export function SelectGroupLabel(props: SelectGroupLabelProps) {
  const rest = omit(props, "class");
  return (
    <UiSelectGroupLabel
      {...rest}
      class={() => (props.class ? `st-select-group-label ${props.class}` : "st-select-group-label")}
    />
  );
}

export interface SelectSeparatorProps extends Omit<
  Parameters<typeof UiSelectSeparator>[0],
  "class"
> {
  class?: string;
}

export function SelectSeparator(props: SelectSeparatorProps) {
  const rest = omit(props, "class");
  return (
    <UiSelectSeparator
      {...rest}
      class={() => (props.class ? `st-select-separator ${props.class}` : "st-select-separator")}
    />
  );
}

export {
  createSelectController,
  resolveSelectPresentation,
  UiSelectClear as SelectClear,
  UiSelectGroup as SelectGroup,
  type ListData,
  type SelectContentState,
  type SelectController,
  type SelectItemState,
  type SelectPresentation,
  type SelectTriggerState,
  type SelectValueChangeReason,
};
