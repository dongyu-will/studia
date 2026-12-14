import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Button } from "../components/Button/Button";

export interface InlineTimerControlLabels {
  pause?: string;
  start?: string;
  resume?: string;
  reset?: string;
  pauseAriaLabel?: string;
  startAriaLabel?: string;
  resumeAriaLabel?: string;
  resetAriaLabel?: string;
}

export interface InlineTimerControlProps {
  elapsedSec: number;
  paused: boolean;
  onTogglePause: () => void;
  onReset: () => void;
  compact?: boolean;
  icon?: JSX.Element;
  labels?: InlineTimerControlLabels;
  class?: string;
}

export function formatElapsedClock(totalSec: number): string {
  const safe = Number.isFinite(totalSec) ? Math.max(0, Math.floor(totalSec)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function DefaultTimerIcon(props: { paused: boolean }) {
  return (
    <svg
      aria-hidden="true"
      class={[
        "size-3 shrink-0",
        props.paused ? "text-st-subtle-foreground" : "text-st-accent-text",
      ]}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <line x1="10" x2="14" y1="2" y2="2" />
      <line x1="12" x2="15" y1="14" y2="11" />
      <circle cx="12" cy="14" r="8" />
    </svg>
  );
}

export function InlineTimerControl(props: InlineTimerControlProps) {
  const toggleLabel = () => {
    if (!props.paused) return props.labels?.pause ?? "暂停";
    return props.elapsedSec === 0
      ? (props.labels?.start ?? "开始")
      : (props.labels?.resume ?? "继续");
  };

  const toggleAriaLabel = () => {
    if (!props.paused) return props.labels?.pauseAriaLabel ?? "暂停计时";
    return props.elapsedSec === 0
      ? (props.labels?.startAriaLabel ?? "开始计时")
      : (props.labels?.resumeAriaLabel ?? "继续计时");
  };

  return (
    <div
      data-study-timer=""
      class={[
        "inline-flex shrink-0 items-center gap-1 rounded-lg bg-st-surface-subtle px-2 text-xs",
        props.compact ? "h-6.5" : "h-7",
        props.class ?? "",
      ]}
    >
      <Show when={props.icon !== undefined} fallback={<DefaultTimerIcon paused={props.paused} />}>
        {props.icon}
      </Show>
      <span class="tabular-nums font-medium text-st-foreground">
        {formatElapsedClock(props.elapsedSec)}
      </span>
      <Button
        variant="ghost"
        size="xs"
        aria-label={toggleAriaLabel()}
        onClick={() => props.onTogglePause()}
        class="h-5 px-1 text-[10.5px] text-st-muted hover:text-st-foreground"
      >
        {toggleLabel()}
      </Button>
      <Show when={props.elapsedSec > 0}>
        <Button
          variant="ghost"
          size="xs"
          aria-label={props.labels?.resetAriaLabel ?? "重置本次计时"}
          onClick={() => props.onReset()}
          class="h-5 px-1 text-xs text-st-subtle-foreground hover:text-st-foreground"
        >
          {props.labels?.reset ?? "清零"}
        </Button>
      </Show>
    </div>
  );
}
