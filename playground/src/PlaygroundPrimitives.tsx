import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";

export type PgBadgeTone = "neutral" | "accent" | "success" | "warning" | "destructive";
export type PgBadgeVariant = "subtle" | "outline";
export type PgBadgeSize = "sm" | "md";

export interface PgBadgeProps {
  tone?: PgBadgeTone;
  variant?: PgBadgeVariant;
  size?: PgBadgeSize;
  class?: JSX.HTMLAttributes<HTMLSpanElement>["class"];
  children?: JSX.Element;
}

const BADGE_SIZE: Record<PgBadgeSize, string> = {
  sm: "px-1.5 py-0.5 text-[11px]",
  md: "px-2.5 py-0.75 text-xs",
};

const BADGE_TONE_SUBTLE: Record<PgBadgeTone, string> = {
  neutral: "border-transparent bg-st-surface-subtle text-st-foreground",
  accent: "border-transparent bg-st-accent-bg text-st-accent-text",
  success: "border-transparent bg-st-success-bg text-st-success",
  warning: "border-transparent bg-st-warning-bg text-st-warning",
  destructive: "border-transparent bg-st-destructive-bg text-st-destructive-text",
};

const BADGE_TONE_OUTLINE: Record<PgBadgeTone, string> = {
  neutral: "border-st-border text-st-foreground",
  accent: "border-st-accent-text text-st-accent-text",
  success: "border-st-success text-st-success",
  warning: "border-st-warning text-st-warning",
  destructive: "border-st-destructive-text text-st-destructive-text",
};

export function PgBadge(props: PgBadgeProps) {
  const tone = () => props.tone ?? "neutral";
  const variant = () => props.variant ?? "subtle";
  const size = () => props.size ?? "md";
  const toneClass = () =>
    variant() === "outline" ? BADGE_TONE_OUTLINE[tone()] : BADGE_TONE_SUBTLE[tone()];

  return (
    <span
      class={[
        "inline-flex items-center gap-1 rounded-full border font-medium leading-tight tabular-nums whitespace-nowrap",
        BADGE_SIZE[size()],
        toneClass(),
        props.class,
      ]}
    >
      {props.children}
    </span>
  );
}

export function PgSkeleton(props: { class?: JSX.HTMLAttributes<HTMLDivElement>["class"] }) {
  return (
    <div
      aria-hidden="true"
      class={["motion-safe:animate-pulse rounded-xl bg-st-surface-subtle", props.class]}
    />
  );
}

export function PgKbd(props: {
  size?: "sm" | "md";
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
  children?: JSX.Element;
}) {
  return (
    <kbd
      class={[
        "inline-flex select-none items-center justify-center border border-st-border bg-st-surface font-sans font-medium leading-none text-st-muted tabular-nums shadow-[0_1px_0_var(--st-separator)]",
        props.size === "sm"
          ? "h-[1.15rem] min-w-[1.15rem] rounded-[5px] px-1 text-[10px]"
          : "h-[1.375rem] min-w-[1.375rem] rounded-[6px] px-1.5 text-[11px]",
        props.class,
      ]}
    >
      {props.children}
    </kbd>
  );
}

const DOT_TONE: Record<"accent" | "success" | "warning" | "destructive", string> = {
  accent: "bg-st-accent",
  success: "bg-st-success",
  warning: "bg-st-warning",
  destructive: "bg-st-destructive",
};

export function PgStatusDot(props: {
  tone?: "accent" | "success" | "warning" | "destructive";
  label?: JSX.Element;
  class?: JSX.HTMLAttributes<HTMLSpanElement>["class"];
}) {
  return (
    <span class={["inline-flex items-center gap-2 text-xs text-st-muted", props.class]}>
      <span
        aria-hidden="true"
        class={["inline-block size-2 shrink-0 rounded-full", DOT_TONE[props.tone ?? "accent"]]}
      />
      <Show when={props.label}>
        <span class="font-medium text-st-foreground">{props.label}</span>
      </Show>
    </span>
  );
}
