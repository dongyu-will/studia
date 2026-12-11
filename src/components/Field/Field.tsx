import {
  Field as UiField,
  FieldControl as UiFieldControl,
  FieldDescription as UiFieldDescription,
  FieldError as UiFieldError,
  FieldGroup as UiFieldGroup,
  FieldLabel as UiFieldLabel,
  FieldLegend as UiFieldLegend,
  FieldSet as UiFieldSet,
  useFieldControl,
  type FieldApi,
  type FieldDescriptionState,
  type FieldErrorProps as UiFieldErrorProps,
  type FieldErrorState,
  type FieldOptions,
  type FieldSetOptions,
  type FieldSetState,
  type FieldState,
  type ValidityKey,
} from "@ui-sdk/solid/field";
import { omit } from "solid-js";

export type FieldOrientation = "vertical" | "horizontal";

export interface FieldProps extends Omit<Parameters<typeof UiField>[0], "class"> {
  orientation?: FieldOrientation;
  class?: string;
}

export function Field(props: FieldProps) {
  const rest = omit(props, "orientation", "class");

  return (
    <UiField
      {...rest}
      data-orientation={props.orientation ?? "vertical"}
      class={() => (props.class ? `st-field ${props.class}` : "st-field")}
    />
  );
}

export interface FieldLabelProps extends Omit<Parameters<typeof UiFieldLabel>[0], "class"> {
  requiredMark?: boolean;
  class?: string;
}

export function FieldLabel(props: FieldLabelProps) {
  const rest = omit(props, "requiredMark", "class");

  return (
    <UiFieldLabel
      {...rest}
      data-required-mark={props.requiredMark ? "true" : undefined}
      class={() => (props.class ? `st-field-label ${props.class}` : "st-field-label")}
    />
  );
}

export interface FieldDescriptionProps extends Omit<
  Parameters<typeof UiFieldDescription>[0],
  "class"
> {
  class?: string;
}

export function FieldDescription(props: FieldDescriptionProps) {
  const rest = omit(props, "class");

  return (
    <UiFieldDescription
      {...rest}
      class={() => (props.class ? `st-field-description ${props.class}` : "st-field-description")}
    />
  );
}

export interface FieldErrorProps extends Omit<Parameters<typeof UiFieldError>[0], "class"> {
  class?: string;
}

export function FieldError(props: FieldErrorProps) {
  const rest = omit(props, "class");

  return (
    <UiFieldError
      {...rest}
      class={() => (props.class ? `st-field-error ${props.class}` : "st-field-error")}
    />
  );
}

export interface FieldControlProps extends Omit<Parameters<typeof UiFieldControl>[0], "class"> {
  class?: string;
}

export function FieldControl(props: FieldControlProps) {
  const rest = omit(props, "class");

  return (
    <UiFieldControl
      {...rest}
      class={() =>
        props.class ? `st-field-control st-input ${props.class}` : "st-field-control st-input"
      }
    />
  );
}

export interface FieldSetProps extends Omit<Parameters<typeof UiFieldSet>[0], "class"> {
  class?: string;
}

export function FieldSet(props: FieldSetProps) {
  const rest = omit(props, "class");

  return (
    <UiFieldSet
      {...rest}
      class={() => (props.class ? `st-fieldset ${props.class}` : "st-fieldset")}
    />
  );
}

export interface FieldLegendProps extends Omit<Parameters<typeof UiFieldLegend>[0], "class"> {
  class?: string;
}

export function FieldLegend(props: FieldLegendProps) {
  const rest = omit(props, "class");

  return (
    <UiFieldLegend
      {...rest}
      class={() => (props.class ? `st-field-legend ${props.class}` : "st-field-legend")}
    />
  );
}

export interface FieldGroupProps extends Omit<Parameters<typeof UiFieldGroup>[0], "class"> {
  class?: string;
}

export function FieldGroup(props: FieldGroupProps) {
  const rest = omit(props, "class");

  return (
    <UiFieldGroup
      {...rest}
      class={() => (props.class ? `st-field-group ${props.class}` : "st-field-group")}
    />
  );
}

export {
  useFieldControl,
  type FieldApi,
  type FieldDescriptionState,
  type FieldErrorState,
  type FieldOptions,
  type FieldSetOptions,
  type FieldSetState,
  type FieldState,
  type UiFieldErrorProps,
  type ValidityKey,
};
