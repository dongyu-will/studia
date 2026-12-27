// Forked from kubai-icons (MIT) — Copyright (c) 2026 Kubai087 and the Kubai Icons contributors
// Two-tone style (16x16 grid): light body + primary accents with keyframed hover motion.
// Adapted for Studia Light/Dark themes via var(--kd-b, color-mix(..., var(--st-surface, Canvas))).

import type {
  KubaiController,
  KubaiDuoDef,
  KubaiDuoLayer,
  KubaiDuoMove,
  KubaiDuoPoseValues,
  KubaiIconData,
} from "./types";

export const DUO_VIEWBOX = "0 0 16 16";
const FIT: Readonly<Record<string, number>> = { square: 13 / 12 };
const n = (v: number): number => +v.toFixed(3);
const LIGHT = "var(--kd-b, color-mix(in srgb, currentColor 40%, var(--st-surface, Canvas)))";

export const DUO_DURATION = 480;
export const DUO_STEP = 110;
export const DUO_BACK = 360;

function bezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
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

const EASE = bezier(0.34, 1.56, 0.64, 1);
const EASE_BACK = bezier(0.33, 1, 0.68, 1);
const REST: Required<KubaiDuoPoseValues> = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, a: 1, w: 1 };
const KEYS = Object.keys(REST) as (keyof KubaiDuoPoseValues)[];
const inOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const restOf = (p: KubaiDuoMove): Required<KubaiDuoPoseValues> => ({ ...REST, ...p.rest });
const unit = (v: number): number => n(Math.min(1, Math.max(0, v)));

function track(
  from: number,
  v: number | readonly number[],
  q: number,
  ease: (t: number) => number,
): number {
  const pts = [from, ...(Array.isArray(v) ? v : [v])];
  const m = pts.length - 1;
  if (m === 1) return from + (pts[1] - from) * ease(q);
  const k = Math.min(m - 1e-9, Math.max(0, q * m));
  const way = (j: number) => Math.sign(pts[j + 1] - pts[j]);
  let a = Math.floor(k);
  let b = a + 1;
  const d = way(a);
  if (d) {
    while (a > 0 && way(a - 1) === d) a -= 1;
    while (b < m && way(b) === d) b += 1;
  }
  const t = (k - a) / (b - a);
  return pts[a] + (pts[b] - pts[a]) * (b === m ? ease(t) : inOut(t));
}

const keyframeCount = (p: KubaiDuoMove): number =>
  Math.max(1, ...KEYS.map((k) => (Array.isArray(p[k]) ? p[k].length : 0)));

/** Returns hover motion duration in ms for a two-tone icon. */
export const duoDuration = (ic: KubaiIconData): number =>
  ic.ms ??
  DUO_DURATION + DUO_STEP * (Math.max(1, ...Object.values(ic.moves ?? {}).map(keyframeCount)) - 1);

function values(
  p: KubaiDuoMove,
  q: number,
  from: Required<KubaiDuoPoseValues> | null,
  on: boolean,
): KubaiDuoPoseValues {
  const r = restOf(p);
  const o: KubaiDuoPoseValues = {};
  for (const k of KEYS) {
    if (k in p || (p.rest && k in p.rest)) {
      const startVal = from?.[k] ?? r[k];
      const targetVal = on && p[k] !== undefined ? p[k] : r[k];
      o[k] = track(startVal, targetVal, q, on ? EASE : EASE_BACK);
    }
  }
  return o;
}

function transform(p: KubaiDuoMove, v: KubaiDuoPoseValues): string {
  const g = (k: keyof KubaiDuoPoseValues): number => v[k] ?? REST[k];
  const [ox, oy] = p.o ?? [8, 8];
  const s = g("s");
  return `translate(${n(g("x") + ox)} ${n(g("y") + oy)}) rotate(${n(g("r"))}) scale(${n(s * g("sx"))} ${n(s * g("sy"))}) translate(${-ox} ${-oy})`;
}

export interface DuoMarkupOptions {
  readonly colors?: {
    readonly a: string;
    readonly b: string;
    readonly light?: number;
  };
}

/** Generates inner SVG markup for a two-tone icon definition. */
export function duoMarkup(def: KubaiDuoDef, options: DuoMarkupOptions = {}): string {
  const k = (def.key && FIT[def.key]) || 1;
  const id = "__K__";
  const colors = options.colors;
  const still = Boolean(colors);
  const layers: readonly KubaiDuoLayer[] = still
    ? def.layers.filter((l) => !/^[ca]\d+$/.test(String(l.n)))
    : def.layers;

  const paint = (l: KubaiDuoLayer): string | null => {
    if (colors) return l.tone === "b" ? colors.b : colors.a;
    if (l.tone === "b") return null;
    return l.part === "badge" ? "var(--ki-b, currentColor)" : "currentColor";
  };

  const defs: string[] = [];
  const shape = (s: { d: string; sw?: number }, ink: string | null, extra = 0, dash = false) => {
    const fill = ink === null ? ` style="${s.sw ? "stroke" : "fill"}:${LIGHT}"` : "";
    const c = ink ?? "#000";
    if (s.sw) {
      return `<path d="${s.d}" fill="none" stroke="${c}"${fill} stroke-width="${n((s.sw + extra) / k)}" stroke-linecap="round" stroke-linejoin="round"${dash ? ' pathLength="1"' : ""}/>`;
    }
    if (extra) {
      return `<path d="${s.d}" fill="${c}" stroke="${c}" stroke-width="${n(extra / k)}" stroke-linejoin="round"/>`;
    }
    return `<path d="${s.d}" fill="${c}"${fill}/>`;
  };

  const box =
    'maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20"><rect x="-2" y="-2" width="20" height="20" fill="#fff"/>';
  const pieces: { part: string; svg: string }[] = [];

  const restAttrs = (key: string | number): string => {
    const p = def.moves?.[String(key)];
    if (still || !p?.rest) return "";
    const v = restOf(p);
    let a = ` transform="${transform(p, v)}"`;
    if (p.rest.a !== undefined) a += ` opacity="${unit(v.a)}"`;
    if (p.rest.w !== undefined) {
      a += ` stroke-dasharray="${unit(v.w)} 2" stroke-opacity="${v.w < 0.01 ? 0 : 1}"`;
    }
    return a;
  };

  const tag = (l: KubaiDuoLayer, i: number, svg: string): string =>
    `<g data-l="${l.n ?? i}"${restAttrs(l.n ?? i)}>${svg}</g>`;

  layers.forEach((l, i) => {
    const part = l.part ?? `#${i}`;
    if (l.gap) {
      defs.push(
        `<mask id="${id}-g${i}" ${box}${tag(l, i, shape(l, "#000", l.gap * 2, true))}</mask>`,
      );
      for (const p of pieces) {
        if (p.part !== part) p.svg = `<g mask="url(#${id}-g${i})">${p.svg}</g>`;
      }
    }
    if (l.clip) {
      defs.push(
        `<clipPath id="${id}-c${i}" clipPathUnits="userSpaceOnUse"><path d="${l.clip}"/></clipPath>`,
      );
    }
    if (l.cut?.length) {
      defs.push(
        `<mask id="${id}-x${i}" ${box}${l.cut.map((c) => shape(c, "#000")).join("")}</mask>`,
      );
    }
    const trim = (svg: string): string => {
      const clipped = l.clip ? `<g clip-path="url(#${id}-c${i})">${svg}</g>` : svg;
      return l.cut?.length ? `<g mask="url(#${id}-x${i})">${clipped}</g>` : clipped;
    };
    let piece = shape(l, paint(l), 0, true);
    if (colors?.light !== undefined && l.tone === "b") {
      piece = piece.replace("<path ", `<path opacity="${colors.light}" `);
      if (pieces.length) {
        defs.push(`<mask id="${id}-o${i}" ${box}${trim(shape(l, "#000"))}</mask>`);
      }
      for (const p of pieces) p.svg = `<g mask="url(#${id}-o${i})">${p.svg}</g>`;
    }
    pieces.push({ part, svg: tag(l, i, trim(piece)) });
  });

  let out = `<g data-l="all"${restAttrs("all")}>${pieces.map((p) => p.svg).join("")}</g>`;
  if (k !== 1) out = `<g transform="translate(8 8) scale(${n(k)}) translate(-8 -8)">${out}</g>`;
  return (defs.length ? `<defs>${defs.join("")}</defs>` : "") + out;
}

/** Wraps a two-tone icon into KubaiIconData. */
export const duo = (
  name: string,
  markup: string,
  moves?: Readonly<Record<string, KubaiDuoMove>>,
  ms?: number,
  tone?: string,
): KubaiIconData => ({
  name,
  markup,
  viewBox: DUO_VIEWBOX,
  style: "duotone",
  moves,
  ...(ms ? { ms } : {}),
  ...(tone ? { tone } : {}),
  tap: false,
});

/** Computes attributes for every moving layer at progress t (0 rest, 1 held). */
export function duoPose(
  ic: KubaiIconData,
  t: number,
): Record<string, Record<string, string | number>> {
  const out: Record<string, Record<string, string | number>> = {};
  for (const [k, p] of Object.entries(ic.moves ?? {})) {
    const v = values(p, t, null, true);
    const a: Record<string, string | number> = { transform: transform(p, v) };
    if (v.a !== undefined) a.opacity = unit(v.a);
    if (v.w !== undefined) {
      a["stroke-dasharray"] = `${unit(v.w)} 2`;
      a["stroke-opacity"] = v.w < 0.01 ? 0 : 1;
    }
    out[k] = a;
  }
  return out;
}

function isReducedMotion(): boolean {
  try {
    return (
      typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  } catch {
    return false;
  }
}

const getNow = (): number => (typeof performance !== "undefined" ? performance.now() : Date.now());

/** Attaches keyframed hover/play motion to a rendered two-tone <svg>. */
export function animateDuotone(svg: Element, ic: KubaiIconData): KubaiController {
  const raf = (fn: (time: number) => void): number | ReturnType<typeof setTimeout> =>
    typeof requestAnimationFrame === "function"
      ? requestAnimationFrame(fn)
      : setTimeout(() => fn(getNow()), 16);
  const caf = (id: number | ReturnType<typeof setTimeout>): void => {
    if (typeof cancelAnimationFrame === "function" && typeof id === "number") {
      cancelAnimationFrame(id);
    } else {
      clearTimeout(id);
    }
  };

  const els = Object.keys(ic.moves ?? {}).map((k) => {
    const move = ic.moves![k];
    return {
      p: move,
      list: Array.from(svg.querySelectorAll(`[data-l="${k}"]`)),
      cur: restOf(move),
    };
  });
  const long = duoDuration(ic);
  let on = false;
  let frame: number | ReturnType<typeof setTimeout> = 0;
  let playTimer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  const paint = (el: (typeof els)[number]) => {
    const t = transform(el.p, el.cur);
    for (const node of el.list) {
      node.setAttribute("transform", t);
      if ("a" in el.p || el.p.rest?.a !== undefined) {
        node.setAttribute("opacity", String(unit(el.cur.a)));
      }
      if ("w" in el.p) {
        node.setAttribute("stroke-dasharray", `${unit(el.cur.w)} 2`);
        node.setAttribute("stroke-opacity", el.cur.w < 0.01 ? "0" : "1");
      }
    }
  };

  for (const el of els) {
    if (el.p.rest) paint(el);
  }

  const go = (instant?: boolean) => {
    caf(frame);
    const from = els.map((el) => ({ ...el.cur }));
    if (instant || isReducedMotion()) {
      els.forEach((el, i) => {
        el.cur = { ...el.cur, ...values(el.p, 1, from[i], on) };
        paint(el);
      });
      return;
    }
    const run = on ? long : DUO_BACK;
    const t0 = getNow();
    const tick = (t: number) => {
      if (stopped) return;
      const q = Math.min(1, Math.max(0, ((typeof t === "number" ? t : getNow()) - t0) / run));
      els.forEach((el, i) => {
        el.cur = { ...el.cur, ...values(el.p, q, from[i], on) };
        paint(el);
      });
      if (q < 1) frame = raf(tick);
    };
    frame = raf(tick);
  };

  const clearPlayTimer = () => {
    if (playTimer !== undefined) {
      clearTimeout(playTimer);
      playTimer = undefined;
    }
  };

  return {
    hover(next: boolean, instant?: boolean): void {
      clearPlayTimer();
      if (Boolean(next) !== on && els.length) {
        on = Boolean(next);
        go(instant);
      }
    },
    play(): void {
      if (!els.length || isReducedMotion()) return;
      clearPlayTimer();
      on = true;
      go(false);
      playTimer = setTimeout(() => {
        playTimer = undefined;
        if (stopped) return;
        on = false;
        go(false);
      }, long + 160);
    },
    state(): void {
      /* two-tone icons are stateless */
    },
    get hovered() {
      return on;
    },
    get active() {
      return false;
    },
    svg,
    destroy(): void {
      stopped = true;
      clearPlayTimer();
      caf(frame);
    },
  };
}
