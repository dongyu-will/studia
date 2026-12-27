// Forked from kubai-icons (MIT) — Copyright (c) 2026 Kubai087 and the Kubai Icons contributors
// Motion curve: 460ms on cubic-bezier(.22, 1, .36, 1), interpolating numeric structures.

export function bezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i += 1) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-5) break;
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    return sy(t);
  };
}

export const EASE = bezier(0.22, 1, 0.36, 1);
export const DURATION = 460;

/** Interpolates numbers, arrays, and plain records of numbers from a to b. */
export function interp(a: unknown, b: unknown, t: number): unknown {
  if (typeof b === "number") return typeof a === "number" ? a + (b - a) * t : b;
  if (Array.isArray(b)) {
    const arrA = Array.isArray(a) ? a : undefined;
    return b.map((v, i) => interp(arrA ? arrA[i] : v, v, t));
  }
  if (b && typeof b === "object") {
    const recA = a && typeof a === "object" ? (a as Record<string, unknown>) : undefined;
    const recB = b as Record<string, unknown>;
    const o: Record<string, unknown> = {};
    for (const k of Object.keys(recB)) {
      o[k] = interp(recA ? recA[k] : undefined, recB[k], t);
    }
    return o;
  }
  return b;
}

let table: number[] | undefined;

/** Inverse of EASE: share of motion time elapsed when curve reads y. */
export function unease(y: number): number {
  if (y <= 0) return 0;
  if (y >= 1) return 1;
  table = table ?? Array.from({ length: 129 }, (_, i) => EASE(i / 128));
  let lo = 0;
  let hi = 128;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (table[m] < y) lo = m;
    else hi = m;
  }
  return (lo + (y - table[lo]) / (table[hi] - table[lo])) / 128;
}

/** Global symbol publishing current draw phase ({ out, e }). */
export const PHASE = Symbol.for("kubai-icons.phase");
