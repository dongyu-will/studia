// Forked from kubai-icons (MIT) — Copyright (c) 2026 Kubai087 and the Kubai Icons contributors
// Line-style renderer (24x24 grid, 4 variants: outline, line-duo, fill, solid-tint).
// Adapted for Studia Light/Dark themes via var(--kl-bg, var(--st-surface, Canvas)).

import { attach } from "./line-motion";
import type {
  KubaiController,
  KubaiIconData,
  KubaiLineClipRule,
  KubaiLineDef,
  KubaiLineLayer,
  KubaiLineVariant,
} from "./types";

export const LINE_VIEWBOX = "0 0 24 24";
export const LINE_VARIANTS: readonly KubaiLineVariant[] = [
  "outline",
  "line-duo",
  "fill",
  "solid-tint",
];
export const LINE_STROKE = { min: 0.25, max: 3, step: 0.25, regular: 2 } as const;

const n = (v: number): number => +(+v).toFixed(3);
const gapOf = (s: number): number => n(0.5 * s + 0.75);
const BG = "var(--kl-bg, var(--st-surface, Canvas))";
const LIGHT = `var(--kl-light, color-mix(in srgb, currentColor 42%, ${BG}))`;
const FILL = `var(--kl-fill, color-mix(in srgb, currentColor 20%, ${BG}))`;

export const LINE_INKS = {
  dark: "currentColor",
  light: LIGHT,
  fill: FILL,
  badge: (c: string) => `var(--ki-b, ${c})`,
} as const;

export function lineStroke(s?: number): number {
  const v = Number(s);
  return Number.isFinite(v) && v > 0 ? n(v) : LINE_STROKE.regular;
}

export const lineGeo = (s: number, kept: readonly number[] = [2, 1.5, 2.5]): number =>
  kept.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a));

export const lineVariant = (v?: string): KubaiLineVariant =>
  LINE_VARIANTS.includes(v as KubaiLineVariant) ? (v as KubaiLineVariant) : "outline";

export interface LineMarkupOptions {
  readonly s?: number;
  readonly variant?: string;
  readonly colors?: {
    readonly dark?: string;
    readonly light?: string;
    readonly fill?: string;
    readonly badge?: string;
  };
}

/**
 * Generates inner SVG markup for a line icon definition across strokes and variants.
 */
export function lineMarkup(def: KubaiLineDef, options: LineMarkupOptions = {}): string {
  const s = lineStroke(options.s);
  const variant = lineVariant(options.variant);
  const keptKeys = Object.keys(def.w).map(Number);
  const snap = def.w[String(lineGeo(s, keptKeys))];
  if (!snap) return "";

  const isFill = variant === "fill";
  const isDuo = variant === "solid-tint";
  const isTwo = variant === "line-duo";
  const L: readonly KubaiLineLayer[] = isFill ? snap.f : snap.o;
  const dark = options.colors?.dark ?? LINE_INKS.dark;
  const light = options.colors?.light ?? LINE_INKS.light;
  const area = options.colors?.fill ?? LINE_INKS.fill;

  const ink = (l: KubaiLineLayer): string => {
    const c = isTwo && l.lit ? light : dark;
    if (l.key !== "badge") return c;
    return options.colors ? (options.colors.badge ?? c) : LINE_INKS.badge(c);
  };

  const byName: Record<string, KubaiLineLayer> = {};
  const byKey: Record<string, KubaiLineLayer> = {};
  for (const l of L) {
    byKey[l.key] = l;
    if (!/^\d+$/.test(l.key)) byName[l.key] = l;
  }

  const depth = (j: KubaiLineLayer, i: KubaiLineLayer): number | null => {
    if (!isFill) return null;
    let d = 0;
    let cur: KubaiLineLayer | undefined = j;
    while (cur?.on && d < 8) {
      d += 1;
      cur = byName[cur.on];
      if (cur === i) return d;
    }
    return null;
  };

  const solidForm = (l: KubaiLineLayer): boolean => l.k === "solid" || (l.k === "shell" && isFill);

  const shape = (l: KubaiLineLayer, c: string, extra = 0, filled = solidForm(l)): string => {
    const t = l.tf ? ` transform="${l.tf}"` : "";
    const sw = n((s + extra) / (l.sc ?? 1));
    const cap = l.cap === "butt" && !extra ? "butt" : "round";
    if (!filled) {
      return `<path d="${l.d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="round" pathLength="1"${t}/>`;
    }
    if (l.k === "solid" && !extra) return `<path d="${l.d}" fill="${c}"${t}/>`;
    const w = l.k === "solid" ? n(extra / (l.sc ?? 1)) : sw;
    return `<path d="${l.d}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" pathLength="1"${t}/>`;
  };

  const tagged = (l: KubaiLineLayer, svg: string): string =>
    `<g data-l="${l.key}"${l.ghost ? ' opacity="0"' : ""}>${svg}</g>`;

  const box =
    'maskUnits="userSpaceOnUse" x="-6" y="-6" width="36" height="36"><rect x="-6" y="-6" width="36" height="36" fill="#fff"/>';

  const bands = (i: number, bandInk: string): string[] => {
    const l = L[i];
    const B: string[] = [];
    L.forEach((m, j) => {
      if (j <= i || m.part === l.part || depth(m, l)) return;
      if (m.cutD) {
        B.push(
          tagged(m, `<path d="${m.cutD}" fill="${bandInk}"${m.tf ? ` transform="${m.tf}"` : ""}/>`),
        );
      } else if (m.cut) {
        B.push(
          tagged(
            m,
            `<path d="${m.cut.d}" fill="none" stroke="${bandInk}" stroke-width="${n(m.cut.w)}" stroke-linecap="round" pathLength="1"/>`,
          ),
        );
      } else if (m.gap || m.occ) {
        B.push(tagged(m, shape(m, bandInk, 2 * gapOf(s), m.occ ? true : solidForm(m))));
      }
    });
    return B;
  };

  const clipMask = ([key, k, d]: KubaiLineClipRule): string => {
    const m = byKey[key];
    if (!m) return "";
    const t = m.tf ? ` transform="${m.tf}"` : "";
    if (k === "strip") {
      return (
        tagged(m, `<path d="${d ?? ""}" fill="#000"${t}/>`) + bands(L.indexOf(m), "#fff").join("")
      );
    }
    const keep = k === "in" ? m.d : k === "out" ? `M-12 -12H36V36H-12Z${m.d}` : (d ?? m.d);
    return (
      tagged(
        m,
        `<path d="${m.d}" fill="none" stroke="#000" stroke-width="${n((2 * s + 0.5) / (m.sc ?? 1))}" stroke-linecap="round" stroke-linejoin="round"${t}/>`,
      ) +
      tagged(m, `<path d="${keep}" fill="#fff" fill-rule="evenodd"${t}/>`) +
      bands(L.indexOf(m), "#fff").join("")
    );
  };

  const defs: string[] = [];
  const out: string[] = [];
  const under: string[] = [];
  const back: string[] = [];

  L.forEach((l, i) => {
    const c = ink(l);
    const host = isFill && l.on ? byName[l.on] : undefined;
    const skip = host && ink(host) === c;
    const cuts: string[] = [];
    L.forEach((m, j) => {
      if (j <= i) return;
      const d = depth(m, l);
      if (d) cuts.push(tagged(m, shape(m, d % 2 ? "#000" : "#fff")));
    });
    cuts.push(...bands(i, "#000"));
    if (skip) return;
    if (isDuo && l.tint) {
      const holes = L.filter((m, j) => j > i && m.on === l.key && m.k !== "line").map((m) =>
        tagged(m, shape(m, "#000", 0, true)),
      );
      let tint = `<g data-l="${l.key}"${l.ghost ? ' opacity="0"' : ""}><path d="${l.d}" fill="${area}"${l.tf ? ` transform="${l.tf}"` : ""}/></g>`;
      if (cuts.length || holes.length) {
        defs.push(`<mask id="__K__-t${i}" ${box}${cuts.join("")}${holes.join("")}</mask>`);
        tint = `<g mask="url(#__K__-t${i})">${tint}</g>`;
      }
      under.push(tint);
    }
    let piece = `<g data-l="${l.key}"${l.ghost ? ' opacity="0"' : ""}${l.vc != null ? ` data-vc="${l.vc}"` : ""}>${shape(l, c)}</g>`;
    if (cuts.length) {
      defs.push(`<mask id="__K__-m${i}" ${box}${cuts.join("")}</mask>`);
      piece = `<g mask="url(#__K__-m${i})">${piece}</g>`;
    }
    if (isTwo && l.lit && l.clip) {
      l.clip.forEach((rule, j) => {
        defs.push(`<mask id="__K__-c${i}-${j}" ${box}${clipMask(rule)}</mask>`);
        piece = `<g mask="url(#__K__-c${i}-${j})">${piece}</g>`;
      });
    }
    (isTwo && l.lit ? back : out).push(piece);
  });

  if (isDuo) {
    for (const l of [...(snap.x ?? []), ...(snap.a ?? [])]) {
      under.push(
        `<g data-l="${l.key}"><path d="${l.d}" fill="${area}"${l.tf ? ` transform="${l.tf}"` : ""}/></g>`,
      );
    }
  }

  return (
    (defs.length ? `<defs>${defs.join("")}</defs>` : "") +
    `<g data-l="all">${under.join("")}${back.join("")}${out.join("")}</g>`
  );
}

const parseHex = (c: string): number[] | null => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c).trim());
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((x) => x + x).join("") : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};

const mixWhite = (c: string, share: number): string | null => {
  const rgb = parseHex(c);
  if (!rgb) return null;
  return (
    "#" +
    rgb
      .map((v) =>
        Math.round(v * share + 255 * (1 - share))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
      .toUpperCase()
  );
};

export interface LineStillOptions {
  readonly s?: number;
  readonly variant?: string;
  readonly color?: string;
  readonly size?: number;
  readonly id?: string;
  readonly badge?: string;
}

/** Standalone static SVG string for a line icon (strips motion tags and hover-only layers). */
export function lineStill(def: KubaiLineDef, options: LineStillOptions = {}): string {
  const {
    s = LINE_STROKE.regular,
    variant = "outline",
    color = "currentColor",
    size = 24,
    id = def.name ?? "icon",
    badge,
  } = options;
  const colors = {
    dark: color,
    light: mixWhite(color, 0.42) ?? color,
    fill: mixWhite(color, 0.2) ?? "none",
    ...(badge ? { badge } : {}),
  };
  const m = lineMarkup(def, { s, variant, colors })
    .replace(/ pathLength="1"/g, "")
    .replace(/__K__/g, id);
  const stack: ("hide" | "keep" | "drop")[] = [];
  let hide = 0;
  const body = m.replace(/<g( [^>]*)?>|<\/g>|<[^>]+>/g, (t, attrs: string | undefined) => {
    if (t === "</g>") {
      const top = stack.pop();
      if (top === "hide") hide -= 1;
      return top === "keep" && !hide ? t : "";
    }
    if (t.startsWith("<g") && (t[2] === " " || t[2] === ">")) {
      if (/opacity="0"/.test(attrs ?? "")) {
        stack.push("hide");
        hide += 1;
        return "";
      }
      const keep = /mask=/.test(attrs ?? "");
      stack.push(keep ? "keep" : "drop");
      return keep && !hide ? t : "";
    }
    return hide ? "" : t;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LINE_VIEWBOX}" width="${size}" height="${size}" fill="none">${body}</svg>`;
}

/** Wraps a line icon definition into a tree-shakable KubaiIconData object. */
export const line = (name: string, def: KubaiLineDef): KubaiIconData => ({
  name,
  viewBox: LINE_VIEWBOX,
  style: "line",
  line: def,
  markup: lineMarkup(def),
  tap: false,
  ...(def.tone ? { tone: def.tone } : {}),
});

/** Renders pre-shaped line icon templates produced by kubai-icons-style. */
export function shapedMarkup(
  def: Pick<Required<KubaiLineDef>, "p" | "t">,
  options: { readonly s?: number; readonly variant?: string } = {},
): string {
  const s = lineStroke(options.s);
  const kept = def.t[lineVariant(options.variant)];
  if (!kept) return "";
  const key = String(lineGeo(s, Object.keys(kept).map(Number)));
  return (kept[key] ?? "")
    .replace(/\{p(\d+)\}/g, (_, i: string) => def.p[Number(i)] ?? "")
    .replace(/\{([^,{}]+),([^{}]+)\}/g, (_, a: string, b: string) => String(n(+a + +b * s)));
}

/** Resolves inner markup for a line icon at the requested stroke width and variant. */
export function lineIconMarkup(
  ic: KubaiIconData,
  options: { readonly strokeWidth?: number; readonly variant?: string } = {},
): string {
  const def = ic.line;
  if (!def) return ic.markup;
  if (def.t && def.p) {
    return shapedMarkup(
      { p: def.p, t: def.t },
      { s: options.strokeWidth ?? LINE_STROKE.regular, variant: options.variant },
    );
  }
  if (
    !Object.keys(def.w).length ||
    (options.strokeWidth == null &&
      (options.variant == null || lineVariant(options.variant) === "outline"))
  ) {
    return ic.markup;
  }
  return lineMarkup(def, {
    s: options.strokeWidth ?? LINE_STROKE.regular,
    variant: options.variant,
  });
}

/** Attaches damped-spring hover/play motion to a rendered line <svg>. */
export function animateLine(
  svg: Element,
  ic: KubaiIconData,
  options: { readonly variant?: string } = {},
): KubaiController {
  const made = svg.querySelector("[data-made]")?.getAttribute("data-made");
  svg.setAttribute("data-variant", lineVariant(made ?? options.variant));
  const m = attach(svg, ic.line?.fx);
  let on = false;
  return {
    hover(next: boolean): void {
      const v = Boolean(next);
      if (v === on) return;
      on = v;
      m.hover(v);
    },
    play(): void {
      m.play();
    },
    state(): void {
      /* line icons are stateless */
    },
    get hovered() {
      return on;
    },
    get active() {
      return false;
    },
    svg,
    destroy(): void {
      m.hover(false);
      m.rest();
    },
  };
}
