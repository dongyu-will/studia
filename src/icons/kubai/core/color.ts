// Forked from kubai-icons (MIT) — Copyright (c) 2026 Kubai087 and the Kubai Icons contributors
// Colour derivation. Every colour in a layered icon is written against reference blue
// #5393FF and moved to the chosen accent by its relative lightness.

import type { KubaiVariant } from "./types";

export const REF: readonly [number, number, number] = [83, 147, 255];

export const hex = (c: readonly number[]): string =>
  "#" +
  c
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase();

export const rgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

/** Exact tint: moves a reference colour to the accent `sel` ([r, g, b]). */
export function tint(src: string, sel: readonly [number, number, number]): string {
  const s = rgb(src);
  return hex(
    [0, 1, 2].map((i) => {
      const amt = i === 2 ? (s[0] - REF[0]) / (255 - REF[0]) : (s[i] - REF[i]) / (255 - REF[i]);
      return amt >= 0 ? sel[i] + (255 - sel[i]) * amt : sel[i] * (1 + amt);
    }),
  );
}

/** Lifts a colour toward white by k. */
export const soften = (h: string, k: number): string => hex(rgb(h).map((v) => v + (255 - v) * k));

/** Pulls a colour toward its own grey by `sat`, then darkens it by `dark`. */
export const mute = (h: string, sat: number, dark: number): string => {
  const c = rgb(h);
  const g = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  return hex(c.map((v) => (v + (g - v) * sat) * (1 - dark)));
};

/** Outlines and deep marks follow the edge colour; lighter colours follow the fill. */
export const usesEdge = (src: string): boolean => rgb(src)[0] <= REF[0];

export const CSS_FILL = "var(--ki-c,currentColor)";
export const CSS_EDGE = "var(--ki-e,var(--ki-c,currentColor))";
export const CSS_WHITE = "var(--ki-w,#fff)";

const pct = (n: number): string => `${+(n * 100).toFixed(1)}%`;

export function cssTint(src: string, base: string): string {
  const s = rgb(src);
  const amt = ((s[0] - REF[0]) / (255 - REF[0]) + (s[1] - REF[1]) / (255 - REF[1])) / 2;
  if (Math.abs(amt) < 0.005) return base;
  return amt > 0
    ? `color-mix(in srgb,${base} ${pct(1 - amt)},#fff)`
    : `color-mix(in srgb,${base} ${pct(1 + amt)},#000)`;
}

/**
 * Drop shadow filter primitives in the form design tools read as a shadow effect.
 * Takes a plain hex value, so it suits static exported files rather than live icons.
 */
export function portableShadow(color: string, opacity: number): string {
  const [r, g, b] = rgb(color).map((v) => +(v / 255).toFixed(4));
  return (
    '<feFlood flood-opacity="0" result="BackgroundImageFix"/>' +
    '<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>' +
    '<feOffset dy="2"/><feGaussianBlur stdDeviation="2"/><feComposite in2="hardAlpha" operator="out"/>' +
    `<feColorMatrix type="matrix" values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${opacity} 0"/>` +
    '<feBlend in2="BackgroundImageFix" mode="normal" result="shadow"/>' +
    '<feBlend in="SourceGraphic" in2="shadow" mode="normal"/>'
  );
}

/** Inheritable CSS custom property bundles for layered icon variants. */
export const VARIANTS: Readonly<Record<KubaiVariant, Readonly<Record<string, string>>>> = {
  color: { "--ki-c": "initial", "--ki-e": "initial", "--ki-w": "initial", "--ki-l": "initial" },
  soft: {
    "--ki-c": "color-mix(in srgb,currentColor 90%,#fff)",
    "--ki-e": "color-mix(in srgb,currentColor 84%,#000)",
    "--ki-w": "color-mix(in srgb,currentColor 65%,#000)",
    "--ki-l": "72%",
  },
};

/** Resolved colours for one accent and variant, for static export. */
export function palette(
  accent = "#5393FF",
  variant: KubaiVariant = "color",
): { c: string; e: string; deep: boolean } {
  if (variant === "soft") return { c: soften(accent, 0.1), e: mute(accent, 0, 0.16), deep: true };
  return { c: accent, e: accent, deep: false };
}
