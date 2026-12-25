import { onSettled } from "solid-js";
import {
  computeLiquidStretch,
  SPRING_PRESETS,
  stepSpring,
  type SpringConfig,
  type SpringStepResult,
} from "./spring";

export interface DomSpringFrame {
  x: number;
  velocity: number;
  scaleX: number;
  scaleY: number;
}

export interface DomSpringController {
  setTarget: (nextX: number, immediate?: boolean) => void;
  jumpTo: (nextX: number, dragVelocity?: number) => void;
  setDragging: (dragging: boolean) => void;
}

const DRAG_VELOCITY_DECAY = 20;
const MAX_STRETCH_VELOCITY = 1400;

/**
 * Zero-signal 60fps damped spring driving DOM transforms directly through `onFrame`,
 * avoiding reactive graph notifications and style-object allocations per animation frame.
 */
export function createDomSpring(
  onFrame: (frame: DomSpringFrame) => void,
  config: SpringConfig = SPRING_PRESETS.track,
): DomSpringController {
  const reducedMotion =
    typeof window === "undefined" || typeof window.matchMedia !== "function"
      ? undefined
      : window.matchMedia("(prefers-reduced-motion: reduce)");
  let curX = 0;
  let curVel = 0;
  let targetX = 0;
  let isDragging = false;
  let rafId: number | null = null;
  let lastTs = 0;

  function emit(nextX: number, nextVel: number) {
    curX = nextX;
    curVel = nextVel;
    const stretch = computeLiquidStretch(reducedMotion?.matches ? 0 : nextVel, false);
    onFrame({
      x: nextX,
      velocity: nextVel,
      scaleX: stretch.scaleX,
      scaleY: stretch.scaleY,
    });
  }

  function stopRaf() {
    if (rafId !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafId);
    }
    rafId = null;
    lastTs = 0;
  }

  function tick(ts: number) {
    if (lastTs === 0) {
      lastTs = ts;
      if (typeof requestAnimationFrame === "function") {
        rafId = requestAnimationFrame(tick);
      }
      return;
    }

    const dtSec = Math.max(0.001, (ts - lastTs) / 1000);
    lastTs = ts;
    const res = isDragging
      ? decayDragVelocity(dtSec)
      : stepSpring({ value: curX, velocity: curVel }, targetX, dtSec, config);
    emit(res.value, res.velocity);

    if (res.settled) {
      stopRaf();
    } else if (typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(tick);
    }
  }

  function decayDragVelocity(dtSec: number): SpringStepResult {
    const velocity = curVel * Math.exp(-DRAG_VELOCITY_DECAY * dtSec);
    const settled = Math.abs(velocity) <= 1;
    return { value: curX, velocity: settled ? 0 : velocity, settled };
  }

  function ensureRunning() {
    if (rafId !== null || typeof requestAnimationFrame !== "function") return;
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function setTarget(nextX: number, immediate = false) {
    targetX = nextX;
    if (immediate || reducedMotion?.matches || typeof requestAnimationFrame !== "function") {
      stopRaf();
      emit(nextX, 0);
      return;
    }
    const precision = config.precision ?? SPRING_PRESETS.track.precision;
    if (Math.abs(nextX - curX) <= precision && Math.abs(curVel) <= precision) {
      stopRaf();
      emit(nextX, 0);
      return;
    }
    ensureRunning();
  }

  function jumpTo(nextX: number, dragVelocity = 0) {
    targetX = nextX;
    if (reducedMotion?.matches) {
      stopRaf();
      emit(nextX, 0);
      return;
    }
    const velocity = Math.max(-MAX_STRETCH_VELOCITY, Math.min(dragVelocity, MAX_STRETCH_VELOCITY));
    emit(nextX, velocity);
    ensureRunning();
  }

  function setDragging(dragging: boolean) {
    isDragging = dragging;
  }

  onSettled(() => () => {
    stopRaf();
  });

  return {
    setTarget,
    jumpTo,
    setDragging,
  };
}
