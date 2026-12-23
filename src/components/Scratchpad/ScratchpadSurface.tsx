import type { JSX } from "@solidjs/web";
import { usePrimitive } from "@ui-sdk/solid/primitive";
import { useShortcut } from "@ui-sdk/solid/shortcuts";
import {
  $TRACK,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  Show,
  snapshot,
} from "solid-js";
import { Button } from "../Button/Button";
import {
  createTouchGestureController,
  isStylusEraserPointer,
  shouldRejectPalmTouch,
  shouldSuppressCanvasContextMenu,
  type TouchPointRecord,
} from "./gestures";
import { computeStrokesBounds, findStrokesInLasso, pointInBounds } from "./lasso";
import {
  HOLD_SNAP_DELAY_MS,
  HOLD_SNAP_MOVE_TOLERANCE_PX,
  shouldSnapFreehandStrokeToLine,
  snapLineEndpoint,
} from "./lineSnap";
import {
  drawEraserCursorPreview,
  drawLassoOverlay,
  drawLiveStrokeWithEndpoints,
  drawSmoothStroke,
  ensureCanvasBitmap,
  findHitStrokes,
  setCanvasWorldTransform,
} from "./render";
import {
  defaultResolveScratchpadColor,
  hasInkStrokes,
  type ScratchpadBounds,
  type ScratchpadColorResolver,
  type ScratchpadPaper,
  type ScratchpadPoint,
  type ScratchpadStroke,
  type ScratchpadTheme,
  type ScratchpadTool,
} from "./types";
import {
  computePaperBackgroundStyle,
  DEFAULT_SCRATCHPAD_VIEWPORT,
  scratchpadViewportPrimitive,
  stepZoomScale,
  type ScratchpadViewport,
  type ScreenPoint,
} from "./viewport";

type DrawMode = "idle" | "draw" | "erase-stroke" | "lasso-select" | "lasso-drag";

export interface ScratchpadSurfaceApi {
  zoomStep: (direction: 1 | -1) => void;
  resetViewport: () => void;
  getViewport: () => ScratchpadViewport;
  getSize: () => { width: number; height: number };
  clearSelection: () => void;
}

export interface ScratchpadSelectionActionContext {
  left: number;
  top: number;
  count: number;
  deleteSelection: () => void;
  clearSelection: () => void;
}

export interface ScratchpadSurfaceProps {
  active?: boolean;
  pageKey?: string;
  strokes: readonly ScratchpadStroke[];
  /** Enable when edits replace whole strokes instead of mutating their points. */
  immutableStrokes?: boolean;
  tool: ScratchpadTool;
  onToolChange?: (tool: ScratchpadTool) => void;
  colorId: string;
  strokeSize: number;
  paper?: ScratchpadPaper;
  theme?: ScratchpadTheme;
  penOnly?: boolean;
  resolveColor?: ScratchpadColorResolver;
  shortcutsEnabled?: boolean;
  singleKeyShortcutsEnabled?: boolean;
  canTranslateStrokes?: (ids: ReadonlySet<string>) => boolean;
  onCommitStroke?: (stroke: ScratchpadStroke) => void;
  onEraseBegin?: () => void;
  onEraseStrokes?: (ids: ReadonlySet<string>) => void;
  onEraseEnd?: () => void;
  onEraseCancel?: () => void;
  onTranslateStrokes?: (ids: ReadonlySet<string>, dx: number, dy: number) => boolean;
  onDeleteStrokes?: (ids: ReadonlySet<string>) => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onStylusDetected?: () => void;
  onViewportChange?: (viewport: ScratchpadViewport) => void;
  onResize?: (size: { width: number; height: number }) => void;
  apiRef?: (api: ScratchpadSurfaceApi) => void;
  formatZoomMessage?: (zoom: number) => string;
  emptyHint?: JSX.Element;
  renderSelectionAction?: (ctx: ScratchpadSelectionActionContext) => JSX.Element;
  children?: JSX.Element;
  class?: string;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function getDpr(): number {
  return typeof window !== "undefined" ? Math.min(2.5, window.devicePixelRatio || 1) : 1;
}

function screenPointFromClient(clientX: number, clientY: number, rect: DOMRect): ScreenPoint {
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  };
}

function makeSyntheticTouchEvent(
  type: "pointerdown" | "pointermove",
  pointerId: number,
  clientX: number,
  clientY: number,
): PointerEvent {
  if (typeof PointerEvent === "function") {
    return new PointerEvent(type, {
      pointerId,
      pointerType: "touch",
      button: type === "pointerdown" ? 0 : -1,
      buttons: 1,
      clientX,
      clientY,
      bubbles: false,
    });
  }
  return {
    type,
    pointerId,
    pointerType: "touch",
    button: 0,
    buttons: 1,
    clientX,
    clientY,
    preventDefault() {},
  } as unknown as PointerEvent;
}

export function ScratchpadSurface(props: ScratchpadSurfaceProps) {
  const [canvasSize, setCanvasSize] = createSignal({ width: 460, height: 520 });
  const [eraserHoverVisible, setEraserHoverVisible] = createSignal(false);
  const [viewport, setViewport] = createSignal<ScratchpadViewport>(DEFAULT_SCRATCHPAD_VIEWPORT);
  const [spaceHeld, setSpaceHeld] = createSignal(false);
  const [isPanning, setIsPanning] = createSignal(false);
  const [isStylusDrawing, setIsStylusDrawing] = createSignal(false);
  const [tempStylusEraser, setTempStylusEraser] = createSignal(false);
  const [selectedStrokeIds, setSelectedStrokeIds] = createSignal<ReadonlySet<string>>(new Set());
  const [isDraggingSelection, setIsDraggingSelection] = createSignal(false);
  const [hoveringSelection, setHoveringSelection] = createSignal(false);

  const pageViewports = new Map<string, ScratchpadViewport>();

  let containerEl: HTMLDivElement | undefined;
  let baseCanvasEl: HTMLCanvasElement | undefined;
  let liveCanvasEl: HTMLCanvasElement | undefined;
  let activeStroke: ScratchpadStroke | null = null;
  let lastErasePt: ScratchpadPoint | null = null;
  let activePointerId: number | null = null;
  let tempEraserPointerId: number | null = null;
  let drawMode: DrawMode = "idle";
  let lastPointerType: string | null = null;
  let lastPenTimestampMs = 0;
  let lastPenContactTimestampMs = 0;
  const viewportPointerIds = new Set<number>();
  let restoringPageViewport = false;
  let justCommittedStrokeKey: string | null = null;
  let lineSnapMode: "none" | "shift" | "hold" = "none";
  let shiftHeld = false;
  let holdSnapTimer: number | undefined;
  let holdAnchorScreen: ScreenPoint | null = null;
  let lastDrawWorldPt: ScratchpadPoint | null = null;
  let lastEraserHoverScreenPt: ScreenPoint | null = null;
  let lassoPoints: ScratchpadPoint[] = [];
  let lassoDragStartWorld: ScratchpadPoint | null = null;
  let lassoDragDelta = { dx: 0, dy: 0 };
  let lassoDraggingStrokes: ScratchpadStroke[] = [];

  const isActive = () => props.active !== false;
  const paper = () => props.paper ?? "dot";
  const theme = () => props.theme ?? "light";
  const penOnly = () => Boolean(props.penOnly);
  const resolveColor = () => props.resolveColor ?? defaultResolveScratchpadColor;
  const pageHasInk = createMemo(() => hasInkStrokes(props.strokes));
  const shortcutsEnabled = () => props.shortcutsEnabled ?? isActive();
  const singleKeyShortcutsEnabled = () =>
    shortcutsEnabled() && (props.singleKeyShortcutsEnabled ?? true);
  const isPanMode = () => props.tool === "pan" || spaceHeld();

  const selectedStrokes = createMemo(() => {
    const ids = selectedStrokeIds();
    if (ids.size === 0) return [];
    const out: ScratchpadStroke[] = [];
    for (const stroke of props.strokes) {
      if (stroke.tool === "eraser" || !ids.has(stroke.id)) continue;
      void stroke.points[0]?.x;
      void stroke.points[0]?.y;
      out.push(snapshot(stroke));
    }
    return out;
  });

  const selectionBounds = createMemo(() => computeStrokesBounds(selectedStrokes()));

  const selectionCanDrag = createMemo(() => {
    const ids = selectedStrokeIds();
    if (ids.size === 0) return false;
    return props.canTranslateStrokes ? props.canTranslateStrokes(ids) : true;
  });

  const lassoDeletePillPos = createMemo(() => {
    if (props.tool !== "lasso" || isDraggingSelection() || isPanning()) return null;
    const b = selectionBounds();
    if (!b) return null;
    const vp = viewport();
    const size = canvasSize();
    const pad = 8;
    const minSX = b.minX * vp.zoom + vp.x - pad;
    const maxSX = b.maxX * vp.zoom + vp.x + pad;
    const minSY = b.minY * vp.zoom + vp.y - pad;
    const centerX = (minSX + maxSX) * 0.5;
    return {
      left: Math.max(48, Math.min(Math.max(48, size.width - 48), centerX)),
      top: Math.max(56, Math.min(Math.max(56, size.height - 44), minSY - 38)),
    };
  });

  function handleViewportChange(next: ScratchpadViewport) {
    setViewport(next);
    props.onViewportChange?.(next);
    if (restoringPageViewport) return;
    const key = props.pageKey;
    if (key) {
      pageViewports.set(key, next);
    }
  }

  const viewportHandle = usePrimitive(scratchpadViewportPrimitive, () => ({
    surface: () => liveCanvasEl,
    formatZoomMessage: props.formatZoomMessage,
    onViewportChange: handleViewportChange,
  }));
  const viewportApi = () => viewportHandle.api.viewport;

  const paperClass = () => {
    const p = paper();
    if (p === "dot") return "st-paper-dot";
    if (p === "grid") return "st-paper-grid";
    return "";
  };
  const paperStyle = createMemo(() => computePaperBackgroundStyle(paper(), viewport()));

  function handleResetViewport() {
    viewportApi().setViewport(DEFAULT_SCRATCHPAD_VIEWPORT, { reason: "imperative" });
  }

  function handleZoomStep(direction: 1 | -1) {
    viewportApi().zoomTo(stepZoomScale(viewport().zoom, direction), undefined, {
      reason: "imperative",
    });
  }

  function clearLiveCanvas(size?: { width: number; height: number }) {
    if (!liveCanvasEl) return;
    const { width, height } = size ?? canvasSize();
    if (width <= 0 || height <= 0) return;
    const dpr = getDpr();
    ensureCanvasBitmap(liveCanvasEl, width, height, dpr);
    const ctx = liveCanvasEl.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.restore();
  }

  function clearLiveCanvasBitmapOnly() {
    if (!liveCanvasEl || liveCanvasEl.width <= 0 || liveCanvasEl.height <= 0) return;
    const ctx = liveCanvasEl.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, liveCanvasEl.width, liveCanvasEl.height);
    ctx.restore();
  }

  function clearHoldSnapTimer() {
    if (holdSnapTimer !== undefined && typeof window !== "undefined") {
      window.clearTimeout(holdSnapTimer);
      holdSnapTimer = undefined;
    }
  }

  let liveFrame: number | undefined;

  function cancelLiveFrame() {
    if (liveFrame === undefined) return;
    cancelAnimationFrame(liveFrame);
    liveFrame = undefined;
  }

  function resetLineSnapState() {
    cancelLiveFrame();
    clearHoldSnapTimer();
    lineSnapMode = "none";
    holdAnchorScreen = null;
    lastDrawWorldPt = null;
  }

  function renderLiveStroke(stroke: ScratchpadStroke, showLineEndpoints = false) {
    if (!liveCanvasEl) return;
    const { width, height } = canvasSize();
    drawLiveStrokeWithEndpoints({
      canvas: liveCanvasEl,
      width,
      height,
      dpr: getDpr(),
      viewport: viewport(),
      stroke,
      theme: theme(),
      showLineEndpoints,
      resolveColor: resolveColor(),
    });
  }

  function applyLineEndpoint(target: ScratchpadPoint, lockedAngle: boolean) {
    if (!activeStroke || activeStroke.points.length === 0) return;
    const start: ScratchpadPoint = {
      x: activeStroke.points[0].x,
      y: activeStroke.points[0].y,
    };
    const snappedEnd = snapLineEndpoint(
      start,
      target,
      lockedAngle
        ? { mode: "angle", angleStepDeg: 15 }
        : { mode: "magnetic", angleStepDeg: 45, toleranceDeg: 5 },
    );
    activeStroke.points = [start, snappedEnd];
    cancelLiveFrame();
    renderLiveStroke(activeStroke, true);
  }

  function scheduleHoldSnapTimer() {
    clearHoldSnapTimer();
    if (typeof window === "undefined") return;
    holdSnapTimer = window.setTimeout(() => {
      holdSnapTimer = undefined;
      if (drawMode !== "draw" || lineSnapMode !== "none" || !activeStroke || !liveCanvasEl) {
        return;
      }
      if (!shouldSnapFreehandStrokeToLine(activeStroke.points, viewport().zoom)) {
        return;
      }
      lineSnapMode = "hold";
      const end = lastDrawWorldPt ?? activeStroke.points[activeStroke.points.length - 1];
      applyLineEndpoint(end, shiftHeld);
    }, HOLD_SNAP_DELAY_MS);
  }

  function renderEraserHover(
    screenX: number,
    screenY: number,
    highlightTargets = drawMode === "idle",
    overrides?: {
      strokes: readonly ScratchpadStroke[];
      size: { width: number; height: number };
      vp: ScratchpadViewport;
      theme: ScratchpadTheme;
    },
  ) {
    if (!liveCanvasEl) return;
    const size = overrides?.size ?? canvasSize();
    drawEraserCursorPreview({
      canvas: liveCanvasEl,
      screenX,
      screenY,
      width: size.width,
      height: size.height,
      dpr: getDpr(),
      viewport: overrides?.vp ?? viewport(),
      strokes: overrides?.strokes ?? props.strokes,
      theme: overrides?.theme ?? theme(),
      highlightTargets,
    });
  }

  function renderLassoOverlay(options?: {
    path?: readonly ScratchpadPoint[];
    bounds?: ScratchpadBounds | null;
    draggingStrokes?: readonly ScratchpadStroke[];
    dx?: number;
    dy?: number;
    size?: { width: number; height: number };
    vp?: ScratchpadViewport;
    theme?: ScratchpadTheme;
  }) {
    if (!liveCanvasEl) return;
    const size = options?.size ?? canvasSize();
    drawLassoOverlay({
      canvas: liveCanvasEl,
      width: size.width,
      height: size.height,
      dpr: getDpr(),
      viewport: options?.vp ?? viewport(),
      theme: options?.theme ?? theme(),
      path: options?.path,
      bounds: options?.bounds,
      draggingStrokes: options?.draggingStrokes,
      dx: options?.dx,
      dy: options?.dy,
      resolveColor: resolveColor(),
    });
  }

  function clearSelection(clearMode: "reactive" | "bitmap" | "none" = "reactive") {
    lassoPoints = [];
    lassoDragStartWorld = null;
    lassoDragDelta = { dx: 0, dy: 0 };
    lassoDraggingStrokes = [];
    setIsDraggingSelection(false);
    setHoveringSelection(false);
    setSelectedStrokeIds((prev) => (prev.size > 0 ? new Set<string>() : prev));
    if (drawMode === "idle") {
      if (clearMode === "reactive") {
        clearLiveCanvas();
      } else if (clearMode === "bitmap") {
        clearLiveCanvasBitmapOnly();
      }
    }
  }

  function handleDeleteSelection() {
    const ids = selectedStrokeIds();
    if (ids.size === 0) return;
    props.onDeleteStrokes?.(ids);
    clearSelection();
  }

  function renderBaseCanvas(
    width: number,
    height: number,
    strokes: readonly ScratchpadStroke[],
    curTheme: ScratchpadTheme,
    vp: ScratchpadViewport = viewport(),
    excludeIds?: ReadonlySet<string>,
  ) {
    if (!baseCanvasEl || width <= 0 || height <= 0) return;

    const dpr = getDpr();
    ensureCanvasBitmap(baseCanvasEl, width, height, dpr);
    if (liveCanvasEl) {
      ensureCanvasBitmap(liveCanvasEl, width, height, dpr);
    }

    const ctx = baseCanvasEl.getContext("2d");
    if (!ctx) return;

    const colorFn = resolveColor();
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    setCanvasWorldTransform(ctx, dpr, vp);
    for (const stroke of strokes) {
      if (excludeIds?.has(stroke.id)) continue;
      drawSmoothStroke(ctx, stroke, curTheme, colorFn);
    }
    ctx.restore();
  }

  function appendStrokeToBaseCanvas(stroke: ScratchpadStroke) {
    if (!baseCanvasEl) return;
    const { width, height } = canvasSize();
    if (width <= 0 || height <= 0) return;
    const dpr = getDpr();
    ensureCanvasBitmap(baseCanvasEl, width, height, dpr);
    const ctx = baseCanvasEl.getContext("2d");
    if (!ctx) return;
    ctx.save();
    setCanvasWorldTransform(ctx, dpr, viewport());
    drawSmoothStroke(ctx, stroke, theme(), resolveColor());
    ctx.restore();
  }

  function pointFromCoordinates(
    clientX: number,
    clientY: number,
    pressure: number,
    pointerType?: string,
  ): ScratchpadPoint {
    const world = viewportApi().toCanvas(clientX, clientY);
    const storePressure = pointerType === "pen" && pressure > 0;
    return {
      x: Math.round(world.x * 10) / 10,
      y: Math.round(world.y * 10) / 10,
      p: storePressure ? Math.round(pressure * 100) / 100 : undefined,
    };
  }

  function safeSetPointerCapture(pointerId: number) {
    if (!liveCanvasEl) return;
    try {
      liveCanvasEl.setPointerCapture(pointerId);
    } catch {
      // ignore synthetic events or detached targets
    }
  }

  function safeReleasePointerCapture(pointerId: number) {
    if (!liveCanvasEl) return;
    try {
      if (liveCanvasEl.hasPointerCapture(pointerId)) {
        liveCanvasEl.releasePointerCapture(pointerId);
      }
    } catch {
      // ignore synthetic events or detached targets
    }
  }

  function eraseAtPoint(worldX: number, worldY: number) {
    const hitRadius = 14 / viewport().zoom;
    const hitStrokes = findHitStrokes(props.strokes, worldX, worldY, hitRadius);
    if (hitStrokes.length > 0) {
      props.onEraseStrokes?.(new Set(hitStrokes.map((stroke) => stroke.id)));
    }
  }

  function eraseAlongSegment(ax: number, ay: number, bx: number, by: number) {
    const dx = bx - ax;
    const dy = by - ay;
    const dist = Math.hypot(dx, dy);
    const stepSize = Math.max(2, 8 / viewport().zoom);
    const steps = Math.max(1, Math.ceil(dist / stepSize));
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      eraseAtPoint(ax + dx * t, ay + dy * t);
    }
  }

  function cancelInProgressStrokeOrErase() {
    resetLineSnapState();
    if (drawMode === "draw") {
      activeStroke = null;
      clearLiveCanvas();
    } else if (drawMode === "erase-stroke") {
      lastErasePt = null;
      clearLiveCanvas();
      props.onEraseCancel?.();
    } else if (drawMode === "lasso-select") {
      lassoPoints = [];
      clearLiveCanvas();
    } else if (drawMode === "lasso-drag") {
      lassoDragStartWorld = null;
      lassoDragDelta = { dx: 0, dy: 0 };
      lassoDraggingStrokes = [];
      setIsDraggingSelection(false);
      const { width, height } = canvasSize();
      renderBaseCanvas(width, height, snapshot(props.strokes), theme(), viewport());
      const bounds = selectionBounds();
      if (bounds) {
        renderLassoOverlay({ bounds });
      } else {
        clearLiveCanvas();
      }
    }
    drawMode = "idle";
    activePointerId = null;
    tempEraserPointerId = null;
    setTempStylusEraser(false);
    setIsStylusDrawing(false);
  }

  function recordPointerMeta(event: PointerEvent) {
    lastPointerType = event.pointerType;
    if (event.pointerType === "pen") {
      const now = Date.now();
      lastPenTimestampMs = now;
      if (
        event.type === "pointerdown" ||
        event.type === "pointerup" ||
        event.type === "pointercancel" ||
        event.buttons !== 0 ||
        activePointerId === event.pointerId
      ) {
        lastPenContactTimestampMs = now;
      }
    }
  }

  function promoteTouchesToViewport(touches: TouchPointRecord[]) {
    if (!liveCanvasEl || touches.length === 0) return;
    setIsPanning(true);
    setEraserHoverVisible(false);
    clearLiveCanvas();
    for (const pt of touches) {
      viewportPointerIds.add(pt.pointerId);
      viewportApi().pointerdown(
        makeSyntheticTouchEvent("pointerdown", pt.pointerId, pt.startX, pt.startY),
      );
    }
    for (const pt of touches) {
      if (pt.lastX !== pt.startX || pt.lastY !== pt.startY) {
        liveCanvasEl.dispatchEvent(
          makeSyntheticTouchEvent("pointermove", pt.pointerId, pt.lastX, pt.lastY),
        );
      }
    }
  }

  const touchGesture = createTouchGestureController({
    onCancelSingleDraw: cancelInProgressStrokeOrErase,
    onPromoteToViewport: promoteTouchesToViewport,
    onUndo: () => {
      props.onUndo?.();
    },
    onRedo: () => {
      props.onRedo?.();
    },
  });

  function handOffPointerToViewport(event: PointerEvent) {
    viewportPointerIds.add(event.pointerId);
    setIsPanning(true);
    setEraserHoverVisible(false);
    clearLiveCanvas();
    viewportApi().pointerdown(event);
  }

  // Restore saved viewport and reset in-flight gestures when switching pageKey
  createEffect(
    () => props.pageKey ?? "",
    (key) => {
      if (activePointerId !== null) {
        safeReleasePointerCapture(activePointerId);
      }
      if (tempEraserPointerId !== null && tempEraserPointerId !== activePointerId) {
        safeReleasePointerCapture(tempEraserPointerId);
      }
      cancelInProgressStrokeOrErase();
      clearSelection("bitmap");
      touchGesture.reset();
      const target = key
        ? (pageViewports.get(key) ?? DEFAULT_SCRATCHPAD_VIEWPORT)
        : DEFAULT_SCRATCHPAD_VIEWPORT;
      restoringPageViewport = true;
      viewportApi().setViewport(target, { reason: "imperative" });
      setViewport(viewportApi().get());
      restoringPageViewport = false;
    },
  );

  // Sync container size and non-passive wheel / Safari gesture listeners while active
  createEffect(isActive, (visible) => {
    if (!visible || !containerEl) {
      setTempStylusEraser(false);
      setIsPanning(false);
      return;
    }
    const syncSize = () => {
      if (!containerEl) return;
      const rect = containerEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const next = { width: rect.width, height: rect.height };
        setCanvasSize(next);
        props.onResize?.(next);
      }
    };
    syncSize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncSize) : null;
    ro?.observe(containerEl);

    const canvasEl = liveCanvasEl;
    if (!canvasEl) {
      return () => ro?.disconnect();
    }

    const handleWheel = (event: WheelEvent) => {
      event.stopPropagation();
      viewportApi().wheel(event);
    };

    const preventWebkitGesture = (event: Event) => {
      event.preventDefault();
    };

    canvasEl.addEventListener("wheel", handleWheel, { passive: false });
    canvasEl.addEventListener("gesturestart", preventWebkitGesture, { passive: false });
    canvasEl.addEventListener("gesturechange", preventWebkitGesture, { passive: false });

    return () => {
      ro?.disconnect();
      canvasEl.removeEventListener("wheel", handleWheel);
      canvasEl.removeEventListener("gesturestart", preventWebkitGesture);
      canvasEl.removeEventListener("gesturechange", preventWebkitGesture);
      touchGesture.reset();
      viewportPointerIds.clear();
      tempEraserPointerId = null;
    };
  });

  // Re-render base strokes whenever ink, theme, size, or camera viewport changes
  createEffect(
    () => {
      const liveStrokes = props.strokes;
      const strokesCount = liveStrokes.length;
      const lastId = strokesCount > 0 ? (liveStrokes[strokesCount - 1]?.id ?? "") : "";
      if (props.immutableStrokes) {
        // Track list edits, including replacements that preserve length and last id.
        Reflect.get(liveStrokes, $TRACK);
      } else {
        for (let i = 0; i < strokesCount; i += 1) {
          const s = liveStrokes[i];
          void s?.id;
          void s?.points[0]?.x;
          void s?.points[0]?.y;
        }
      }

      const size = canvasSize();
      const vp = viewport();
      const excludeIds = isDraggingSelection() ? selectedStrokeIds() : undefined;
      return {
        active: isActive(),
        pageKey: props.pageKey ?? "",
        strokes: liveStrokes,
        strokesCount,
        lastId,
        excludeIds,
        theme: theme(),
        width: size.width,
        height: size.height,
        vpX: vp.x,
        vpY: vp.y,
        vpZoom: vp.zoom,
      };
    },
    (state) => {
      if (!state.active) return;
      const vp: ScratchpadViewport = { x: state.vpX, y: state.vpY, zoom: state.vpZoom };
      const key = `${state.pageKey}:${state.strokesCount}:${state.lastId}:${state.theme}:${state.width}:${state.height}:${state.vpX}:${state.vpY}:${state.vpZoom}`;
      if (justCommittedStrokeKey === key) {
        justCommittedStrokeKey = null;
        return;
      }
      justCommittedStrokeKey = null;
      renderBaseCanvas(
        state.width,
        state.height,
        snapshot(state.strokes),
        state.theme,
        vp,
        state.excludeIds,
      );
    },
  );

  // Clear selection when leaving lasso tool
  createEffect(
    () => props.tool,
    (tool) => {
      if (tool !== "lasso") {
        clearSelection("bitmap");
      }
    },
  );

  // Keep selection overlay synced with zoom/undo/edits
  createEffect(
    () => ({
      active: isActive(),
      tool: props.tool,
      panning: isPanning(),
      idsCount: selectedStrokeIds().size,
      strokesCount: selectedStrokes().length,
      bounds: selectionBounds(),
      vp: viewport(),
      size: canvasSize(),
      theme: theme(),
    }),
    (state) => {
      if (!state.active || state.tool !== "lasso") return;
      if (state.idsCount > 0 && state.strokesCount === 0 && drawMode === "idle") {
        clearSelection("none");
        clearLiveCanvas(state.size);
        return;
      }
      if (state.bounds && drawMode === "idle") {
        renderLassoOverlay({
          bounds: state.bounds,
          size: state.size,
          vp: state.vp,
          theme: state.theme,
        });
      }
    },
  );

  // Keep eraser hover cursor synced with tool / zoom / strokes
  createEffect(
    () => {
      const liveStrokes = eraserHoverVisible() ? props.strokes : [];
      return {
        tool: props.tool,
        tempEraser: tempStylusEraser(),
        panning: isPanMode() || isPanning(),
        size: canvasSize(),
        hoverVisible: eraserHoverVisible(),
        strokes: snapshot(liveStrokes),
        strokesCount: liveStrokes.length,
        lastStrokeId: liveStrokes[liveStrokes.length - 1]?.id ?? "",
        vp: viewport(),
        theme: theme(),
      };
    },
    ({ tool, tempEraser, panning, size, hoverVisible, strokes, vp, theme: curTheme }) => {
      if (((tool !== "eraser" && !tempEraser) || panning) && drawMode === "idle") {
        const hadPreview = lastEraserHoverScreenPt !== null || hoverVisible;
        lastEraserHoverScreenPt = null;
        setEraserHoverVisible(false);
        if (hadPreview) {
          const bounds = tool === "lasso" ? selectionBounds() : null;
          if (bounds) {
            renderLassoOverlay({ bounds, size, vp, theme: curTheme });
          } else {
            clearLiveCanvas(size);
          }
        }
        return;
      }
      if (hoverVisible && drawMode === "idle" && lastEraserHoverScreenPt) {
        renderEraserHover(lastEraserHoverScreenPt.x, lastEraserHoverScreenPt.y, true, {
          strokes,
          size,
          vp,
          theme: curTheme,
        });
      }
    },
  );

  createEffect(singleKeyShortcutsEnabled, (enabled) => {
    if (!enabled) setSpaceHeld(false);
  });

  // Temporary spacebar pan mode and Shift line-snap tracking while shortcuts are active
  createEffect(shortcutsEnabled, (enabled) => {
    if (!enabled || typeof window === "undefined") {
      setSpaceHeld(false);
      shiftHeld = false;
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Shift") {
        if (!isEditableElement(event.target)) {
          shiftHeld = true;
          if (drawMode === "draw" && activeStroke && lastDrawWorldPt) {
            clearHoldSnapTimer();
            lineSnapMode = "shift";
            applyLineEndpoint(lastDrawWorldPt, true);
          }
        }
        return;
      }
      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        selectedStrokeIds().size > 0 &&
        !isEditableElement(event.target)
      ) {
        event.preventDefault();
        handleDeleteSelection();
        return;
      }
      if (
        event.key === "Escape" &&
        selectedStrokeIds().size > 0 &&
        !isEditableElement(event.target)
      ) {
        event.preventDefault();
        event.stopPropagation();
        clearSelection();
        return;
      }
      if (
        !singleKeyShortcutsEnabled() ||
        event.code !== "Space" ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      ) {
        return;
      }
      if (isEditableElement(event.target)) return;
      event.preventDefault();
      if (!spaceHeld()) setSpaceHeld(true);
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Shift") {
        shiftHeld = false;
        if (drawMode === "draw" && activeStroke && lineSnapMode === "shift" && lastDrawWorldPt) {
          lineSnapMode = "hold";
          applyLineEndpoint(lastDrawWorldPt, false);
        }
        return;
      }
      if (event.code === "Space") {
        setSpaceHeld(false);
      }
    };
    const handleBlur = () => {
      setSpaceHeld(false);
      shiftHeld = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      shiftHeld = false;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  });

  useShortcut(
    "mod+z",
    () => {
      props.onUndo?.();
    },
    {
      layer: () => containerEl,
      when: shortcutsEnabled,
    },
  );

  useShortcut(
    "mod+shift+z",
    () => {
      props.onRedo?.();
    },
    {
      layer: () => containerEl,
      when: shortcutsEnabled,
    },
  );

  useShortcut(
    "mod+y",
    () => {
      props.onRedo?.();
    },
    {
      layer: () => containerEl,
      when: shortcutsEnabled,
    },
  );

  useShortcut("p", () => props.onToolChange?.("pen"), {
    layer: () => containerEl,
    when: singleKeyShortcutsEnabled,
  });

  useShortcut("x", () => props.onToolChange?.("eraser"), {
    layer: () => containerEl,
    when: singleKeyShortcutsEnabled,
  });

  useShortcut("v", () => props.onToolChange?.("lasso"), {
    layer: () => containerEl,
    when: singleKeyShortcutsEnabled,
  });

  useShortcut("h", () => props.onToolChange?.("pan"), {
    layer: () => containerEl,
    when: singleKeyShortcutsEnabled,
  });

  useShortcut("=", () => handleZoomStep(1), {
    layer: () => containerEl,
    when: singleKeyShortcutsEnabled,
  });

  useShortcut("-", () => handleZoomStep(-1), {
    layer: () => containerEl,
    when: singleKeyShortcutsEnabled,
  });

  useShortcut("0", () => handleResetViewport(), {
    layer: () => containerEl,
    when: singleKeyShortcutsEnabled,
  });

  onCleanup(() => {
    resetLineSnapState();
    touchGesture.reset();
  });

  function handleCanvasContextMenu(event: MouseEvent) {
    if (
      tempStylusEraser() ||
      shouldSuppressCanvasContextMenu(
        event as MouseEvent & { pointerType?: string },
        lastPointerType,
        lastPenTimestampMs,
        Date.now(),
      )
    ) {
      event.preventDefault();
    }
  }

  function handleCanvasPointerDown(event: PointerEvent) {
    if (!liveCanvasEl || !isActive()) return;
    recordPointerMeta(event);
    if (event.pointerType === "mouse" && event.button !== 0 && event.button !== 1) return;

    if (event.pointerType === "touch") {
      if (
        shouldRejectPalmTouch(event, {
          hasActiveNonTouchPointer:
            activePointerId !== null && !touchGesture.hasPointer(activePointerId),
          hasTempEraser: tempEraserPointerId !== null,
          lastPenTimestampMs: lastPenContactTimestampMs,
          nowMs: Date.now(),
          penSessionActive: penOnly() || lastPenTimestampMs > 0,
        })
      ) {
        return;
      }
      const panMode = isPanMode() || penOnly();
      const outcome = touchGesture.onPointerDown(event, { panMode });
      if (outcome === "promoted") {
        return;
      }
      if (outcome === "viewport") {
        handOffPointerToViewport(event);
        return;
      }
      if (outcome === "hold") {
        event.preventDefault();
        safeSetPointerCapture(event.pointerId);
        return;
      }
    } else {
      if (viewportPointerIds.size > 0) return;
      if (touchGesture.isPreViewportGesture()) {
        touchGesture.reset();
      }
      if (
        event.pointerType === "pen" &&
        activePointerId !== null &&
        touchGesture.hasPointer(activePointerId)
      ) {
        cancelInProgressStrokeOrErase();
        touchGesture.reset();
      }
      if (activePointerId !== null || tempEraserPointerId !== null) return;
      if (event.pointerType === "pen") {
        props.onStylusDetected?.();
      }
    }

    const shouldPan = isPanMode() || (event.pointerType === "mouse" && event.button === 1);
    if (shouldPan) {
      handOffPointerToViewport(event);
      return;
    }

    event.preventDefault();

    const hardwareEraser = !isPanMode() && isStylusEraserPointer(event);
    const effectiveTool = hardwareEraser ? "eraser" : props.tool;
    const isTemporaryEraser = hardwareEraser && props.tool !== "eraser";

    const rect = liveCanvasEl.getBoundingClientRect();
    const screenPt = screenPointFromClient(event.clientX, event.clientY, rect);
    const pt = pointFromCoordinates(
      event.clientX,
      event.clientY,
      event.pressure,
      event.pointerType,
    );

    safeSetPointerCapture(event.pointerId);
    activePointerId = event.pointerId;
    if (isTemporaryEraser) {
      tempEraserPointerId = event.pointerId;
      setTempStylusEraser(true);
    }

    if (effectiveTool === "eraser") {
      drawMode = "erase-stroke";
      lastErasePt = pt;
      props.onEraseBegin?.();
      eraseAtPoint(pt.x, pt.y);
      lastEraserHoverScreenPt = event.pointerType !== "touch" ? screenPt : null;
      setEraserHoverVisible(event.pointerType !== "touch");
      if (event.pointerType !== "touch") {
        renderEraserHover(screenPt.x, screenPt.y);
      }
      return;
    }

    if (effectiveTool === "lasso") {
      const existingBounds = selectionBounds();
      if (
        existingBounds &&
        selectionCanDrag() &&
        pointInBounds(pt.x, pt.y, existingBounds, 8 / viewport().zoom)
      ) {
        drawMode = "lasso-drag";
        setIsDraggingSelection(true);
        lassoDragStartWorld = pt;
        lassoDragDelta = { dx: 0, dy: 0 };
        lassoDraggingStrokes = snapshot(selectedStrokes());
        const { width, height } = canvasSize();
        renderBaseCanvas(
          width,
          height,
          snapshot(props.strokes),
          theme(),
          viewport(),
          selectedStrokeIds(),
        );
        renderLassoOverlay({
          bounds: existingBounds,
          draggingStrokes: lassoDraggingStrokes,
          dx: 0,
          dy: 0,
        });
        return;
      }

      clearSelection();
      drawMode = "lasso-select";
      lassoPoints = [pt];
      renderLassoOverlay({ path: lassoPoints });
      return;
    }

    drawMode = "draw";
    resetLineSnapState();
    lastDrawWorldPt = pt;
    const shiftActive = event.shiftKey || shiftHeld;
    if (shiftActive) {
      lineSnapMode = "shift";
    } else {
      holdAnchorScreen = screenPt;
    }
    setIsStylusDrawing(event.pointerType === "pen");
    activeStroke = {
      id: `st-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      colorId: props.colorId,
      size: props.strokeSize,
      points: [shiftActive ? { x: pt.x, y: pt.y } : pt],
    };

    renderLiveStroke(activeStroke, false);
  }

  function handleCanvasPointerMove(event: PointerEvent) {
    if (!liveCanvasEl) return;
    recordPointerMeta(event);
    if (viewportPointerIds.has(event.pointerId)) return;

    if (event.pointerType === "touch" && touchGesture.hasPointer(event.pointerId)) {
      const outcome = touchGesture.onPointerMove(event);
      if (outcome !== "single-draw") {
        return;
      }
    }

    const rect = liveCanvasEl.getBoundingClientRect();
    const screenPt = screenPointFromClient(event.clientX, event.clientY, rect);

    if (activePointerId === null) {
      if (props.tool === "lasso" && !isPanMode() && drawMode === "idle") {
        const bounds = selectionBounds();
        if (bounds && selectionCanDrag()) {
          const pt = pointFromCoordinates(
            event.clientX,
            event.clientY,
            event.pressure,
            event.pointerType,
          );
          setHoveringSelection(pointInBounds(pt.x, pt.y, bounds, 8 / viewport().zoom));
        } else if (hoveringSelection()) {
          setHoveringSelection(false);
        }
      } else if (hoveringSelection()) {
        setHoveringSelection(false);
      }

      const hoverHardwareEraser = !isPanMode() && isStylusEraserPointer(event);
      const showHoverEraser =
        !isPanMode() &&
        (props.tool === "eraser" ||
          hoverHardwareEraser ||
          tempEraserPointerId === event.pointerId) &&
        event.pointerType !== "touch" &&
        drawMode === "idle";
      if (showHoverEraser) {
        lastEraserHoverScreenPt = screenPt;
        setEraserHoverVisible(true);
        renderEraserHover(screenPt.x, screenPt.y);
      } else if (eraserHoverVisible() && drawMode === "idle") {
        lastEraserHoverScreenPt = null;
        setEraserHoverVisible(false);
        const bounds = props.tool === "lasso" ? selectionBounds() : null;
        if (bounds) {
          renderLassoOverlay({ bounds });
        } else {
          clearLiveCanvas();
        }
      }
      return;
    }

    if (activePointerId !== event.pointerId) {
      return;
    }

    const coalesced =
      typeof event.getCoalescedEvents === "function" ? event.getCoalescedEvents() : [event];
    const events = coalesced.length > 0 ? coalesced : [event];

    if (drawMode === "erase-stroke") {
      for (const ev of events) {
        const pt = pointFromCoordinates(ev.clientX, ev.clientY, ev.pressure, ev.pointerType);
        if (lastErasePt) {
          eraseAlongSegment(lastErasePt.x, lastErasePt.y, pt.x, pt.y);
        } else {
          eraseAtPoint(pt.x, pt.y);
        }
        lastErasePt = pt;
      }
      if (event.pointerType !== "touch") {
        renderEraserHover(screenPt.x, screenPt.y);
      }
      return;
    }

    if (drawMode === "lasso-select") {
      const vp = viewport();
      const minDistSq = 4 / (vp.zoom * vp.zoom);
      let added = false;
      for (const ev of events) {
        const pt = pointFromCoordinates(ev.clientX, ev.clientY, ev.pressure, ev.pointerType);
        const prev = lassoPoints[lassoPoints.length - 1];
        if (!prev || (pt.x - prev.x) ** 2 + (pt.y - prev.y) ** 2 >= minDistSq) {
          lassoPoints.push(pt);
          added = true;
        }
      }
      if (added) {
        renderLassoOverlay({ path: lassoPoints });
      }
      return;
    }

    if (drawMode === "lasso-drag") {
      if (!lassoDragStartWorld) return;
      const lastEv = events[events.length - 1];
      const pt = pointFromCoordinates(
        lastEv.clientX,
        lastEv.clientY,
        lastEv.pressure,
        lastEv.pointerType,
      );
      lassoDragDelta = {
        dx: pt.x - lassoDragStartWorld.x,
        dy: pt.y - lassoDragStartWorld.y,
      };
      renderLassoOverlay({
        bounds: selectionBounds(),
        draggingStrokes: lassoDraggingStrokes,
        dx: lassoDragDelta.dx,
        dy: lassoDragDelta.dy,
      });
      return;
    }

    if (!activeStroke) return;

    if (lineSnapMode === "shift" || lineSnapMode === "hold") {
      const lastEv = events[events.length - 1];
      const pt = pointFromCoordinates(
        lastEv.clientX,
        lastEv.clientY,
        lastEv.pressure,
        lastEv.pointerType,
      );
      lastDrawWorldPt = pt;
      const shiftActive = event.shiftKey || shiftHeld;
      if (shiftActive) {
        lineSnapMode = "shift";
      } else if (lineSnapMode === "shift") {
        lineSnapMode = "hold";
      }
      applyLineEndpoint(pt, shiftActive);
      return;
    }

    const vp = viewport();
    const scaleSq = vp.zoom * vp.zoom;
    const minDistSq = 1.5 / scaleSq;
    let added = false;
    for (const ev of events) {
      const pt = pointFromCoordinates(ev.clientX, ev.clientY, ev.pressure, ev.pointerType);
      const pts = activeStroke.points;
      const prev = pts[pts.length - 1];
      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      if (dx * dx + dy * dy < minDistSq) continue;
      pts.push(pt);
      lastDrawWorldPt = pt;
      added = true;
    }

    const shiftActive = event.shiftKey || shiftHeld;
    if (shiftActive && lastDrawWorldPt) {
      clearHoldSnapTimer();
      lineSnapMode = "shift";
      applyLineEndpoint(lastDrawWorldPt, true);
      return;
    }

    if (added && liveFrame === undefined) {
      liveFrame = requestAnimationFrame(() => {
        liveFrame = undefined;
        if (activeStroke && drawMode === "draw" && lineSnapMode === "none" && isActive()) {
          renderLiveStroke(activeStroke);
        }
      });
    }

    const anchor = holdAnchorScreen;
    const movedDist = anchor ? Math.hypot(screenPt.x - anchor.x, screenPt.y - anchor.y) : Infinity;
    if (holdSnapTimer === undefined || movedDist > HOLD_SNAP_MOVE_TOLERANCE_PX) {
      holdAnchorScreen = screenPt;
      scheduleHoldSnapTimer();
    }
  }

  function finishCanvasPointer(event: PointerEvent) {
    recordPointerMeta(event);
    safeReleasePointerCapture(event.pointerId);

    const wasTempEraser = tempEraserPointerId === event.pointerId;
    if (wasTempEraser) {
      tempEraserPointerId = null;
      setTempStylusEraser(false);
    }

    if (event.pointerType === "touch" && touchGesture.hasPointer(event.pointerId)) {
      const outcome =
        event.type === "pointercancel"
          ? touchGesture.onPointerCancel(event.pointerId)
          : touchGesture.onPointerUp(event.pointerId);
      if (outcome === "undo" || outcome === "redo" || outcome === "hold" || outcome === "none") {
        return;
      }
    }

    if (viewportPointerIds.has(event.pointerId)) {
      viewportPointerIds.delete(event.pointerId);
      if (viewportPointerIds.size === 0) {
        setIsPanning(false);
      }
      return;
    }

    if (activePointerId !== event.pointerId) {
      if (wasTempEraser && props.tool !== "eraser") {
        setEraserHoverVisible(false);
        clearLiveCanvas();
      }
      return;
    }
    if (event.type === "pointercancel") {
      cancelInProgressStrokeOrErase();
      setEraserHoverVisible(false);
      return;
    }
    activePointerId = null;
    setIsStylusDrawing(false);

    const keepEraserPreview =
      props.tool === "eraser" &&
      !wasTempEraser &&
      event.type === "pointerup" &&
      event.pointerType !== "touch" &&
      Boolean(liveCanvasEl);

    if (drawMode === "erase-stroke") {
      drawMode = "idle";
      lastErasePt = null;
      props.onEraseEnd?.();
      if (keepEraserPreview && liveCanvasEl) {
        const rect = liveCanvasEl.getBoundingClientRect();
        const screenPt = screenPointFromClient(event.clientX, event.clientY, rect);
        lastEraserHoverScreenPt = screenPt;
        setEraserHoverVisible(true);
        renderEraserHover(screenPt.x, screenPt.y, false);
      } else {
        lastEraserHoverScreenPt = null;
        setEraserHoverVisible(false);
        clearLiveCanvas();
      }
      return;
    }

    if (drawMode === "lasso-select") {
      drawMode = "idle";
      const path = lassoPoints;
      lassoPoints = [];
      const vp = viewport();
      let maxDist = 0;
      if (path.length > 1) {
        const p0 = path[0];
        for (let i = 1; i < path.length; i += 1) {
          const d = Math.hypot(path[i].x - p0.x, path[i].y - p0.y);
          if (d > maxDist) maxDist = d;
        }
      }
      const minLassoSpan = 6 / vp.zoom;
      let hits: ScratchpadStroke[] = [];
      if (path.length >= 3 && maxDist >= minLassoSpan) {
        hits = findStrokesInLasso(props.strokes, path);
      } else {
        const pt = pointFromCoordinates(
          event.clientX,
          event.clientY,
          event.pressure,
          event.pointerType,
        );
        const pointHits = findHitStrokes(props.strokes, pt.x, pt.y, 14 / vp.zoom);
        if (pointHits.length > 0) {
          hits = [pointHits[pointHits.length - 1]];
        }
      }
      if (hits.length > 0) {
        setSelectedStrokeIds(new Set(hits.map((s) => s.id)));
      } else {
        clearSelection();
      }
      return;
    }

    if (drawMode === "lasso-drag") {
      drawMode = "idle";
      setIsDraggingSelection(false);
      const { dx, dy } = lassoDragDelta;
      lassoDragStartWorld = null;
      lassoDragDelta = { dx: 0, dy: 0 };
      lassoDraggingStrokes = [];
      const moved =
        Math.hypot(dx, dy) >= 0.5 && props.onTranslateStrokes
          ? props.onTranslateStrokes(selectedStrokeIds(), dx, dy)
          : false;
      if (!moved) {
        const { width, height } = canvasSize();
        renderBaseCanvas(width, height, snapshot(props.strokes), theme(), viewport());
        const bounds = selectionBounds();
        if (bounds) {
          renderLassoOverlay({ bounds });
        } else {
          clearLiveCanvas();
        }
      }
      return;
    }

    drawMode = "idle";
    resetLineSnapState();
    if (activeStroke) {
      const finished = activeStroke;
      activeStroke = null;
      const { width, height } = canvasSize();
      const vp = viewport();
      const nextCount = props.strokes.length + 1;
      justCommittedStrokeKey = `${props.pageKey ?? ""}:${nextCount}:${finished.id}:${theme()}:${width}:${height}:${vp.x}:${vp.y}:${vp.zoom}`;
      appendStrokeToBaseCanvas(finished);
      props.onCommitStroke?.(finished);
      setEraserHoverVisible(false);
      clearLiveCanvas();
    }
  }

  function handleCanvasPointerLeave() {
    lastEraserHoverScreenPt = null;
    setEraserHoverVisible(false);
    if (activePointerId === null && drawMode === "idle") {
      clearLiveCanvas();
    }
  }

  const canvasCursorClass = () => {
    if (isPanning() || isDraggingSelection()) return "cursor-grabbing";
    if (isPanMode()) return "cursor-grab";
    if (props.tool === "eraser" || tempStylusEraser()) {
      return eraserHoverVisible() ? "cursor-none" : "cursor-cell";
    }
    if (props.tool === "lasso") {
      return hoveringSelection() ? "cursor-move" : "cursor-crosshair";
    }
    if (isStylusDrawing()) return "cursor-none";
    return "st-scratchpad-pen-cursor";
  };

  const surfaceApi: ScratchpadSurfaceApi = {
    zoomStep: handleZoomStep,
    resetViewport: handleResetViewport,
    getViewport: viewport,
    getSize: canvasSize,
    clearSelection: () => clearSelection(),
  };

  createEffect(
    () => props.apiRef,
    (onApi) => {
      onApi?.(surfaceApi);
    },
  );

  return (
    <div
      ref={(el) => {
        containerEl = el;
      }}
      class={["relative min-h-0 flex-1 overflow-hidden bg-st-surface", paperClass(), props.class]}
      style={paperStyle()}
    >
      <canvas
        ref={(el) => {
          baseCanvasEl = el;
        }}
        data-scratchpad-layer="base"
        class="pointer-events-none block h-full w-full select-none"
      />
      <canvas
        ref={(el) => {
          liveCanvasEl = el;
        }}
        data-scratchpad-layer="live"
        data-scratchpad-temp-eraser={tempStylusEraser() ? "true" : undefined}
        onContextMenu={handleCanvasContextMenu}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={finishCanvasPointer}
        onPointerCancel={finishCanvasPointer}
        onPointerLeave={handleCanvasPointerLeave}
        class={["absolute inset-0 block h-full w-full touch-none select-none", canvasCursorClass()]}
      />

      <Show when={!pageHasInk() && props.emptyHint}>
        <div class="pointer-events-none absolute inset-0 flex items-center justify-center pt-10 text-center text-xs text-st-subtle-foreground">
          {props.emptyHint}
        </div>
      </Show>

      <Show when={lassoDeletePillPos()}>
        {(pos) => (
          <Show
            when={props.renderSelectionAction}
            fallback={
              <div
                class="st-floating pointer-events-auto absolute z-20 inline-flex -translate-x-1/2 items-center rounded-xl p-0.5 shadow-sm"
                style={{ left: `${pos().left}px`, top: `${pos().top}px` }}
                onPointerDown={(e) => e.stopPropagation()}
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  data-scratchpad-lasso-delete=""
                  aria-label="Delete selected strokes"
                  onClick={handleDeleteSelection}
                  class="gap-1 text-st-danger"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="size-3.5 shrink-0"
                  >
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="M19 6l-1 14H6L5 6" />
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                  </svg>
                  <span>Delete</span>
                </Button>
              </div>
            }
          >
            {(renderFn) =>
              renderFn()({
                left: pos().left,
                top: pos().top,
                count: selectedStrokeIds().size,
                deleteSelection: handleDeleteSelection,
                clearSelection: () => clearSelection(),
              })
            }
          </Show>
        )}
      </Show>

      {props.children}
    </div>
  );
}
