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
  let stopDrag: (() => void) | undefined;
  let dragged = false;
  onCleanup(() => stopDrag?.());

  // Project a column-major grid onto two screen axes. Order by depth so front faces occlude rear bars.
  const yawAngle = createMemo(() => camera().yaw);
  const pitchAngle = createMemo(() => camera().pitch);
  const projection = createMemo(() => {
    const yaw = yawAngle(),
      pitch = pitchAngle();
    // Keep wide, shallow cards readable by reducing foreshortening as columns grow.
    const angle = yaw + Math.min(0.38, 3.2 / Math.max(1, matrix().cols));
    const cos = Math.cos(angle),
      sin = Math.sin(angle),
      tilt = Math.sin(pitch),
      rise = Math.cos(pitch);
    const { cols, rows } = matrix();
    const width = Math.abs(cos) * cols + Math.abs(sin) * rows;
    const height = (Math.abs(sin) * cols + Math.abs(cos) * rows) * tilt + 3 * rise;
    const point = (x: number, y: number, z: number) =>
      [cos * x - sin * y, (sin * x + cos * y) * tilt - z * rise].join(",");
    const depth = (cell: ActivityHeatmapMatrixCell) => sin * cell.col + cos * cell.row;
    return { width, height, point, depth, cos, sin };
  });
  const bars = createMemo(() => {
    const { depth } = projection();
    return matrix()
      .cells.filter((c) => c.day)
      .sort((a, b) => depth(a) - depth(b));
  });
  function faces(cell: ActivityHeatmapMatrixCell) {
    const { point, cos, sin } = projection();
    const x = cell.col + 0.5,
      y = cell.row + 0.5;
    const dx = sin < 0 ? -0.43 : 0.43,
      dy = cos < 0 ? -0.43 : 0.43;
    const count = cell.day?.count ?? 0;
    const h =
      Number.isFinite(count) && count > 0 ? 2.8 * Math.sqrt(count / matrix().maxCount) : 0.04;
    const a = point(x + dx, y + dy, h),
      b = point(x - dx, y + dy, h),
      c = point(x - dx, y - dy, h),
      d = point(x + dx, y - dy, h);
    const base = point(x + dx, y + dy, 0);
    return {
      top: [a, b, c, d].join(" "),
      left: [a, b, point(x - dx, y + dy, 0), base].join(" "),
      right: [a, d, point(x + dx, y - dy, 0), base].join(" "),
    };
  }
  const transform = createMemo(() => {
    const { width, height, cos, sin } = projection();
    const { cols, rows } = matrix();
    const w = box.size().width || 320,
      h = box.size().height || 160;
    const cam = camera();
    const scale = 0.94 * cam.zoom * Math.min(w / width, h / height);
    const cx = (cols * cos - rows * sin) / 2,
      cy = ((cols * sin + rows * cos) * Math.sin(cam.pitch) - 3 * Math.cos(cam.pitch)) / 2;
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
        if (event.shiftKey || (event.pointerType === "touch" && start.zoom > 1)) {
          setCamera({
            ...start,
            x: clamp(start.x + dx, -el.clientWidth, el.clientWidth),
            y: clamp(start.y + dy, -el.clientHeight, el.clientHeight),
          });
        } else
          setCamera({
            ...start,
            yaw: start.yaw + dx * 0.009,
            pitch: clamp(start.pitch + dy * 0.007, 0.22, 1.45),
          });
      },
      onEnd: (_, cancelled) => {
        stopDrag = undefined;
        if (cancelled) setCamera(start);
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
          onDblClick={() => setCamera(initial)}
        >
          <g transform={transform()}>
            <For each={bars()}>
              {(cell) => {
                onCleanup(() => nodes.delete(cell.id));
                const shape = createMemo(() => faces(cell));
                const day = () => cell.day!;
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
                      props.formatDayAriaLabel?.(day()) ??
                      day().label ??
                      `${day().date}: ${day().count}`
                    }
                    data-level={cell.level}
                    data-active={hover() === cell.id ? "true" : undefined}
                    onPointerEnter={() => {
                      if (!cell.disabled && !stopDrag) {
                        setHover(cell.id);
                        props.onActiveDayChange?.(day());
                      }
                    }}
                    onFocus={() => {
                      if (!cell.disabled) {
                        setFocusId(cell.id);
                        props.onActiveDayChange?.(day());
                      }
                    }}
                    onKeyDown={(e) => {
                      if (!cell.disabled) navigate(e, cell);
                    }}
                    onClick={(e) => {
                      if (!cell.disabled && (!dragged || e.detail === 0))
                        props.onSelectDay?.(day());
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
