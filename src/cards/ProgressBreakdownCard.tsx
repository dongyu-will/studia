import type { JSX } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { Meter, MeterIndicator, MeterTrack, type MeterTone } from "../components/Meter/Meter";
import type { CardLayout } from "./cardGridSize";

export type ProgressSegmentTone = "accent" | "success" | "warning" | "destructive" | "neutral";

export interface ProgressSegment {
  id: string;
  label: string;
  value: number;
  tone?: ProgressSegmentTone;
}

export interface ComputedProgressSegment extends ProgressSegment {
  percent: number;
}

export interface ProgressBreakdownItem {
  id: string;
  label: string;
  value: number;
  max?: number;
  meta?: string;
  tone?: MeterTone;
  icon?: JSX.Element;
  ariaLabel?: string;
  onClick?: () => void;
}

export type ProgressBreakdownLayout = CardLayout;

export interface ProgressBreakdownCardProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  title: JSX.Element;
  icon?: JSX.Element;
  summary?: JSX.Element;
  value: string | number;
  subtitle?: JSX.Element;
  segments?: readonly ProgressSegment[];
  distributionAriaLabel?: string;
  items?: readonly ProgressBreakdownItem[];
  layout?: ProgressBreakdownLayout;
  surface?: "card" | "plain";
  footer?: JSX.Element;
  class?: string;
}

/**
 * Computes non-negative integer percentages summing to 100 using largest-remainder allocation.
 */
export function computeProgressSegments(
  segments: readonly ProgressSegment[],
): ComputedProgressSegment[] {
  const sanitized = segments.map((seg) => ({
    ...seg,
    value: Number.isFinite(seg.value) && seg.value > 0 ? seg.value : 0,
  }));
  const total = sanitized.reduce((sum, seg) => sum + seg.value, 0);
  if (total <= 0) {
    return sanitized.map((seg) => ({ ...seg, percent: 0 }));
  }

  const raw = sanitized.map((seg, index) => {
    const exact = (seg.value / total) * 100;
    const floor = Math.floor(exact);
    return {
      index,
      seg,
      floor,
      remainder: seg.value > 0 ? exact - floor : -1,
    };
  });

  let remaining = 100 - raw.reduce((sum, entry) => sum + entry.floor, 0);
  const byRemainder = [...raw].sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  const percents = raw.map((entry) => entry.floor);

  for (const entry of byRemainder) {
    if (remaining <= 0) break;
    if (entry.seg.value <= 0) continue;
    percents[entry.index] += 1;
    remaining -= 1;
  }

  return sanitized.map((seg, index) => ({
    ...seg,
    percent: percents[index],
  }));
}

/**
 * Computes a clamped 0..100 integer percentage for an item value against an optional maximum.
 */
export function computeItemPercent(value: number, max?: number): number {
  if (!Number.isFinite(value)) return 0;
  if (max === undefined) {
    return Math.max(0, Math.min(100, Math.round(value)));
  }
  if (!Number.isFinite(max) || max <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((value / max) * 100)));
}

export function ProgressBreakdownCard(props: ProgressBreakdownCardProps) {
  const rest = omit(
    props,
    "title",
    "icon",
    "summary",
    "value",
    "subtitle",
    "segments",
    "distributionAriaLabel",
    "items",
    "layout",
    "surface",
    "footer",
    "class",
  );

  const surfaceMode = () => props.surface ?? "card";
  const layoutMode = () => props.layout ?? "auto";
  const computedSegments = createMemo(() => computeProgressSegments(props.segments ?? []));
  const hasSegments = () => computedSegments().length > 0;
  const hasItems = () => (props.items?.length ?? 0) > 0;

  const distributionLabel = createMemo(() => {
    if (props.distributionAriaLabel) return props.distributionAriaLabel;
    const segs = computedSegments();
    if (segs.length === 0) return "";
    return segs.map((s) => `${s.label} ${s.value}`).join(", ");
  });

  const renderHeader = (options?: { showSummary?: boolean; hideSummaryBelowSm?: boolean }) => (
    <div class="flex items-center justify-between gap-2">
      <span class="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
        <Show when={props.icon !== undefined}>
          <span class="flex shrink-0 items-center text-st-accent-text" aria-hidden="true">
            {props.icon}
          </span>
        </Show>
        <span class="truncate">{props.title}</span>
      </span>
      <Show when={props.summary !== undefined && options?.showSummary !== false}>
        <span
          class={[
            "shrink-0 truncate text-xs font-normal text-st-subtle-foreground tabular-nums",
            options?.hideSummaryBelowSm ? "hidden @[220px]/st-card:inline" : "",
          ]}
        >
          {props.summary}
        </span>
      </Show>
    </div>
  );

  const renderLegend = () => (
    <Show when={hasSegments()}>
      <div class="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-st-muted tabular-nums">
        <For each={computedSegments()}>
          {(seg) => (
            <span class="inline-flex items-center gap-1.5">
              <span class="st-breakdown-dot" data-tone={seg.tone ?? "accent"} aria-hidden="true" />
              <span>{seg.label}</span>
              <strong class="font-semibold text-st-foreground">{seg.value}</strong>
            </span>
          )}
        </For>
      </div>
    </Show>
  );

  const renderDistributionBar = () => (
    <Show when={hasSegments()}>
      <div role="img" aria-label={distributionLabel()} class="st-breakdown-track shrink-0">
        <For each={computedSegments()}>
          {(seg) => (
            <Show when={seg.percent > 0}>
              <div
                style={{ width: `${seg.percent}%` }}
                class="st-breakdown-segment"
                data-tone={seg.tone ?? "accent"}
              />
            </Show>
          )}
        </For>
      </div>
    </Show>
  );

  const renderItemRow = (item: ProgressBreakdownItem) => {
    const percent = () => computeItemPercent(item.value, item.max);
    const metaText = () =>
      item.meta ?? (item.max !== undefined ? `${item.value}/${item.max}` : undefined);
    const rowBody = (
      <div class="flex w-full min-w-0 flex-col gap-1.5">
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="flex min-w-0 items-center gap-1.5 font-medium text-st-foreground">
            <Show when={item.icon !== undefined}>
              <span class="flex shrink-0 items-center text-st-muted" aria-hidden="true">
                {item.icon}
              </span>
            </Show>
            <span class="truncate">{item.label}</span>
          </span>
          <span class="shrink-0 text-st-subtle-foreground tabular-nums">
            <strong class="font-semibold text-st-foreground">{percent()}%</strong>
            <Show when={metaText() !== undefined}>
              <span class="hidden @[200px]/st-card:inline"> · {metaText()}</span>
            </Show>
          </span>
        </div>
        <Meter
          value={percent()}
          min={0}
          max={100}
          size="sm"
          tone={item.tone ?? "accent"}
          aria-label={item.ariaLabel ?? item.label}
        >
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      </div>
    );

    return (
      <Show when={item.onClick !== undefined} fallback={<div class="py-0.5">{rowBody}</div>}>
        <Button
          unstyled
          type="button"
          onClick={() => item.onClick?.()}
          class="st-plain-button st-home-row"
        >
          {rowBody}
        </Button>
      </Show>
    );
  };

  const renderBreakdownList = (scrollable = false) => (
    <Show when={hasItems()}>
      <div
        class={[
          "flex min-h-0 flex-col gap-2",
          scrollable ? "flex-1 overflow-y-auto pr-0.5" : "justify-center",
        ]}
      >
        <For each={props.items ?? []}>{(item) => renderItemRow(item)}</For>
      </div>
    </Show>
  );

  const is1x1 = () => layoutMode() === "1x1";
  const is1x2 = () => layoutMode() === "1x2";
  const is2x1 = () => layoutMode() === "2x1";
  const is2x2 = () => layoutMode() === "2x2";

  return (
    <section
      {...rest}
      data-slot="progress-breakdown-card"
      data-surface={surfaceMode()}
      data-layout={layoutMode()}
      class={[
        "@container/st-card st-home-card gap-3",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <Show
        when={!is1x1()}
        fallback={
          <div class="flex min-h-0 flex-1 flex-col justify-between gap-2">
            {renderHeader({ showSummary: false })}
            <div class="flex min-w-0 flex-col gap-1">
              <span class="text-[32px] leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums">
                {props.value}
              </span>
              <Show when={props.subtitle !== undefined}>
                <span class="truncate text-xs font-medium text-st-subtle-foreground">
                  {props.subtitle}
                </span>
              </Show>
            </div>
            {renderDistributionBar()}
          </div>
        }
      >
        <Show
          when={!is1x2()}
          fallback={
            <div class="flex min-h-0 flex-1 flex-col justify-between gap-2">
              {renderHeader()}
              <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span class="shrink-0 text-[34px] leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums">
                  {props.value}
                </span>
                {renderLegend()}
              </div>
              {renderDistributionBar()}
            </div>
          }
        >
          <div
            class={[
              "grid min-h-0 flex-1 gap-3.5",
              is2x2() && hasItems()
                ? "grid-cols-1 @[460px]/st-card:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] @[460px]/st-card:items-stretch"
                : layoutMode() === "auto" && hasItems()
                  ? "grid-cols-1 @[520px]/st-card:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] @[520px]/st-card:items-stretch"
                  : "grid-cols-1",
            ]}
          >
            <div
              class={["flex min-h-0 flex-col gap-2.5", is2x1() ? "shrink-0" : "justify-between"]}
            >
              {renderHeader({ hideSummaryBelowSm: is2x1() })}

              <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span
                  class={[
                    "leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums",
                    is2x1()
                      ? "text-[34px]"
                      : is2x2()
                        ? "text-[38px] @[460px]/st-card:text-[44px]"
                        : "text-[36px] @[420px]/st-card:text-[42px]",
                  ]}
                >
                  {props.value}
                </span>
                <Show when={props.subtitle !== undefined}>
                  <span class="text-xs font-medium text-st-subtle-foreground">
                    {props.subtitle}
                  </span>
                </Show>
              </div>

              <Show when={is2x2() && hasSegments()} fallback={renderLegend()}>
                <div
                  class={[
                    "grid gap-1.5",
                    computedSegments().length >= 3
                      ? "grid-cols-3"
                      : computedSegments().length === 2
                        ? "grid-cols-2"
                        : "grid-cols-1",
                  ]}
                >
                  <For each={computedSegments()}>
                    {(seg) => (
                      <div class="st-metric-tile px-2.5 py-2">
                        <span class="inline-flex items-center gap-1 text-xs text-st-subtle-foreground">
                          <span
                            class="st-breakdown-dot"
                            data-tone={seg.tone ?? "accent"}
                            aria-hidden="true"
                          />
                          <span class="truncate">{seg.label}</span>
                        </span>
                        <span class="text-lg leading-none font-semibold text-st-foreground tabular-nums">
                          {seg.value}
                        </span>
                      </div>
                    )}
                  </For>
                </div>
              </Show>

              {renderDistributionBar()}
            </div>

            {renderBreakdownList(is2x1() || is2x2())}
          </div>

          <Show when={props.footer !== undefined}>
            <div class="flex shrink-0 items-center justify-end">{props.footer}</div>
          </Show>
        </Show>
      </Show>
    </section>
  );
}
