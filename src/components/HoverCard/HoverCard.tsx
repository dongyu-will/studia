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
  type HoverCardPayloadChangeReason,
  type HoverCardProps,
  type HoverCardTriggerState,
} from "@ui-sdk/solid/hover-card";
import { omit } from "solid-js";
import { useStudia } from "../../provider";

export {
  createHoverCardController,
  UiHoverCard as HoverCard,
  UiHoverCardArrow as HoverCardArrow,
  UiHoverCardTrigger as HoverCardTrigger,
};

export type HoverCardContentProps<Payload = unknown> = Omit<
  Parameters<typeof UiHoverCardContent<Payload>>[0],
  "class"
> & {
  class?: string;
};

export function HoverCardContent<Payload = unknown>(props: HoverCardContentProps<Payload>) {
  const studia = useStudia();
  const rest = omit(props, "class");

  return (
    <UiHoverCardContent<Payload>
      {...rest}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class
          ? `st-hover-card-content st-popover ${props.class}`
          : "st-hover-card-content st-popover"
      }
    />
  );
}

export type {
  HoverCardArrowState,
  HoverCardContentState,
  HoverCardController,
  HoverCardOpenChangeReason,
  HoverCardPayloadChangeReason,
  HoverCardProps,
  HoverCardTriggerState,
};
