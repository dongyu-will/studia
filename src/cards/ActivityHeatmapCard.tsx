import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, omit, Show } from "solid-js";
import {
  HeatmapCell,
  HeatmapGrid,
  HeatmapRow,
  type GridCell,
} from "../components/HeatmapGrid/HeatmapGrid";
import { createCardBoxSize } from "./cardContainerSize";
import { isCardInteractiveTarget } from "./CardSettingsDialog";

import { IsometricHeatmap } from "./IsometricHeatmap";
import {
  buildActivityHeatmapMatrix,
  type ActivityHeatmapDay,
  type ActivityHeatmapLevel,
  type ActivityHeatmapMatrix,
  type ActivityHeatmapMatrixCell,
  type ActivityHeatmapTone,
} from "./activityMatrix";
export * from "./activityMatrix";

export const ACTIVITY_HEATMAP_LAYOUTS = ["1x1", "1x2", "2x1", "2x2", "3x2"] as const;
export type ActivityHeatmapLayout =
  | (typeof ACTIVITY_HEATMAP_LAYOUTS)[number]
  | (`${number}x${number}` & {});

export interface ActivityHeatmapCellLayout {
  cellPx: number;
  gapPx: number;
}

/**
 * Computes square cell size and gap in pixels so a `rows × cols` heatmap fits the viewport
 * without distorting cells into bars or overflowing vertically.
 */
export function computeActivityHeatmapCellLayout(
  width: number,
  height: number,
  rows: number,
  cols: number,
): ActivityHeatmapCellLayout {
  const safeRows = Math.max(1, Math.floor(rows));
  const safeCols = Math.max(1, Math.floor(cols));
  const safeW = Number.isFinite(width) && width > 0 ? width : 0;
  const safeH = Number.isFinite(height) && height > 0 ? height : 0;

  const minCell = 6;
  const maxCell = 28;

  if (safeW <= 0 && safeH <= 0) {
    return { cellPx: 12, gapPx: 3 };
  }

  // Choose the roomiest gap tier that fits the resulting square cell size monotonically.
  const tiers: readonly [gapPx: number, minCellForTier: number][] = [
    [4, 18],
    [3, 10],
    [2, 0],
  ];
  for (const [gapPx, minCellForTier] of tiers) {
    const byW = safeW > 0 ? (safeW - (safeCols - 1) * gapPx) / safeCols : Infinity;
    const byH = safeH > 0 ? (safeH - (safeRows - 1) * gapPx) / safeRows : Infinity;
    const raw = Math.min(byW, byH);
    const cellPx = Math.max(minCell, Math.min(maxCell, Math.floor(raw)));
    if (cellPx >= minCellForTier) {
      return { cellPx, gapPx };
    }
  }

  return { cellPx: minCell, gapPx: 2 };
}

/**
 * Returns how many square week columns fit inside `width` for a given `cellPx` and `gapPx`.
 */
export function computeActivityHeatmapColumnCapacity(
  width: number,
  cellPx: number,
  gapPx: number,
): number {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(cellPx) || cellPx <= 0) return 0;
  const safeGap = Number.isFinite(gapPx) && gapPx > 0 ? gapPx : 0;
  return Math.max(1, Math.floor((width + safeGap) / (cellPx + safeGap)));
}

/**
 * Returns the default pixel gap matching a fixed square `cellPx`.
 */
export function resolveActivityHeatmapGap(cellPx: number): number {
  if (cellPx >= 16) return 4;
  if (cellPx >= 10) return 3;
  return 2;
}

/**
 * Returns how many stacked `rows`-tall heatmap bands fit inside `height`.
 */
export function computeActivityHeatmapBandCapacity(
  height: number,
  rows: number,
  cellPx: number,
  gapPx: number,
  bandGapPx = 10,
): number {
  if (
    !Number.isFinite(height) ||
    height <= 0 ||
    !Number.isFinite(rows) ||
    rows <= 0 ||
    !Number.isFinite(cellPx) ||
    cellPx <= 0
  ) {
    return 1;
  }
  const safeGap = Number.isFinite(gapPx) && gapPx > 0 ? gapPx : 0;
  const safeBandGap = Number.isFinite(bandGapPx) && bandGapPx > 0 ? bandGapPx : 0;
  const bandHeight = rows * cellPx + (rows - 1) * safeGap;
  return Math.max(1, Math.floor((height + safeBandGap) / (bandHeight + safeBandGap)));
}

export interface ActivityHeatmapAdaptiveGrid {
  rows: number;
  cols: number;
  cellPx: number;
  gapPx: number;
}

/**
 * Computes an adaptive square-cell grid (`rows × cols`, `cellPx`, `gapPx`) that fills
 * the available viewport cleanly across compact and expanded card sizes.
 */
export function computeAdaptiveActivityHeatmapGrid(
  width: number,
  height: number,
): ActivityHeatmapAdaptiveGrid {
  const safeW = Number.isFinite(width) && width > 0 ? width : 0;
  const safeH = Number.isFinite(height) && height > 0 ? height : 0;
  const gapPx = 3;
  const targetCell = 14;
  const minCell = 8;
  const maxCell = 16;

  if (safeW <= 0 || safeH <= 0) {
    return { rows: 7, cols: 1, cellPx: targetCell, gapPx };
  }

  const cols = Math.max(1, Math.floor((safeW + gapPx) / (targetCell + gapPx)));
  const rows = Math.max(1, Math.floor((safeH + gapPx) / (targetCell + gapPx)));
  const byW = Math.floor((safeW - (cols - 1) * gapPx) / cols);
  const byH = Math.floor((safeH - (rows - 1) * gapPx) / rows);
  const cellPx = Math.max(minCell, Math.min(maxCell, Math.min(byW, byH)));

  return { rows, cols, cellPx, gapPx };
}

export interface ActivityHeatmapCardProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  title: JSX.Element;
  icon?: JSX.Element;
  summary?: JSX.Element;
  headerAction?: JSX.Element;
  onCardClick?: () => void;
  cardClickAriaLabel?: string;
  days: readonly ActivityHeatmapDay[];
  rows?: number;
  cellSize?: number;
  cellGap?: number;
  fitWidth?: boolean;
  tone?: ActivityHeatmapTone;
  view?: "grid" | "isometric";
  selectedDayId?: string;
  resetViewLabel?: string;
  zoomInLabel?: string;
  zoomOutLabel?: string;
  gridAriaLabel?: string;
  emptyText?: string;
  showLegend?: boolean;
  legendLowLabel?: string;
  legendHighLabel?: string;
  formatDayAriaLabel?: (day: ActivityHeatmapDay) => string;
  formatDaySummary?: (day: ActivityHeatmapDay) => JSX.Element;
  onSelectDay?: (day: ActivityHeatmapDay) => void;
  layout?: ActivityHeatmapLayout;
  surface?: "card" | "plain";
  class?: string;
}

const LEGEND_LEVELS: readonly ActivityHeatmapLevel[] = [0, 1, 2, 3, 4];

function groupBandCellsByRow(band: ActivityHeatmapMatrix): ActivityHeatmapMatrixCell[][] {
  const rows: ActivityHeatmapMatrixCell[][] = Array.from({ length: band.rows }, () => []);
  for (const cell of band.cells) {
    rows[cell.row]?.push(cell);
  }
  for (const rowCells of rows) {
    rowCells.sort((a, b) => a.col - b.col);
  }
  return rows;
}

export function ActivityHeatmapCard(props: ActivityHeatmapCardProps) {
  const rest = omit(
    props,
    "title",
    "icon",
    "summary",
    "headerAction",
    "onCardClick",
    "cardClickAriaLabel",
    "days",
    "rows",
    "cellSize",
    "cellGap",
    "fitWidth",
    "tone",
    "gridAriaLabel",
    "view",
    "selectedDayId",
    "resetViewLabel",
    "zoomInLabel",
    "zoomOutLabel",
    "emptyText",
    "showLegend",
    "legendLowLabel",
    "legendHighLabel",
    "formatDayAriaLabel",
    "formatDaySummary",
    "onSelectDay",
    "layout",
    "surface",
    "class",
  );

  const surfaceMode = () => props.surface ?? "card";
  const layoutMode = (): ActivityHeatmapLayout => props.layout ?? "1x2";
  const tone = (): ActivityHeatmapTone => props.tone ?? "success";
  const fullMatrix = createMemo(() => buildActivityHeatmapMatrix(props.days, props.rows ?? 7));
  const [activeDay, setActiveDay] = createSignal<ActivityHeatmapDay | null>(null);
  const viewportBox = createCardBoxSize();

  const isFixedSize = () =>
    props.cellSize !== undefined && Number.isFinite(props.cellSize) && props.cellSize > 0;

  const adaptiveGrid = createMemo(() => {
    const vp = viewportBox.size();
    if (!props.fitWidth || isFixedSize() || props.rows !== undefined) return undefined;
    if (vp.width <= 0 || vp.height <= 0) return undefined;
    return computeAdaptiveActivityHeatmapGrid(vp.width, vp.height);
  });

  const cellLayout = createMemo((): ActivityHeatmapCellLayout => {
    if (isFixedSize()) {
      const cellPx = Math.max(4, Math.floor(props.cellSize!));
      const gapPx =
        props.cellGap !== undefined && Number.isFinite(props.cellGap) && props.cellGap >= 0
          ? Math.floor(props.cellGap)
          : resolveActivityHeatmapGap(cellPx);
      return { cellPx, gapPx };
    }
    const adaptive = adaptiveGrid();
    if (adaptive) {
      return { cellPx: adaptive.cellPx, gapPx: adaptive.gapPx };
    }
    const vp = viewportBox.size();
    const base = fullMatrix();
    if (props.fitWidth && vp.height > 0 && base.cols > 0) {
      return computeActivityHeatmapCellLayout(0, vp.height, base.rows, base.cols);
    }
    return computeActivityHeatmapCellLayout(vp.width, vp.height, base.rows, base.cols);
  });

  const bandGapPx = createMemo(() => Math.max(8, cellLayout().gapPx * 4));

  const bands = createMemo((): ActivityHeatmapMatrix[] => {
    const base = fullMatrix();
    if (base.cols === 0) return [];
    if (!props.fitWidth) return [base];
    const vp = viewportBox.size();
    if (vp.width <= 0) return [base];

    const adaptive = adaptiveGrid();
    if (adaptive) {
      const capacity = adaptive.rows * adaptive.cols;
      const visibleDays = props.days.length > capacity ? props.days.slice(-capacity) : props.days;
      return [buildActivityHeatmapMatrix(visibleDays, adaptive.rows, base.maxCount)];
    }

    const colsPerBand = computeActivityHeatmapColumnCapacity(
      vp.width,
      cellLayout().cellPx,
      cellLayout().gapPx,
    );
    if (colsPerBand <= 0) return [base];

    if (isFixedSize() && props.rows === undefined && vp.height > 0) {
      const cols = colsPerBand;
      const rows = computeActivityHeatmapColumnCapacity(
        vp.height,
        cellLayout().cellPx,
        cellLayout().gapPx,
      );
      const capacity = rows * cols;
      const visibleDays = props.days.length > capacity ? props.days.slice(-capacity) : props.days;
      return [buildActivityHeatmapMatrix(visibleDays, rows, base.maxCount)];
    }

    const maxBands =
      isFixedSize() && vp.height > 0
        ? computeActivityHeatmapBandCapacity(
            vp.height,
            base.rows,
            cellLayout().cellPx,
            cellLayout().gapPx,
            bandGapPx(),
          )
        : 1;

    const maxCols = colsPerBand * maxBands;
    const startCol = Math.max(0, base.cols - maxCols);
    const visibleCols = base.cols - startCol;
    if (visibleCols <= colsPerBand) {
      if (startCol === 0) return [base];
      return [
        {
          rows: base.rows,
          cols: visibleCols,
          maxCount: base.maxCount,
          cells: base.cells
            .filter((cell) => cell.col >= startCol)
            .map((cell) => ({ ...cell, col: cell.col - startCol })),
        },
      ];
    }

    // Partition from the newest column backward so the bottom band is always full edge-to-edge.
    const result: ActivityHeatmapMatrix[] = [];
    let end = base.cols;
    while (end > startCol) {
      const bandStart = Math.max(startCol, end - colsPerBand);
      const bandCols = end - bandStart;
      result.unshift({
        rows: base.rows,
        cols: bandCols,
        maxCount: base.maxCount,
        cells: base.cells
          .filter((cell) => cell.col >= bandStart && cell.col < end)
          .map((cell) => ({ ...cell, col: cell.col - bandStart })),
      });
      end = bandStart;
    }
    return result;
  });

  const visible3dDays = createMemo(() => {
    const { width } = viewportBox.size();
    if (!props.fitWidth) return props.days;
    const rows = fullMatrix().rows;
    const columns = Math.max(3, Math.floor(width / 10));
    return props.days.slice(-columns * rows);
  });

  function handleActiveChange(band: ActivityHeatmapMatrix, cell: GridCell) {
    const found = band.cells.find(
      (item) => item.row === cell.row && item.col === cell.col && item.day && !item.disabled,
    );
    setActiveDay(found?.day ?? null);
  }

  function dayAriaLabel(day: ActivityHeatmapDay): string {
    if (props.formatDayAriaLabel) return props.formatDayAriaLabel(day);
    return day.label ?? `${day.date}: ${day.count}`;
  }

  const headerRight = () => {
    const hovered = activeDay();
    if (hovered) {
      if (props.formatDaySummary) return props.formatDaySummary(hovered);
      return hovered.label ?? `${hovered.date} · ${hovered.count}`;
    }
    return props.summary;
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

  const titleInner = () => (
    <>
      <Show when={props.icon !== undefined}>
        <span class="flex shrink-0 items-center text-st-accent-text" aria-hidden="true">
          {props.icon}
        </span>
      </Show>
      <span class="truncate">{props.title}</span>
    </>
  );

  return (
    <section
      {...rest}
      data-slot="activity-heatmap-card"
      data-surface={surfaceMode()}
      data-layout={layoutMode()}
      data-tone={tone()}
      data-interactive={isInteractive() ? "true" : undefined}
      onClick={handleCardClick}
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

        <div class="flex min-w-0 shrink-0 items-center gap-2">
          <Show when={headerRight() !== undefined}>
            <span class="truncate text-xs font-normal text-st-subtle-foreground tabular-nums">
              {headerRight()}
            </span>
          </Show>
          <Show when={props.showLegend && bands().length > 0}>
            <span
              class="hidden shrink-0 items-center gap-1 text-[10px] text-st-subtle-foreground @[380px]/st-card:inline-flex"
              aria-hidden="true"
            >
              <Show when={props.legendLowLabel !== undefined}>
                <span>{props.legendLowLabel}</span>
              </Show>
              <For each={LEGEND_LEVELS}>
                {(lv) => (
                  <span class="st-heatmap-legend-dot" data-tone={tone()} data-level={String(lv)} />
                )}
              </For>
              <Show when={props.legendHighLabel !== undefined}>
                <span>{props.legendHighLabel}</span>
              </Show>
            </span>
          </Show>
          <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
        </div>
      </div>

      <Show
        when={bands().length > 0}
        fallback={
          <div
            lang={props.emptyText === undefined ? "en" : undefined}
            class="flex min-h-14 flex-1 items-center justify-center rounded-[10px] bg-st-surface-subtle/60 px-3 py-2 text-center text-xs text-st-subtle-foreground"
          >
            {props.emptyText ?? "No activity yet"}
          </div>
        }
      >
        <div
          ref={viewportBox.ref}
          class="st-no-scrollbar flex min-h-0 flex-1 flex-col overflow-auto"
          onPointerLeave={() => setActiveDay(null)}
        >
          <Show
            when={props.view !== "isometric"}
            fallback={
              <IsometricHeatmap
                days={visible3dDays()}
                maxCount={fullMatrix().maxCount}
                rows={props.rows}
                tone={tone()}
                ariaLabel={
                  props.gridAriaLabel ?? (typeof props.title === "string" ? props.title : undefined)
                }
                resetViewLabel={props.resetViewLabel}
                zoomInLabel={props.zoomInLabel}
                zoomOutLabel={props.zoomOutLabel}
                selectedDayId={props.selectedDayId}
                onActiveDayChange={setActiveDay}
                onSelectDay={props.onSelectDay}
                formatDayAriaLabel={props.formatDayAriaLabel}
              />
            }
          >
            <div class="st-heatmap-bands" style={{ gap: `${bandGapPx()}px` }}>
              <For each={bands()}>
                {(band) => (
                  <HeatmapGrid
                    rows={band.rows}
                    cols={band.cols}
                    aria-label={
                      props.gridAriaLabel ??
                      (typeof props.title === "string" ? props.title : "Activity heatmap")
                    }
                    onActiveChange={(cell) => handleActiveChange(band, cell)}
                    class="st-heatmap-board"
                    data-cell-scale={
                      cellLayout().cellPx >= 16 ? "lg" : cellLayout().cellPx >= 10 ? "md" : "sm"
                    }
                    style={{
                      "grid-template-rows": `repeat(${band.rows}, ${cellLayout().cellPx}px)`,
                      gap: `${cellLayout().gapPx}px`,
                    }}
                  >
                    <For each={groupBandCellsByRow(band)}>
                      {(rowCells) => (
                        <HeatmapRow
                          class="st-heatmap-row"
                          style={{
                            "grid-template-columns": `repeat(${band.cols}, ${cellLayout().cellPx}px)`,
                            gap: `${cellLayout().gapPx}px`,
                          }}
                        >
                          <For each={rowCells}>
                            {(cell) => (
                              <HeatmapCell
                                id={cell.id}
                                row={cell.row}
                                col={cell.col}
                                disabled={cell.disabled}
                                aria-label={cell.day ? dayAriaLabel(cell.day) : undefined}
                                aria-hidden={cell.day ? undefined : "true"}
                                data-tone={tone()}
                                data-level={String(cell.level)}
                                data-placeholder={cell.day ? undefined : "true"}
                                class="st-heatmap-cell"
                                onPointerEnter={() => {
                                  if (cell.day && !cell.disabled) setActiveDay(cell.day);
                                }}
                                onFocus={() => {
                                  if (cell.day && !cell.disabled) setActiveDay(cell.day);
                                }}
                                onClick={() => {
                                  if (cell.day && !cell.disabled) {
                                    setActiveDay(cell.day);
                                    props.onSelectDay?.(cell.day);
                                  }
                                }}
                              />
                            )}
                          </For>
                        </HeatmapRow>
                      )}
                    </For>
                  </HeatmapGrid>
                )}
              </For>
            </div>
          </Show>
        </div>
      </Show>
    </section>
  );
}
