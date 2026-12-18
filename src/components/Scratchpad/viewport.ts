import { createViewport, definePrimitive, type Viewport, type ViewportReason } from "@ui-sdk/core";
import type { ScratchpadExportBounds, ScratchpadPaper, ScratchpadStroke } from "./types";

export type ScratchpadViewport = Viewport;

export interface ScreenPoint {
  x: number;
  y: number;
}

export interface ScratchpadViewportOptions {
  surface: () => HTMLElement | null | undefined;
  minZoom?: number;
  maxZoom?: number;
  formatZoomMessage?: (zoom: number) => string;
  onViewportChange?: (
    viewport: ScratchpadViewport,
    details: { reason: ViewportReason; event?: Event },
  ) => void;
}

export const DEFAULT_SCRATCHPAD_VIEWPORT: ScratchpadViewport = { x: 0, y: 0, zoom: 1 };
export const SCRATCHPAD_MIN_SCALE = 0.5;
export const SCRATCHPAD_MAX_SCALE = 4;
const SCRATCHPAD_ZOOM_STOPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4] as const;

export const scratchpadViewportPrimitive = definePrimitive({
  name: "scratchpad-viewport",
  options: {
    surface: "value",
    minZoom: "number",
    maxZoom: "number",
    formatZoomMessage: "callback",
    onViewportChange: "callback",
  },
  state: (_options: ScratchpadViewportOptions) => ({
    viewport: { ...DEFAULT_SCRATCHPAD_VIEWPORT } as ScratchpadViewport,
  }),
  live: ["viewport"],
  api: (context) => {
    const viewport = createViewport(context, {
      key: "viewport",
      surface: () => context.options().surface?.() ?? null,
      minZoom: () => context.options().minZoom ?? SCRATCHPAD_MIN_SCALE,
      maxZoom: () => context.options().maxZoom ?? SCRATCHPAD_MAX_SCALE,
      set: (next, details) => {
        context.store.set({ viewport: next });
        context.options().onViewportChange?.(next, details);
        return true;
      },
      message: (zoom) => {
        const format = context.options().formatZoomMessage;
        return format ? format(zoom) : `Scratchpad zoom ${Math.round(zoom * 100)}%`;
      },
    });
    return { viewport };
  },
  slots: (slot) => ({
    surface: slot({}),
  }),
});

export function isDefaultScratchpadViewport(vp: ScratchpadViewport): boolean {
  return Math.abs(vp.zoom - 1) < 0.005 && Math.abs(vp.x) < 0.5 && Math.abs(vp.y) < 0.5;
}

export function stepZoomScale(currentScale: number, direction: 1 | -1): number {
  if (direction > 0) {
    for (const stop of SCRATCHPAD_ZOOM_STOPS) {
      if (stop > currentScale + 0.02) return stop;
    }
    return SCRATCHPAD_MAX_SCALE;
  }
  for (let i = SCRATCHPAD_ZOOM_STOPS.length - 1; i >= 0; i -= 1) {
    const stop = SCRATCHPAD_ZOOM_STOPS[i];
    if (stop < currentScale - 0.02) return stop;
  }
  return SCRATCHPAD_MIN_SCALE;
}

function positiveMod(v: number, mod: number): number {
  return ((v % mod) + mod) % mod;
}

export function computePaperBackgroundStyle(
  paper: ScratchpadPaper,
  vp: ScratchpadViewport,
): Record<string, string> | undefined {
  if (paper === "blank") return undefined;
  const step = 20 * vp.zoom;
  const posX = paper === "dot" ? positiveMod(vp.x + step * 0.5, step) : positiveMod(vp.x, step);
  const posY = paper === "dot" ? positiveMod(vp.y + step * 0.5, step) : positiveMod(vp.y, step);
  return {
    "background-size": `${step.toFixed(2)}px ${step.toFixed(2)}px`,
    "background-position": `${posX.toFixed(2)}px ${posY.toFixed(2)}px`,
  };
}

export interface ScratchpadTightBoundsOptions {
  minWidth?: number;
  minHeight?: number;
  padRatio?: number;
  minPad?: number;
  maxPad?: number;
}

export function computeScratchpadExportBounds(
  strokes: readonly ScratchpadStroke[],
  minWidth: number,
  minHeight: number,
): ScratchpadExportBounds {
  let minX = 0;
  let minY = 0;
  let maxX = 0;
  let maxY = 0;
  for (const stroke of strokes) {
    if (stroke.tool === "eraser") continue;
    for (const pt of stroke.points) {
      if (pt.x < minX) minX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y > maxY) maxY = pt.y;
    }
  }

  const offsetX = minX < 0 ? Math.ceil(-minX + 32) : 0;
  const offsetY = minY < 0 ? Math.ceil(-minY + 32) : 0;
  const width = Math.max(400, Math.round(minWidth), Math.ceil(maxX + offsetX + 32));
  const height = Math.max(360, Math.round(minHeight), Math.ceil(maxY + offsetY + 48));
  return { width, height, offsetX, offsetY };
}

/**
 * Computes tight centered export bounds around non-eraser ink strokes.
 * Returns null when there are no non-eraser points to export.
 */
export function computeScratchpadTightExportBounds(
  strokes: readonly ScratchpadStroke[],
  options: ScratchpadTightBoundsOptions = {},
): ScratchpadExportBounds | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const stroke of strokes) {
    if (stroke.tool === "eraser" || stroke.points.length === 0) continue;
    const radius = Math.max(0.9, stroke.size * 0.5);
    for (const pt of stroke.points) {
      if (pt.x - radius < minX) minX = pt.x - radius;
      if (pt.y - radius < minY) minY = pt.y - radius;
      if (pt.x + radius > maxX) maxX = pt.x + radius;
      if (pt.y + radius > maxY) maxY = pt.y + radius;
    }
  }
  if (!Number.isFinite(minX)) return null;

  const minWidth = options.minWidth ?? 360;
  const minHeight = options.minHeight ?? 200;
  const padRatio = options.padRatio ?? 0.14;
  const minPad = options.minPad ?? 40;
  const maxPad = options.maxPad ?? 72;

  const inkW = Math.max(1, maxX - minX);
  const inkH = Math.max(1, maxY - minY);
  const pad = Math.max(minPad, Math.min(maxPad, Math.round(Math.max(inkW, inkH) * padRatio)));
  const width = Math.max(minWidth, Math.ceil(inkW + pad * 2));
  const height = Math.max(minHeight, Math.ceil(inkH + pad * 2));
  const cropLeft = Math.floor((minX + maxX) * 0.5 - width * 0.5);
  const cropTop = Math.floor((minY + maxY) * 0.5 - height * 0.5);
  return { width, height, offsetX: -cropLeft, offsetY: -cropTop };
}
