import {
  Textarea as UiTextarea,
  type TextareaState,
  type TextareaSubmitDetails,
} from "@ui-sdk/solid/textarea";
import { omit } from "solid-js";

type UiTextareaProps = Parameters<typeof UiTextarea>[0];

export interface TextareaProps extends Omit<UiTextareaProps, "class"> {
  invalid?: boolean;
  class?: string;
}

export function Textarea(props: TextareaProps) {
  const rest = omit(props, "invalid", "class");

  return (
    <UiTextarea
      {...rest}
      data-invalid={props.invalid ? "" : undefined}
      data-auto-resize={props.autoResize ? "true" : undefined}
      aria-invalid={props.invalid ? "true" : props["aria-invalid"]}
      class={() => (props.class ? `st-textarea ${props.class}` : "st-textarea")}
    />
  );
}

export type { TextareaState, TextareaSubmitDetails };
