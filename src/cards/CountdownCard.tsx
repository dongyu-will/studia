import type { JSX } from "@solidjs/web";
import { createMemo, omit, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { callEventHandler } from "../internal/compose";
import type { BentoWidgetBoxSize } from "./BentoGridCanvas";
import { isCardInteractiveTarget } from "./CardSettingsDialog";
import { computeCountdownDays } from "./MetricCard";

export const COUNTDOWN_SIZES = ["compact", "wide", "tall", "large"] as const;
export type CountdownCardSize = (typeof COUNTDOWN_SIZES)[number];

export interface CountdownCardProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  title: JSX.Element;
  pastTitle?: JSX.Element;
  emptyTitle?: JSX.Element;
  targetDate?: string;
  days?: number | null;
  unit?: JSX.Element;
  dateLabel?: JSX.Element;
  periodLabel?: JSX.Element;
  hint?: JSX.Element;
  icon?: JSX.Element | null;
  actionLabel?: string;
  onAction?: () => void;
  onCardClick?: () => void;
  cardClickAriaLabel?: string;
  size?: CountdownCardSize;
  boxSize?: BentoWidgetBoxSize;
  surface?: "card" | "plain";
  class?: string;
}

function DefaultCalendarSvg() {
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
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

/** Adaptive countdown card supporting compact, wide, tall, and large Bento dimensions plus micro containers. */
export function CountdownCard(props: CountdownCardProps) {
  const rest = omit(
    props,
    "title",
    "pastTitle",
    "emptyTitle",
    "targetDate",
    "days",
    "unit",
    "dateLabel",
    "periodLabel",
    "hint",
    "icon",
    "actionLabel",
    "onAction",
    "onCardClick",
    "cardClickAriaLabel",
    "size",
    "boxSize",
    "surface",
    "class",
  );

  const rawDays = createMemo<number | null>(() => {
    if (props.days !== undefined) return props.days;
    if (props.targetDate) return computeCountdownDays(props.targetDate);
    return null;
  });

  const isEmpty = () => rawDays() === null;
  const isPast = () => rawDays() !== null && rawDays()! < 0;
  const isUpcoming = () => rawDays() !== null && rawDays()! >= 0;
  const displayDays = () => Math.max(0, rawDays() ?? 0);

  const sizeMode = (): CountdownCardSize => props.size ?? "compact";
  const isTall = () =>
    props.boxSize ? props.boxSize.h >= 185 : sizeMode() === "tall" || sizeMode() === "large";
  const isWide = () =>
    props.boxSize ? props.boxSize.w >= 340 : sizeMode() === "wide" || sizeMode() === "large";
  const isMicro = () => Boolean(props.boxSize && !isTall() && props.boxSize.w < 190);
  const isTight = () => Boolean(props.boxSize && !isWide() && props.boxSize.w < 215);
  const isShallow = () => Boolean(props.boxSize && !isTall() && props.boxSize.h < 75);

  const surfaceMode = () => props.surface ?? "card";
  const isInteractive = () => props.onCardClick !== undefined;

  const heading = () => {
    if (isEmpty()) return props.emptyTitle ?? props.title;
    if (isPast()) return props.pastTitle ?? props.title;
    return props.title;
  };

  const numberClass = () => {
    if (isTall()) return isWide() ? "text-[68px]" : "text-[60px]";
    if (isMicro()) return "text-[28px]";
    if (isShallow() || isTight()) return "text-[32px]";
    return isWide() ? "text-[48px]" : "text-[38px]";
  };

  const renderHeaderIcon = () => (
    <Show when={props.icon !== null && !isMicro()}>
      <span class="flex shrink-0 items-center text-st-accent-text" aria-hidden="true">
        <Show when={props.icon !== undefined} fallback={<DefaultCalendarSvg />}>
          {props.icon}
        </Show>
      </span>
    </Show>
  );

  const renderAction = (size: "xs" | "sm", variant: "ghost" | "secondary" = "secondary") => (
    <Show when={props.onAction && props.actionLabel}>
      <Button
        variant={variant}
        size={size}
        onClick={(e) => {
          e.stopPropagation();
          props.onAction?.();
        }}
        class={variant === "ghost" ? "text-xs font-medium text-st-accent-text" : undefined}
      >
        {props.actionLabel}
      </Button>
    </Show>
  );

  function handleCardClick(event: MouseEvent & { currentTarget: HTMLElement; target: Element }) {
    callEventHandler(rest.onClick, event);
    if (!props.onCardClick || event.defaultPrevented) return;
    if (isCardInteractiveTarget(event.target, event.currentTarget)) return;
    props.onCardClick();
  }

  const content = () => (
    <Show
      when={!isTall()}
      fallback={
        <Show
          when={isWide()}
          fallback={
            <div class="flex h-full min-h-0 flex-col justify-between gap-2">
              <span class="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
                {renderHeaderIcon()}
                <span class="truncate">{heading()}</span>
              </span>

              <Show
                when={isUpcoming()}
                fallback={
                  <div class="flex min-h-0 flex-1 flex-col items-start justify-center gap-2.5">
                    <span class="text-base font-semibold text-st-foreground">{heading()}</span>
                    {renderAction("sm")}
                  </div>
                }
              >
                <div class="flex min-h-0 flex-1 flex-col items-start justify-center gap-1.5">
                  <div class="flex items-baseline gap-1.5">
                    <span
                      class={[
                        "leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums",
                        numberClass(),
                      ]}
                    >
                      {displayDays()}
                    </span>
                    <span class="text-base font-medium text-st-muted">{props.unit ?? "天"}</span>
                  </div>
                  <Show when={props.hint !== undefined}>
                    <span class="text-sm text-st-subtle-foreground">{props.hint}</span>
                  </Show>
                </div>
              </Show>

              <Show when={props.targetDate && isUpcoming()}>
                <div class="flex shrink-0 items-center justify-between gap-2 rounded-[10px] bg-st-surface-subtle/75 px-3.5 py-2.5 text-xs">
                  <span class="text-st-subtle-foreground">{props.dateLabel ?? "目标日期"}</span>
                  <span class="font-medium text-st-foreground tabular-nums">
                    {props.targetDate}
                  </span>
                </div>
              </Show>
            </div>
          }
        >
          <div class="flex h-full min-h-0 flex-col justify-between gap-2.5">
            <span class="flex min-w-0 shrink-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
              {renderHeaderIcon()}
              <span class="truncate">{heading()}</span>
            </span>

            <Show
              when={isUpcoming()}
              fallback={
                <div class="flex min-h-0 flex-1 flex-col items-start justify-center gap-2.5">
                  <span class="text-xl font-semibold text-st-foreground">{heading()}</span>
                  {renderAction("sm")}
                </div>
              }
            >
              <div class="flex min-h-0 flex-1 items-center gap-2">
                <span
                  class={[
                    "leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums",
                    numberClass(),
                  ]}
                >
                  {displayDays()}
                </span>
                <span class="mt-4 text-lg font-medium text-st-muted">{props.unit ?? "天"}</span>
              </div>
            </Show>

            <Show when={props.targetDate || props.hint !== undefined}>
              <div class="grid shrink-0 grid-cols-2 gap-2.5">
                <Show when={props.targetDate}>
                  <div class="flex flex-col gap-1 rounded-[10px] bg-st-surface-subtle/75 px-4 py-3">
                    <span class="text-xs text-st-subtle-foreground">
                      {props.dateLabel ?? "目标日期"}
                    </span>
                    <span class="text-base font-semibold text-st-foreground tabular-nums">
                      {props.targetDate}
                    </span>
                  </div>
                </Show>
                <Show when={props.hint !== undefined}>
                  <div class="flex flex-col gap-1 rounded-[10px] bg-st-surface-subtle/75 px-4 py-3">
                    <span class="text-xs text-st-subtle-foreground">
                      {props.periodLabel ?? "剩余周期"}
                    </span>
                    <span class="text-base font-semibold text-st-foreground tabular-nums">
                      {props.hint}
                    </span>
                  </div>
                </Show>
              </div>
            </Show>
          </div>
        </Show>
      }
    >
      <Show
        when={!isMicro()}
        fallback={
          <div class="flex h-full min-h-0 flex-col items-center justify-center text-center">
            <span class="text-xs font-medium text-st-muted">{heading()}</span>
            <Show
              when={isUpcoming()}
              fallback={<div class="mt-1">{renderAction("xs", "ghost")}</div>}
            >
              <div class="mt-1 flex items-baseline gap-0.5">
                <span
                  class={[
                    "leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums",
                    numberClass(),
                  ]}
                >
                  {displayDays()}
                </span>
                <span class="text-xs text-st-muted">{props.unit ?? "天"}</span>
              </div>
            </Show>
          </div>
        }
      >
        <Show
          when={isWide()}
          fallback={
            <div
              class={[
                "flex h-full min-h-0 flex-col justify-between",
                isShallow() ? "gap-0" : "gap-1.5",
              ]}
            >
              <span class="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
                {renderHeaderIcon()}
                <span class="truncate">{heading()}</span>
              </span>
              <Show
                when={isUpcoming()}
                fallback={
                  <div class="flex items-center justify-between gap-2">
                    <Show when={props.targetDate}>
                      <span class="truncate text-xs text-st-muted tabular-nums">
                        {props.targetDate}
                      </span>
                    </Show>
                    <Show
                      when={props.onAction && props.actionLabel}
                      fallback={
                        <Show when={isInteractive() && props.actionLabel}>
                          <span class="text-xs font-medium text-st-accent-text">
                            {props.actionLabel}
                          </span>
                        </Show>
                      }
                    >
                      {renderAction("xs")}
                    </Show>
                  </div>
                }
              >
                <div class="flex items-end justify-between gap-2">
                  <div class="flex shrink-0 items-baseline gap-1">
                    <span
                      class={[
                        "leading-[1.05] font-semibold tracking-[-0.03em] text-st-foreground tabular-nums",
                        numberClass(),
                      ]}
                    >
                      {displayDays()}
                    </span>
                    <span class="text-sm font-medium text-st-muted">{props.unit ?? "天"}</span>
                  </div>
                  <div class="flex min-w-0 flex-col items-end gap-0.5 text-right">
                    <Show when={props.targetDate}>
                      <span class="truncate text-xs font-medium text-st-muted tabular-nums">
                        {props.targetDate}
                      </span>
                    </Show>
                    <Show when={props.hint !== undefined}>
                      <span class="text-xs text-st-subtle-foreground">{props.hint}</span>
                    </Show>
                  </div>
                </div>
              </Show>
            </div>
          }
        >
          <div class="flex h-full min-h-0 items-center justify-between gap-4">
            <div class="flex h-full min-w-0 flex-col justify-between gap-1.5">
              <span class="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
                {renderHeaderIcon()}
                <span class="truncate">{heading()}</span>
              </span>
              <div class="flex items-center gap-2.5">
                <Show when={props.targetDate}>
                  <span class="text-sm font-medium text-st-foreground tabular-nums">
                    {props.targetDate}
                  </span>
                </Show>
                <Show when={props.hint !== undefined}>
                  <span class="rounded-full bg-st-surface-subtle/85 px-2.5 py-0.5 text-xs font-medium text-st-muted">
                    {props.hint}
                  </span>
                </Show>
              </div>
            </div>
            <Show
              when={isUpcoming()}
              fallback={
                <Show
                  when={props.onAction && props.actionLabel}
                  fallback={
                    <Show when={isInteractive() && props.actionLabel}>
                      <span class="text-xs font-medium text-st-accent-text">
                        {props.actionLabel}
                      </span>
                    </Show>
                  }
                >
                  {renderAction("sm")}
                </Show>
              }
            >
              <div class="flex shrink-0 items-baseline gap-1.5">
                <span
                  class={[
                    "leading-[1.05] font-semibold tracking-[-0.03em] text-st-foreground tabular-nums",
                    numberClass(),
                  ]}
                >
                  {displayDays()}
                </span>
                <span class="text-base font-medium text-st-muted">{props.unit ?? "天"}</span>
              </div>
            </Show>
          </div>
        </Show>
      </Show>
    </Show>
  );

  return (
    <section
      {...rest}
      data-slot="countdown-card"
      data-surface={surfaceMode()}
      data-size={sizeMode()}
      data-interactive={isInteractive() ? "true" : undefined}
      onClick={handleCardClick}
      class={[
        "@container/st-card st-home-card justify-between",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <Show when={isInteractive()} fallback={content()}>
        <button
          type="button"
          aria-label={
            props.cardClickAriaLabel ??
            (typeof props.title === "string" ? props.title : "Countdown settings")
          }
          onClick={() => props.onCardClick?.()}
          class="st-plain-button flex h-full w-full min-w-0 cursor-pointer flex-col text-left focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-st-focus"
        >
          {content()}
        </button>
      </Show>
    </section>
  );
}
