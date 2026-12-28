import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import { formatPomodoroClock, type PomodoroController } from "./pomodoroTimer";

const RING_RADIUS = 6.75;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function DefaultPlayIcon() {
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
      <polygon points="7 5 19 12 7 19 7 5" />
    </svg>
  );
}

function DefaultPauseIcon() {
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
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

function DefaultResetIcon() {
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

export interface PomodoroMiniRingProps {
  progress: number;
  running: boolean;
  isBreak?: boolean;
  class?: JSX.HTMLAttributes<SVGSVGElement>["class"];
}

/** Compact circular progress indicator matching `PomodoroCard` phase and running states. */
export function PomodoroMiniRing(props: PomodoroMiniRingProps) {
  const dashOffset = () => {
    const clamped = Math.max(0, Math.min(1, props.progress));
    const visible = props.running ? Math.max(0.05, clamped) : clamped;
    return String(RING_CIRCUMFERENCE * (1 - visible));
  };

  const toneClass = () =>
    props.running
      ? props.isBreak
        ? "text-st-success"
        : "text-st-accent-text"
      : "text-st-subtle-foreground";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 18 18"
      class={["size-4 shrink-0 -rotate-90", toneClass(), props.class]}
    >
      <circle
        cx="9"
        cy="9"
        r={RING_RADIUS}
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        class="opacity-20"
      />
      <circle
        cx="9"
        cy="9"
        r={RING_RADIUS}
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-dasharray={String(RING_CIRCUMFERENCE)}
        stroke-dashoffset={dashOffset()}
        class="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300 motion-safe:ease-out"
      />
    </svg>
  );
}

export interface PomodoroMiniLabels {
  focusing?: string;
  resting?: string;
  paused?: string;
  focusShort?: string;
  breakShort?: string;
  pausedShort?: string;
  pause?: string;
  resume?: string;
  reset?: string;
  pauseAriaLabel?: string;
  resumeAriaLabel?: string;
  resetAriaLabel?: string;
  openAriaLabel?: (status: string, clock: string) => string;
  toggleTooltip?: (status: string, clock: string, running: boolean) => string;
  toggleAriaLabel?: (status: string, clock: string, running: boolean) => string;
}

export interface PomodoroSidebarBarProps {
  controller: PomodoroController;
  collapsed?: boolean;
  visible?: boolean;
  href?: string;
  onOpen?: (event: MouseEvent) => void;
  playIcon?: JSX.Element;
  pauseIcon?: JSX.Element;
  resetIcon?: JSX.Element;
  labels?: PomodoroMiniLabels;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

function resolveMiniStatus(
  controller: PomodoroController,
  labels?: PomodoroMiniLabels,
): {
  isRunning: boolean;
  isBreak: boolean;
  clockText: string;
  statusText: string;
  shortLabel: string;
  toggleTooltip: string;
  toggleAriaLabel: string;
} {
  const isRunning = controller.status() === "running";
  const isBreak = controller.phase() === "break";
  const clockText = formatPomodoroClock(controller.remainingSec());
  const statusText = isRunning
    ? isBreak
      ? (labels?.resting ?? "休息中")
      : (labels?.focusing ?? "专注中")
    : (labels?.paused ?? "已暂停");
  const shortLabel = isRunning
    ? isBreak
      ? (labels?.breakShort ?? "休息")
      : (labels?.focusShort ?? "专注")
    : (labels?.pausedShort ?? "已暂停");
  const actionLabel = isRunning ? (labels?.pause ?? "暂停") : (labels?.resume ?? "继续");
  const toggleTooltip = labels?.toggleTooltip
    ? labels.toggleTooltip(statusText, clockText, isRunning)
    : `${statusText} · ${clockText}（点击${actionLabel}）`;
  const toggleAriaLabel = labels?.toggleAriaLabel
    ? labels.toggleAriaLabel(statusText, clockText, isRunning)
    : `${statusText} ${clockText}，点击${actionLabel}`;
  return { isRunning, isBreak, clockText, statusText, shortLabel, toggleTooltip, toggleAriaLabel };
}

/** Compact Pomodoro status bar designed for `SidebarShell` expanded and rail modes. */
export function PomodoroSidebarBar(props: PomodoroSidebarBarProps) {
  const isVisible = () => props.visible ?? props.controller.status() !== "idle";
  const info = () => resolveMiniStatus(props.controller, props.labels);
  const openAria = () =>
    props.labels?.openAriaLabel
      ? props.labels.openAriaLabel(info().statusText, info().clockText)
      : `查看番茄钟：${info().statusText} ${info().clockText}`;

  const primaryContent = () => (
    <span class="flex min-w-0 items-center gap-2.5">
      <PomodoroMiniRing
        progress={props.controller.progress()}
        running={info().isRunning}
        isBreak={info().isBreak}
      />
      <span class="st-sidebar-caption flex min-w-0 items-baseline gap-1.5 whitespace-nowrap">
        <span
          role="timer"
          aria-label={`${info().statusText} ${info().clockText}`}
          class="tabular-nums text-sm font-medium tracking-[-0.015em] text-st-foreground"
        >
          {info().clockText}
        </span>
        <span class="truncate text-xs font-normal text-st-subtle-foreground">
          {info().shortLabel}
        </span>
      </span>
    </span>
  );

  const primaryClass = () => [
    "st-nav-item inline-flex h-full w-full items-center overflow-hidden pl-[9px] text-left text-sm font-medium no-underline! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-st-focus",
    info().isRunning
      ? "pr-9.5 [@media(pointer:coarse)]:pr-10"
      : "pr-[68px] [@media(pointer:coarse)]:pr-20",
  ];

  return (
    <Show when={isVisible()}>
      <div class={["shrink-0 px-2 pt-1", props.class]}>
        <div class="border-t border-st-separator/55 pt-1.5">
          <Show
            when={!props.collapsed}
            fallback={
              <HintTooltip
                label={info().toggleTooltip}
                side="right"
                onPress={() => props.controller.toggle()}
                render={(tp) => (
                  <Button
                    {...tp}
                    variant="ghost"
                    size="sm"
                    iconOnly
                    aria-label={info().toggleAriaLabel}
                    class="st-nav-item h-[var(--st-sidebar-item-height,2.125rem)]! w-full! shrink-0 rounded-lg p-0! [@media(pointer:coarse)]:h-11!"
                  >
                    <PomodoroMiniRing
                      progress={props.controller.progress()}
                      running={info().isRunning}
                      isBreak={info().isBreak}
                    />
                  </Button>
                )}
              />
            }
          >
            <div class="relative h-[var(--st-sidebar-item-height,2.125rem)] w-full min-w-0 shrink-0 rounded-lg [@media(pointer:coarse)]:h-11">
              <Show
                when={props.href}
                fallback={
                  <Show
                    when={props.onOpen}
                    fallback={<div class={primaryClass()}>{primaryContent()}</div>}
                  >
                    <button
                      type="button"
                      aria-label={openAria()}
                      onClick={(event) => props.onOpen?.(event)}
                      class={[primaryClass(), "st-plain-button cursor-pointer"]}
                    >
                      {primaryContent()}
                    </button>
                  </Show>
                }
              >
                {(href) => (
                  <a
                    href={href()}
                    aria-label={openAria()}
                    onClick={props.onOpen}
                    class={primaryClass()}
                  >
                    {primaryContent()}
                  </a>
                )}
              </Show>

              <div class="absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center gap-0.5 [@media(pointer:coarse)]:right-0.5">
                <HintTooltip
                  label={
                    info().isRunning
                      ? (props.labels?.pause ?? "暂停")
                      : (props.labels?.resume ?? "继续")
                  }
                  side="top"
                  onPress={() => props.controller.toggle()}
                  render={(tp) => (
                    <Button
                      {...tp}
                      variant="ghost"
                      size="xs"
                      iconOnly
                      aria-label={
                        info().isRunning
                          ? (props.labels?.pauseAriaLabel ?? "暂停番茄钟")
                          : (props.labels?.resumeAriaLabel ?? "继续番茄钟")
                      }
                      lang={
                        (
                          info().isRunning
                            ? props.labels?.pauseAriaLabel === undefined
                            : props.labels?.resumeAriaLabel === undefined
                        )
                          ? "zh-CN"
                          : undefined
                      }
                      class="size-7! shrink-0 rounded-lg! p-0! text-st-subtle-foreground [@media(hover:hover)]:hover:text-st-foreground [@media(pointer:coarse)]:size-9!"
                    >
                      <Show
                        when={info().isRunning}
                        fallback={props.playIcon ?? <DefaultPlayIcon />}
                      >
                        {props.pauseIcon ?? <DefaultPauseIcon />}
                      </Show>
                    </Button>
                  )}
                />
                <Show when={!info().isRunning}>
                  <HintTooltip
                    label={props.labels?.reset ?? "重置"}
                    side="top"
                    onPress={() => props.controller.reset()}
                    render={(tp) => (
                      <Button
                        {...tp}
                        variant="ghost"
                        size="xs"
                        iconOnly
                        aria-label={props.labels?.resetAriaLabel ?? "重置番茄钟"}
                        lang={props.labels?.resetAriaLabel === undefined ? "zh-CN" : undefined}
                        class="size-7! shrink-0 rounded-lg! p-0! text-st-subtle-foreground [@media(hover:hover)]:hover:text-st-foreground [@media(pointer:coarse)]:size-9!"
                      >
                        {props.resetIcon ?? <DefaultResetIcon />}
                      </Button>
                    )}
                  />
                </Show>
              </div>
            </div>
          </Show>
        </div>
      </div>
    </Show>
  );
}

export interface PomodoroHeaderControlProps {
  controller: PomodoroController;
  visible?: boolean;
  resetIcon?: JSX.Element;
  labels?: PomodoroMiniLabels;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

/** Compact Pomodoro toggle and reset pill for page headers or top toolbars. */
export function PomodoroHeaderControl(props: PomodoroHeaderControlProps) {
  const isVisible = () => props.visible ?? props.controller.status() !== "idle";
  const info = () => resolveMiniStatus(props.controller, props.labels);

  return (
    <Show when={isVisible()}>
      <div class={["inline-flex shrink-0 items-center gap-1", props.class]}>
        <HintTooltip
          label={info().toggleTooltip}
          side="bottom"
          onPress={() => props.controller.toggle()}
          render={(tp) => (
            <Button
              {...tp}
              variant="secondary"
              size="xs"
              aria-label={info().toggleAriaLabel}
              class="h-8.5 gap-1.5 rounded-lg px-2.5 [@media(pointer:coarse)]:h-9"
            >
              <PomodoroMiniRing
                progress={props.controller.progress()}
                running={info().isRunning}
                isBreak={info().isBreak}
              />
              <span
                role="timer"
                aria-label={`${info().statusText} ${info().clockText}`}
                class="tabular-nums text-xs font-medium tracking-[-0.015em] text-st-foreground"
              >
                {info().clockText}
              </span>
            </Button>
          )}
        />
        <Show when={!info().isRunning}>
          <HintTooltip
            label={props.labels?.resetAriaLabel ?? "重置番茄钟"}
            side="bottom"
            onPress={() => props.controller.reset()}
            render={(tp) => (
              <Button
                {...tp}
                variant="secondary"
                size="xs"
                iconOnly
                aria-label={props.labels?.resetAriaLabel ?? "重置番茄钟"}
                lang={props.labels?.resetAriaLabel === undefined ? "zh-CN" : undefined}
                class="size-8.5 rounded-lg text-st-muted [@media(hover:hover)]:hover:text-st-foreground [@media(pointer:coarse)]:size-9"
              >
                {props.resetIcon ?? <DefaultResetIcon />}
              </Button>
            )}
          />
        </Show>
      </div>
    </Show>
  );
}
