import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, onCleanup, omit, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { callEventHandler } from "../internal/compose";
import { isCardInteractiveTarget } from "./CardSettingsDialog";
import {
  createPomodoroTimer,
  formatPomodoroClock,
  type PomodoroController,
  type PomodoroPhase,
} from "./pomodoroTimer";

export const POMODORO_SIZES = ["compact"] as const;
export type PomodoroCardSize = (typeof POMODORO_SIZES)[number];

export type PomodoroCardMode = "compact";

export interface PomodoroCardMetrics {
  mode: PomodoroCardMode;
  ringSize: number;
  strokeWidth: number;
  showRingMeta: boolean;
}

const POMODORO_METRICS_BY_SIZE: Readonly<Record<PomodoroCardSize, PomodoroCardMetrics>> = {
  compact: { mode: "compact", ringSize: 48, strokeWidth: 4.5, showRingMeta: false },
};

/**
 * Returns deterministic Pomodoro ring dimensions and layout mode for a semantic card size preset.
 */
export function getPomodoroCardMetrics(size: PomodoroCardSize = "compact"): PomodoroCardMetrics {
  return POMODORO_METRICS_BY_SIZE[size];
}

export interface PomodoroCardLabels {
  focus?: string;
  break?: string;
  start?: string;
  resume?: string;
  pause?: string;
  reset?: string;
  skip?: string;
  focusing?: string;
  resting?: string;
  paused?: string;
  readyFocus?: string;
  readyBreak?: string;
  completedPrefix?: string;
  completedUnit?: string;
  soundOn?: string;
  soundOff?: string;
}

export interface PomodoroCardProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  controller?: PomodoroController;
  icon?: JSX.Element;
  headerAction?: JSX.Element;
  onCardClick?: () => void;
  cardClickAriaLabel?: string;
  size?: PomodoroCardSize;
  surface?: "card" | "plain";
  showSkipButton?: boolean;
  showPresetBadge?: boolean;
  showSoundToggle?: boolean;
  labels?: PomodoroCardLabels;
  class?: string;
}

function DefaultTimerIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-4 shrink-0"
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

function PlayGlyph() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      <path d="M7 5.25a1.25 1.25 0 0 1 1.9-.1l.13.08 10.5 6.75a1.25 1.25 0 0 1 0 2.1l-10.5 6.75A1.25 1.25 0 0 1 7 19.75V5.25Z" />
    </svg>
  );
}

function PauseGlyph() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      <rect x="6" y="4.5" width="4.5" height="15" rx="1.5" />
      <rect x="13.5" y="4.5" width="4.5" height="15" rx="1.5" />
    </svg>
  );
}

function ResetGlyph() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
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

function SkipGlyph() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <polygon points="5 5 15 12 5 19 5 5" />
      <line x1="19" x2="19" y1="5" y2="19" />
    </svg>
  );
}

function SoundGlyph(props: { muted: boolean }) {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <Show
        when={!props.muted}
        fallback={
          <>
            <line x1="22" x2="16" y1="9" y2="15" />
            <line x1="16" x2="22" y1="9" y2="15" />
          </>
        }
      >
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M19 5.5a9.5 9.5 0 0 1 0 13" />
      </Show>
    </svg>
  );
}

function PomodoroRing(props: {
  progress: number;
  phase: PomodoroPhase;
  size: number;
  strokeWidth: number;
  children?: JSX.Element;
}) {
  const radius = () => (props.size - props.strokeWidth) / 2;
  const circumference = () => 2 * Math.PI * radius();
  const dashOffset = () => circumference() * (1 - Math.max(0, Math.min(1, props.progress)));
  const center = () => props.size / 2;

  return (
    <div
      class="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: `${props.size}px`, height: `${props.size}px` }}
    >
      <svg
        aria-hidden="true"
        width={props.size}
        height={props.size}
        viewBox={`0 0 ${props.size} ${props.size}`}
        class="-rotate-90"
      >
        <circle
          cx={center()}
          cy={center()}
          r={radius()}
          fill="none"
          stroke-width={props.strokeWidth}
          class="st-pomodoro-ring-track"
        />
        <circle
          cx={center()}
          cy={center()}
          r={radius()}
          fill="none"
          stroke-width={props.strokeWidth}
          stroke-linecap="round"
          stroke-dasharray={String(circumference())}
          stroke-dashoffset={String(dashOffset())}
          data-phase={props.phase}
          class="st-pomodoro-ring-progress"
        />
      </svg>
      <Show when={props.children !== undefined}>
        <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
          {props.children}
        </div>
      </Show>
    </div>
  );
}

export function PomodoroCard(props: PomodoroCardProps) {
  const rest = omit(
    props,
    "controller",
    "icon",
    "headerAction",
    "onCardClick",
    "cardClickAriaLabel",
    "size",
    "surface",
    "showSkipButton",
    "showPresetBadge",
    "showSoundToggle",
    "labels",
    "class",
  );

  let internalController: PomodoroController | undefined;
  const ctrl = createMemo<PomodoroController>(() => {
    if (props.controller) {
      if (internalController) {
        internalController.dispose();
        internalController = undefined;
      }
      return props.controller;
    }
    if (!internalController) {
      internalController = createPomodoroTimer();
    }
    return internalController;
  });

  onCleanup(() => {
    internalController?.dispose();
    internalController = undefined;
  });

  const surfaceMode = () => props.surface ?? "card";
  const size = (): PomodoroCardSize => props.size ?? "compact";
  const metrics = createMemo(() => getPomodoroCardMetrics(size()));
  const showSkipButton = () => Boolean(props.showSkipButton);
  const showPresetBadge = () => props.showPresetBadge !== false;
  const showSoundToggle = () => Boolean(props.showSoundToggle);

  const phase = () => ctrl().phase();
  const status = () => ctrl().status();
  const remainingSec = () => ctrl().remainingSec();
  const progress = () => ctrl().progress();
  const completedCount = () => ctrl().completedCount();
  const soundEnabled = () => ctrl().soundEnabled();
  const clockText = () => formatPomodoroClock(remainingSec());

  const focusLabel = () => props.labels?.focus ?? "专注";
  const breakLabel = () => props.labels?.break ?? "休息";
  const isRunning = () => status() === "running";
  const isPaused = () => status() === "paused";

  const statusText = () => {
    if (isRunning()) {
      return phase() === "focus"
        ? (props.labels?.focusing ?? "专注中")
        : (props.labels?.resting ?? "休息中");
    }
    if (isPaused()) return props.labels?.paused ?? "已暂停";
    return phase() === "focus"
      ? (props.labels?.readyFocus ?? focusLabel())
      : (props.labels?.readyBreak ?? breakLabel());
  };

  const primaryActionLabel = () => {
    if (isRunning()) return props.labels?.pause ?? "暂停";
    if (isPaused()) return props.labels?.resume ?? "继续";
    return props.labels?.start ?? "开始";
  };

  const resetLabel = () => props.labels?.reset ?? "重置";
  const skipLabel = () => props.labels?.skip ?? "切换阶段";
  const completedPrefix = () => props.labels?.completedPrefix ?? "今日";
  const completedUnit = () => props.labels?.completedUnit ?? "个";
  const completedText = () =>
    [completedPrefix(), String(completedCount()), completedUnit()].filter(Boolean).join(" ");
  const compactCompletedText = () =>
    completedUnit()
      ? [String(completedCount()), completedUnit()].filter(Boolean).join(" ")
      : completedText();

  const [liveAnnouncement, setLiveAnnouncement] = createSignal("");

  createEffect(
    () => ({
      phase: phase(),
      status: status(),
      completed: completedCount(),
      statusLabel: statusText(),
      completedLabel: completedText(),
    }),
    (next, prev) => {
      if (prev === undefined) return;
      if (
        next.phase === prev.phase &&
        next.status === prev.status &&
        next.completed === prev.completed
      ) {
        return;
      }
      const parts = [next.statusLabel];
      if (next.completed > 0 && (next.completed !== prev.completed || next.phase !== prev.phase)) {
        parts.push(next.completedLabel);
      }
      setLiveAnnouncement(parts.join(" · "));
    },
  );

  const phaseToneClass = () => (phase() === "focus" ? "text-st-accent-text" : "text-st-success");

  const renderSoundButton = () => (
    <Show when={showSoundToggle()}>
      <Button
        variant="ghost"
        size="xs"
        iconOnly
        aria-label={props.labels?.soundOn ?? "提示音"}
        lang={props.labels?.soundOn === undefined ? "zh-CN" : undefined}
        aria-pressed={soundEnabled() ? "true" : "false"}
        onClick={() => ctrl().toggleSound()}
        class="text-st-subtle-foreground hover:text-st-foreground"
      >
        <SoundGlyph muted={!soundEnabled()} />
      </Button>
    </Show>
  );

  const renderResetButton = (size: "xs" | "sm" = "sm") => (
    <Button
      variant="ghost"
      size={size}
      iconOnly
      aria-label={resetLabel()}
      lang={props.labels?.reset === undefined ? "zh-CN" : undefined}
      disabled={status() === "idle" && progress() === 0}
      onClick={() => ctrl().reset()}
      class="text-st-muted hover:text-st-foreground"
    >
      <ResetGlyph />
    </Button>
  );

  const renderSkipButton = (size: "xs" | "sm" = "sm") => (
    <Button
      variant="ghost"
      size={size}
      iconOnly
      aria-label={skipLabel()}
      onClick={() => ctrl().skipPhase()}
      class="text-st-muted hover:text-st-foreground"
    >
      <SkipGlyph />
    </Button>
  );

  const isInteractive = () => props.onCardClick !== undefined;

  function handleCardClick(event: MouseEvent & { currentTarget: HTMLElement; target: Element }) {
    callEventHandler(rest.onClick, event);
    if (!props.onCardClick || event.defaultPrevented) return;
    if (isCardInteractiveTarget(event.target, event.currentTarget)) return;
    props.onCardClick();
  }

  const renderRing = () => (
    <PomodoroRing
      progress={progress()}
      phase={phase()}
      size={metrics().ringSize}
      strokeWidth={metrics().strokeWidth}
    >
      <Show when={metrics().showRingMeta}>
        <span class={["text-[11px] font-semibold tabular-nums", phaseToneClass()]}>
          {Math.round(progress() * 100)}%
        </span>
      </Show>
    </PomodoroRing>
  );

  const renderStatusLine = () => (
    <span class="flex min-w-0 items-center gap-1.5 text-xs font-medium text-st-muted">
      <span class={["flex shrink-0 items-center", phaseToneClass()]}>
        <Show when={props.icon !== undefined} fallback={<DefaultTimerIcon />}>
          {props.icon}
        </Show>
      </span>
      <span class="truncate">{statusText()}</span>
      <Show when={showPresetBadge()}>
        <span class="shrink-0 text-[11px] text-st-subtle-foreground tabular-nums">
          · {ctrl().activePreset().label}
        </span>
      </Show>
    </span>
  );

  const renderClockText = (sizeClass: string) => (
    <span
      role="timer"
      aria-label={`${statusText()} ${clockText()}`}
      class={[
        "leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums",
        sizeClass,
      ]}
    >
      {clockText()}
    </span>
  );

  const wrapInteractive = (content: JSX.Element, className: string) => (
    <Show when={isInteractive()} fallback={<div class={className}>{content}</div>}>
      <button
        type="button"
        aria-label={props.cardClickAriaLabel ?? "Pomodoro settings"}
        lang={props.cardClickAriaLabel === undefined ? "en" : undefined}
        onClick={() => props.onCardClick?.()}
        class={["st-card-click-trigger", className]}
      >
        {content}
      </button>
    </Show>
  );

  return (
    <section
      {...rest}
      data-slot="pomodoro-card"
      data-surface={surfaceMode()}
      data-size={size()}
      data-phase={phase()}
      data-status={status()}
      data-mode={metrics().mode}
      data-interactive={isInteractive() ? "true" : undefined}
      onClick={handleCardClick}
      class={[
        "@container/st-card st-home-card justify-between gap-1.5",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <div class="flex min-h-0 flex-1 flex-col justify-between gap-1.5">
        <div class="flex shrink-0 items-center justify-between gap-2">
          {wrapInteractive(renderStatusLine(), "flex min-w-0 items-center gap-1.5")}
          <Show when={showSoundToggle() || props.headerAction !== undefined}>
            <div class="flex shrink-0 items-center gap-0.5">
              {renderSoundButton()}
              <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
            </div>
          </Show>
        </div>
        <div class="flex min-h-0 flex-1 items-center justify-between gap-2">
          {wrapInteractive(
            <>
              {renderRing()}
              <div class="flex min-w-0 flex-col gap-0.5">
                {renderClockText("text-[22px]")}
                <Show when={completedCount() > 0}>
                  <span class="truncate text-[11px] text-st-subtle-foreground tabular-nums">
                    {compactCompletedText()}
                  </span>
                </Show>
              </div>
            </>,
            "flex min-w-0 items-center gap-2",
          )}
          <div class="flex shrink-0 items-center gap-1">
            <Button
              variant={isRunning() ? "tinted" : "primary"}
              size="xs"
              iconOnly
              aria-label={primaryActionLabel()}
              lang={
                (
                  isRunning()
                    ? props.labels?.pause === undefined
                    : isPaused()
                      ? props.labels?.resume === undefined
                      : props.labels?.start === undefined
                )
                  ? "zh-CN"
                  : undefined
              }
              onClick={() => ctrl().toggle()}
            >
              <Show when={isRunning()} fallback={<PlayGlyph />}>
                <PauseGlyph />
              </Show>
            </Button>
            {renderResetButton("xs")}
            <Show when={showSkipButton()}>{renderSkipButton("xs")}</Show>
          </div>
        </div>
      </div>
      <span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement()}
      </span>
    </section>
  );
}
