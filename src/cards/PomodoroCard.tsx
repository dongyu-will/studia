import type { JSX } from "@solidjs/web";
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  Match,
  onCleanup,
  omit,
  Show,
  Switch,
} from "solid-js";
import { Button } from "../components/Button/Button";
import { callEventHandler } from "../internal/compose";
import { createCardBoxSize, isMeasuredBox, mergeElementRefs } from "./cardContainerSize";
import { isCardInteractiveTarget } from "./CardSettingsDialog";
import {
  createPomodoroTimer,
  formatPomodoroClock,
  type PomodoroController,
  type PomodoroPhase,
} from "./pomodoroTimer";

export type PomodoroCardMode = "compact" | "inline" | "stacked" | "spacious";

export interface PomodoroCardMetrics {
  mode: PomodoroCardMode;
  ringSize: number;
  strokeWidth: number;
  showRingMeta: boolean;
}

/**
 * Computes responsive Pomodoro ring dimensions and layout mode for a card container size.
 */
export function computePomodoroCardMetrics(width: number, height: number): PomodoroCardMetrics {
  if (!isMeasuredBox({ width, height })) {
    return { mode: "inline", ringSize: 80, strokeWidth: 6, showRingMeta: true };
  }
  if (width < 320 && height < 180) {
    const ringSize = Math.max(44, Math.min(54, Math.floor(height - 48)));
    return { mode: "compact", ringSize, strokeWidth: 4.5, showRingMeta: false };
  }
  if (width < 360 && height >= 180) {
    const ringSize = Math.max(84, Math.min(128, Math.floor(Math.min(width - 48, height * 0.42))));
    return {
      mode: "stacked",
      ringSize,
      strokeWidth: ringSize >= 104 ? 7 : 6,
      showRingMeta: true,
    };
  }
  if (width >= 360 && height >= 180) {
    const ringSize = Math.max(96, Math.min(156, Math.floor(Math.min(width * 0.3, height * 0.56))));
    return {
      mode: "spacious",
      ringSize,
      strokeWidth: ringSize >= 116 ? 8 : 7,
      showRingMeta: true,
    };
  }
  const ringSize = Math.max(60, Math.min(80, Math.floor(height - 36)));
  return {
    mode: "inline",
    ringSize,
    strokeWidth: ringSize >= 72 ? 6 : 5,
    showRingMeta: true,
  };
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
  presetGroupAriaLabel?: string;
}

export interface PomodoroCardProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  controller?: PomodoroController;
  icon?: JSX.Element;
  headerAction?: JSX.Element;
  onCardClick?: () => void;
  cardClickAriaLabel?: string;
  surface?: "card" | "plain";
  showPresets?: boolean;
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
    "surface",
    "showPresets",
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
  const cardBox = createCardBoxSize();
  const metrics = createMemo(() =>
    computePomodoroCardMetrics(cardBox.size().width, cardBox.size().height),
  );
  const showPresets = () => Boolean(props.showPresets);
  const showSkipButton = () => Boolean(props.showSkipButton);
  const showPresetBadge = () => props.showPresetBadge !== false;
  const showSoundToggle = () => Boolean(props.showSoundToggle);
  const hasAuxRow = () => showPresets() || showSoundToggle() || props.headerAction !== undefined;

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
    [String(completedCount()), completedUnit()].filter(Boolean).join(" ");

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

  const renderPresetChips = () => (
    <div
      role="group"
      aria-label={props.labels?.presetGroupAriaLabel ?? "番茄时长预设"}
      lang={props.labels?.presetGroupAriaLabel === undefined ? "zh-CN" : undefined}
      class="flex flex-wrap items-center gap-1.5"
    >
      <For each={ctrl().presets()}>
        {(preset) => {
          const selected = () => ctrl().activePresetId() === preset.id;
          return (
            <button
              type="button"
              aria-pressed={selected() ? "true" : "false"}
              data-selected={selected() ? "true" : undefined}
              onClick={() => ctrl().selectPreset(preset.id)}
              class="st-pomodoro-preset h-6 px-2 text-[11px] tabular-nums"
            >
              {preset.label}
            </button>
          );
        }}
      </For>
    </div>
  );

  const renderPrimaryButton = (size: "xs" | "sm" = "sm") => (
    <Button
      variant={isRunning() ? "tinted" : "primary"}
      size={size}
      onClick={() => ctrl().toggle()}
      class="gap-1.5"
    >
      <Show when={isRunning()} fallback={<PlayGlyph />}>
        <PauseGlyph />
      </Show>
      <Show when={size !== "xs"}>
        <span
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
        >
          {primaryActionLabel()}
        </span>
      </Show>
    </Button>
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

  const renderStatusLine = (centered = false) => (
    <span
      class={[
        "flex min-w-0 items-center gap-1.5 text-xs font-medium text-st-muted",
        centered ? "justify-center" : "",
      ]}
    >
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

  const clockBlock = (clockSizeClass: string) => (
    <>
      {renderRing()}
      <div class="flex min-w-0 flex-col gap-0.5">
        {renderStatusLine()}
        {renderClockText(clockSizeClass)}
        <Show when={completedCount() > 0}>
          <span class="text-xs text-st-subtle-foreground tabular-nums">{completedText()}</span>
        </Show>
      </div>
    </>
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
      ref={mergeElementRefs(rest.ref, cardBox.ref)}
      data-slot="pomodoro-card"
      data-surface={surfaceMode()}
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
      <Switch>
        <Match when={metrics().mode === "compact"}>
          <div class="flex min-h-0 flex-1 flex-col justify-between gap-1.5">
            <div class="flex shrink-0 items-center justify-between gap-2">
              {wrapInteractive(renderStatusLine(), "flex min-w-0 items-center gap-1.5")}
              <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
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
                  onClick={() => ctrl().toggle()}
                >
                  <Show when={isRunning()} fallback={<PlayGlyph />}>
                    <PauseGlyph />
                  </Show>
                </Button>
                {renderResetButton("xs")}
              </div>
            </div>
          </div>
        </Match>

        <Match when={metrics().mode === "stacked"}>
          <div class="flex min-h-0 flex-1 flex-col items-center justify-between gap-2 text-center">
            <div class="flex w-full shrink-0 items-center justify-between gap-2">
              {wrapInteractive(renderStatusLine(), "flex min-w-0 items-center gap-1.5")}
              <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
            </div>
            {wrapInteractive(
              <>
                {renderRing()}
                {renderClockText("text-[28px]")}
                <Show when={completedCount() > 0}>
                  <span class="text-xs text-st-subtle-foreground tabular-nums">
                    {completedText()}
                  </span>
                </Show>
              </>,
              "flex min-w-0 flex-col items-center gap-1.5 text-center",
            )}
            <div class="flex shrink-0 items-center justify-center gap-1.5">
              {renderPrimaryButton()}
              {renderResetButton()}
              <Show when={showSkipButton()}>{renderSkipButton()}</Show>
            </div>
          </div>
        </Match>

        <Match when={metrics().mode === "spacious"}>
          <div class="flex min-h-0 flex-1 flex-col justify-between gap-2">
            <div class="flex shrink-0 items-center justify-between gap-2">
              {wrapInteractive(renderStatusLine(), "flex min-w-0 items-center gap-1.5")}
              <Show when={hasAuxRow()}>
                <div class="flex shrink-0 items-center gap-1.5">
                  <Show when={showPresets() || showSoundToggle()}>
                    <div class="hidden items-center gap-1.5 @[380px]/st-card:flex">
                      <Show when={showPresets()}>{renderPresetChips()}</Show>
                      <Show when={showSoundToggle()}>{renderSoundButton()}</Show>
                    </div>
                  </Show>
                  <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
                </div>
              </Show>
            </div>

            {wrapInteractive(
              <>
                {renderRing()}
                <div class="flex min-w-0 flex-col gap-1">
                  {renderClockText("text-[34px] @[440px]/st-card:text-[42px]")}
                  <Show when={completedCount() > 0}>
                    <span class="text-xs text-st-subtle-foreground tabular-nums">
                      {completedText()}
                    </span>
                  </Show>
                </div>
              </>,
              "flex min-w-0 flex-1 items-center justify-center gap-3.5",
            )}

            <div class="flex shrink-0 items-center justify-center gap-2">
              {renderPrimaryButton()}
              {renderResetButton()}
              <Show when={showSkipButton()}>{renderSkipButton()}</Show>
            </div>
          </div>
        </Match>

        <Match when={metrics().mode === "inline"}>
          <div class="flex min-h-0 flex-1 items-center justify-between gap-2">
            {wrapInteractive(
              clockBlock("text-[26px] @[420px]/st-card:text-[30px]"),
              "flex min-w-0 items-center gap-2.5",
            )}

            <div
              class={[
                "flex shrink-0 flex-col items-end gap-1.5",
                hasAuxRow() ? "justify-between" : "justify-center",
              ]}
            >
              <Show when={hasAuxRow()}>
                <div class="flex items-center gap-1.5">
                  <Show when={showPresets() || showSoundToggle()}>
                    <div class="hidden items-center gap-1.5 @[380px]/st-card:flex">
                      <Show when={showPresets()}>{renderPresetChips()}</Show>
                      <Show when={showSoundToggle()}>{renderSoundButton()}</Show>
                    </div>
                  </Show>
                  <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
                </div>
              </Show>
              <div class="flex items-center gap-1.5">
                {renderPrimaryButton()}
                {renderResetButton()}
                <Show when={showSkipButton()}>{renderSkipButton()}</Show>
              </div>
            </div>
          </div>
        </Match>
      </Switch>
      <span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement()}
      </span>
    </section>
  );
}
