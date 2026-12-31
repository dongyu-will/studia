import { Match, Show, Switch } from "solid-js";

export type StatusTone = "neutral" | "danger" | "warning" | "success" | "accent";

export const STATUS_DOT_TONES: Record<StatusTone, string> = {
  neutral: "bg-st-subtle-foreground",
  danger: "bg-st-system-red",
  warning: "bg-st-system-orange",
  success: "bg-st-system-green",
  accent: "bg-st-accent",
};

const STATUS_DOT_ICON_TONES: Record<StatusTone, string> = {
  neutral: "text-st-subtle-foreground",
  danger: "text-st-system-red",
  warning: "text-st-system-orange",
  success: "text-st-system-green",
  accent: "text-st-accent",
};

const STATUS_DOT_SHAPES: Record<StatusTone, string> = {
  success: "circle",
  warning: "triangle",
  danger: "diamond",
  accent: "square",
  neutral: "ring",
};

export interface StatusDotProps {
  tone: StatusTone;
  label: string;
  dotOnly?: boolean;
  /** Render as a subtle pill badge (default) or compact inline dot + text label. */
  variant?: "pill" | "inline";
  title?: string;
  class?: string;
}

/** Semantic status dot, inline label, or subtle status pill badge. */
export function StatusDot(props: StatusDotProps) {
  return (
    <Show
      when={!props.dotOnly}
      fallback={
        <span
          role="img"
          aria-label={props.label}
          title={props.title}
          data-tone={props.tone}
          class={["inline-flex shrink-0 items-center justify-center", props.class ?? ""]}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 10 10"
            data-status-shape={STATUS_DOT_SHAPES[props.tone]}
            class={["size-2.5 shrink-0", STATUS_DOT_ICON_TONES[props.tone]]}
          >
            <Switch>
              <Match when={props.tone === "success"}>
                <circle cx="5" cy="5" r="4" fill="currentColor" />
              </Match>
              <Match when={props.tone === "warning"}>
                <polygon points="5,1 9.2,8.5 0.8,8.5" fill="currentColor" />
              </Match>
              <Match when={props.tone === "danger"}>
                <polygon points="5,0.8 9.2,5 5,9.2 0.8,5" fill="currentColor" />
              </Match>
              <Match when={props.tone === "accent"}>
                <rect x="1.5" y="1.5" width="7" height="7" rx="1.8" fill="currentColor" />
              </Match>
              <Match when={props.tone === "neutral"}>
                <circle
                  cx="5"
                  cy="5"
                  r="3.2"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                />
              </Match>
            </Switch>
          </svg>
        </span>
      }
    >
      <Show
        when={props.variant === "inline"}
        fallback={
          <span
            title={props.title}
            data-tone={props.tone}
            class={[
              "inline-flex items-center gap-1.5 rounded-full bg-st-surface-subtle px-2.5 py-0.5 text-xs font-medium text-st-foreground tabular-nums",
              props.class ?? "",
            ]}
          >
            <span
              class={["size-1.5 rounded-full", STATUS_DOT_TONES[props.tone]]}
              aria-hidden="true"
            />
            {props.label}
          </span>
        }
      >
        <span
          title={props.title}
          data-tone={props.tone}
          class={[
            "inline-flex items-center gap-1.5 font-medium whitespace-nowrap text-st-foreground",
            props.class ?? "",
          ]}
        >
          <span
            class={["size-2 shrink-0 rounded-full", STATUS_DOT_TONES[props.tone]]}
            aria-hidden="true"
          />
          <span>{props.label}</span>
        </span>
      </Show>
    </Show>
  );
}
