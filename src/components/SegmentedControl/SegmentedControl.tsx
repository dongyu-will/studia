import {
  createSegmentedControlController,
  SegmentedControl as UiSegmentedControl,
  SegmentedControlIndicator as UiSegmentedControlIndicator,
  SegmentedControlItem as UiSegmentedControlItem,
  type SegmentedControlController,
  type SegmentedControlItemState,
  type SegmentedControlState,
  type SegmentedControlValueChangeReason,
} from "@ui-sdk/solid/segmented-control";
import type { JSX } from "@solidjs/web";
import { createMemo, omit } from "solid-js";
import { liquidGlass } from "../../optics";
import { useStudia } from "../../provider";

type UiSegmentedControlProps<T extends string = string> = Parameters<
  typeof UiSegmentedControl<T>
>[0];
type UiSegmentedControlItemProps = Parameters<typeof UiSegmentedControlItem>[0];

export interface SegmentedControlProps<T extends string = string> extends Omit<
  UiSegmentedControlProps<T>,
  "class" | "children"
> {
  optics?: boolean;
  fullWidth?: boolean;
  class?: string;
  children?: JSX.Element;
}

export interface SegmentedControlItemProps extends Omit<UiSegmentedControlItemProps, "class"> {
  class?: string;
}

export function SegmentedControl<T extends string = string>(props: SegmentedControlProps<T>) {
  const studia = useStudia();

  const opticsActive = createMemo(() => {
    if (props.optics === false) return false;
    if (!studia.optics()) return false;
    return studia.platform() === "mobile" || studia.material() === "expressive";
  });

  const indicatorGlassRef = liquidGlass({
    get enabled() {
      return opticsActive();
    },
    bezelWidth: 10,
    strength: 0.9,
    blur: 1.2,
    dispersion: 0.06,
  });

  const rest = omit(props, "optics", "fullWidth", "class", "children");

  return (
    <UiSegmentedControl
      {...rest}
      data-full-width={props.fullWidth ? "true" : undefined}
      data-optics-active={opticsActive() ? "true" : "false"}
      class={() => (props.class ? `st-segmented ${props.class}` : "st-segmented")}
    >
      <UiSegmentedControlIndicator ref={indicatorGlassRef} class="st-segmented-indicator" />
      {props.children}
    </UiSegmentedControl>
  );
}

export function SegmentedControlItem(props: SegmentedControlItemProps) {
  const rest = omit(props, "class");

  return (
    <UiSegmentedControlItem
      {...rest}
      class={() =>
        props.class
          ? `st-segmented-item st-focus-ring ${props.class}`
          : "st-segmented-item st-focus-ring"
      }
    />
  );
}

export {
  createSegmentedControlController,
  type SegmentedControlController,
  type SegmentedControlItemState,
  type SegmentedControlState,
  type SegmentedControlValueChangeReason,
};
