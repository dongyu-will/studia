import {
  createHoverCardController,
  HoverCard as UiHoverCard,
  HoverCardArrow as UiHoverCardArrow,
  HoverCardContent as UiHoverCardContent,
  HoverCardTrigger as UiHoverCardTrigger,
  type HoverCardArrowState,
  type HoverCardContentState,
  type HoverCardController,
  type HoverCardOpenChangeReason,
  type HoverCardOptions,
  type HoverCardPayloadChangeReason,
  type HoverCardProps,
  type HoverCardTriggerProps,
} from "@ui-sdk/solid/hover-card";
import { omit } from "solid-js";
import { useOptionalStudia } from "../../provider";

export {
  createHoverCardController,
  UiHoverCard as HoverCard,
  UiHoverCardTrigger as HoverCardTrigger,
};

export type HoverCardContentProps<Payload = unknown> = Omit<
  Parameters<typeof UiHoverCardContent<Payload>>[0],
  "class"
> & {
  class?: string;
};

export function HoverCardContent<Payload = unknown>(props: HoverCardContentProps<Payload>) {
  const studia = useOptionalStudia();
  const rest = omit(props, "class");

  return (
    <UiHoverCardContent<Payload>
      {...rest}
      {...studia?.scopeAttrs()}
      sideOffset={props.sideOffset ?? 8}
      class={() =>
        props.class
          ? `st-hover-card-content st-popover ${props.class}`
          : "st-hover-card-content st-popover"
      }
    />
  );
}

export interface HoverCardArrowProps extends Omit<Parameters<typeof UiHoverCardArrow>[0], "class"> {
  class?: string;
}

export function HoverCardArrow(props: HoverCardArrowProps) {
  const rest = omit(props, "class");

  return (
    <UiHoverCardArrow
      {...rest}
      class={() => (props.class ? `st-hover-card-arrow ${props.class}` : "st-hover-card-arrow")}
    />
  );
}

export {
  type HoverCardArrowState,
  type HoverCardContentState,
  type HoverCardController,
  type HoverCardOpenChangeReason,
  type HoverCardOptions,
  type HoverCardPayloadChangeReason,
  type HoverCardProps,
  type HoverCardTriggerProps,
};
