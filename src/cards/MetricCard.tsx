import type { JSX } from "@solidjs/web";
import { For, omit, Show } from "solid-js";
import type { CardLayout } from "./cardGridSize";

export type MetricTone = "default" | "accent" | "success" | "warning" | "destructive";
export type MetricLayout = CardLayout;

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
    "details",
    "action",
    "footer",
    "tone",
    "layout",
    "surface",
    "class",
  );

  const surfaceMode = () => props.surface ?? "card";
  const layoutMode = () => props.layout ?? "auto";
  const tone = () => props.tone ?? "default";
  const hasDetails = () => (props.details?.length ?? 0) > 0;

  const renderHeader = (options?: { showBadge?: boolean; hideBadgeBelowSm?: boolean }) => (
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
      <Show when={props.badge !== undefined && options?.showBadge !== false}>
        <span
          class={[
            "shrink-0 rounded-full bg-st-surface-subtle px-2.5 py-0.5 text-xs font-medium text-st-muted",
            options?.hideBadgeBelowSm ? "hidden @[200px]/st-card:inline-flex" : "",
          ]}
        >
          {props.badge}
        </span>
      </Show>
    </div>
  );

  const renderValueBlock = (sizeClass: string) => (
    <div class="flex items-baseline gap-1.5">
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

  const is1x1 = () => layoutMode() === "1x1";
  const is1x2 = () => layoutMode() === "1x2";
  const is2x1 = () => layoutMode() === "2x1";
  const is2x2 = () => layoutMode() === "2x2";

  return (
    <section
      {...rest}
      data-slot="metric-card"
      data-surface={surfaceMode()}
      data-layout={layoutMode()}
      data-tone={tone()}
      class={[
        "@container/st-card st-home-card justify-between gap-2.5",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <Show
        when={!is1x1()}
        fallback={
          <div class="flex min-h-0 flex-1 flex-col justify-between gap-1.5">
            {renderHeader({ showBadge: false })}
            <div class="flex min-h-0 flex-1 flex-col justify-center gap-1">
              {renderValueBlock("text-[32px]")}
              <Show when={props.caption !== undefined}>
                <span class="truncate text-xs text-st-subtle-foreground">{props.caption}</span>
              </Show>
            </div>
          </div>
        }
      >
        <Show
          when={!is1x2()}
          fallback={
            <div class="flex min-h-0 flex-1 items-center justify-between gap-3">
              <div class="flex min-w-0 flex-col justify-between gap-1.5">
                {renderHeader()}
                <Show when={props.caption !== undefined}>
                  <span class="truncate text-xs text-st-subtle-foreground">{props.caption}</span>
                </Show>
              </div>
              <div class="flex shrink-0 items-center gap-2.5">
                {renderValueBlock("text-[36px]")}
                <Show when={props.action !== undefined}>{props.action}</Show>
              </div>
            </div>
          }
        >
          {renderHeader({ hideBadgeBelowSm: is2x1() })}

          <div class="flex min-h-0 flex-1 flex-col justify-center gap-1.5">
            {renderValueBlock(
              is2x1()
                ? "text-[40px]"
                : is2x2()
                  ? "text-[44px] @[400px]/st-card:text-[52px]"
                  : "text-[40px] @[300px]/st-card:text-[52px]",
            )}
            <Show when={props.caption !== undefined}>
              <span class="text-xs font-medium text-st-subtle-foreground">{props.caption}</span>
            </Show>
          </div>

          <Show when={hasDetails()}>
            <div
              class={[
                "grid shrink-0 gap-2",
                is2x1()
                  ? "grid-cols-1"
                  : is2x2()
                    ? "grid-cols-2"
                    : "grid-cols-1 @[300px]/st-card:grid-cols-2",
              ]}
            >
              <For each={props.details ?? []}>
                {(detail) => (
                  <div class="st-metric-tile">
                    <span class="truncate text-xs text-st-subtle-foreground">{detail.label}</span>
                    <span class="truncate text-sm font-semibold text-st-foreground tabular-nums">
                      {detail.value}
                    </span>
                  </div>
                )}
              </For>
            </div>
          </Show>

          <Show when={props.action !== undefined || props.footer !== undefined}>
            <div class="flex shrink-0 items-center justify-end gap-2">
              {props.footer}
              {props.action}
            </div>
          </Show>
        </Show>
      </Show>
    </section>
  );
}
