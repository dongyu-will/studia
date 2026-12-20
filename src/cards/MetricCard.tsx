import type { JSX } from "@solidjs/web";
import { createMemo, For, Match, omit, Show, Switch } from "solid-js";
import { createCardBoxSize, isMeasuredBox, mergeElementRefs } from "./cardContainerSize";
import { isCardInteractiveTarget } from "./CardSettingsDialog";

export type MetricTone = "default" | "accent" | "success" | "warning" | "destructive";
export const METRIC_LAYOUTS = ["1x1", "1x2"] as const;
export type MetricLayout = (typeof METRIC_LAYOUTS)[number] | (`${number}x${number}` & {});

export interface MetricDetail {
  label: string;
  value: string | number;
}

export interface MetricCardProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  title: JSX.Element;
  icon?: JSX.Element;
  value: string | number;
  unit?: JSX.Element;
  caption?: JSX.Element;
  badge?: JSX.Element;
  headerAction?: JSX.Element;
  onCardClick?: () => void;
  cardClickAriaLabel?: string;
  details?: readonly MetricDetail[];
  action?: JSX.Element;
  footer?: JSX.Element;
  tone?: MetricTone;
  layout?: MetricLayout;
  surface?: "card" | "plain";
  class?: string;
}

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function toLocalMidnightMs(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/**
 * Computes signed whole-day countdown from `from` (default today) to `target` in local calendar days.
 * Returns `null` when either date is invalid.
 */
export function computeCountdownDays(
  target: string | Date,
  from: Date = new Date(),
): number | null {
  if (Number.isNaN(from.getTime())) return null;

  let targetDate: Date;
  if (typeof target === "string") {
    const trimmed = target.trim();
    const match = DATE_ONLY_PATTERN.exec(trimmed);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      targetDate = new Date(year, month - 1, day);
      if (
        targetDate.getFullYear() !== year ||
        targetDate.getMonth() !== month - 1 ||
        targetDate.getDate() !== day
      ) {
        return null;
      }
    } else {
      targetDate = new Date(trimmed);
    }
  } else {
    targetDate = target;
  }

  if (Number.isNaN(targetDate.getTime())) return null;

  const diffMs = toLocalMidnightMs(targetDate) - toLocalMidnightMs(from);
  return Math.round(diffMs / 86_400_000);
}

const TONE_ACCENT_CLASS: Record<MetricTone, string> = {
  default: "text-st-muted",
  accent: "text-st-accent-text",
  success: "text-st-success",
  warning: "text-st-warning",
  destructive: "text-st-destructive-text",
};

export function MetricCard(props: MetricCardProps) {
  const rest = omit(
    props,
    "title",
    "icon",
    "value",
    "unit",
    "caption",
    "badge",
    "headerAction",
    "onCardClick",
    "cardClickAriaLabel",
    "details",
    "action",
    "footer",
    "tone",
    "layout",
    "surface",
    "class",
  );

  const surfaceMode = () => props.surface ?? "card";
  const layoutMode = (): MetricLayout => props.layout ?? "1x1";
  const cardBox = createCardBoxSize();
  const cardMode = createMemo<"compact" | "inline" | "tall">(() => {
    const size = cardBox.size();
    if (isMeasuredBox(size)) {
      if (size.height >= 180) return "tall";
      if (size.width < 320) return "compact";
      return "inline";
    }
    return layoutMode() === "1x1" ? "compact" : "inline";
  });
  const tone = () => props.tone ?? "default";
  const hasDetails = () => (props.details?.length ?? 0) > 0;

  const renderHeader = (options?: { showBadge?: boolean }) => (
    <div class="flex items-center justify-between gap-2">
      <span class="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
        <Show when={props.icon !== undefined}>
          <span
            class={["flex shrink-0 items-center", TONE_ACCENT_CLASS[tone()]]}
            aria-hidden="true"
          >
            {props.icon}
          </span>
        </Show>
        <span class="truncate">{props.title}</span>
      </span>
      <Show
        when={
          (props.badge !== undefined && options?.showBadge !== false) ||
          props.headerAction !== undefined
        }
      >
        <div class="flex shrink-0 items-center gap-1">
          <Show when={props.badge !== undefined && options?.showBadge !== false}>
            <span class="shrink-0 rounded-full bg-st-surface-subtle px-2.5 py-0.5 text-xs font-medium text-st-muted">
              {props.badge}
            </span>
          </Show>
          <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
        </div>
      </Show>
    </div>
  );

  const renderValueBlock = (sizeClass: string) => (
    <div class="flex shrink-0 items-baseline gap-1.5">
      <span
        class={[
          "leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums",
          sizeClass,
        ]}
      >
        {props.value}
      </span>
      <Show when={props.unit !== undefined}>
        <span class="text-sm font-medium text-st-muted">{props.unit}</span>
      </Show>
    </div>
  );

  const detailGridClass = () => {
    const count = props.details?.length ?? 0;
    if (cardMode() === "tall") {
      if (count >= 3)
        return "grid-cols-1 @[200px]/st-card:grid-cols-2 @[380px]/st-card:grid-cols-3";
      if (count === 2) return "grid-cols-1 @[200px]/st-card:grid-cols-2";
      return "grid-cols-1";
    }
    if (count >= 3) return "grid-cols-3";
    if (count === 2) return "grid-cols-2";
    return "grid-cols-1";
  };

  const isInteractive = () => props.onCardClick !== undefined;

  function handleCardClick(event: MouseEvent & { currentTarget: HTMLElement; target: Element }) {
    if (typeof rest.onClick === "function") {
      rest.onClick(event);
    }
    if (!props.onCardClick || event.defaultPrevented) return;
    if (isCardInteractiveTarget(event.target, event.currentTarget)) return;
    props.onCardClick();
  }

  function handleCardKeyDown(
    event: KeyboardEvent & { currentTarget: HTMLElement; target: Element },
  ) {
    if (typeof rest.onKeyDown === "function") {
      rest.onKeyDown(event);
    }
    if (!props.onCardClick || event.defaultPrevented) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      props.onCardClick();
    }
  }

  return (
    <section
      {...rest}
      ref={mergeElementRefs(rest.ref, cardBox.ref)}
      data-slot="metric-card"
      data-surface={surfaceMode()}
      data-layout={layoutMode()}
      data-tone={tone()}
      data-interactive={isInteractive() ? "true" : undefined}
      role={isInteractive() ? (rest.role ?? "button") : rest.role}
      tabindex={isInteractive() ? (rest.tabindex ?? 0) : rest.tabindex}
      aria-label={
        isInteractive()
          ? (props.cardClickAriaLabel ??
            rest["aria-label"] ??
            (typeof props.title === "string" ? props.title : undefined))
          : rest["aria-label"]
      }
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      class={[
        "@container/st-card st-home-card justify-between gap-1.5",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <Switch>
        <Match when={cardMode() === "compact"}>
          <div class="flex min-h-0 flex-1 flex-col justify-between gap-1.5">
            {renderHeader({ showBadge: false })}
            <div class="flex min-h-0 flex-1 flex-col justify-center gap-0.5">
              {renderValueBlock("text-[26px] @[220px]/st-card:text-[30px]")}
              <Show when={props.caption !== undefined}>
                <span class="truncate text-xs text-st-subtle-foreground">{props.caption}</span>
              </Show>
            </div>
          </div>
        </Match>

        <Match when={cardMode() === "tall"}>
          <div class="flex min-h-0 flex-1 flex-col justify-between gap-1.5">
            {renderHeader()}
            <div class="flex min-h-0 flex-1 flex-col justify-center gap-1">
              {renderValueBlock("text-[34px] @[360px]/st-card:text-[42px]")}
              <Show when={props.caption !== undefined}>
                <span class="truncate text-xs text-st-subtle-foreground">{props.caption}</span>
              </Show>
            </div>
            <Show when={hasDetails() || props.action !== undefined || props.footer !== undefined}>
              <div class="flex w-full shrink-0 flex-col gap-2">
                <Show when={hasDetails()}>
                  <div class={["grid w-full min-w-0 gap-1.5", detailGridClass()]}>
                    <For each={props.details ?? []}>
                      {(detail) => (
                        <div class="st-metric-tile min-w-0 px-2 py-1">
                          <span class="truncate text-xs leading-tight text-st-subtle-foreground">
                            {detail.label}
                          </span>
                          <span class="truncate text-sm leading-tight font-semibold text-st-foreground tabular-nums">
                            {detail.value}
                          </span>
                        </div>
                      )}
                    </For>
                  </div>
                </Show>
                <Show when={props.footer !== undefined || props.action !== undefined}>
                  <div class="flex shrink-0 items-center justify-end gap-1.5">
                    {props.footer}
                    {props.action}
                  </div>
                </Show>
              </div>
            </Show>
          </div>
        </Match>

        <Match when={cardMode() === "inline"}>
          <div class="flex min-h-0 flex-1 flex-col justify-between gap-1.5">
            {renderHeader()}

            <div class="flex min-h-0 flex-1 flex-col justify-end gap-1.5 @[380px]/st-card:flex-row @[380px]/st-card:items-end @[380px]/st-card:justify-between @[380px]/st-card:gap-3">
              <div class="flex min-w-0 items-baseline justify-between gap-2 @[380px]/st-card:flex-col @[380px]/st-card:items-start @[380px]/st-card:justify-end @[380px]/st-card:gap-0.5">
                {renderValueBlock("text-[28px] @[380px]/st-card:text-[34px]")}
                <Show when={props.caption !== undefined}>
                  <span class="min-w-0 truncate text-xs text-st-subtle-foreground">
                    {props.caption}
                  </span>
                </Show>
              </div>

              <Show when={hasDetails() || props.action !== undefined || props.footer !== undefined}>
                <div class="flex min-w-0 shrink-0 items-center justify-end gap-2 @[380px]/st-card:max-w-[62%]">
                  <Show when={hasDetails()}>
                    <div
                      class={[
                        "grid min-w-0 flex-1 gap-1.5 @[380px]/st-card:flex-initial",
                        detailGridClass(),
                      ]}
                    >
                      <For each={props.details ?? []}>
                        {(detail) => (
                          <div class="st-metric-tile min-w-0 px-2 py-1 @[460px]/st-card:min-w-[5.5rem]">
                            <span class="truncate text-xs leading-tight text-st-subtle-foreground">
                              {detail.label}
                            </span>
                            <span class="truncate text-sm leading-tight font-semibold text-st-foreground tabular-nums">
                              {detail.value}
                            </span>
                          </div>
                        )}
                      </For>
                    </div>
                  </Show>
                  <Show when={props.footer !== undefined || props.action !== undefined}>
                    <div class="flex shrink-0 items-center gap-1.5">
                      {props.footer}
                      {props.action}
                    </div>
                  </Show>
                </div>
              </Show>
            </div>
          </div>
        </Match>
      </Switch>
    </section>
  );
}
