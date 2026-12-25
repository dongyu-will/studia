import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { HintTooltip } from "../components/Tooltip/Tooltip";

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
  playIcon?: JSX.Element;
  pauseIcon?: JSX.Element;
  resetIcon?: JSX.Element;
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

function DefaultPlayIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      <path d="M7 5.25a1.25 1.25 0 0 1 1.9-.1l.13.08 10.5 6.75a1.25 1.25 0 0 1 0 2.1l-10.5 6.75A1.25 1.25 0 0 1 7 19.75V5.25Z" />
    </svg>
  );
}

function DefaultPauseIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      <rect x="6" y="4.5" width="4.5" height="15" rx="1.5" />
      <rect x="13.5" y="4.5" width="4.5" height="15" rx="1.5" />
    </svg>
  );
}

function DefaultResetIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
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

  const toggleUsesDefaultLang = () => {
    if (!props.paused) return props.labels?.pauseAriaLabel === undefined;
    return props.elapsedSec === 0
      ? props.labels?.startAriaLabel === undefined
      : props.labels?.resumeAriaLabel === undefined;
  };

  return (
    <div
      data-study-timer=""
      class={[
        "inline-flex shrink-0 items-center gap-1 rounded-lg bg-st-surface-subtle pl-2 pr-1 text-xs",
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
      <div class="flex items-center gap-0.5">
        <HintTooltip
          label={toggleLabel()}
          onPress={() => props.onTogglePause()}
          render={(tp) => (
            <Button
              {...tp}
              variant="ghost"
              size="xs"
              iconOnly
              aria-label={toggleAriaLabel()}
              lang={toggleUsesDefaultLang() ? "zh-CN" : undefined}
              class="size-5! shrink-0 rounded-md! p-0! text-st-muted hover:text-st-foreground [@media(pointer:coarse)]:size-6!"
            >
              <Show when={!props.paused} fallback={props.playIcon ?? <DefaultPlayIcon />}>
                {props.pauseIcon ?? <DefaultPauseIcon />}
              </Show>
            </Button>
          )}
        />
        <Show when={props.elapsedSec > 0}>
          <HintTooltip
            label={props.labels?.reset ?? "清零"}
            onPress={() => props.onReset()}
            render={(tp) => (
              <Button
                {...tp}
                variant="ghost"
                size="xs"
                iconOnly
                aria-label={props.labels?.resetAriaLabel ?? "重置本次计时"}
                lang={props.labels?.resetAriaLabel === undefined ? "zh-CN" : undefined}
                class="size-5! shrink-0 rounded-md! p-0! text-st-subtle-foreground hover:text-st-foreground [@media(pointer:coarse)]:size-6!"
              >
                {props.resetIcon ?? <DefaultResetIcon />}
              </Button>
            )}
          />
        </Show>
      </div>
    </div>
  );
}
