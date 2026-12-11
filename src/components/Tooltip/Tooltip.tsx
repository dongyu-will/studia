import {
  createTooltipController,
  Tooltip as UiTooltip,
  TooltipArrow as UiTooltipArrow,
  TooltipContent as UiTooltipContent,
  TooltipShortcut as UiTooltipShortcut,
  TooltipTrigger as UiTooltipTrigger,
  type TooltipArrowState,
  type TooltipContentState,
  type TooltipController,
  type TooltipOpenChangeReason,
  type TooltipProps,
  type TooltipShortcutState,
  type TooltipTriggerState,
} from "@ui-sdk/solid/tooltip";
import { omit } from "solid-js";
import { useStudia } from "../../provider";

export { UiTooltip as Tooltip, UiTooltipTrigger as TooltipTrigger };

export type TooltipContentProps<Payload = unknown> = Omit<
  Parameters<typeof UiTooltipContent<Payload>>[0],
  "class"
> & {
  class?: string;
};

export function TooltipContent<Payload = unknown>(props: TooltipContentProps<Payload>) {
  const studia = useStudia();
  const rest = omit(props, "class");

  return (
    <UiTooltipContent<Payload>
      {...rest}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class
          ? `st-tooltip-content st-popover ${props.class}`
          : "st-tooltip-content st-popover"
      }
    />
  );
}

export interface TooltipShortcutProps extends Omit<
  Parameters<typeof UiTooltipShortcut>[0],
  "class"
> {
  class?: string;
}

export function TooltipShortcut(props: TooltipShortcutProps) {
  const rest = omit(props, "class");
  return (
    <UiTooltipShortcut
      {...rest}
      class={() => (props.class ? `st-tooltip-shortcut ${props.class}` : "st-tooltip-shortcut")}
    />
  );
}

export {
  createTooltipController,
  UiTooltipArrow as TooltipArrow,
  type TooltipArrowState,
  type TooltipContentState,
  type TooltipController,
  type TooltipOpenChangeReason,
  type TooltipProps,
  type TooltipShortcutState,
  type TooltipTriggerState,
};
