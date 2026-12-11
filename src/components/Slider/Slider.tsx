import {
  createSliderController,
  Slider as UiSlider,
  SliderControl as UiSliderControl,
  SliderIndicator as UiSliderIndicator,
  SliderThumb as UiSliderThumb,
  SliderTrack as UiSliderTrack,
  SliderValue as UiSliderValue,
  type SliderController,
  type SliderState,
  type SliderThumbState,
  type SliderValueChangeDetails,
  type SliderValueChangeReason,
  type SliderValueCommitDetails,
} from "@ui-sdk/solid/slider";
import type { JSX } from "@solidjs/web";
import { createMemo, createUniqueId, For, omit, Show } from "solid-js";
import { liquidGlass } from "../../optics";
import { useStudia } from "../../provider";

type UiSliderProps<Value extends number | number[] = number | number[]> = Parameters<
  typeof UiSlider<Value>
>[0];

export interface SliderProps<Value extends number | number[] = number | number[]> extends Omit<
  UiSliderProps<Value>,
  "class" | "children"
> {
  label?: JSX.Element;
  showValue?: boolean;
  thumbLabels?: string[];
  optics?: boolean;
  class?: string;
}

function SliderThumbLens(props: { engaged: boolean; optics: boolean }) {
  const lensRef = liquidGlass({
    get enabled() {
      return props.optics && props.engaged;
    },
    bezelWidth: 9,
    strength: 1.25,
    blur: 0.6,
    dispersion: 0.09,
  });

  return (
    <span
      ref={lensRef}
      class="st-slider-thumb-lens"
      data-loupe-engaged={props.engaged ? "true" : "false"}
    />
  );
}

export function Slider<Value extends number | number[] = number | number[]>(
  props: SliderProps<Value>,
) {
  const studia = useStudia();
  const labelId = `studia-slider-label-${createUniqueId()}`;

  const opticsActive = createMemo(() => {
    if (props.optics === false) return false;
    return studia.optics();
  });

  const thumbIndices = createMemo(() => {
    const sample = props.value ?? props.defaultValue;
    const count = Array.isArray(sample) ? Math.max(1, sample.length) : 1;
    return Array.from({ length: count }, (_, index) => index);
  });

  const rest = omit(props, "label", "showValue", "thumbLabels", "optics", "class");

  return (
    <UiSlider
      {...rest}
      aria-labelledby={
        props["aria-labelledby"] ??
        (props["aria-label"] === undefined && props.label !== undefined ? labelId : undefined)
      }
      data-optics-active={opticsActive() ? "true" : "false"}
      class={() => (props.class ? `st-slider ${props.class}` : "st-slider")}
    >
      <Show when={props.label !== undefined || props.showValue}>
        <div class="st-slider-header">
          <Show when={props.label !== undefined} fallback={<span />}>
            <span id={labelId}>{props.label}</span>
          </Show>
          <Show when={props.showValue}>
            <UiSliderValue class="st-slider-value" />
          </Show>
        </div>
      </Show>

      <UiSliderControl class="st-slider-control">
        <UiSliderTrack class="st-slider-track">
          <UiSliderIndicator class="st-slider-indicator" />
          <For each={thumbIndices()}>
            {(index) => (
              <UiSliderThumb
                index={index}
                class="st-slider-thumb"
                aria-label={
                  props.thumbLabels?.[index] ??
                  (thumbIndices().length === 1 ? props["aria-label"] : undefined)
                }
                aria-labelledby={
                  props.thumbLabels?.[index] === undefined && thumbIndices().length === 1
                    ? (props["aria-labelledby"] ??
                      (props["aria-label"] === undefined && props.label !== undefined
                        ? labelId
                        : undefined))
                    : undefined
                }
              >
                {(state: SliderThumbState) => (
                  <SliderThumbLens engaged={state.dragging} optics={opticsActive()} />
                )}
              </UiSliderThumb>
            )}
          </For>
        </UiSliderTrack>
      </UiSliderControl>
    </UiSlider>
  );
}

export {
  createSliderController,
  type SliderController,
  type SliderState,
  type SliderThumbState,
  type SliderValueChangeDetails,
  type SliderValueChangeReason,
  type SliderValueCommitDetails,
};
