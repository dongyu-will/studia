import { bindDrag, dragThreshold } from "@ui-sdk/core";
import { createMemo, createSignal, onSettled, type Accessor } from "solid-js";
import {
  canAddBentoWidget,
  clampBentoNumber,
  clampBentoResizeToFreeSpace,
  computeBentoGridRowCount,
  findFirstAvailableBentoSlot,
  nudgeBentoItem,
  reorderBentoItem,
  resolveBentoGridPlacement,
  resolveBentoWidgetConfig,
  type BentoGridConfig,
  type BentoGridItem,
  type BentoWidgetSpec,
} from "./bentoGridMath";

export type BentoPointerInteraction<TWidgetId extends string = string> =
  | {
      kind: "move";
      instanceId: string;
      widgetId: TWidgetId;
      originCol: number;
      originRow: number;
      w: number;
      h: number;
      grabColOffset: number;
      grabRowOffset: number;
      startX: number;
      startY: number;
    }
  | {
      kind: "resize";
      instanceId: string;
      widgetId: TWidgetId;
      originCol: number;
      originRow: number;
      originW: number;
      originH: number;
      startX: number;
      startY: number;
    }
  | {
      kind: "add";
      instanceId: string;
      widgetId: TWidgetId;
      w: number;
      h: number;
      config?: Record<string, unknown>;
    };

export interface BentoGhostRect {
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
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
  let noticeTimerId: ReturnType<typeof setTimeout> | undefined;

  function clearNoticeTimer() {
    if (noticeTimerId !== undefined) {
      clearTimeout(noticeTimerId);
      noticeTimerId = undefined;
    }
  }

  function setGridCanvasEl(el: HTMLDivElement | undefined) {
    gridCanvasEl = el;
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

  onSettled(() => () => {
    detachPointerListeners();
    clearNoticeTimer();
  });

  const displayedItems = () =>
    previewItems() ?? (options.displayItems ? options.displayItems() : options.items());

  const orderedDisplayedItems = createMemo(() =>
    [...displayedItems()].sort((a, b) => a.row - b.row || a.col - b.col),
  );

  const canvasRows = createMemo(() =>
    computeBentoGridRowCount(displayedItems(), editMode(), gridConfig),
  );

  const canAddWidget = (widgetId: TWidgetId) =>
    canAddBentoWidget(options.items(), widgetId, options.widgets);

  const addableWidgetIds = createMemo(() =>
    widgetIds.filter((id) => canAddBentoWidget(options.items(), id, options.widgets)),
  );

  function nextInstanceId(
    widgetId: TWidgetId,
    current: readonly BentoGridItem<TWidgetId>[],
  ): string {
    if (options.createInstanceId) {
      return options.createInstanceId(widgetId, current);
    }
    return defaultCreateInstanceId(widgetId, current, options.widgets[widgetId]?.allowMultiple);
  }

  function getGridRowStep(): number {
    if (gridCanvasEl) {
      const h = gridCanvasEl.getBoundingClientRect().height;
      const rows = canvasRows();
      if (h > 0 && rows > 0) {
        return (h + gapPx) / rows;
      }
    }
    return rowUnitPx + gapPx;
  }

  function clearInteraction() {
    detachPointerListeners();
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
  ): { col: number; row: number; inside: boolean } {
    if (!gridCanvasEl) return { col: 0, row: 0, inside: false };
    const rect = gridCanvasEl.getBoundingClientRect();
    const inside =
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom;
    const relX = clampBentoNumber((clientX - rect.left) / Math.max(1, rect.width), 0, 0.9999);
    const maxRowIdx = Math.max(0, canvasRows() - 1);
    return {
      col: clampBentoNumber(Math.floor(relX * cols), 0, cols - 1),
      row: clampBentoNumber(Math.floor((clientY - rect.top) / getGridRowStep()), 0, maxRowIdx),
      inside,
    };
  }

  function focusSelectedCard() {
    requestAnimationFrame(() =>
      gridCanvasEl
        ?.querySelector<HTMLElement>('[data-selected="true"]')
        ?.focus({ preventScroll: true }),
    );
  }

  function startPointerInteraction(event: PointerEvent, ix: BentoPointerInteraction<TWidgetId>) {
    if (!editMode() || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }
    if (!gridCanvasEl || gridCanvasEl.getBoundingClientRect().width < minCanvasWidth) {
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
    let dragStarted = ix.kind !== "move";
    if (dragStarted) {
      setActiveInteraction(ix);
      setPointerPos({ x: event.clientX, y: event.clientY });
    }

    const baseItems = options.items();
    const hostEl = (event.currentTarget as HTMLElement | null) ?? gridCanvasEl;
    if (!hostEl) return;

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
        setPointerPos({ x, y });
        if (!gridCanvasEl) return;

        if (ix.kind === "move") {
          const cell = clientToGridCell(x, y);
          const maxMoveRow = Math.max(0, Math.min(maxRows - ix.h, canvasRows() - ix.h));
          const nextCol = clampBentoNumber(cell.col - ix.grabColOffset, 0, cols - ix.w);
          const nextRow = clampBentoNumber(cell.row - ix.grabRowOffset, 0, maxMoveRow);
          const existingConfig = baseItems.find((b) => b.instanceId === ix.instanceId)?.config;
          const candidate: BentoGridItem<TWidgetId> = {
            instanceId: ix.instanceId,
            widgetId: ix.widgetId,
            col: nextCol,
            row: nextRow,
            colSpan: ix.w,
            rowSpan: ix.h,
            ...(existingConfig ? { config: existingConfig } : {}),
          };
          const resolved = resolveBentoGridPlacement(baseItems, candidate, gridConfig, "move");
          if (resolved) {
            const placed = resolved.find((r) => r.instanceId === ix.instanceId) ?? candidate;
            setPreviewItems(resolved);
            setGhostRect({
              col: placed.col,
              row: placed.row,
              colSpan: placed.colSpan,
              rowSpan: placed.rowSpan,
              valid: true,
            });
          } else {
            setPreviewItems(null);
            setGhostRect({
              col: nextCol,
              row: nextRow,
              colSpan: ix.w,
              rowSpan: ix.h,
              valid: false,
            });
          }
          return;
        }

        if (ix.kind === "resize") {
          const rect = gridCanvasEl.getBoundingClientRect();
          const spec = options.widgets[ix.widgetId];
          const cellW = Math.max(12, (rect.width + gapPx) / cols);
          const cellH = getGridRowStep();
          const deltaCols = Math.round((x - ix.startX) / cellW);
          const deltaRows = Math.round((y - ix.startY) / cellH);
          const targetW = clampBentoNumber(
            ix.originW + deltaCols,
            spec.minW,
            Math.min(spec.maxW, cols - ix.originCol),
          );
          const targetH = clampBentoNumber(
            ix.originH + deltaRows,
            spec.minH,
            Math.min(spec.maxH, maxRows - ix.originRow),
          );
          const existingConfig = baseItems.find((b) => b.instanceId === ix.instanceId)?.config;
          const originItem: BentoGridItem<TWidgetId> = {
            instanceId: ix.instanceId,
            widgetId: ix.widgetId,
            col: ix.originCol,
            row: ix.originRow,
            colSpan: ix.originW,
            rowSpan: ix.originH,
            ...(existingConfig ? { config: existingConfig } : {}),
          };
          const fitted = clampBentoResizeToFreeSpace(
            baseItems,
            originItem,
            targetW,
            targetH,
            gridConfig,
          );
          const candidate: BentoGridItem<TWidgetId> = {
            ...originItem,
            colSpan: fitted.colSpan,
            rowSpan: fitted.rowSpan,
          };
          const resolved = resolveBentoGridPlacement(baseItems, candidate, gridConfig, "resize");
          if (resolved) {
            const placed = resolved.find((r) => r.instanceId === ix.instanceId) ?? candidate;
            setPreviewItems(resolved);
            setGhostRect({
              col: placed.col,
              row: placed.row,
              colSpan: placed.colSpan,
              rowSpan: placed.rowSpan,
              valid: true,
            });
          } else {
            setPreviewItems(null);
            setGhostRect({
              col: ix.originCol,
              row: ix.originRow,
              colSpan: ix.originW,
              rowSpan: ix.originH,
              valid: false,
            });
          }
          return;
        }

        const cell = clientToGridCell(x, y);
        if (!cell.inside) {
          setPreviewItems(null);
          setGhostRect(null);
          return;
        }
        const spec = options.widgets[ix.widgetId];
        const sizesToTry: { w: number; h: number }[] = [{ w: ix.w, h: ix.h }];
        if (ix.w !== spec.minW || ix.h !== spec.minH) {
          sizesToTry.push({ w: spec.minW, h: spec.minH });
        }
        for (const sz of sizesToTry) {
          const nextCol = clampBentoNumber(cell.col - Math.floor(sz.w / 2), 0, cols - sz.w);
          const maxAddRow = Math.max(0, Math.min(maxRows - sz.h, canvasRows() - 1));
          const nextRow = clampBentoNumber(cell.row - Math.floor(sz.h / 2), 0, maxAddRow);
          const candidate: BentoGridItem<TWidgetId> = {
            instanceId: ix.instanceId,
            widgetId: ix.widgetId,
            col: nextCol,
            row: nextRow,
            colSpan: sz.w,
            rowSpan: sz.h,
            ...(ix.config ? { config: ix.config } : {}),
          };
          const resolved = resolveBentoGridPlacement(baseItems, candidate, gridConfig, "add");
          if (resolved) {
            const placed = resolved.find((r) => r.instanceId === ix.instanceId) ?? candidate;
            setPreviewItems(resolved);
            setGhostRect({
              col: placed.col,
              row: placed.row,
              colSpan: placed.colSpan,
              rowSpan: placed.rowSpan,
              valid: true,
            });
            return;
          }
        }
        setPreviewItems(null);
        setGhostRect({
          col: clampBentoNumber(cell.col, 0, cols - spec.minW),
          row: clampBentoNumber(
            cell.row,
            0,
            Math.max(0, Math.min(maxRows - spec.minH, canvasRows() - spec.minH)),
          ),
          colSpan: spec.minW,
          rowSpan: spec.minH,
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
    if (!editMode()) return;
    const cell = clientToGridCell(event.clientX, event.clientY);
    startPointerInteraction(event, {
      kind: "move",
      instanceId: item.instanceId,
      widgetId: item.widgetId,
      originCol: item.col,
      originRow: item.row,
      w: item.colSpan,
      h: item.rowSpan,
      grabColOffset: clampBentoNumber(cell.col - item.col, 0, item.colSpan - 1),
      grabRowOffset: clampBentoNumber(cell.row - item.row, 0, item.rowSpan - 1),
      startX: event.clientX,
      startY: event.clientY,
    });
  }

  function startCardResize(event: PointerEvent, item: BentoGridItem<TWidgetId>) {
    startPointerInteraction(event, {
      kind: "resize",
      instanceId: item.instanceId,
      widgetId: item.widgetId,
      originCol: item.col,
      originRow: item.row,
      originW: item.colSpan,
      originH: item.rowSpan,
      startX: event.clientX,
      startY: event.clientY,
    });
  }

  function startDockAdd(event: PointerEvent, widgetId: TWidgetId) {
    if (event.pointerType === "touch") return;
    const current = options.items();
    if (!canAddBentoWidget(current, widgetId, options.widgets)) return;
    const spec = options.widgets[widgetId];
    const itemConfig = resolveBentoWidgetConfig(options.widgets, widgetId);
    startPointerInteraction(event, {
      kind: "add",
      instanceId: nextInstanceId(widgetId, current),
      widgetId,
      w: spec.defaultW,
      h: spec.defaultH,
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

  function resolveResizeTarget(
    instanceId: string,
    dw: number,
    dh: number,
  ): { colSpan: number; rowSpan: number } | null {
    const current = options.items();
    const originItem = current.find((item) => item.instanceId === instanceId);
    if (!originItem) return null;
    const clamped = clampBentoResizeToFreeSpace(
      current,
      originItem,
      originItem.colSpan + dw,
      originItem.rowSpan + dh,
      gridConfig,
    );
    if (clamped.colSpan === originItem.colSpan && clamped.rowSpan === originItem.rowSpan) {
      return null;
    }
    return clamped;
  }

  function canResizeWidget(instanceId: string, dw: number, dh: number): boolean {
    return resolveResizeTarget(instanceId, dw, dh) !== null;
  }

  function resizeWidget(instanceId: string, dw: number, dh: number): boolean {
    const clamped = resolveResizeTarget(instanceId, dw, dh);
    if (!clamped) return false;
    const next = options
      .items()
      .map((item) =>
        item.instanceId === instanceId
          ? { ...item, colSpan: clamped.colSpan, rowSpan: clamped.rowSpan }
          : item,
      );
    return commit(next);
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
    canvasRows,
    addableWidgetIds,
    canAddWidget,
    addWidget,
    removeWidget,
    nudgeWidget,
    reorderWidget,
    canResizeWidget,
    resizeWidget,
    enterEditMode,
    toggleEditMode,
    focusSelectedCard,
    startCardMove,
    startCardResize,
    startDockAdd,
  };
}

export type BentoGridEditorController<TWidgetId extends string = string> = ReturnType<
  typeof createBentoGridEditor<TWidgetId>
>;
