import { bindDrag, dragThreshold } from "@ui-sdk/core";
import { createMemo, createSignal, For, onCleanup } from "solid-js";
import {
  createStepAnnouncer,
  handleDirectionalKeyStep,
  StepDirectionalPad,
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
  resetViewLabel?: string;
  zoomInLabel?: string;
  zoomOutLabel?: string;
  selectedDayId?: string;
  formatDayAriaLabel?: (day: ActivityHeatmapDay) => string;
  onActiveDayChange?: (day: ActivityHeatmapDay | null) => void;
  onSelectDay?: (day: ActivityHeatmapDay) => void;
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

export function IsometricHeatmap(props: IsometricHeatmapProps) {
  const matrix = createMemo(() =>
    buildActivityHeatmapMatrix(props.days, props.rows, props.maxCount),
  );
  const box = createCardBoxSize();
  const [camera, setCamera] = createSignal(initial);
  const [controlMode, setControlMode] = createSignal<"orbit" | "pan">("orbit");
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
  const nodes = new Map<string, SVGGElement>();
  const dragCoalescer = createFrameCoalescer<typeof initial>((next) => setCamera(next));
  let stopDrag: (() => void) | undefined;
  let dragged = false;
  onCleanup(() => {
    dragCoalescer.cancel();
    stopDrag?.();
  });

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
  function resetCamera() {
    setCamera(initial);
  }
  function drag(event: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      (event.target instanceof Element && event.target.closest("button"))
    )
      return;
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
  return (
    <div
      class={["st-isometric-heatmap", props.class]}
      data-tone={props.tone ?? "success"}
      onPointerDown={drag}
      onKeyDown={handleContainerKeyDown}
      onClick={(event) => event.stopPropagation()}
      onPointerLeave={clearActive}
      onFocusOut={clearActive}
      onWheel={(e) => {
        if (e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        const rect = e.currentTarget.getBoundingClientRect();
        zoom(
          Math.exp(-e.deltaY * 0.0015),
          e.clientX - rect.left - rect.width / 2,
          e.clientY - rect.top - rect.height / 2,
        );
      }}
    >
      <div class="st-iso-viewport" ref={box.ref}>
        <svg
          width="100%"
          height="100%"
          role="group"
          aria-label={props.ariaLabel ?? "Activity heatmap"}
          lang={props.ariaLabel === undefined ? "en" : undefined}
          onDblClick={() => setCamera(initial)}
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
      <div class="st-iso-controls">
        <StepDirectionalPad
          floating={false}
          ariaLabel="3D camera controls"
          modes={[
            { value: "orbit", label: "Orbit", ariaLabel: "Orbit camera mode" },
            { value: "pan", label: "Pan", ariaLabel: "Pan camera mode" },
          ]}
          activeMode={controlMode()}
          onModeChange={(mode) => {
            const next = mode === "pan" ? "pan" : "orbit";
            setControlMode(next);
            announcer.announce(next === "orbit" ? "Orbit mode" : "Pan mode");
          }}
          upLabel={controlMode() === "orbit" ? "Orbit up" : "Pan up"}
          downLabel={controlMode() === "orbit" ? "Orbit down" : "Pan down"}
          leftLabel={controlMode() === "orbit" ? "Orbit left" : "Pan left"}
          rightLabel={controlMode() === "orbit" ? "Orbit right" : "Pan right"}
          resetLabel={props.resetViewLabel ?? "Reset view"}
          zoomInLabel={props.zoomInLabel ?? "Zoom in"}
          zoomOutLabel={props.zoomOutLabel ?? "Zoom out"}
          onStep={(dx, dy) => {
            const dir = dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "up" : "down";
            if (controlMode() === "orbit") {
              orbitBy(dx * 0.18, dy * 0.12);
              announcer.announce(`Orbited ${dir}`);
            } else {
              panBy(dx * 24, dy * 24);
              announcer.announce(`Panned ${dir}`);
            }
          }}
          onReset={() => {
            resetCamera();
            announcer.announce("View reset");
          }}
          onZoomIn={() => {
            zoom(1.25);
            announcer.announce(`Zoom ${Math.round(camera().zoom * 100)}%`);
          }}
          onZoomOut={() => {
            zoom(1 / 1.25);
            announcer.announce(`Zoom ${Math.round(camera().zoom * 100)}%`);
          }}
        />
        <StepLiveRegion message={announcer.message()} />
      </div>
    </div>
  );
}
