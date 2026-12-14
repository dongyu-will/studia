import type { ScratchpadBounds, ScratchpadPoint, ScratchpadStroke } from "./types";

export function pointInPolygon(x: number, y: number, polygon: readonly ScratchpadPoint[]): boolean {
  if (polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) {
      inside = !inside;
    }
  }
  return inside;
}

function getPointsBounds(points: readonly ScratchpadPoint[]): ScratchpadBounds | null {
  if (points.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const pt of points) {
    if (pt.x < minX) minX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y > maxY) maxY = pt.y;
  }
  return { minX, minY, maxX, maxY };
}

function boundsOverlap(a: ScratchpadBounds, b: ScratchpadBounds): boolean {
  return a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY;
}

function isStrokeInPolygon(
  stroke: ScratchpadStroke,
  polygon: readonly ScratchpadPoint[],
  polyBounds: ScratchpadBounds,
): boolean {
  const pts = stroke.points;
  if (pts.length === 0) return false;
  const strokeBounds = getPointsBounds(pts);
  if (!strokeBounds || !boundsOverlap(strokeBounds, polyBounds)) return false;

  if (pts.length === 1) {
    return pointInPolygon(pts[0].x, pts[0].y, polygon);
  }

  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 1; i < pts.length; i += 1) {
    const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    segLens.push(len);
    totalLen += len;
  }

  if (totalLen < 1e-3) {
    return pointInPolygon(pts[0].x, pts[0].y, polygon);
  }

  const sampleCount = Math.min(48, Math.max(2, Math.ceil(totalLen / 12) + 1));
  const stepDist = totalLen / (sampleCount - 1);

  let insideCount = 0;
  let segIdx = 0;
  let segStartDist = 0;

  for (let k = 0; k < sampleCount; k += 1) {
    const targetDist = k === sampleCount - 1 ? totalLen : k * stepDist;
    while (segIdx < segLens.length - 1 && segStartDist + segLens[segIdx] < targetDist) {
      segStartDist += segLens[segIdx];
      segIdx += 1;
    }
    const segLen = segLens[segIdx];
    const a = pts[segIdx];
    const b = pts[segIdx + 1];
    const t = segLen > 1e-6 ? Math.max(0, Math.min(1, (targetDist - segStartDist) / segLen)) : 0;
    const sx = a.x + (b.x - a.x) * t;
    const sy = a.y + (b.y - a.y) * t;
    if (pointInPolygon(sx, sy, polygon)) {
      insideCount += 1;
    }
  }

  return insideCount / sampleCount >= 0.5;
}

export function findStrokesInLasso(
  strokes: readonly ScratchpadStroke[],
  polygon: readonly ScratchpadPoint[],
): ScratchpadStroke[] {
  if (polygon.length < 3) return [];
  const polyBounds = getPointsBounds(polygon);
  if (!polyBounds) return [];

  const hits: ScratchpadStroke[] = [];
  for (const stroke of strokes) {
    if (stroke.tool === "eraser" || stroke.points.length === 0) continue;
    if (isStrokeInPolygon(stroke, polygon, polyBounds)) {
      hits.push(stroke);
    }
  }
  return hits;
}

export function computeStrokesBounds(
  strokes: readonly ScratchpadStroke[],
): ScratchpadBounds | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let hasPoint = false;

  for (const stroke of strokes) {
    if (stroke.tool === "eraser" || stroke.points.length === 0) continue;
    const pad = Math.max(0, stroke.size * 0.5);
    for (const pt of stroke.points) {
      hasPoint = true;
      if (pt.x - pad < minX) minX = pt.x - pad;
      if (pt.y - pad < minY) minY = pt.y - pad;
      if (pt.x + pad > maxX) maxX = pt.x + pad;
      if (pt.y + pad > maxY) maxY = pt.y + pad;
    }
  }

  return hasPoint ? { minX, minY, maxX, maxY } : null;
}

export function pointInBounds(
  x: number,
  y: number,
  bounds: ScratchpadBounds,
  padding = 0,
): boolean {
  return (
    x >= bounds.minX - padding &&
    x <= bounds.maxX + padding &&
    y >= bounds.minY - padding &&
    y <= bounds.maxY + padding
  );
}
