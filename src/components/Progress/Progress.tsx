import {
  Progress as UiProgress,
  ProgressIndicator as UiProgressIndicator,
  ProgressLabel as UiProgressLabel,
  ProgressTrack as UiProgressTrack,
  ProgressValue as UiProgressValue,
  type NumberFormat,
  type ProgressState,
  type ProgressStatus,
  type ProgressValueState,
} from "@ui-sdk/solid/progress";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

export type ProgressTone = "accent" | "success" | "warning" | "destructive";
export type ProgressSize = "sm" | "md";

type UiProgressProps = Parameters<typeof UiProgress>[0];

export interface ProgressProps extends Omit<UiProgressProps, "class" | "children"> {
  label?: JSX.Element;
  showValue?: boolean;
  tone?: ProgressTone;
  size?: ProgressSize;
  class?: string;
  children?: JSX.Element | ((state: ProgressState) => JSX.Element);
}

export function ProgressTrack(
  props: Omit<Parameters<typeof UiProgressTrack>[0], "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <UiProgressTrack
      {...rest}
      class={() => (props.class ? `st-progress-track ${props.class}` : "st-progress-track")}
    />
  );
}

export function ProgressIndicator(
  props: Omit<Parameters<typeof UiProgressIndicator>[0], "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <UiProgressIndicator
      {...rest}
      class={() => (props.class ? `st-progress-indicator ${props.class}` : "st-progress-indicator")}
    />
  );
}

export function ProgressLabel(
  props: Omit<Parameters<typeof UiProgressLabel>[0], "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <UiProgressLabel
      {...rest}
      class={() => (props.class ? `st-progress-label ${props.class}` : "st-progress-label")}
    />
  );
}

export function ProgressValue(
  props: Omit<Parameters<typeof UiProgressValue>[0], "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <UiProgressValue
      {...rest}
      class={() => (props.class ? `st-progress-value ${props.class}` : "st-progress-value")}
    />
  );
}

export function Progress(props: ProgressProps) {
  const rest = omit(props, "label", "showValue", "tone", "size", "class", "children");

  return (
    <UiProgress
      {...rest}
      data-tone={props.tone ?? "accent"}
      data-size={props.size ?? "md"}
      class={() => (props.class ? `st-progress ${props.class}` : "st-progress")}
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <>
            <Show when={props.label !== undefined || props.showValue}>
              <div class="st-progress-header">
                <Show when={props.label !== undefined} fallback={<span />}>
                  <ProgressLabel>{props.label}</ProgressLabel>
                </Show>
                <Show when={props.showValue}>
                  <ProgressValue />
                </Show>
              </div>
            </Show>
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
          </>
        </Show>
      )}
    </UiProgress>
  );
}

export type { NumberFormat, ProgressState, ProgressStatus, ProgressValueState };
