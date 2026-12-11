import {
  Meter as UiMeter,
  MeterIndicator as UiMeterIndicator,
  MeterLabel as UiMeterLabel,
  MeterTrack as UiMeterTrack,
  MeterValue as UiMeterValue,
  type MeterLabelDetails,
  type MeterOptions,
  type MeterState,
  type MeterValueState,
  type NumberFormat,
} from "@ui-sdk/solid/meter";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

export type MeterTone = "accent" | "success" | "warning" | "destructive";
export type MeterSize = "sm" | "md";

type UiMeterProps = Parameters<typeof UiMeter>[0];

export interface MeterProps extends Omit<UiMeterProps, "class" | "children"> {
  label?: JSX.Element;
  showValue?: boolean;
  tone?: MeterTone;
  size?: MeterSize;
  class?: string;
  children?: JSX.Element | ((state: MeterState) => JSX.Element);
}

export function MeterTrack(
  props: Omit<Parameters<typeof UiMeterTrack>[0], "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <UiMeterTrack
      {...rest}
      class={() => (props.class ? `st-meter-track ${props.class}` : "st-meter-track")}
    />
  );
}

export function MeterIndicator(
  props: Omit<Parameters<typeof UiMeterIndicator>[0], "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <UiMeterIndicator
      {...rest}
      class={() => (props.class ? `st-meter-indicator ${props.class}` : "st-meter-indicator")}
    />
  );
}

export function MeterLabel(
  props: Omit<Parameters<typeof UiMeterLabel>[0], "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <UiMeterLabel
      {...rest}
      class={() => (props.class ? `st-meter-label ${props.class}` : "st-meter-label")}
    />
  );
}

export function MeterValue(
  props: Omit<Parameters<typeof UiMeterValue>[0], "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <UiMeterValue
      {...rest}
      class={() => (props.class ? `st-meter-value ${props.class}` : "st-meter-value")}
    />
  );
}

export function Meter(props: MeterProps) {
  const rest = omit(props, "label", "showValue", "tone", "size", "class", "children");

  return (
    <UiMeter
      {...rest}
      data-tone={props.tone ?? "accent"}
      data-size={props.size ?? "md"}
      class={() => (props.class ? `st-meter ${props.class}` : "st-meter")}
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <>
            <Show when={props.label !== undefined || props.showValue}>
              <div class="st-meter-header">
                <Show when={props.label !== undefined} fallback={<span />}>
                  <MeterLabel>{props.label}</MeterLabel>
                </Show>
                <Show when={props.showValue}>
                  <MeterValue />
                </Show>
              </div>
            </Show>
            <MeterTrack>
              <MeterIndicator />
            </MeterTrack>
          </>
        </Show>
      )}
    </UiMeter>
  );
}

export type {
  MeterLabelDetails,
  MeterOptions,
  MeterState,
  MeterValueState,
  NumberFormat as MeterNumberFormat,
};
