import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, createUniqueId, For, Match, omit, Show, Switch } from "solid-js";
import { callEventHandler } from "../internal/compose";
import { createCardBoxSize, isMeasuredBox, mergeElementRefs } from "./cardContainerSize";
import { isCardInteractiveTarget } from "./CardSettingsDialog";

export const TREND_LAYOUTS = ["1x1", "1x2"] as const;
export type TrendLayout = (typeof TREND_LAYOUTS)[number] | (`${number}x${number}` & {});

export type TrendChartKind = "line" | "bar";
export type TrendTone = "accent" | "success" | "warning" | "destructive" | "neutral";

export interface TrendPoint {
  label: string;
  value: number;
  meta?: string;
}

export interface TrendCoord {
  index: number;
  x: number;
  y: number;
  barHeight: number;
  point: TrendPoint;
}

export interface TrendGeometry {
  coords: TrendCoord[];
  linePath: string;
  areaPath: string;
  min: number;
  max: number;
  delta: number;
  baselineY: number;
}

export interface TrendCardProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  title: JSX.Element;
  icon?: JSX.Element;
  value: string | number;
  unit?: JSX.Element;
  delta?: JSX.Element;
  deltaTone?: TrendTone;
  headerAction?: JSX.Element;
  onCardClick?: () => void;
  cardClickAriaLabel?: string;
  caption?: JSX.Element;
  points: readonly TrendPoint[];
  kind?: TrendChartKind;
  tone?: TrendTone;
  layout?: TrendLayout;
  chartAriaLabel?: string;
  emptyText?: string;
  formatPointValue?: (point: TrendPoint) => string;
  surface?: "card" | "plain";
  class?: string;
}

function roundCoord(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Computes normalized SVG coordinates, polyline path, area fill path, and range metadata
 * for a sequence of numeric trend points. Handles empty, single-point, flat, and NaN inputs safely.
 */
export function computeTrendGeometry(
  points: readonly TrendPoint[],
  width = 220,
  height = 56,
  padX = 6,
  padY = 6,
): TrendGeometry {
  const safeW = Number.isFinite(width) && width > 0 ? width : 220;
  const safeH = Number.isFinite(height) && height > 0 ? height : 56;
  const baselineY = roundCoord(safeH - padY);

  const sanitized = points.map((point) => ({
    ...point,
    value: Number.isFinite(point.value) ? point.value : 0,
  }));

  if (sanitized.length === 0) {
    return {
      coords: [],
      linePath: "",
      areaPath: "",
      min: 0,
      max: 0,
      delta: 0,
      baselineY,
    };
  }

  let min = sanitized[0].value;
  let max = sanitized[0].value;
  for (const pt of sanitized) {
    if (pt.value < min) min = pt.value;
    if (pt.value > max) max = pt.value;
  }

  const innerW = Math.max(1, safeW - padX * 2);
  const innerH = Math.max(1, safeH - padY * 2);
  const span = max - min;
  const barMax = Math.max(max, 0);

  const coords: TrendCoord[] = sanitized.map((point, index) => {
    const x =
      sanitized.length === 1
        ? roundCoord(safeW / 2)
        : roundCoord(padX + (index / (sanitized.length - 1)) * innerW);

    const normalized = span === 0 ? 0.5 : (point.value - min) / span;
    const y = roundCoord(padY + (1 - normalized) * innerH);

    const barRatio = barMax <= 0 ? 0 : Math.max(0, Math.min(1, point.value / barMax));
    const barHeight = roundCoord(Math.max(point.value > 0 ? 3 : 1, barRatio * innerH));

    return { index, x, y, barHeight, point };
  });

  let linePath = "";
  let areaPath = "";
  if (coords.length === 1) {
    const only = coords[0];
    linePath = `M ${padX} ${only.y} L ${roundCoord(safeW - padX)} ${only.y}`;
    areaPath = `${linePath} L ${roundCoord(safeW - padX)} ${baselineY} L ${padX} ${baselineY} Z`;
  } else {
    linePath = coords.map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
    const first = coords[0];
    const last = coords[coords.length - 1];
    areaPath = `${linePath} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
  }

  const delta = sanitized[sanitized.length - 1].value - sanitized[0].value;

  return {
    coords,
    linePath,
    areaPath,
    min,
    max,
    delta,
    baselineY,
  };
}

const TONE_TEXT_CLASS: Record<TrendTone, string> = {
  accent: "text-st-accent-text",
  success: "text-st-success",
  warning: "text-st-warning",
  destructive: "text-st-destructive-text",
  neutral: "text-st-muted",
};

const DELTA_BADGE_CLASS: Record<TrendTone, string> = {
  accent: "bg-st-accent-bg text-st-accent-text",
  success: "bg-st-success-bg text-st-success",
  warning: "bg-st-warning-bg text-st-warning",
  destructive: "bg-st-destructive-bg text-st-destructive-text",
  neutral: "bg-st-surface-subtle text-st-muted",
};

export function TrendCard(props: TrendCardProps) {
  const rest = omit(
    props,
    "title",
    "icon",
    "value",
    "unit",
    "delta",
    "deltaTone",
    "headerAction",
    "onCardClick",
    "cardClickAriaLabel",
    "caption",
    "points",
    "kind",
    "tone",
    "layout",
    "chartAriaLabel",
    "emptyText",
    "formatPointValue",
    "surface",
    "class",
  );

  const gradientId = `st-trend-fill-${createUniqueId()}`;
  const surfaceMode = () => props.surface ?? "card";
  const layoutMode = (): TrendLayout => props.layout ?? "1x2";
  const cardBox = createCardBoxSize();
  const chartBox = createCardBoxSize();
  const cardMode = createMemo<"compact" | "inline" | "tall">(() => {
    const size = cardBox.size();
    if (isMeasuredBox(size)) {
      if (size.height >= 180) return "tall";
      if (size.width < 320) return "compact";
      return "inline";
    }
    return layoutMode() === "1x1" ? "compact" : "inline";
  });
  const isCompact = () => cardMode() === "compact";
  const kind = (): TrendChartKind => props.kind ?? "line";
  const tone = (): TrendTone => props.tone ?? "accent";
  const deltaTone = (): TrendTone => props.deltaTone ?? tone();

  const [hoveredIdx, setHoveredIdx] = createSignal<number | null>(null);
  const [chartFocused, setChartFocused] = createSignal(false);

  const svgWidth = () =>
    chartBox.size().width > 0 ? Math.max(80, chartBox.size().width) : isCompact() ? 180 : 240;
  const svgHeight = () =>
    chartBox.size().height > 0 ? Math.max(36, chartBox.size().height) : isCompact() ? 38 : 58;

  const geometry = createMemo(() =>
    computeTrendGeometry(props.points, svgWidth(), svgHeight(), 6, 6),
  );

  const activePoint = createMemo(() => {
    const idx = hoveredIdx();
    if (idx === null) return null;
    return geometry().coords[idx]?.point ?? null;
  });

  const highlightedCoord = createMemo(() => {
    const coords = geometry().coords;
    if (coords.length === 0) return null;
    const idx = hoveredIdx();
    return idx !== null && coords[idx] ? coords[idx] : coords[coords.length - 1];
  });

  const firstLabel = () => geometry().coords[0]?.point.label;
  const lastLabel = () => {
    const coords = geometry().coords;
    return coords.length > 0 ? coords[coords.length - 1].point.label : undefined;
  };

  const chartLabel = createMemo(() => {
    if (props.chartAriaLabel) return props.chartAriaLabel;
    const coords = geometry().coords;
    if (coords.length === 0) return "Trend chart";
    const first = coords[0].point;
    const last = coords[coords.length - 1].point;
    return `${first.label}: ${first.value} → ${last.label}: ${last.value}`;
  });

  const barWidth = createMemo(() => {
    const count = geometry().coords.length;
    if (count === 0) return 8;
    const available = svgWidth() - 12;
    return Math.max(4, Math.min(18, Math.floor((available / count) * 0.62)));
  });

  const formatPointSummary = (pt: TrendPoint): string => {
    if (props.formatPointValue) return props.formatPointValue(pt);
    return pt.meta ? `${pt.label} · ${pt.value} (${pt.meta})` : `${pt.label} · ${pt.value}`;
  };

  const activePointSummary = createMemo(() => {
    const pt = activePoint();
    return pt ? formatPointSummary(pt) : undefined;
  });

  const activeCaption = () => activePointSummary() ?? props.caption;

  const chartFocusAriaLabel = createMemo(() => {
    const summary = activePointSummary();
    return summary ? `${chartLabel()} — ${summary}` : chartLabel();
  });

  function handleChartFocus() {
    setChartFocused(true);
    const coords = geometry().coords;
    if (coords.length === 0) return;
    setHoveredIdx((prev) => {
      if (prev === null || prev < 0 || prev >= coords.length) {
        return coords.length - 1;
      }
      return prev;
    });
  }

  function handleChartBlur() {
    setChartFocused(false);
    setHoveredIdx(null);
  }

  function handleChartKeyDown(event: KeyboardEvent) {
    const coords = geometry().coords;
    if (coords.length === 0) return;
    const lastIdx = coords.length - 1;
    const raw = hoveredIdx();
    const current = raw !== null && raw >= 0 && raw <= lastIdx ? raw : lastIdx;

    let next: number | null = null;
    if (event.key === "ArrowLeft") {
      next = Math.max(0, current - 1);
    } else if (event.key === "ArrowRight") {
      next = Math.min(lastIdx, current + 1);
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = lastIdx;
    }

    if (next === null) return;
    event.preventDefault();
    event.stopPropagation();
    setHoveredIdx(next);
  }

  const renderChart = () => (
    <Show
      when={geometry().coords.length > 0}
      fallback={
        <div class="flex h-full min-h-9 items-center justify-center rounded-lg bg-st-surface-subtle/60 px-2 text-[11px] text-st-subtle-foreground">
          {props.emptyText ?? "No data"}
        </div>
      }
    >
      <div
        class="st-trend-chart flex h-full min-h-0 min-w-0 flex-1 flex-col gap-1"
        data-tone={tone()}
        onPointerLeave={() => {
          if (!chartFocused()) {
            setHoveredIdx(null);
          }
        }}
      >
        <div
          ref={chartBox.ref}
          tabindex={0}
          role="group"
          data-slot="trend-chart-viewport"
          data-card-click-ignore=""
          aria-label={chartFocusAriaLabel()}
          onFocus={handleChartFocus}
          onBlur={handleChartBlur}
          onKeyDown={handleChartKeyDown}
          class="st-trend-chart-viewport min-h-9 w-full flex-1 rounded-md"
        >
          <svg
            role="img"
            aria-label={chartLabel()}
            viewBox={`0 0 ${svgWidth()} ${svgHeight()}`}
            class="h-full w-full overflow-visible"
          >
            <Show
              when={kind() === "line"}
              fallback={
                <g>
                  <For each={geometry().coords}>
                    {(coord) => {
                      const count = () => geometry().coords.length;
                      const xPos = () => {
                        const bw = barWidth();
                        if (count() === 1) return (svgWidth() - bw) / 2;
                        const step = (svgWidth() - 12 - bw) / (count() - 1);
                        return 6 + coord.index * step;
                      };
                      const isHighlighted = () =>
                        hoveredIdx() !== null
                          ? hoveredIdx() === coord.index
                          : coord.index === count() - 1;
                      return (
                        <rect
                          x={xPos()}
                          y={geometry().baselineY - coord.barHeight}
                          width={barWidth()}
                          height={coord.barHeight}
                          rx={Math.min(3, barWidth() / 2)}
                          data-active={isHighlighted() ? "true" : undefined}
                          class="st-trend-bar"
                          onPointerEnter={() => setHoveredIdx(coord.index)}
                        />
                      );
                    }}
                  </For>
                </g>
              }
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="currentColor" stop-opacity="0.24" />
                  <stop offset="100%" stop-color="currentColor" stop-opacity="0.01" />
                </linearGradient>
              </defs>
              <path d={geometry().areaPath} fill={`url(#${gradientId})`} class="st-trend-area" />
              <path
                d={geometry().linePath}
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="st-trend-line"
              />
              <Show when={highlightedCoord()}>
                {(coord) => (
                  <circle
                    cx={coord().x}
                    cy={coord().y}
                    r={isCompact() ? 2.75 : 3.25}
                    class="st-trend-dot"
                  />
                )}
              </Show>
              <Show when={geometry().coords.length > 1}>
                <For each={geometry().coords}>
                  {(coord) => {
                    const hitW = () => Math.max(10, (svgWidth() - 12) / geometry().coords.length);
                    return (
                      <rect
                        x={coord.x - hitW() / 2}
                        y={0}
                        width={hitW()}
                        height={svgHeight()}
                        fill="transparent"
                        class="cursor-pointer"
                        onPointerEnter={() => setHoveredIdx(coord.index)}
                      />
                    );
                  }}
                </For>
              </Show>
            </Show>
          </svg>
          <span class="sr-only" aria-live="polite" aria-atomic="true">
            {activePointSummary() ?? ""}
          </span>
        </div>

        <Show when={!isCompact() && firstLabel() !== undefined}>
          <div class="flex shrink-0 items-center justify-between gap-2 text-[10px] text-st-subtle-foreground tabular-nums">
            <span class="truncate">{firstLabel()}</span>
            <Show when={lastLabel() !== undefined && lastLabel() !== firstLabel()}>
              <span class="truncate">{lastLabel()}</span>
            </Show>
          </div>
        </Show>
      </div>
    </Show>
  );

  const isInteractive = () => props.onCardClick !== undefined;

  function handleCardClick(event: MouseEvent & { currentTarget: HTMLElement; target: Element }) {
    callEventHandler(rest.onClick, event);
    if (!props.onCardClick || event.defaultPrevented) return;
    if (isCardInteractiveTarget(event.target, event.currentTarget)) return;
    props.onCardClick();
  }

  function handleCardKeyDown(
    event: KeyboardEvent & { currentTarget: HTMLElement; target: Element },
  ) {
    callEventHandler(rest.onKeyDown, event);
    if (!props.onCardClick || event.defaultPrevented) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      props.onCardClick();
    }
  }

  const titleInner = () => (
    <>
      <Show when={props.icon !== undefined}>
        <span class={["flex shrink-0 items-center", TONE_TEXT_CLASS[tone()]]} aria-hidden="true">
          {props.icon}
        </span>
      </Show>
      <span class="truncate">{props.title}</span>
    </>
  );

  return (
    <section
      {...rest}
      ref={mergeElementRefs(rest.ref, cardBox.ref)}
      data-slot="trend-card"
      data-surface={surfaceMode()}
      data-layout={layoutMode()}
      data-kind={kind()}
      data-tone={tone()}
      data-interactive={isInteractive() ? "true" : undefined}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      class={[
        "@container/st-card st-home-card justify-between gap-1.5",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <div class="flex shrink-0 items-center justify-between gap-2">
        <Show
          when={isInteractive()}
          fallback={
            <span class="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
              {titleInner()}
            </span>
          }
        >
          <button
            type="button"
            aria-label={
              props.cardClickAriaLabel ??
              (typeof props.title === "string" ? props.title : "Card settings")
            }
            onClick={() => props.onCardClick?.()}
            class="st-card-click-trigger text-sm font-semibold text-st-foreground"
          >
            {titleInner()}
          </button>
        </Show>
        <Show when={props.delta !== undefined || props.headerAction !== undefined}>
          <div class="flex shrink-0 items-center gap-1">
            <Show when={props.delta !== undefined}>
              <span
                class={[
                  "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
                  DELTA_BADGE_CLASS[deltaTone()],
                ]}
              >
                {props.delta}
              </span>
            </Show>
            <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
          </div>
        </Show>
      </div>

      <Switch>
        <Match when={cardMode() === "compact"}>
          <div class="flex min-h-0 flex-1 flex-col justify-end gap-1">
            <div class="flex shrink-0 items-baseline gap-1">
              <span class="text-[24px] leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums @[260px]/st-card:text-[28px]">
                {props.value}
              </span>
              <Show when={props.unit !== undefined}>
                <span class="text-xs font-medium text-st-muted">{props.unit}</span>
              </Show>
            </div>
            <div class="flex min-h-0 flex-1 flex-col">{renderChart()}</div>
          </div>
        </Match>

        <Match when={cardMode() === "tall"}>
          <div class="flex min-h-0 flex-1 flex-col gap-1.5">
            <div class="flex shrink-0 flex-col gap-0.5">
              <div class="flex items-baseline gap-1.5">
                <span class="text-[30px] leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums @[380px]/st-card:text-[36px]">
                  {props.value}
                </span>
                <Show when={props.unit !== undefined}>
                  <span class="text-sm font-medium text-st-muted">{props.unit}</span>
                </Show>
              </div>
              <Show when={activeCaption() !== undefined}>
                <span class="truncate text-xs text-st-subtle-foreground tabular-nums">
                  {activeCaption()}
                </span>
              </Show>
            </div>

            <div class="flex min-h-0 flex-1 flex-col">{renderChart()}</div>
          </div>
        </Match>

        <Match when={cardMode() === "inline"}>
          <div class="flex min-h-0 flex-1 items-end justify-between gap-2">
            <div class="flex min-w-0 shrink-0 flex-col justify-end gap-0.5">
              <div class="flex items-baseline gap-1.5">
                <span class="text-[30px] leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums @[380px]/st-card:text-[34px]">
                  {props.value}
                </span>
                <Show when={props.unit !== undefined}>
                  <span class="text-sm font-medium text-st-muted">{props.unit}</span>
                </Show>
              </div>
              <Show when={activeCaption() !== undefined}>
                <span class="max-w-[11rem] truncate text-xs text-st-subtle-foreground tabular-nums @[380px]/st-card:max-w-[14rem]">
                  {activeCaption()}
                </span>
              </Show>
            </div>

            <div class="flex min-w-0 flex-1 flex-col self-stretch @[380px]/st-card:max-w-[58%]">
              {renderChart()}
            </div>
          </div>
        </Match>
      </Switch>
    </section>
  );
}
