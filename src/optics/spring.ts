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
