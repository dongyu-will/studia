export type PlatformMode = "auto" | "desktop" | "mobile";
export type ResolvedPlatform = "desktop" | "mobile";

export type AppearanceMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export type MaterialMode = "classic" | "glass" | "expressive" | "solid";
export type ResolvedMaterial = MaterialMode;

export type AccentMode = "blue" | "amber" | "orange" | "red" | "green" | "graphite";

export const ACCENT_MODES: readonly AccentMode[] = [
  "blue",
  "amber",
  "orange",
  "red",
  "green",
  "graphite",
];

export interface StudiaScopeAttrs {
  "data-studia-root": "";
  "data-transparent": "true";
  "data-platform": ResolvedPlatform;
  "data-theme": ResolvedTheme;
  "data-material": ResolvedMaterial;
  "data-accent": AccentMode;
  "data-optics": "on" | "off";
}

export interface StudiaScopeInput {
  platform: ResolvedPlatform;
  theme: ResolvedTheme;
  material: ResolvedMaterial;
  accent: AccentMode;
  optics: boolean;
}

export function buildStudiaScopeAttrs(state: StudiaScopeInput): StudiaScopeAttrs {
  return {
    "data-studia-root": "",
    "data-transparent": "true",
    "data-platform": state.platform,
    "data-theme": state.theme,
    "data-material": state.material,
    "data-accent": state.accent,
    "data-optics": state.optics ? "on" : "off",
  };
}

export function resolveAccent(mode?: AccentMode): AccentMode {
  return mode ?? "blue";
}

export interface MaterialCapabilities {
  backdropFilter: boolean;
  reducedTransparency: boolean;
  reducedMotion: boolean;
  moreContrast: boolean;
  opticsEnabled: boolean;
}

export interface ViewportMetrics {
  width: number;
  coarsePointer: boolean;
}

export const MOBILE_MAX_WIDTH = 768;
export const TABLET_MAX_WIDTH = 1024;

/**
 * Pure platform resolution contract:
 * - explicit `'desktop'` or `'mobile'` always wins
 * - `'auto'` resolves to `'mobile'` below 768px, or between 768-1023px when primary pointer is coarse
 * - otherwise resolves to `'desktop'`
 */
export function resolvePlatform(
  mode: PlatformMode,
  metrics?: ViewportMetrics,
  fallback: ResolvedPlatform = "desktop",
): ResolvedPlatform {
  if (mode === "desktop" || mode === "mobile") {
    return mode;
  }
  if (!metrics) {
    return fallback;
  }
  if (metrics.width < MOBILE_MAX_WIDTH) {
    return "mobile";
  }
  if (metrics.width < TABLET_MAX_WIDTH && metrics.coarsePointer) {
    return "mobile";
  }
  return "desktop";
}

export function resolveTheme(mode: AppearanceMode, prefersDark: boolean): ResolvedTheme {
  if (mode === "light" || mode === "dark") {
    return mode;
  }
  return prefersDark ? "dark" : "light";
}

/**
 * Progressive material degradation contract (`expressive` -> `glass` -> `solid`, and `classic` -> `solid`):
 * - explicit `'solid'`, missing backdrop-filter, or `prefers-reduced-transparency` -> `'solid'`
 * - `'expressive'` under `prefers-reduced-motion`, `prefers-contrast: more`, or `optics={false}` -> `'glass'`
 * - otherwise honors requested material (`'classic'`, `'glass'`, or `'expressive'`)
 */
export function resolveMaterial(mode: MaterialMode, caps: MaterialCapabilities): ResolvedMaterial {
  if (mode === "solid") {
    return "solid";
  }
  if (!caps.backdropFilter || caps.reducedTransparency) {
    return "solid";
  }
  if (mode === "expressive" && (caps.reducedMotion || caps.moreContrast || !caps.opticsEnabled)) {
    return "glass";
  }
  return mode;
}

export function readMaterialCapabilities(opticsEnabled: boolean): MaterialCapabilities {
  if (typeof window === "undefined") {
    return {
      backdropFilter: true,
      reducedTransparency: false,
      reducedMotion: false,
      moreContrast: false,
      opticsEnabled,
    };
  }
  const backdropFilter =
    typeof CSS !== "undefined" && typeof CSS.supports === "function"
      ? CSS.supports("backdrop-filter", "blur(1px)") ||
        CSS.supports("-webkit-backdrop-filter", "blur(1px)")
      : true;
  const match = (query: string) =>
    typeof window.matchMedia === "function" ? window.matchMedia(query).matches : false;
  return {
    backdropFilter,
    reducedTransparency: match("(prefers-reduced-transparency: reduce)"),
    reducedMotion: match("(prefers-reduced-motion: reduce)"),
    moreContrast: match("(prefers-contrast: more)"),
    opticsEnabled,
  };
}

export function readViewportMetrics(): ViewportMetrics | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  const coarsePointer =
    typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  return {
    width: window.innerWidth,
    coarsePointer,
  };
}

export function readSystemDarkPreference(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}
