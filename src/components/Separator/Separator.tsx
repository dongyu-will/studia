import {
  Separator as UiSeparator,
  type SeparatorOrientation,
  type SeparatorState,
} from "@ui-sdk/solid/separator";
import { omit } from "solid-js";

type UiSeparatorProps = Parameters<typeof UiSeparator>[0];

export interface SeparatorProps extends Omit<UiSeparatorProps, "class"> {
  inset?: boolean;
  class?: string;
}

export function Separator(props: SeparatorProps) {
  const rest = omit(props, "inset", "class");

  return (
    <UiSeparator
      {...rest}
      data-inset={props.inset ? "true" : undefined}
      class={() => (props.class ? `st-separator ${props.class}` : "st-separator")}
    />
  );
}

export type { SeparatorOrientation, SeparatorState };
