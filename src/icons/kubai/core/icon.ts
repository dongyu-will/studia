// Forked from kubai-icons (MIT) — Copyright (c) 2026 Kubai087 and the Kubai Icons contributors
// Shape every built icon module exports and the standalone <svg> serializer.

import { VARIANTS } from "./color";
import { lineIconMarkup } from "./line";
import type { KubaiIconData, KubaiSvgOptions, KubaiVariant } from "./types";

export const VIEWBOX = "0 -3 31 31";
export const PLACEHOLDER = /__K__/g;

/** Wraps a built layered icon: rest markup (with __K__ id placeholder), motion, and badge tone. */
export const icon = (
  name: string,
  markup: string,
  target: KubaiIconData["target"],
  draw: KubaiIconData["draw"],
  tap?: boolean,
  tone?: string,
): KubaiIconData => ({
  name,
  markup,
  target,
  draw,
  tap: Boolean(tap),
  ...(tone ? { tone } : {}),
});

/** Resolves --ki-b for a badgeColor option ('semantic' uses the icon's own tone). */
export const badgeStyle = (ic: KubaiIconData, badgeColor?: string): Record<string, string> => {
  const v = badgeColor === "semantic" ? ic.tone : badgeColor;
  return v ? { "--ki-b": v } : {};
};

const COUNT = Symbol.for("kubai-icons.uid");
const SOURCE = typeof document === "undefined" ? "s" : "";

/** Generates a short page-unique id prefix for gradients, filters, and masks. */
export const uid = (): string => {
  const store = globalThis as Record<symbol, number | undefined>;
  store[COUNT] = (store[COUNT] ?? 0) + 1;
  return `ki${SOURCE}${store[COUNT].toString(36)}`;
};

const esc = (s: string | number): string =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const styleOf = (o: Record<string, string>): string =>
  Object.entries(o)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");

/**
 * Full standalone SVG markup for one icon instance. Supports layered, duotone, and line styles.
 */
export function toSvg(ic: KubaiIconData, options: KubaiSvgOptions = {}): string {
  const {
    size = 24,
    color,
    variant,
    badgeColor,
    strokeWidth,
    title,
    className,
    id = uid(),
    attrs = {},
  } = options;
  const isLine = ic.style === "line";
  const isFlat = ic.style === "duotone" || isLine;
  const layeredVars =
    !isFlat && (variant === "color" || variant === "soft") ? VARIANTS[variant as KubaiVariant] : {};
  const style: Record<string, string> = {
    ...layeredVars,
    ...(color ? { color } : {}),
    ...badgeStyle(ic, badgeColor),
  };
  const a: Record<string, string | number> = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: ic.viewBox ?? VIEWBOX,
    width: size,
    height: size,
    fill: "none",
    overflow: "visible",
    class: [
      "kubai-icon",
      ic.style === "duotone" ? "kubai-duotone" : undefined,
      isLine ? "kubai-line" : undefined,
      `kubai-icon-${ic.name}`,
      className,
    ]
      .filter(Boolean)
      .join(" "),
    ...(title ? { role: "img" } : { "aria-hidden": "true" }),
    ...(Object.keys(style).length ? { style: styleOf(style) } : {}),
    ...attrs,
  };
  const head = Object.entries(a)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join("");
  const markup = isLine ? lineIconMarkup(ic, { strokeWidth, variant }) : ic.markup;
  return `<svg${head}>${title ? `<title>${esc(title)}</title>` : ""}${markup.replace(PLACEHOLDER, id)}</svg>`;
}
