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
import { createMemo, For, omit, Show } from "solid-js";
import { composeRefs, createLoupeTrack, liquidGlass, type LoupeTrackHandle } from "../../optics";
import { useStudia } from "../../provider";

type UiSegmentedControlProps<T extends string = string> = Parameters<
  typeof UiSegmentedControl<T>
>[0];
type UiSegmentedControlItemProps = Parameters<typeof UiSegmentedControlItem>[0];

export interface SegmentedControlProps<T extends string = string> extends Omit<
  UiSegmentedControlProps<T>,
  "class" | "children"
> {
  variant?: "default" | "flat";
  optics?: boolean;
  fullWidth?: boolean;
  indicatorTrack?: Pick<LoupeTrackHandle, "loupeRef" | "pressed" | "dragging">;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
  children?: JSX.Element;
}

export interface SegmentedControlItemProps extends Omit<UiSegmentedControlItemProps, "class"> {
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
}

export function SegmentedControl<T extends string = string>(props: SegmentedControlProps<T>) {
  const studia = useStudia();

  const opticsActive = createMemo(() => {
    if (props.optics === false) return false;
    if (!studia.optics()) return false;
    return studia.platform() === "mobile";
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

  const rest = omit(props, "variant", "optics", "fullWidth", "indicatorTrack", "class", "children");

  return (
    <UiSegmentedControl
      {...rest}
      data-variant={props.variant === "flat" ? "flat" : undefined}
      data-full-width={props.fullWidth ? "true" : undefined}
      data-optics-active={opticsActive() ? "true" : "false"}
      class={["st-segmented", props.class]}
    >
      <UiSegmentedControlIndicator
        ref={composeRefs(props.indicatorTrack?.loupeRef, indicatorGlassRef)}
        data-lg-pressed={props.indicatorTrack?.pressed() ? "true" : undefined}
        data-lg-dragging={props.indicatorTrack?.dragging() ? "true" : undefined}
        class="st-segmented-indicator"
      />
      {props.children}
    </UiSegmentedControl>
  );
}

export function SegmentedControlItem(props: SegmentedControlItemProps) {
  const rest = omit(props, "class");

  return (
    <UiSegmentedControlItem {...rest} class={["st-segmented-item st-focus-ring", props.class]} />
  );
}

export {
  createSegmentedControlController,
  type SegmentedControlController,
  type SegmentedControlItemState,
  type SegmentedControlState,
  type SegmentedControlValueChangeReason,
};

type Segment<T extends string> = { value: T; label: JSX.Element; count?: number };
export interface SegmentedOptionsProps<T extends string, Item extends Segment<T> = Segment<T>> {
  options: readonly (Segment<T> & Item)[];
  renderLabel?: (item: Item) => JSX.Element;
  value: T;
  onValueChange: (value: T) => void;
  "aria-label": string;
  class?: SegmentedControlProps<T>["class"];
  itemClass?: SegmentedControlItemProps["class"];
}

/** Equal-width choices with a draggable indicator. The SDK owns selection and keyboard focus. */
export function SegmentedOptions<T extends string, Item extends Segment<T> = Segment<T>>(
  props: SegmentedOptionsProps<T, Item>,
) {
  const controller = createSegmentedControlController<T>();
  const track = createLoupeTrack({
    count: () => props.options.length,
    activeIndex: () => props.options.findIndex((item) => item.value === props.value),
    paddingPx: 3,
    spring: { stiffness: 380, damping: 32 },
    onCommit(index, el) {
      const option = props.options[index];
      if (!option) return;
      if (el.contains(document.activeElement)) {
        el.querySelectorAll<HTMLElement>('[role="radio"]')[index]?.focus({ preventScroll: true });
      }
      controller.setValue(option.value);
    },
  });

  return (
    <SegmentedControl<T>
      ref={track.trackRef}
      controller={controller}
      fullWidth
      onPointerDown={track.onPointerDown}
      data-drawer-no-drag=""
      data-draggable=""
      aria-label={props["aria-label"]}
      value={props.value}
      onValueChange={(next) => {
        const option = props.options.find((item) => item.value === next);
        if (option) props.onValueChange(option.value);
      }}
      class={props.class}
      indicatorTrack={track}
    >
      <For each={props.options} keyed={(item) => item.value}>
        {(item, index) => (
          <SegmentedControlItem
            value={item().value}
            data-preview={track.visualActiveIndex() === index() ? "true" : undefined}
            class={props.itemClass}
          >
            {props.renderLabel ? (
              props.renderLabel(item())
            ) : (
              <>
                <span class="st-segmented-label">{item().label}</span>
                <Show when={item().count !== undefined}>
                  <span class="st-segmented-count">{item().count}</span>
                </Show>
              </>
            )}
          </SegmentedControlItem>
        )}
      </For>
    </SegmentedControl>
  );
}
