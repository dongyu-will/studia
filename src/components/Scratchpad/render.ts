import {
  defaultResolveScratchpadColor,
  type ScratchpadBounds,
  type ScratchpadColorResolver,
  type ScratchpadExportBounds,
  type ScratchpadPaper,
  type ScratchpadPoint,
  type ScratchpadStroke,
  type ScratchpadTheme,
} from "./types";
import { computeScratchpadExportBounds, type ScratchpadViewport } from "./viewport";

function distSqPointToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    const vx = px - ax;
    const vy = py - ay;
    return vx * vx + vy * vy;
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  const rx = px - projX;
  const ry = py - projY;
  return rx * rx + ry * ry;
}

function cross2D(ox: number, oy: number, ax: number, ay: number, bx: number, by: number): number {
  return (ax - ox) * (by - oy) - (ay - oy) * (bx - ox);
}

export function distSqSegmentToSegment(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
): number {
  const o1 = cross2D(ax, ay, bx, by, cx, cy);
  const o2 = cross2D(ax, ay, bx, by, dx, dy);
  const o3 = cross2D(cx, cy, dx, dy, ax, ay);
  const o4 = cross2D(cx, cy, dx, dy, bx, by);
  if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) {
    return 0;
  }
  return Math.min(
    distSqPointToSegment(ax, ay, cx, cy, dx, dy),
    distSqPointToSegment(bx, by, cx, cy, dx, dy),
    distSqPointToSegment(cx, cy, ax, ay, bx, by),
    distSqPointToSegment(dx, dy, ax, ay, bx, by),
  );
}

export function computeStrokeBounds(stroke: ScratchpadStroke): ScratchpadBounds | null {
  const pts = stroke.points;
  if (pts.length === 0) return null;
  let minX = pts[0].x;
  let minY = pts[0].y;
  let maxX = pts[0].x;
  let maxY = pts[0].y;
  for (let i = 1; i < pts.length; i += 1) {
    const pt = pts[i];
    if (pt.x < minX) minX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y > maxY) maxY = pt.y;
  }
  return { minX, minY, maxX, maxY };
}

export function strokeHitsPoint(
  stroke: ScratchpadStroke,
  x: number,
  y: number,
  eraserRadius: number,
  bounds?: ScratchpadBounds | null,
): boolean {
  const pts = stroke.points;
  if (pts.length === 0) return false;
  const threshold = eraserRadius + stroke.size * 0.5;
  if (
    bounds &&
    (x < bounds.minX - threshold ||
      x > bounds.maxX + threshold ||
      y < bounds.minY - threshold ||
      y > bounds.maxY + threshold)
  ) {
    return false;
  }
  const thresholdSq = threshold * threshold;
  if (pts.length === 1) {
    const dx = x - pts[0].x;
    const dy = y - pts[0].y;
    return dx * dx + dy * dy <= thresholdSq;
  }
  for (let i = 1; i < pts.length; i += 1) {
    if (distSqPointToSegment(x, y, pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y) <= thresholdSq) {
      return true;
    }
  }
  return false;
}

export function findHitStrokes(
  strokes: readonly ScratchpadStroke[],
  worldX: number,
  worldY: number,
  hitRadius: number,
  getStrokeBounds?: (stroke: ScratchpadStroke) => ScratchpadBounds | null,
): ScratchpadStroke[] {
  const hits: ScratchpadStroke[] = [];
  for (const stroke of strokes) {
    if (stroke.tool === "eraser") continue;
    if (strokeHitsPoint(stroke, worldX, worldY, hitRadius, getStrokeBounds?.(stroke))) {
      hits.push(stroke);
    }
  }
  return hits;
}

export function findHitStrokesAlongPath(
  strokes: readonly ScratchpadStroke[],
  path: readonly ScratchpadPoint[],
  hitRadius: number,
  options?: {
    excludeIds?: ReadonlySet<string>;
    getStrokeBounds?: (stroke: ScratchpadStroke) => ScratchpadBounds | null;
  },
): ScratchpadStroke[] {
  if (path.length === 0) return [];
  let pathMinX = path[0].x;
  let pathMinY = path[0].y;
  let pathMaxX = path[0].x;
  let pathMaxY = path[0].y;
  for (let i = 1; i < path.length; i += 1) {
    const pt = path[i];
    if (pt.x < pathMinX) pathMinX = pt.x;
    if (pt.y < pathMinY) pathMinY = pt.y;
    if (pt.x > pathMaxX) pathMaxX = pt.x;
    if (pt.y > pathMaxY) pathMaxY = pt.y;
  }

  const excludeIds = options?.excludeIds;
  const getStrokeBounds = options?.getStrokeBounds;
  const hits: ScratchpadStroke[] = [];

  for (const stroke of strokes) {
    if (stroke.tool === "eraser" || stroke.points.length === 0) continue;
    if (excludeIds?.has(stroke.id)) continue;

    const threshold = hitRadius + stroke.size * 0.5;
    const bounds = getStrokeBounds ? getStrokeBounds(stroke) : undefined;
    if (
      bounds &&
      (bounds.maxX + threshold < pathMinX ||
        bounds.minX - threshold > pathMaxX ||
        bounds.maxY + threshold < pathMinY ||
        bounds.minY - threshold > pathMaxY)
    ) {
      continue;
    }

    if (path.length === 1) {
      if (strokeHitsPoint(stroke, path[0].x, path[0].y, hitRadius, bounds)) {
        hits.push(stroke);
      }
      continue;
    }

    const pts = stroke.points;
    const thresholdSq = threshold * threshold;
    let hit = false;
    for (let k = 1; k < path.length && !hit; k += 1) {
      const p0 = path[k - 1];
      const p1 = path[k];
      const segMinX = (p0.x < p1.x ? p0.x : p1.x) - threshold;
      const segMaxX = (p0.x > p1.x ? p0.x : p1.x) + threshold;
      const segMinY = (p0.y < p1.y ? p0.y : p1.y) - threshold;
      const segMaxY = (p0.y > p1.y ? p0.y : p1.y) + threshold;
      if (
        bounds &&
        (bounds.maxX < segMinX ||
          bounds.minX > segMaxX ||
          bounds.maxY < segMinY ||
          bounds.minY > segMaxY)
      ) {
        continue;
      }
      if (pts.length === 1) {
        if (distSqPointToSegment(pts[0].x, pts[0].y, p0.x, p0.y, p1.x, p1.y) <= thresholdSq) {
          hit = true;
        }
        continue;
      }
      for (let i = 1; i < pts.length; i += 1) {
        const s0 = pts[i - 1];
        const s1 = pts[i];
        if (
          (s0.x < segMinX && s1.x < segMinX) ||
          (s0.x > segMaxX && s1.x > segMaxX) ||
          (s0.y < segMinY && s1.y < segMinY) ||
          (s0.y > segMaxY && s1.y > segMaxY)
        ) {
          continue;
        }
        if (distSqSegmentToSegment(p0.x, p0.y, p1.x, p1.y, s0.x, s0.y, s1.x, s1.y) <= thresholdSq) {
          hit = true;
          break;
        }
      }
    }
    if (hit) {
      hits.push(stroke);
    }
  }
  return hits;
}

export function ensureCanvasBitmap(
  el: HTMLCanvasElement,
  width: number,
  height: number,
  dpr: number,
): void {
  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (el.width !== targetW || el.height !== targetH) {
    el.width = targetW;
    el.height = targetH;
  }
}

export function setCanvasWorldTransform(
  ctx: CanvasRenderingContext2D,
  dpr: number,
  vp: ScratchpadViewport,
): void {
  ctx.setTransform(dpr * vp.zoom, 0, 0, dpr * vp.zoom, dpr * vp.x, dpr * vp.y);
}

export interface ScratchpadRenderParams {
  strokes: readonly ScratchpadStroke[];
  width: number;
  height: number;
  paper: ScratchpadPaper;
  theme: ScratchpadTheme;
  resolveColor?: ScratchpadColorResolver;
  bounds?: ScratchpadExportBounds;
  backgroundColor?: string;
  scale?: number;
  targetMaxEdge?: number;
  minScale?: number;
  maxScale?: number;
  strokeWidthScale?: number;
  minStrokeWidth?: number;
}

function drawPaperPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  paper: ScratchpadPaper,
  theme: ScratchpadTheme,
): void {
  ctx.fillStyle = theme === "dark" ? "#1f1f22" : "#ffffff";
  ctx.fillRect(0, 0, width, height);

  if (paper === "blank") return;
  const step = 20;

  if (paper === "dot") {
    ctx.fillStyle = theme === "dark" ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.14)";
    for (let x = 10; x < width; x += step) {
      for (let y = 10; y < height; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  ctx.strokeStyle = theme === "dark" ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.065)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < width; x += step) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
  }
  for (let y = step; y < height; y += step) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
  }
  ctx.stroke();
}

function traceStrokePath(
  ctx: CanvasRenderingContext2D | Path2D,
  pts: readonly ScratchpadPoint[],
): void {
  if ("beginPath" in ctx) {
    ctx.beginPath();
  }
  ctx.moveTo(pts[0].x, pts[0].y);
  if (pts.length === 2) {
    ctx.lineTo(pts[1].x, pts[1].y);
  } else {
    for (let i = 1; i < pts.length - 1; i += 1) {
      const midX = (pts[i].x + pts[i + 1].x) * 0.5;
      const midY = (pts[i].y + pts[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
  }
}

export function buildStrokePath2D(pts: readonly ScratchpadPoint[]): Path2D | null {
  if (pts.length < 2 || typeof Path2D !== "function") return null;
  const path = new Path2D();
  traceStrokePath(path, pts);
  return path;
}

export function drawStrokeHighlight(
  ctx: CanvasRenderingContext2D,
  stroke: ScratchpadStroke,
  theme: ScratchpadTheme,
  zoom: number,
): void {
  const pts = stroke.points;
  if (pts.length === 0) return;

  const safeZoom = Math.max(0.25, zoom);
  const outerColor = theme === "dark" ? "rgba(255, 69, 58, 0.24)" : "rgba(220, 38, 38, 0.18)";
  const innerColor = theme === "dark" ? "rgba(255, 105, 97, 0.92)" : "rgba(201, 0, 20, 0.85)";

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (pts.length === 1) {
    ctx.fillStyle = outerColor;
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, Math.max(0.9, stroke.size * 0.5) + 3 / safeZoom, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = innerColor;
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, Math.max(0.9, stroke.size * 0.5) + 0.5 / safeZoom, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  traceStrokePath(ctx, pts);
  ctx.lineWidth = stroke.size + 6 / safeZoom;
  ctx.strokeStyle = outerColor;
  ctx.stroke();

  ctx.lineWidth = stroke.size + 1 / safeZoom;
  ctx.strokeStyle = innerColor;
  ctx.stroke();
  ctx.restore();
}

export function drawSmoothStroke(
  ctx: CanvasRenderingContext2D,
  stroke: ScratchpadStroke,
  theme: ScratchpadTheme,
  resolveColor: ScratchpadColorResolver = defaultResolveScratchpadColor,
  cachedPath?: Path2D | null,
): void {
  const pts = stroke.points;
  if (pts.length === 0) return;

  const isEraser = stroke.tool === "eraser";
  const color = isEraser ? "rgba(0, 0, 0, 1)" : resolveColor(stroke.colorId, theme);
  ctx.save();
  ctx.globalCompositeOperation = isEraser ? "destination-out" : "source-over";
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = stroke.size;

  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, Math.max(0.9, stroke.size * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (cachedPath) {
    ctx.stroke(cachedPath);
  } else {
    traceStrokePath(ctx, pts);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLiveStrokeWithEndpoints(params: {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  dpr: number;
  viewport: ScratchpadViewport;
  stroke: ScratchpadStroke;
  theme: ScratchpadTheme;
  showLineEndpoints?: boolean;
  resolveColor?: ScratchpadColorResolver;
}): void {
  const { canvas, width, height, dpr, viewport, stroke, theme, showLineEndpoints } = params;
  const resolveColor = params.resolveColor ?? defaultResolveScratchpadColor;
  if (width <= 0 || height <= 0) return;
  ensureCanvasBitmap(canvas, width, height, dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  setCanvasWorldTransform(ctx, dpr, viewport);
  drawSmoothStroke(ctx, stroke, theme, resolveColor);
  if (showLineEndpoints && stroke.points.length === 2) {
    const safeZoom = Math.max(0.25, viewport.zoom);
    const endpointRadius = 3 / safeZoom;
    ctx.fillStyle = theme === "dark" ? "rgba(255, 255, 255, 0.35)" : "rgba(0, 0, 0, 0.25)";
    ctx.strokeStyle = resolveColor(stroke.colorId, theme);
    ctx.lineWidth = 1.25 / safeZoom;
    for (const pt of stroke.points) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, endpointRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawEraserCursorPreview(params: {
  canvas: HTMLCanvasElement;
  screenX: number;
  screenY: number;
  width: number;
  height: number;
  dpr: number;
  viewport: ScratchpadViewport;
  strokes: readonly ScratchpadStroke[];
  theme: ScratchpadTheme;
  highlightTargets?: boolean;
  radius?: number;
  getStrokeBounds?: (stroke: ScratchpadStroke) => ScratchpadBounds | null;
}): void {
  const {
    canvas,
    screenX,
    screenY,
    width,
    height,
    dpr,
    viewport,
    strokes,
    theme,
    highlightTargets = true,
    radius = 14,
    getStrokeBounds,
  } = params;
  if (width <= 0 || height <= 0) return;
  ensureCanvasBitmap(canvas, width, height, dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let hitStrokes: ScratchpadStroke[] = [];
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  if (highlightTargets) {
    const worldX = (screenX - viewport.x) / viewport.zoom;
    const worldY = (screenY - viewport.y) / viewport.zoom;
    hitStrokes = findHitStrokes(strokes, worldX, worldY, radius / viewport.zoom, getStrokeBounds);
    if (hitStrokes.length > 0) {
      setCanvasWorldTransform(ctx, dpr, viewport);
      for (const stroke of hitStrokes) {
        drawStrokeHighlight(ctx, stroke, theme, viewport.zoom);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  const hasTarget = hitStrokes.length > 0;
  ctx.beginPath();
  ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
  if (hasTarget) {
    ctx.fillStyle = theme === "dark" ? "rgba(255, 105, 97, 0.2)" : "rgba(201, 0, 20, 0.14)";
    ctx.fill();
    ctx.setLineDash([]);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = theme === "dark" ? "rgba(255, 105, 97, 0.95)" : "rgba(201, 0, 20, 0.9)";
    ctx.stroke();
  } else {
    ctx.fillStyle = theme === "dark" ? "rgba(255, 105, 97, 0.12)" : "rgba(201, 0, 20, 0.08)";
    ctx.fill();
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = theme === "dark" ? "rgba(255, 105, 97, 0.85)" : "rgba(201, 0, 20, 0.78)";
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSelectionBoundsBox(
  ctx: CanvasRenderingContext2D,
  bounds: ScratchpadBounds,
  zoom: number,
  theme: ScratchpadTheme,
): void {
  const safeZoom = Math.max(0.25, zoom);
  const pad = 8 / safeZoom;
  const x = bounds.minX - pad;
  const y = bounds.minY - pad;
  const w = bounds.maxX - bounds.minX + pad * 2;
  const h = bounds.maxY - bounds.minY + pad * 2;
  const r = Math.min(8 / safeZoom, w * 0.25, h * 0.25);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = theme === "dark" ? "rgba(64, 156, 255, 0.08)" : "rgba(0, 113, 227, 0.05)";
  ctx.fill();
  ctx.setLineDash([5 / safeZoom, 4 / safeZoom]);
  ctx.lineWidth = 1.5 / safeZoom;
  ctx.strokeStyle = theme === "dark" ? "#409cff" : "#0071e3";
  ctx.stroke();
  ctx.restore();
}

export function drawLassoOverlay(params: {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  dpr: number;
  viewport: ScratchpadViewport;
  theme: ScratchpadTheme;
  path?: readonly ScratchpadPoint[];
  bounds?: ScratchpadBounds | null;
  draggingStrokes?: readonly ScratchpadStroke[];
  dx?: number;
  dy?: number;
  resolveColor?: ScratchpadColorResolver;
}): void {
  const { canvas, width, height, dpr, viewport, theme } = params;
  const resolveColor = params.resolveColor ?? defaultResolveScratchpadColor;
  if (width <= 0 || height <= 0) return;
  const safeZoom = Math.max(0.25, viewport.zoom);
  ensureCanvasBitmap(canvas, width, height, dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  setCanvasWorldTransform(ctx, dpr, viewport);

  if (params.draggingStrokes && params.draggingStrokes.length > 0) {
    const dx = params.dx ?? 0;
    const dy = params.dy ?? 0;
    ctx.save();
    ctx.translate(dx, dy);
    for (const stroke of params.draggingStrokes) {
      drawSmoothStroke(ctx, stroke, theme, resolveColor);
    }
    if (params.bounds) {
      drawSelectionBoundsBox(ctx, params.bounds, viewport.zoom, theme);
    }
    ctx.restore();
  } else if (params.bounds) {
    drawSelectionBoundsBox(ctx, params.bounds, viewport.zoom, theme);
  }

  if (params.path && params.path.length > 0) {
    const pts = params.path;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i += 1) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    if (pts.length >= 3) {
      ctx.closePath();
      ctx.fillStyle = theme === "dark" ? "rgba(64, 156, 255, 0.1)" : "rgba(0, 113, 227, 0.07)";
      ctx.fill();
    }
    ctx.setLineDash([5 / safeZoom, 4 / safeZoom]);
    ctx.lineWidth = 1.5 / safeZoom;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = theme === "dark" ? "#409cff" : "#0071e3";
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function resolveExportScale(params: ScratchpadRenderParams, width: number, height: number): number {
  if (params.scale !== undefined) {
    return Number.isFinite(params.scale) && params.scale > 0 ? params.scale : 2;
  }
  if (
    params.targetMaxEdge !== undefined &&
    Number.isFinite(params.targetMaxEdge) &&
    params.targetMaxEdge > 0
  ) {
    const maxEdge = Math.max(1, width, height);
    const hasMinScale =
      params.minScale !== undefined && Number.isFinite(params.minScale) && params.minScale > 0;
    const minScale = hasMinScale ? params.minScale! : 0;
    const maxScale =
      params.maxScale !== undefined &&
      Number.isFinite(params.maxScale) &&
      params.maxScale > 0 &&
      params.maxScale >= minScale
        ? params.maxScale
        : Math.max(minScale, 3);
    return Math.max(minScale, Math.min(maxScale, params.targetMaxEdge / maxEdge));
  }
  return 2;
}

function resolveExportStroke(
  stroke: ScratchpadStroke,
  strokeWidthScale: number,
  minStrokeWidth: number,
): ScratchpadStroke {
  // Keep eraser width unscaled so thickened ink strokes do not alter erased paths.
  if (stroke.tool === "eraser" || (strokeWidthScale === 1 && minStrokeWidth <= 0)) {
    return stroke;
  }
  return {
    ...stroke,
    size: Math.max(stroke.size * strokeWidthScale, minStrokeWidth),
  };
}

export function renderScratchpadCanvasWithBounds(params: ScratchpadRenderParams): {
  canvas: HTMLCanvasElement;
  bounds: ScratchpadExportBounds;
} {
  if (typeof document === "undefined") {
    throw new Error(
      "renderScratchpadCanvasWithBounds requires a browser environment with document support",
    );
  }
  const resolveColor = params.resolveColor ?? defaultResolveScratchpadColor;
  const bounds =
    params.bounds ?? computeScratchpadExportBounds(params.strokes, params.width, params.height);
  const { width: w, height: h, offsetX, offsetY } = bounds;
  const scale = resolveExportScale(params, w, h);
  const pixelW = Math.max(1, Math.round(w * scale));
  const pixelH = Math.max(1, Math.round(h * scale));
  const strokeWidthScale =
    params.strokeWidthScale !== undefined &&
    Number.isFinite(params.strokeWidthScale) &&
    params.strokeWidthScale > 0
      ? params.strokeWidthScale
      : 1;
  const minStrokeWidth =
    params.minStrokeWidth !== undefined &&
    Number.isFinite(params.minStrokeWidth) &&
    params.minStrokeWidth > 0
      ? params.minStrokeWidth
      : 0;

  const out = document.createElement("canvas");
  out.width = pixelW;
  out.height = pixelH;
  const ctx = out.getContext("2d");
  if (!ctx) return { canvas: out, bounds };

  ctx.save();
  ctx.scale(scale, scale);
  if (params.backgroundColor !== undefined) {
    ctx.fillStyle = params.backgroundColor;
    ctx.fillRect(0, 0, w, h);
  } else {
    drawPaperPattern(ctx, w, h, params.paper, params.theme);
  }

  // Draw strokes on a transparent offscreen layer so destination-out eraser
  // punches through ink without erasing the paper background underneath.
  const inkCanvas = document.createElement("canvas");
  inkCanvas.width = pixelW;
  inkCanvas.height = pixelH;
  const inkCtx = inkCanvas.getContext("2d");
  if (inkCtx) {
    inkCtx.scale(scale, scale);
    if (offsetX !== 0 || offsetY !== 0) {
      inkCtx.translate(offsetX, offsetY);
    }
    for (const stroke of params.strokes) {
      drawSmoothStroke(
        inkCtx,
        resolveExportStroke(stroke, strokeWidthScale, minStrokeWidth),
        params.theme,
        resolveColor,
      );
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(inkCanvas, 0, 0);
    ctx.restore();
  } else {
    if (offsetX !== 0 || offsetY !== 0) {
      ctx.translate(offsetX, offsetY);
    }
    for (const stroke of params.strokes) {
      drawSmoothStroke(
        ctx,
        resolveExportStroke(stroke, strokeWidthScale, minStrokeWidth),
        params.theme,
        resolveColor,
      );
    }
  }
  ctx.restore();
  return { canvas: out, bounds };
}

export function renderScratchpadToBlob(params: ScratchpadRenderParams): Promise<Blob> {
  const { canvas } = renderScratchpadCanvasWithBounds(params);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Failed to export scratchpad image"));
      }
    }, "image/png");
  });
}

export function renderScratchpadWithBounds(
  params: ScratchpadRenderParams,
): Promise<{ blob: Blob; dataUrl: string; bounds: ScratchpadExportBounds }> {
  const { canvas, bounds } = renderScratchpadCanvasWithBounds(params);
  const dataUrl = canvas.toDataURL("image/png");
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve({ blob, dataUrl, bounds });
      } else {
        reject(new Error("Failed to export scratchpad image"));
      }
    }, "image/png");
  });
}

export function exportScratchpadPng(fileName: string, params: ScratchpadRenderParams): void {
  if (typeof document === "undefined") {
    throw new Error("exportScratchpadPng requires a browser environment with document support");
  }
  const { canvas } = renderScratchpadCanvasWithBounds(params);
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = fileName;
  a.click();
}
