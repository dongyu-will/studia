import { onSettled } from "solid-js";

export interface SpringConfig {
  stiffness?: number;
  damping?: number;
  mass?: number;
  precision?: number;
}

export interface SpringState {
  value: number;
  velocity: number;
}

export interface SpringStepResult extends SpringState {
  settled: boolean;
}

export interface LiquidStretchResult {
  scaleX: number;
  scaleY: number;
}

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

export const SPRING_PRESETS = {
  /** Snappy normalized loupe thumb slide & stretch (0 -> 1). */
  loupe: {
    stiffness: 420,
    damping: 30,
    mass: 1,
    precision: 0.001,
  },
  /** Pixel-space track spring for Segmented / TabBar loupes. */
  track: {
    stiffness: 360,
    damping: 27,
    mass: 1,
    precision: 0.15,
  },
  /** Subtle tactile press squish. */
  press: {
    stiffness: 520,
    damping: 32,
    mass: 0.85,
    precision: 0.001,
  },
} as const satisfies Record<string, Required<SpringConfig>>;

const DEFAULT_STIFFNESS = 360;
const DEFAULT_DAMPING = 27;
const DEFAULT_MASS = 1;
const DEFAULT_PRECISION = 0.001;
const DRAG_VELOCITY_DECAY = 20;
const MAX_STRETCH_VELOCITY = 1400;
const MAX_DT_SEC = 0.032;

/**
 * Advances a damped harmonic oscillator by `dtSeconds` toward `target`.
 * Pure math helper safe for both browser RAF loops and Node unit tests.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  dtSeconds: number,
  config: SpringConfig = SPRING_PRESETS.loupe,
): SpringStepResult {
  const stiffness = config.stiffness ?? DEFAULT_STIFFNESS;
  const damping = config.damping ?? DEFAULT_DAMPING;
  const mass = Math.max(0.1, config.mass ?? DEFAULT_MASS);
  const precision = config.precision ?? DEFAULT_PRECISION;
  const dt = Math.min(Math.max(0, dtSeconds), MAX_DT_SEC);

  if (dt === 0) {
    const settled =
      Math.abs(target - state.value) <= precision && Math.abs(state.velocity) <= precision;
    return {
      value: settled ? target : state.value,
      velocity: settled ? 0 : state.velocity,
      settled,
    };
  }

  const displacement = state.value - target;
  const springForce = -stiffness * displacement;
  const dampingForce = -damping * state.velocity;
  const acceleration = (springForce + dampingForce) / mass;

  const nextVelocity = state.velocity + acceleration * dt;
  const nextValue = state.value + nextVelocity * dt;

  if (Math.abs(target - nextValue) <= precision && Math.abs(nextVelocity) <= precision) {
    return { value: target, velocity: 0, settled: true };
  }

  return { value: nextValue, velocity: nextVelocity, settled: false };
}

export function isSpringSettled(state: SpringState, target: number, precision = 0.001): boolean {
  return Math.abs(state.value - target) < precision && Math.abs(state.velocity) < precision;
}

export function computeLiquidStretch(
  velocityPxPerSec: number,
  isDragging: boolean,
): LiquidStretchResult {
  const base = isDragging ? 1.055 : 1;
  const ratio = Math.min(1, Math.abs(velocityPxPerSec) / MAX_STRETCH_VELOCITY);
  const stretch = ratio * 0.045;
  return {
    scaleX: base * (1 + stretch),
    scaleY: base * (1 - stretch * 0.45),
  };
}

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
