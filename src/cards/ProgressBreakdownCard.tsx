import type { JSX } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { Meter, MeterIndicator, MeterTrack, type MeterTone } from "../components/Meter/Meter";
import { createCardBoxSize, mergeElementRefs } from "./cardContainerSize";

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

export const PROGRESS_BREAKDOWN_LAYOUTS = ["1x2", "2x2"] as const;
export type ProgressBreakdownLayout =
  | (typeof PROGRESS_BREAKDOWN_LAYOUTS)[number]
  | (`${number}x${number}` & {});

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

function ProgressBreakdownRow(props: { item: ProgressBreakdownItem }) {
  const percent = () => computeItemPercent(props.item.value, props.item.max);
  const metaText = () =>
    props.item.meta ??
    (props.item.max !== undefined ? `${props.item.value}/${props.item.max}` : undefined);
  const isInteractive = () => props.item.onClick !== undefined;

  const titleInner = () => (
    <>
      <Show when={props.item.icon !== undefined}>
        <span class="flex shrink-0 items-center text-st-muted" aria-hidden="true">
          {props.item.icon}
        </span>
      </Show>
      <span class="truncate">{props.item.label}</span>
    </>
  );

  const renderRowBody = () => (
    <div class="flex w-full min-w-0 flex-col gap-1">
      <div class="flex items-center justify-between gap-2 text-xs">
        <Show
          when={isInteractive()}
          fallback={
            <span class="flex min-w-0 items-center gap-1.5 font-medium text-st-foreground">
              {titleInner()}
            </span>
          }
        >
          <Button
            unstyled
            type="button"
            onClick={() => props.item.onClick?.()}
            class="st-plain-button st-home-row-trigger min-w-0 gap-1.5 font-medium text-st-foreground"
          >
            {titleInner()}
          </Button>
        </Show>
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
        tone={props.item.tone ?? "accent"}
        aria-label={props.item.ariaLabel ?? props.item.label}
        class={isInteractive() ? "st-home-row-meter" : undefined}
      >
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
    </div>
  );

  return (
    <Show
      when={isInteractive()}
      fallback={<div class="flex items-center py-0.5">{renderRowBody()}</div>}
    >
      <div class="st-home-row">{renderRowBody()}</div>
    </Show>
  );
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
  const layoutMode = (): ProgressBreakdownLayout => props.layout ?? "2x2";
  const cardBox = createCardBoxSize();
  const showBreakdown = () =>
    cardBox.size().height > 0 ? cardBox.size().height >= 180 : layoutMode() === "2x2";
  const computedSegments = createMemo(() => computeProgressSegments(props.segments ?? []));
  const hasSegments = () => computedSegments().length > 0;
  const hasItems = () => (props.items?.length ?? 0) > 0;

  const distributionLabel = createMemo(() => {
    if (props.distributionAriaLabel) return props.distributionAriaLabel;
    const segs = computedSegments();
    if (segs.length === 0) return "";
    return segs.map((s) => `${s.label} ${s.value}`).join(", ");
  });

  const renderHeader = () => (
    <div class="flex shrink-0 items-center justify-between gap-2">
      <span class="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
        <Show when={props.icon !== undefined}>
          <span class="flex shrink-0 items-center text-st-accent-text" aria-hidden="true">
            {props.icon}
          </span>
        </Show>
        <span class="truncate">{props.title}</span>
      </span>
      <Show when={props.summary !== undefined}>
        <span class="shrink-0 truncate text-xs font-normal text-st-subtle-foreground tabular-nums">
          {props.summary}
        </span>
      </Show>
    </div>
  );

  const renderSegmentTiles = () => (
    <Show when={hasSegments()}>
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
        <For each={computedSegments()} keyed={(seg) => seg.id}>
          {(seg) => (
            <div class="st-metric-tile min-w-0 px-1.5 py-1 @[340px]/st-card:px-2 @[340px]/st-card:py-1.5 @[460px]/st-card:min-w-[5.25rem]">
              <span class="inline-flex min-w-0 items-center gap-1 text-xs leading-tight text-st-subtle-foreground">
                <span
                  class="st-breakdown-dot"
                  data-tone={seg().tone ?? "accent"}
                  aria-hidden="true"
                />
                <span class="truncate">{seg().label}</span>
              </span>
              <span class="text-sm leading-tight font-semibold text-st-foreground tabular-nums">
                {seg().value}
              </span>
            </div>
          )}
        </For>
      </div>
    </Show>
  );

  const renderDistributionBar = () => (
    <Show when={hasSegments()}>
      <div role="img" aria-label={distributionLabel()} class="st-breakdown-track shrink-0">
        <For each={computedSegments()} keyed={(seg) => seg.id}>
          {(seg) => (
            <Show when={seg().percent > 0}>
              <div
                style={{ width: `${seg().percent}%` }}
                class="st-breakdown-segment"
                data-tone={seg().tone ?? "accent"}
              />
            </Show>
          )}
        </For>
      </div>
    </Show>
  );

  const itemsGridClass = () => {
    const count = props.items?.length ?? 0;
    if (count >= 4) {
      return "grid min-h-0 flex-1 content-start auto-rows-max grid-cols-1 gap-1.5 overflow-y-auto pt-0.5 pr-0.5 @[420px]/st-card:grid-cols-2";
    }
    return "grid min-h-0 flex-1 content-center auto-rows-[minmax(max-content,4.75rem)] grid-cols-1 gap-1.5 overflow-y-auto pt-0.5 pr-0.5";
  };

  const showItems = () => showBreakdown() && hasItems();
  const showFooter = () => showBreakdown() && props.footer !== undefined;

  return (
    <section
      {...rest}
      ref={mergeElementRefs(rest.ref, cardBox.ref)}
      data-slot="progress-breakdown-card"
      data-surface={surfaceMode()}
      data-layout={layoutMode()}
      class={[
        "@container/st-card st-home-card gap-1.5",
        !showItems() && !showFooter() ? "justify-between" : "",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      {renderHeader()}

      <div class={["flex flex-col gap-1.5", !hasSegments() && !showItems() ? "my-auto" : ""]}>
        <div class="flex flex-col gap-1.5 @[380px]/st-card:flex-row @[380px]/st-card:items-end @[380px]/st-card:justify-between @[380px]/st-card:gap-3">
          <div class="flex min-w-0 items-baseline justify-between gap-2 @[380px]/st-card:flex-col @[380px]/st-card:items-start @[380px]/st-card:justify-end @[380px]/st-card:gap-0.5">
            <span class="shrink-0 text-[24px] leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums @[260px]/st-card:text-[30px] @[440px]/st-card:text-[34px]">
              {props.value}
            </span>
            <Show when={props.subtitle !== undefined}>
              <span class="min-w-0 truncate text-xs font-medium text-st-subtle-foreground">
                {props.subtitle}
              </span>
            </Show>
          </div>
          <Show when={hasSegments()}>
            <div class="w-full min-w-0 @[380px]/st-card:w-auto @[380px]/st-card:max-w-[65%] @[380px]/st-card:shrink-0">
              {renderSegmentTiles()}
            </div>
          </Show>
        </div>
        {renderDistributionBar()}
      </div>

      <Show when={showItems()}>
        <div class={itemsGridClass()}>
          <For each={props.items ?? []} keyed={(item) => item.id}>
            {(item) => <ProgressBreakdownRow item={item()} />}
          </For>
        </div>
      </Show>

      <Show when={showFooter()}>
        <div class="flex shrink-0 items-center justify-end">{props.footer}</div>
      </Show>
    </section>
  );
}
