import {
  createPopoverController,
  Popover as UiPopover,
  PopoverArrow as UiPopoverArrow,
  PopoverClose as UiPopoverClose,
  PopoverContent as UiPopoverContent,
  PopoverDescription as UiPopoverDescription,
  PopoverShortcut as UiPopoverShortcut,
  PopoverTitle as UiPopoverTitle,
  PopoverTrigger as UiPopoverTrigger,
  type PopoverArrowState,
  type PopoverContentState,
  type PopoverController,
  type PopoverDismissReason,
  type PopoverOpenChangeReason,
  type PopoverProps,
  type PopoverShortcutState,
  type PopoverTriggerState,
} from "@ui-sdk/solid/popover";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { composeRefs, liquidGlass } from "../../optics";
import { useStudia } from "../../provider";

export { UiPopover as Popover, UiPopoverTrigger as PopoverTrigger };

export type PopoverContentProps<Payload = unknown> = Omit<
  Parameters<typeof UiPopoverContent<Payload>>[0],
  "class"
> & {
  class?: string;
};

export function PopoverContent<Payload = unknown>(props: PopoverContentProps<Payload>) {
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
      return studia.platform() === "mobile" ? 22 : 14;
    },
  });
  const rest = omit(props, "class", "ref");

  return (
    <UiPopoverContent<Payload>
      {...rest}
      ref={composeRefs(props.ref as ((el: HTMLDivElement) => void) | undefined, glassRef)}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class
          ? `st-popover-content st-popover ${props.class}`
          : "st-popover-content st-popover"
      }
    />
  );
}

export interface PopoverTitleProps extends Omit<Parameters<typeof UiPopoverTitle>[0], "class"> {
  class?: string;
}

export function PopoverTitle(props: PopoverTitleProps) {
  const rest = omit(props, "class");
  return (
    <UiPopoverTitle
      {...rest}
      class={() => (props.class ? `st-popover-title ${props.class}` : "st-popover-title")}
    />
  );
}

export interface PopoverDescriptionProps extends Omit<
  Parameters<typeof UiPopoverDescription>[0],
  "class"
> {
  class?: string;
}

export function PopoverDescription(props: PopoverDescriptionProps) {
  const rest = omit(props, "class");
  return (
    <UiPopoverDescription
      {...rest}
      class={() =>
        props.class ? `st-popover-description ${props.class}` : "st-popover-description"
      }
    />
  );
}

export interface PopoverCloseProps extends Omit<Parameters<typeof UiPopoverClose>[0], "class"> {
  class?: string;
  children?: JSX.Element;
}

export function PopoverClose(props: PopoverCloseProps) {
  const rest = omit(props, "class");
  return (
    <UiPopoverClose
      {...rest}
      class={() => (props.class ? `st-focus-ring ${props.class}` : "st-focus-ring")}
    />
  );
}

export {
  createPopoverController,
  UiPopoverArrow as PopoverArrow,
  UiPopoverShortcut as PopoverShortcut,
  type PopoverArrowState,
  type PopoverContentState,
  type PopoverController,
  type PopoverDismissReason,
  type PopoverOpenChangeReason,
  type PopoverProps,
  type PopoverShortcutState,
  type PopoverTriggerState,
};
