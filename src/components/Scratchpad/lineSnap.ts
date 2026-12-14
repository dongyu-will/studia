import type { ScratchpadPoint } from "./types";

export const HOLD_SNAP_DELAY_MS = 350;
export const HOLD_SNAP_MOVE_TOLERANCE_PX = 4;
export const HOLD_SNAP_MIN_SCREEN_LENGTH_PX = 24;

export type SnapLineOptions =
  | { mode: "angle"; angleStepDeg?: number }
  | { mode: "magnetic"; angleStepDeg?: number; toleranceDeg?: number };

function roundCoord(value: number): number {
  return Math.round(value * 10) / 10;
}

function pointToSegmentDistance(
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
    return Math.hypot(px - ax, py - ay);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function snapLineEndpoint(
  start: ScratchpadPoint,
  current: ScratchpadPoint,
  options: SnapLineOptions,
): ScratchpadPoint {
  const dx = current.x - start.x;
  const dy = current.y - start.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-3) {
    return { x: start.x, y: start.y };
  }

  const angleRad = Math.atan2(dy, dx);
  const angleDeg = (angleRad * 180) / Math.PI;
  let targetRad = angleRad;

  if (options.mode === "angle") {
    const step = options.angleStepDeg ?? 15;
    const snappedDeg = Math.round(angleDeg / step) * step;
    targetRad = (snappedDeg * Math.PI) / 180;
  } else {
    const step = options.angleStepDeg ?? 45;
    const tolerance = options.toleranceDeg ?? 5;
    const nearestDeg = Math.round(angleDeg / step) * step;
    if (Math.abs(angleDeg - nearestDeg) <= tolerance) {
      targetRad = (nearestDeg * Math.PI) / 180;
    }
  }

  return {
    x: roundCoord(start.x + Math.cos(targetRad) * dist),
    y: roundCoord(start.y + Math.sin(targetRad) * dist),
  };
}

export function shouldSnapFreehandStrokeToLine(
  points: readonly ScratchpadPoint[],
  zoom: number,
): boolean {
  if (points.length < 2) return false;

  const start = points[0];
  const end = points[points.length - 1];
  const chordLen = Math.hypot(end.x - start.x, end.y - start.y);
  const safeZoom = Math.max(0.1, zoom);
  if (chordLen * safeZoom < HOLD_SNAP_MIN_SCREEN_LENGTH_PX) {
    return false;
  }

  let pathLen = 0;
  let maxDev = 0;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    pathLen += Math.hypot(curr.x - prev.x, curr.y - prev.y);
    const dev = pointToSegmentDistance(curr.x, curr.y, start.x, start.y, end.x, end.y);
    if (dev > maxDev) {
      maxDev = dev;
    }
  }

  return pathLen <= chordLen * 1.18 && maxDev <= Math.max(12 / safeZoom, chordLen * 0.14);
}
