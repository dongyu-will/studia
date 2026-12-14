import { Show } from "solid-js";

export type StatusTone = "neutral" | "danger" | "warning" | "success" | "accent";

export const STATUS_DOT_TONES: Record<StatusTone, string> = {
  neutral: "bg-st-subtle-foreground",
  danger: "bg-st-system-red",
  warning: "bg-st-system-orange",
  success: "bg-st-system-green",
  accent: "bg-st-accent",
};

export interface StatusDotProps {
  tone: StatusTone;
  label: string;
  dotOnly?: boolean;
  class?: string;
}

/** Semantic status dot or subtle status pill badge. */
export function StatusDot(props: StatusDotProps) {
  return (
    <Show
      when={!props.dotOnly}
      fallback={
        <span
          role="img"
          aria-label={props.label}
          class={["inline-flex shrink-0 items-center justify-center", props.class ?? ""]}
        >
          <span class={["size-2 rounded-full", STATUS_DOT_TONES[props.tone]]} aria-hidden="true" />
        </span>
      }
    >
      <span
        class={[
          "inline-flex items-center gap-1.5 rounded-full bg-st-surface-subtle px-2.5 py-0.5 text-xs font-medium text-st-foreground tabular-nums",
          props.class ?? "",
        ]}
      >
        <span class={["size-1.5 rounded-full", STATUS_DOT_TONES[props.tone]]} aria-hidden="true" />
        {props.label}
      </span>
    </Show>
  );
}
