export interface BrowserCapabilityInput {
  hasWindow: boolean;
  supportsUrlBackdrop: boolean;
  userAgent: string;
  reducedMotion: boolean;
  reducedTransparency: boolean;
}

/**
 * Determines whether progressive SVG `backdrop-filter: url(#...)` refraction can run cleanly.
 * Currently only Chromium-based browsers render SVG displacement maps inside `backdrop-filter`
 * reliably; Safari/Firefox degrade seamlessly to the pure CSS glass baseline.
 */
export function evaluateOpticsSupport(env: BrowserCapabilityInput): boolean {
  if (!env.hasWindow) return false;
  if (env.reducedMotion || env.reducedTransparency) return false;
  if (!env.supportsUrlBackdrop) return false;

  const ua = env.userAgent;
  return /Chrome\/|Chromium\/|Edg\//.test(ua) && !/OPR\//.test(ua);
}

export function detectSvgBackdropSupport(): boolean {
  if (typeof window === "undefined" || typeof CSS === "undefined") {
    return false;
  }
  const supportsUrlBackdrop =
    typeof CSS.supports === "function" &&
    (CSS.supports("backdrop-filter", "url(#st-probe)") ||
      CSS.supports("-webkit-backdrop-filter", "url(#st-probe)"));
  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reducedTransparency =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-transparency: reduce)").matches;

  return evaluateOpticsSupport({
    hasWindow: true,
    supportsUrlBackdrop,
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
    reducedMotion,
    reducedTransparency,
  });
}

export function quantizeGlassDimension(value: number): number {
  return Math.max(8, Math.round(value / 8) * 8);
}
