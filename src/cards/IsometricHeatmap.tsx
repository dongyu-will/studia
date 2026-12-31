import { bindDrag, dragThreshold } from "@ui-sdk/core";
import { createEffect, createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import {
  createStepAnnouncer,
  handleDirectionalKeyStep,
  StepLiveRegion,
} from "../components/StepControls";
import {
  buildActivityHeatmapMatrix,
  type ActivityHeatmapDay,
  type ActivityHeatmapMatrix,
  type ActivityHeatmapMatrixCell,
  type ActivityHeatmapTone,
} from "./activityMatrix";
import { createCardBoxSize } from "./cardContainerSize";

export interface IsometricHeatmapProps {
  days: readonly ActivityHeatmapDay[];
  rows?: number;
  maxCount?: number;
  tone?: ActivityHeatmapTone;
  ariaLabel?: string;
  selectedDayId?: string;
  formatDayAriaLabel?: (day: ActivityHeatmapDay) => string;
  onActiveDayChange?: (day: ActivityHeatmapDay | null) => void;
  onSelectDay?: (day: ActivityHeatmapDay) => void;
  wheelZoomMode?: "plain" | "modifier";
  showControls?: boolean;
  hintText?: string;
  resetLabel?: string;
  class?: string;
}

export interface IsometricBarItem {
  cell: ActivityHeatmapMatrixCell;
  day: ActivityHeatmapDay;
  x: number;
  y: number;
  h: number;
}

export interface IsometricBarGrid {
  cols: number;
  rows: number;
  grid: Array<IsometricBarItem | null>;
}

export interface IsometricProjection {
  width: number;
  height: number;
  cos: number;
  sin: number;
  tilt: number;
  rise: number;
  ux: number;
  uy: number;
  vx: number;
  vy: number;
}

export interface IsometricBarFaces {
  top: string;
  left: string;
  right: string;
}

export function buildIsometricBarGrid(matrix: ActivityHeatmapMatrix): IsometricBarGrid {
  const { cols, rows, maxCount, cells } = matrix;
  const grid = Array.from({ length: cols * rows }, (): IsometricBarItem | null => null);
  for (let i = 0; i < cells.length; i += 1) {
    const cell = cells[i];
    const day = cell.day;
    if (!day) continue;
    const count = day.count;
    const h = Number.isFinite(count) && count > 0 ? 2.8 * Math.sqrt(count / maxCount) : 0.04;
    grid[cell.col * rows + cell.row] = {
      cell,
      day,
      x: cell.col + 0.5,
      y: cell.row + 0.5,
      h,
    };
  }
  return { cols, rows, grid };
}

export function computeIsometricAngle(yaw: number, cols: number): number {
  // Keep wide, shallow cards readable by reducing foreshortening as columns grow.
  return yaw + Math.min(0.38, 3.2 / Math.max(1, cols));
}

export function computeIsometricQuadrant(yaw: number, cols: number): number {
  const angle = computeIsometricAngle(yaw, cols);
  return (Math.sin(angle) < 0 ? 1 : 0) | (Math.cos(angle) < 0 ? 2 : 0);
}

export function orderIsometricBars(
  barGrid: IsometricBarGrid,
  quadrant: number,
): IsometricBarItem[] {
  const { cols, rows, grid } = barGrid;
  const revCol = (quadrant & 1) !== 0;
  const revRow = (quadrant & 2) !== 0;
  const cStart = revCol ? cols - 1 : 0;
  const cEnd = revCol ? -1 : cols;
  const cStep = revCol ? -1 : 1;
  const rStart = revRow ? rows - 1 : 0;
  const rEnd = revRow ? -1 : rows;
  const rStep = revRow ? -1 : 1;
  const ordered: IsometricBarItem[] = [];
  for (let col = cStart; col !== cEnd; col += cStep) {
    const colOffset = col * rows;
    for (let row = rStart; row !== rEnd; row += rStep) {
      const item = grid[colOffset + row];
      if (item) ordered.push(item);
    }
  }
  return ordered;
}

export function computeIsometricProjection(
  yaw: number,
  pitch: number,
  cols: number,
  rows: number,
): IsometricProjection {
  const angle = computeIsometricAngle(yaw, cols);
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    tilt = Math.sin(pitch),
    rise = Math.cos(pitch);
  const width = Math.abs(cos) * cols + Math.abs(sin) * rows;
  const height = (Math.abs(sin) * cols + Math.abs(cos) * rows) * tilt + 3 * rise;
  const dx = sin < 0 ? -0.43 : 0.43,
    dy = cos < 0 ? -0.43 : 0.43;
  return {
    width,
    height,
    cos,
    sin,
    tilt,
    rise,
    ux: cos * dx,
    uy: sin * dx * tilt,
    vx: sin * dy,
    vy: cos * dy * tilt,
  };
}

export function computeIsometricBarFaces(
  bar: Pick<IsometricBarItem, "x" | "y" | "h">,
  proj: IsometricProjection,
): IsometricBarFaces {
  const { cos, sin, tilt, rise, ux, uy, vx, vy } = proj;
  const px = cos * bar.x - sin * bar.y;
  const py = (sin * bar.x + cos * bar.y) * tilt;
  const dz = bar.h * rise;

  const ax = px + ux - vx;
  const ay0 = py + uy + vy;
  const ay = ay0 - dz;

  const bx = px - ux - vx;
  const by0 = py - uy + vy;
  const by = by0 - dz;

  const cx = px - ux + vx;
  const cy = py - uy - vy - dz;

  const ex = px + ux + vx;
  const ey0 = py + uy - vy;
  const ey = ey0 - dz;

  const a = `${ax},${ay}`;
  const b = `${bx},${by}`;
  const d = `${ex},${ey}`;
  const base = `${ax},${ay0}`;
  return {
    top: `${a} ${b} ${cx},${cy} ${d}`,
    left: `${a} ${b} ${bx},${by0} ${base}`,
    right: `${a} ${d} ${ex},${ey0} ${base}`,
  };
}

export interface FrameCoalescer<T> {
  schedule: (value: T) => void;
  flush: () => void;
  cancel: () => void;
}

export function createFrameCoalescer<T>(
  commit: (value: T) => void,
  scheduleFrame: (cb: FrameRequestCallback) => number = (cb) => requestAnimationFrame(cb),
  cancelFrame: (id: number) => void = (id) => cancelAnimationFrame(id),
): FrameCoalescer<T> {
  let frameId: number | undefined;
  let pending: T | undefined;
  let hasPending = false;

  const cancel = () => {
    if (frameId !== undefined) {
      cancelFrame(frameId);
      frameId = undefined;
    }
    pending = undefined;
    hasPending = false;
  };

  return {
    schedule(value: T) {
      pending = value;
      hasPending = true;
      if (frameId === undefined) {
        frameId = scheduleFrame(() => {
          frameId = undefined;
          if (!hasPending) return;
          const next = pending as T;
          pending = undefined;
          hasPending = false;
          commit(next);
        });
      }
    },
    flush() {
      const shouldCommit = hasPending;
      const next = pending as T;
      cancel();
      if (shouldCommit) commit(next);
    },
    cancel,
  };
}

const initial = { yaw: 0, pitch: 0.72, zoom: 1, x: 0, y: 0 };
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function ResetViewIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function IsometricHeatmap(props: IsometricHeatmapProps) {
  const matrix = createMemo(() =>
    buildActivityHeatmapMatrix(props.days, props.rows, props.maxCount),
  );
  const box = createCardBoxSize();
  const [camera, setCamera] = createSignal(initial);
  const announcer = createStepAnnouncer();
  const [focusId, setFocusId] = createSignal<string>();
  const [hover, setHover] = createSignal<string>();
  const enabled = createMemo(() => matrix().cells.filter((c) => !c.disabled));
  const tabStop = createMemo(
    () =>
      enabled().find((c) => c.id === focusId()) ??
      enabled().find((c) => c.id === props.selectedDayId) ??
      enabled()[0],
  );
  const [stageEl, setStageEl] = createSignal<HTMLDivElement | undefined>(undefined, {
    ownedWrite: true,
  });
  const nodes = new Map<string, SVGGElement>();
  const dragCoalescer = createFrameCoalescer<typeof initial>((next) => setCamera(next));
  const activeTouches = new Map<number, { x: number; y: number }>();
  let pinchBase: {
    dist: number;
    midX: number;
    midY: number;
    cam: typeof initial;
  } | null = null;
  let stopDrag: (() => void) | undefined;
  let dragged = false;
  onCleanup(() => {
    dragCoalescer.cancel();
    activeTouches.clear();
    pinchBase = null;
    stopDrag?.();
  });

  const isZoomed = createMemo(() => Math.abs(camera().zoom - initial.zoom) > 0.015);
  const isViewChanged = createMemo(() => {
    const cam = camera();
    return (
      Math.abs(cam.yaw - initial.yaw) > 0.015 ||
      Math.abs(cam.pitch - initial.pitch) > 0.015 ||
      isZoomed() ||
      Math.abs(cam.x) > 1 ||
      Math.abs(cam.y) > 1
    );
  });

  function resetCamera() {
    dragCoalescer.cancel();
    activeTouches.clear();
    pinchBase = null;
    stopDrag?.();
    stopDrag = undefined;
    setCamera(initial);
  }

  // Project a column-major grid onto two screen axes. Traverse by quadrant sign order so front faces occlude rear bars.
  const barGrid = createMemo(() => buildIsometricBarGrid(matrix()));
  const yawAngle = createMemo(() => camera().yaw);
  const pitchAngle = createMemo(() => camera().pitch);
  const quadrant = createMemo(() => computeIsometricQuadrant(yawAngle(), matrix().cols));
  const projection = createMemo(() => {
    const { cols, rows } = matrix();
    return computeIsometricProjection(yawAngle(), pitchAngle(), cols, rows);
  });
  const bars = createMemo(() => orderIsometricBars(barGrid(), quadrant()));
  function faces(bar: IsometricBarItem) {
    return computeIsometricBarFaces(bar, projection());
  }
  const transform = createMemo(() => {
    const { width, height, cos, sin, tilt, rise } = projection();
    const { cols, rows } = matrix();
    const w = box.size().width || 320,
      h = box.size().height || 160;
    const cam = camera();
    const scale = 0.94 * cam.zoom * Math.min(w / width, h / height);
    const cx = (cols * cos - rows * sin) / 2,
      cy = ((cols * sin + rows * cos) * tilt - 3 * rise) / 2;
    return `translate(${w / 2 + cam.x} ${h / 2 + cam.y}) scale(${scale}) translate(${-cx} ${-cy})`;
  });
  function zoom(factor: number, x = 0, y = 0) {
    setCamera((prev) => {
      const next = clamp(prev.zoom * factor, 0.65, 4);
      const ratio = next / prev.zoom;
      return { ...prev, zoom: next, x: x + (prev.x - x) * ratio, y: y + (prev.y - y) * ratio };
    });
  }
  function orbitBy(dyaw: number, dpitch: number) {
    setCamera((prev) => ({
      ...prev,
      yaw: prev.yaw + dyaw,
      pitch: clamp(prev.pitch + dpitch, 0.22, 1.45),
    }));
  }
  function panBy(dx: number, dy: number) {
    const w = box.size().width || 320;
    const h = box.size().height || 160;
    setCamera((prev) => ({
      ...prev,
      x: clamp(prev.x + dx, -w, w),
      y: clamp(prev.y + dy, -h, h),
    }));
  }
  function drag(event: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (event.target instanceof Element && event.target.closest("button")) return;
    if (event.pointerType === "touch") {
      activeTouches.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (activeTouches.size >= 2) {
        dragCoalescer.cancel();
        stopDrag?.();
        stopDrag = undefined;
        dragged = true;
        const [p1, p2] = activeTouches.values();
        pinchBase = {
          dist: Math.max(10, Math.hypot(p2.x - p1.x, p2.y - p1.y)),
          midX: (p1.x + p2.x) / 2,
          midY: (p1.y + p2.y) / 2,
          cam: camera(),
        };
        return;
      }
    }
    if (!event.isPrimary || event.button !== 0 || activeTouches.size > 1) return;
    dragCoalescer.cancel();
    stopDrag?.();
    dragged = false;
    const start = camera(),
      el = event.currentTarget;
    stopDrag = bindDrag(el, event, {
      threshold: dragThreshold,
      cancelOnEscape: true,
      onStart: () => {
        dragged = true;
        setHover(undefined);
        props.onActiveDayChange?.(null);
      },
      onMove: ({ x, y }) => {
        if (pinchBase) return;
        const dx = x - event.clientX,
          dy = y - event.clientY;
        dragCoalescer.schedule(
          event.shiftKey || (event.pointerType === "touch" && start.zoom > 1)
            ? {
                ...start,
                x: clamp(start.x + dx, -el.clientWidth, el.clientWidth),
                y: clamp(start.y + dy, -el.clientHeight, el.clientHeight),
              }
            : {
                ...start,
                yaw: start.yaw + dx * 0.009,
                pitch: clamp(start.pitch + dy * 0.007, 0.22, 1.45),
              },
        );
      },
      onEnd: (_, cancelled) => {
        stopDrag = undefined;
        if (cancelled) {
          dragCoalescer.cancel();
          setCamera(start);
        } else {
          dragCoalescer.flush();
        }
      },
    });
  }
  function handleTouchMove(event: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (event.pointerType !== "touch" || !activeTouches.has(event.pointerId)) return;
    activeTouches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (activeTouches.size < 2 || !pinchBase) return;
    const [p1, p2] = activeTouches.values();
    const dist = Math.max(10, Math.hypot(p2.x - p1.x, p2.y - p1.y));
    const rect = event.currentTarget.getBoundingClientRect();
    const nextZoom = clamp(pinchBase.cam.zoom * (dist / pinchBase.dist), 0.65, 4);
    const ratio = nextZoom / pinchBase.cam.zoom;
    const fx = pinchBase.midX - rect.left - rect.width / 2;
    const fy = pinchBase.midY - rect.top - rect.height / 2;
    const tx = (p1.x + p2.x) / 2 - rect.left - rect.width / 2;
    const ty = (p1.y + p2.y) / 2 - rect.top - rect.height / 2;
    dragCoalescer.schedule({
      ...pinchBase.cam,
      zoom: nextZoom,
      x: tx + (pinchBase.cam.x - fx) * ratio,
      y: ty + (pinchBase.cam.y - fy) * ratio,
    });
  }
  function handleTouchEnd(event: PointerEvent) {
    if (event.pointerType !== "touch") return;
    activeTouches.delete(event.pointerId);
    if (activeTouches.size < 2 && pinchBase) {
      pinchBase = null;
      dragCoalescer.flush();
    }
  }
  function navigate(e: KeyboardEvent, cell: ActivityHeatmapMatrixCell) {
    const list = enabled();
    let next: ActivityHeatmapMatrixCell | undefined;
    switch (e.key) {
      case "Enter":
      case " ":
        if (cell.day && !e.repeat) props.onSelectDay?.(cell.day);
        break;
      case "Home":
        next = list[0];
        break;
      case "End":
        next = list.at(-1);
        break;
      case "ArrowLeft":
      case "ArrowRight":
      case "ArrowUp":
      case "ArrowDown": {
        if (e.shiftKey || e.altKey) return;
        const horizontal = e.key === "ArrowLeft" || e.key === "ArrowRight";
        const delta = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
        const candidates = delta === 1 ? list : [...list].reverse();
        next = candidates.find((c) =>
          horizontal
            ? c.row === cell.row && (c.col - cell.col) * delta > 0
            : c.col === cell.col && (c.row - cell.row) * delta > 0,
        );
        break;
      }
      case "+":
      case "=":
        zoom(1.2);
        break;
      case "-":
        zoom(1 / 1.2);
        break;
      case "0":
        setCamera(initial);
        break;
      default:
        return;
    }
    e.preventDefault();
    if (next) nodes.get(next.id)?.focus();
  }
  function handleContainerKeyDown(e: KeyboardEvent) {
    if (e.target instanceof HTMLElement && e.target.closest("button")) return;
    if (
      handleDirectionalKeyStep(e, {
        shiftKey: true,
        altKey: false,
        onStep: (dx, dy) => {
          orbitBy(dx * 0.18, dy * 0.12);
          const dir = dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "up" : "down";
          announcer.announce(`Orbited ${dir}`);
          return true;
        },
      })
    ) {
      return;
    }
    handleDirectionalKeyStep(e, {
      altKey: true,
      onStep: (dx, dy) => {
        panBy(dx * 24, dy * 24);
        const dir = dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "up" : "down";
        announcer.announce(`Panned ${dir}`);
        return true;
      },
    });
  }
  function clearActive() {
    setHover(undefined);
    props.onActiveDayChange?.(null);
  }
  function handleWheel(e: WheelEvent) {
    const mode = props.wheelZoomMode ?? "plain";
    if (mode === "modifier" ? !e.ctrlKey && !e.metaKey : e.ctrlKey || e.metaKey) return;
    const el = e.currentTarget as HTMLDivElement;
    e.preventDefault();
    const rect = el.getBoundingClientRect();
    zoom(
      Math.exp(-e.deltaY * 0.0015),
      e.clientX - rect.left - rect.width / 2,
      e.clientY - rect.top - rect.height / 2,
    );
  }
  createEffect(stageEl, (el) => {
    if (!el) return;
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  });
  return (
    <div
      ref={setStageEl}
      class={["st-isometric-heatmap", props.class]}
      data-tone={props.tone ?? "success"}
      onPointerDown={drag}
      onPointerMove={handleTouchMove}
      onPointerUp={handleTouchEnd}
      onPointerCancel={handleTouchEnd}
      onKeyDown={handleContainerKeyDown}
      onClick={(event) => event.stopPropagation()}
      onPointerLeave={clearActive}
      onFocusOut={clearActive}
    >
      <Show when={props.showControls}>
        <div class="absolute right-1 top-0.5 z-10 flex items-center gap-1.5">
          <Show
            when={isViewChanged()}
            fallback={
              <span class="pointer-events-none select-none text-[11px] text-st-subtle-foreground/80">
                {props.hintText ??
                  ((props.wheelZoomMode ?? "plain") === "modifier"
                    ? "Drag to orbit · Ctrl/Pinch zoom"
                    : "Drag to orbit · Scroll to zoom")}
              </span>
            }
          >
            <Show when={isZoomed()}>
              <span class="pointer-events-none select-none text-[11px] text-st-subtle-foreground tabular-nums">
                {Math.round(camera().zoom * 100)}%
              </span>
            </Show>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              iconOnly
              aria-label={props.resetLabel ?? "Reset view"}
              onClick={resetCamera}
              class="size-6.5 text-st-muted [@media(hover:hover)]:hover:text-st-foreground"
            >
              <ResetViewIcon />
            </Button>
          </Show>
        </div>
      </Show>
      <div class="st-iso-viewport" ref={box.ref}>
        <svg
          width="100%"
          height="100%"
          role="group"
          aria-label={props.ariaLabel ?? "Activity heatmap"}
          lang={props.ariaLabel === undefined ? "en" : undefined}
          onDblClick={resetCamera}
        >
          <g transform={transform()}>
            <For each={bars()}>
              {(bar) => {
                const { cell, day } = bar;
                onCleanup(() => nodes.delete(cell.id));
                const shape = createMemo(() => faces(bar));
                return (
                  <g
                    ref={(node) => {
                      nodes.set(cell.id, node);
                    }}
                    role="button"
                    aria-disabled={cell.disabled ? "true" : undefined}
                    tabindex={cell === tabStop() ? 0 : -1}
                    aria-pressed={
                      props.selectedDayId === undefined
                        ? undefined
                        : props.selectedDayId === cell.id
                          ? "true"
                          : "false"
                    }
                    aria-label={
                      props.formatDayAriaLabel?.(day) ?? day.label ?? `${day.date}: ${day.count}`
                    }
                    data-level={cell.level}
                    data-active={hover() === cell.id ? "true" : undefined}
                    onPointerEnter={() => {
                      if (!cell.disabled && !stopDrag) {
                        setHover(cell.id);
                        props.onActiveDayChange?.(day);
                      }
                    }}
                    onFocus={() => {
                      if (!cell.disabled) {
                        setFocusId(cell.id);
                        props.onActiveDayChange?.(day);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (!cell.disabled) navigate(e, cell);
                    }}
                    onClick={(e) => {
                      if (!cell.disabled && (!dragged || e.detail === 0)) props.onSelectDay?.(day);
                    }}
                  >
                    <polygon points={shape().left} class="st-iso-left" />
                    <polygon points={shape().right} class="st-iso-right" />
                    <polygon points={shape().top} class="st-iso-top" />
                  </g>
                );
              }}
            </For>
          </g>
        </svg>
      </div>
      <StepLiveRegion message={announcer.message()} />
    </div>
  );
}
