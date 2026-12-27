import { bindDrag, dragThreshold } from "@ui-sdk/core";
import { createMemo, createSignal, onSettled, type Accessor } from "solid-js";
import {
  canAddBentoWidget,
  clampBentoNumber,
  computeBentoGridRowCount,
  findFirstAvailableBentoSlot,
  nudgeBentoItem,
  reorderBentoItem,
  resolveBentoGridPlacement,
  resolveBentoItemSizeChange,
  resolveBentoWidgetConfig,
  resolveBentoWidgetSizes,
  type BentoGridConfig,
  type BentoGridItem,
  type BentoWidgetSpec,
} from "./bentoGridMath";
import { getCardSizeSpan, type CardSize } from "./cardGridSize";

export type BentoPointerInteraction<TWidgetId extends string = string> =
  | {
      kind: "move";
      instanceId: string;
      widgetId: TWidgetId;
      originCol: number;
      originRow: number;
      size: CardSize;
      w: number;
      h: number;
      grabColOffset: number;
      grabRowOffset: number;
      startX: number;
      startY: number;
    }
  | {
      kind: "add";
      instanceId: string;
      widgetId: TWidgetId;
      size: CardSize;
      w: number;
      h: number;
      config?: Record<string, unknown>;
    };

export interface BentoGhostRect {
  col: number;
  row: number;
  size: CardSize;
  valid: boolean;
}

export interface CreateBentoGridEditorOptions<TWidgetId extends string = string> {
  items: Accessor<readonly BentoGridItem<TWidgetId>[]>;
  displayItems?: Accessor<readonly BentoGridItem<TWidgetId>[]>;
  onCommit: (next: BentoGridItem<TWidgetId>[]) => void;
  widgets: Record<TWidgetId, BentoWidgetSpec<TWidgetId>>;
  widgetIds?: readonly TWidgetId[];
  /** Start in edit mode for a dedicated layout editor, including during SSR. */
  initialEditMode?: boolean;
  cols?: number;
  maxRows?: number;
  minEditRows?: number;
  rowUnitPx?: number;
  gapPx?: number;
  minCanvasWidth?: number;
  noticeDurationMs?: number;
  createInstanceId?: (widgetId: TWidgetId, current: readonly BentoGridItem<TWidgetId>[]) => string;
}

function defaultCreateInstanceId<TWidgetId extends string>(
  widgetId: TWidgetId,
  existing: readonly BentoGridItem<TWidgetId>[],
  allowMultiple?: boolean,
): string {
  const used = new Set(existing.map((item) => item.instanceId));
  if (!allowMultiple && !used.has(widgetId)) {
    return widgetId;
  }
  if (!used.has(widgetId)) {
    return widgetId;
  }
  let suffix = 2;
  while (used.has(`${widgetId}-${suffix}`)) {
    suffix += 1;
  }
  return `${widgetId}-${suffix}`;
}

function sizeArea(size: CardSize): number {
  const span = getCardSizeSpan(size);
  return span.colSpan * span.rowSpan;
}

export function createBentoGridEditor<TWidgetId extends string = string>(
  options: CreateBentoGridEditorOptions<TWidgetId>,
) {
  const cols = options.cols ?? 4;
  if (!Number.isSafeInteger(cols) || cols < 1) {
    throw new RangeError("createBentoGridEditor: cols must be a positive integer");
  }
  const maxRows = options.maxRows ?? 12;
  const minEditRows = options.minEditRows ?? 4;
  const rowUnitPx = options.rowUnitPx ?? 150;
  const gapPx = options.gapPx ?? 14;
  const minCanvasWidth = options.minCanvasWidth ?? 860;
  const noticeDurationMs = options.noticeDurationMs ?? 2500;
  const gridConfig: BentoGridConfig<TWidgetId> = {
    cols,
    maxRows,
    minEditRows,
    widgets: options.widgets,
  };
  const widgetIds = options.widgetIds ?? (Object.keys(options.widgets) as TWidgetId[]);
  const widgetList = widgetIds.map((id) => options.widgets[id]);

  const [editMode, setEditMode] = createSignal(options.initialEditMode ?? false);
  const [selectedInstanceId, setSelectedInstanceId] = createSignal<string | null>(null);
  const [activeInteraction, setActiveInteraction] =
    createSignal<BentoPointerInteraction<TWidgetId> | null>(null);
  const [previewItems, setPreviewItems] = createSignal<BentoGridItem<TWidgetId>[] | null>(null);
  const [ghostRect, setGhostRect] = createSignal<BentoGhostRect | null>(null);
  const [pointerPos, setPointerPos] = createSignal<{ x: number; y: number } | null>(null);
  const [dockNotice, setDockNotice] = createSignal<string | null>(null);

  let gridCanvasEl: HTMLDivElement | undefined;
  let stopActiveDrag: (() => void) | null = null;
  let stopViewportListeners: (() => void) | null = null;
  let cachedCanvasRect: DOMRect | null = null;
  let cachedCanvasRectRows: number | null = null;
  let noticeTimerId: ReturnType<typeof setTimeout> | undefined;
  let focusFrameId: number | undefined;

  function clearNoticeTimer() {
    if (noticeTimerId !== undefined) {
      clearTimeout(noticeTimerId);
      noticeTimerId = undefined;
    }
  }

  function clearFocusFrame() {
    if (focusFrameId !== undefined) {
      if (typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(focusFrameId);
      }
      focusFrameId = undefined;
    }
  }

  function invalidateCachedCanvasRect() {
    cachedCanvasRect = null;
    cachedCanvasRectRows = null;
  }

  function setGridCanvasEl(el: HTMLDivElement | undefined) {
    if (gridCanvasEl !== el) {
      gridCanvasEl = el;
      invalidateCachedCanvasRect();
    }
  }

  function showDockNotice(message: string) {
    clearNoticeTimer();
    setDockNotice(message);
    noticeTimerId = setTimeout(() => {
      noticeTimerId = undefined;
      setDockNotice(null);
    }, noticeDurationMs);
  }

  function dismissDockNotice() {
    clearNoticeTimer();
    setDockNotice(null);
  }

  function detachPointerListeners() {
    if (stopActiveDrag) {
      stopActiveDrag();
      stopActiveDrag = null;
    }
  }

  function detachViewportListeners() {
    if (stopViewportListeners) {
      stopViewportListeners();
      stopViewportListeners = null;
    }
  }

  function attachViewportListeners() {
    detachViewportListeners();
    const view =
      gridCanvasEl?.ownerDocument?.defaultView ??
      (typeof window !== "undefined" ? window : undefined);
    if (!view) return;
    const onViewportChange = () => {
      invalidateCachedCanvasRect();
    };
    view.addEventListener("scroll", onViewportChange, { passive: true, capture: true });
    view.addEventListener("resize", onViewportChange, { passive: true });
    stopViewportListeners = () => {
      view.removeEventListener("scroll", onViewportChange, { capture: true });
      view.removeEventListener("resize", onViewportChange);
    };
  }

  onSettled(() => () => {
    detachPointerListeners();
    detachViewportListeners();
    invalidateCachedCanvasRect();
    clearNoticeTimer();
    clearFocusFrame();
  });

  const displayedItems = () =>
    previewItems() ?? (options.displayItems ? options.displayItems() : options.items());

  const orderedDisplayedItems = createMemo(() =>
    [...displayedItems()].sort((a, b) => a.row - b.row || a.col - b.col),
  );

  const orderedIndexById = createMemo(() => {
    const ordered = orderedDisplayedItems();
    const map = new Map<string, number>();
    for (let i = 0; i < ordered.length; i += 1) {
      map.set(ordered[i].instanceId, i);
    }
    return map;
  });

  const canvasRows = createMemo(() =>
    computeBentoGridRowCount(displayedItems(), editMode(), gridConfig),
  );

  const canAddWidget = (widgetId: TWidgetId) =>
    canAddBentoWidget(options.items(), widgetId, options.widgets);

  const addableWidgetIds = createMemo(() =>
    widgetIds.filter((id) => canAddBentoWidget(options.items(), id, options.widgets)),
  );

  function getWidgetSizes(widgetId: TWidgetId): readonly CardSize[] {
    const spec = options.widgets[widgetId];
    return spec ? resolveBentoWidgetSizes(spec) : ["compact"];
  }

  function nextInstanceId(
    widgetId: TWidgetId,
    current: readonly BentoGridItem<TWidgetId>[],
  ): string {
    if (options.createInstanceId) {
      return options.createInstanceId(widgetId, current);
    }
    return defaultCreateInstanceId(widgetId, current, options.widgets[widgetId]?.allowMultiple);
  }

  function getInteractionCanvasRect(): DOMRect | undefined {
    if (!gridCanvasEl) return undefined;
    const rows = canvasRows();
    if (!cachedCanvasRect || cachedCanvasRectRows !== rows) {
      cachedCanvasRect = gridCanvasEl.getBoundingClientRect();
      cachedCanvasRectRows = rows;
    }
    return cachedCanvasRect;
  }

  function getGridRowStep(rect?: DOMRect): number {
    const targetRect = rect ?? gridCanvasEl?.getBoundingClientRect();
    if (targetRect) {
      const h = targetRect.height;
      const rows = canvasRows();
      if (h > 0 && rows > 0) {
        return (h + gapPx) / rows;
      }
    }
    return rowUnitPx + gapPx;
  }

  function clearInteraction() {
    detachPointerListeners();
    detachViewportListeners();
    invalidateCachedCanvasRect();
    setActiveInteraction(null);
    setPreviewItems(null);
    setGhostRect(null);
    setPointerPos(null);
  }

  function enterEditMode() {
    setEditMode(true);
    setSelectedInstanceId(null);
    clearInteraction();
    dismissDockNotice();
  }

  function toggleEditMode() {
    if (editMode()) {
      setEditMode(false);
      setSelectedInstanceId(null);
      clearInteraction();
      dismissDockNotice();
      return;
    }
    enterEditMode();
  }

  function clientToGridCell(
    clientX: number,
    clientY: number,
    rect?: DOMRect,
  ): { col: number; row: number; inside: boolean } {
    const targetRect = rect ?? gridCanvasEl?.getBoundingClientRect();
    if (!targetRect) return { col: 0, row: 0, inside: false };
    const inside =
      clientX >= targetRect.left &&
      clientX <= targetRect.right &&
      clientY >= targetRect.top &&
      clientY <= targetRect.bottom;
    const relX = clampBentoNumber(
      (clientX - targetRect.left) / Math.max(1, targetRect.width),
      0,
      0.9999,
    );
    const maxRowIdx = Math.max(0, canvasRows() - 1);
    return {
      col: clampBentoNumber(Math.floor(relX * cols), 0, cols - 1),
      row: clampBentoNumber(
        Math.floor((clientY - targetRect.top) / getGridRowStep(targetRect)),
        0,
        maxRowIdx,
      ),
      inside,
    };
  }

  function focusSelectedCard() {
    clearFocusFrame();
    if (typeof requestAnimationFrame !== "function") return;
    focusFrameId = requestAnimationFrame(() => {
      focusFrameId = undefined;
      gridCanvasEl
        ?.querySelector<HTMLElement>('[data-selected="true"]')
        ?.focus({ preventScroll: true });
    });
  }

  function startPointerInteraction(
    event: PointerEvent,
    ix: BentoPointerInteraction<TWidgetId>,
    initialRect?: DOMRect,
  ) {
    if (!editMode() || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }
    if (!gridCanvasEl) {
      return;
    }
    const measuredRect = initialRect ?? gridCanvasEl.getBoundingClientRect();
    if (measuredRect.width < minCanvasWidth) {
      return;
    }
    if (
      ix.kind === "move" &&
      event.pointerType === "touch" &&
      selectedInstanceId() !== ix.instanceId
    ) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    clearInteraction();
    const hostEl = (event.currentTarget as HTMLElement | null) ?? gridCanvasEl;
    if (!hostEl) return;

    cachedCanvasRect = measuredRect;
    cachedCanvasRectRows = canvasRows();
    attachViewportListeners();

    let dragStarted = ix.kind !== "move";
    if (dragStarted) {
      setActiveInteraction(ix);
      if (ix.kind === "add") {
        setPointerPos({ x: event.clientX, y: event.clientY });
      }
    }

    const baseItems = options.items();
    const existingConfig =
      ix.kind === "add" ? ix.config : baseItems.find((b) => b.instanceId === ix.instanceId)?.config;
    let lastTargetKey: string | null = null;

    stopActiveDrag = bindDrag(hostEl, event, {
      threshold: ix.kind === "move" ? dragThreshold : 0,
      cancelOnEscape: true,
      onStart: () => {
        if (!dragStarted) {
          dragStarted = true;
          setActiveInteraction(ix);
        }
      },
      onMove: ({ x, y }) => {
        if (ix.kind === "add") {
          setPointerPos({ x, y });
        }
        const rect = getInteractionCanvasRect();
        if (!rect) return;

        if (ix.kind === "move") {
          const cell = clientToGridCell(x, y, rect);
          const maxMoveRow = Math.max(0, Math.min(maxRows - ix.h, canvasRows() - ix.h));
          const nextCol = clampBentoNumber(cell.col - ix.grabColOffset, 0, cols - ix.w);
          const nextRow = clampBentoNumber(cell.row - ix.grabRowOffset, 0, maxMoveRow);
          const targetKey = `move:${nextCol}:${nextRow}`;
          if (targetKey === lastTargetKey) return;
          lastTargetKey = targetKey;

          const candidate: BentoGridItem<TWidgetId> = {
            instanceId: ix.instanceId,
            widgetId: ix.widgetId,
            col: nextCol,
            row: nextRow,
            size: ix.size,
            ...(existingConfig ? { config: existingConfig } : {}),
          };
          const resolved = resolveBentoGridPlacement(baseItems, candidate, gridConfig, "move");
          if (resolved) {
            const placed = resolved.find((r) => r.instanceId === ix.instanceId) ?? candidate;
            setPreviewItems(resolved);
            setGhostRect({
              col: placed.col,
              row: placed.row,
              size: placed.size,
              valid: true,
            });
          } else {
            setPreviewItems(null);
            setGhostRect({
              col: nextCol,
              row: nextRow,
              size: ix.size,
              valid: false,
            });
          }
          return;
        }

        const cell = clientToGridCell(x, y, rect);
        const targetKey = cell.inside ? `add:1:${cell.col}:${cell.row}` : "add:0";
        if (targetKey === lastTargetKey) return;
        lastTargetKey = targetKey;

        if (!cell.inside) {
          setPreviewItems(null);
          setGhostRect(null);
          return;
        }
        const spec = options.widgets[ix.widgetId];
        const allowed = resolveBentoWidgetSizes(spec);
        const defaultArea = sizeArea(ix.size);
        const sizesToTry: CardSize[] = [
          ix.size,
          ...allowed
            .filter((s) => s !== ix.size && sizeArea(s) <= defaultArea)
            .sort((a, b) => sizeArea(b) - sizeArea(a)),
        ];
        for (const sz of sizesToTry) {
          const { colSpan, rowSpan } = getCardSizeSpan(sz);
          if (colSpan > cols || rowSpan > maxRows) continue;
          const nextCol = clampBentoNumber(cell.col - Math.floor(colSpan / 2), 0, cols - colSpan);
          const maxAddRow = Math.max(0, Math.min(maxRows - rowSpan, canvasRows() - 1));
          const nextRow = clampBentoNumber(cell.row - Math.floor(rowSpan / 2), 0, maxAddRow);
          const candidate: BentoGridItem<TWidgetId> = {
            instanceId: ix.instanceId,
            widgetId: ix.widgetId,
            col: nextCol,
            row: nextRow,
            size: sz,
            ...(ix.config ? { config: ix.config } : {}),
          };
          const resolved = resolveBentoGridPlacement(baseItems, candidate, gridConfig, "add");
          if (resolved) {
            const placed = resolved.find((r) => r.instanceId === ix.instanceId) ?? candidate;
            setPreviewItems(resolved);
            setGhostRect({
              col: placed.col,
              row: placed.row,
              size: placed.size,
              valid: true,
            });
            return;
          }
        }
        const smallest = [...allowed].sort((a, b) => sizeArea(a) - sizeArea(b))[0] ?? ix.size;
        const smallestSpan = getCardSizeSpan(smallest);
        setPreviewItems(null);
        setGhostRect({
          col: clampBentoNumber(cell.col, 0, Math.max(0, cols - smallestSpan.colSpan)),
          row: clampBentoNumber(
            cell.row,
            0,
            Math.max(
              0,
              Math.min(maxRows - smallestSpan.rowSpan, canvasRows() - smallestSpan.rowSpan),
            ),
          ),
          size: smallest,
          valid: false,
        });
      },
      onEnd: (_endEvent, canceled) => {
        stopActiveDrag = null;
        if (dragStarted && !canceled) {
          const next = previewItems();
          if (next) {
            options.onCommit(next);
          }
        }
        clearInteraction();
      },
    });
  }

  function startCardMove(event: PointerEvent, item: BentoGridItem<TWidgetId>) {
    if (
      !editMode() ||
      !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0) ||
      !gridCanvasEl
    ) {
      return;
    }
    const { colSpan, rowSpan } = getCardSizeSpan(item.size);
    const initialRect = gridCanvasEl.getBoundingClientRect();
    const cell = clientToGridCell(event.clientX, event.clientY, initialRect);
    startPointerInteraction(
      event,
      {
        kind: "move",
        instanceId: item.instanceId,
        widgetId: item.widgetId,
        originCol: item.col,
        originRow: item.row,
        size: item.size,
        w: colSpan,
        h: rowSpan,
        grabColOffset: clampBentoNumber(cell.col - item.col, 0, colSpan - 1),
        grabRowOffset: clampBentoNumber(cell.row - item.row, 0, rowSpan - 1),
        startX: event.clientX,
        startY: event.clientY,
      },
      initialRect,
    );
  }

  function startDockAdd(event: PointerEvent, widgetId: TWidgetId) {
    if (event.pointerType === "touch") return;
    const current = options.items();
    if (!canAddBentoWidget(current, widgetId, options.widgets)) return;
    const spec = options.widgets[widgetId];
    const span = getCardSizeSpan(spec.defaultSize);
    const itemConfig = resolveBentoWidgetConfig(options.widgets, widgetId);
    startPointerInteraction(event, {
      kind: "add",
      instanceId: nextInstanceId(widgetId, current),
      widgetId,
      size: spec.defaultSize,
      w: span.colSpan,
      h: span.rowSpan,
      ...(itemConfig ? { config: itemConfig } : {}),
    });
  }

  function commit(next: BentoGridItem<TWidgetId>[] | null): boolean {
    if (!next) return false;
    if (stopActiveDrag) clearInteraction();
    const selected = selectedInstanceId();
    if (selected !== null && !next.some((item) => item.instanceId === selected)) {
      setSelectedInstanceId(null);
    }
    options.onCommit(next);
    return true;
  }

  function addWidget(widgetId: TWidgetId): boolean {
    const current = options.items();
    if (!canAddBentoWidget(current, widgetId, options.widgets)) return false;
    const itemConfig = resolveBentoWidgetConfig(options.widgets, widgetId);
    const placed = findFirstAvailableBentoSlot(
      current,
      widgetId,
      nextInstanceId(widgetId, current),
      gridConfig,
      itemConfig,
    );
    return commit(placed ? [...current, placed] : null);
  }

  function removeWidget(instanceId: string): boolean {
    const current = options.items();
    const next = current.filter((item) => item.instanceId !== instanceId);
    return commit(next.length === current.length ? null : next);
  }

  function nudgeWidget(instanceId: string, dx: number, dy: number): boolean {
    return commit(nudgeBentoItem(options.items(), instanceId, dx, dy, gridConfig));
  }

  function reorderWidget(instanceId: string, dir: -1 | 1): boolean {
    return commit(reorderBentoItem(options.items(), instanceId, dir, gridConfig));
  }

  function canSetWidgetSize(instanceId: string, size: CardSize): boolean {
    return resolveBentoItemSizeChange(options.items(), instanceId, size, gridConfig) !== null;
  }

  function setWidgetSize(instanceId: string, size: CardSize): boolean {
    return commit(resolveBentoItemSizeChange(options.items(), instanceId, size, gridConfig));
  }

  return {
    items: options.items,
    widgets: options.widgets,
    widgetList,
    cols,
    gapPx,
    editMode,
    selectedInstanceId,
    setSelectedInstanceId,
    activeInteraction,
    previewItems,
    ghostRect,
    pointerPos,
    dockNotice,
    setGridCanvasEl,
    showDockNotice,
    dismissDockNotice,
    displayedItems,
    orderedDisplayedItems,
    orderedIndexById,
    canvasRows,
    addableWidgetIds,
    canAddWidget,
    getWidgetSizes,
    addWidget,
    removeWidget,
    nudgeWidget,
    reorderWidget,
    canSetWidgetSize,
    setWidgetSize,
    enterEditMode,
    toggleEditMode,
    focusSelectedCard,
    startCardMove,
    startDockAdd,
  };
}

export type BentoGridEditorController<TWidgetId extends string = string> = ReturnType<
  typeof createBentoGridEditor<TWidgetId>
>;
