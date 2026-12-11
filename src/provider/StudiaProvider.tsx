import type { JSX } from "@solidjs/web";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  useContext,
  type Accessor,
} from "solid-js";
import { detectSvgBackdropSupport } from "../optics/refraction";
import {
  readMaterialCapabilities,
  readSystemDarkPreference,
  readViewportMetrics,
  resolveAccent,
  resolveMaterial,
  resolvePlatform,
  resolveTheme,
  type AccentMode,
  type AppearanceMode,
  type MaterialCapabilities,
  type MaterialMode,
  type PlatformMode,
  type ResolvedMaterial,
  type ResolvedPlatform,
  type ResolvedTheme,
  type ViewportMetrics,
} from "./platform";

export interface StudiaProviderProps {
  platform?: PlatformMode;
  appearance?: AppearanceMode;
  material?: MaterialMode;
  accent?: AccentMode;
  optics?: boolean;
  transparent?: boolean;
  defaultPlatform?: ResolvedPlatform;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
}

export interface StudiaScopeAttrs {
  "data-studia-root": "";
  "data-platform": ResolvedPlatform;
  "data-theme": ResolvedTheme;
  "data-material": ResolvedMaterial;
  "data-accent": AccentMode;
  "data-optics": "on" | "off";
}

export interface StudiaContextValue {
  platform: Accessor<ResolvedPlatform>;
  theme: Accessor<ResolvedTheme>;
  requestedMaterial: Accessor<MaterialMode>;
  material: Accessor<ResolvedMaterial>;
  accent: Accessor<AccentMode>;
  optics: Accessor<boolean>;
  opticsSupported: Accessor<boolean>;
  scopeAttrs: Accessor<StudiaScopeAttrs>;
}

const DEFAULT_SCOPE_ATTRS: StudiaScopeAttrs = {
  "data-studia-root": "",
  "data-platform": "desktop",
  "data-theme": "light",
  "data-material": "glass",
  "data-accent": "blue",
  "data-optics": "off",
};

const FALLBACK_CONTEXT: StudiaContextValue = {
  platform: () => "desktop",
  theme: () => "light",
  requestedMaterial: () => "glass",
  material: () => "glass",
  accent: () => "blue",
  optics: () => false,
  opticsSupported: () => false,
  scopeAttrs: () => DEFAULT_SCOPE_ATTRS,
};

const StudiaContext = createContext<StudiaContextValue>(FALLBACK_CONTEXT);

export function StudiaProvider(props: StudiaProviderProps) {
  const [viewport, setViewport] = createSignal<ViewportMetrics | undefined>(undefined);
  const [systemDark, setSystemDark] = createSignal<boolean>(false);
  const [svgSupport, setSvgSupport] = createSignal<boolean>(false);
  const [capabilities, setCapabilities] = createSignal<MaterialCapabilities>({
    backdropFilter: true,
    reducedTransparency: false,
    reducedMotion: false,
    moreContrast: false,
    opticsEnabled: true,
  });

  createEffect(
    () => typeof window !== "undefined",
    (isBrowser) => {
      if (!isBrowser) return;

      const updateViewport = () => setViewport(readViewportMetrics());
      const updateDark = () => setSystemDark(readSystemDarkPreference());
      const updateOptics = () => {
        setSvgSupport(detectSvgBackdropSupport());
        setCapabilities(readMaterialCapabilities(true));
      };

      updateViewport();
      updateDark();
      updateOptics();

      window.addEventListener("resize", updateViewport, { passive: true });
      const darkMedia = window.matchMedia?.("(prefers-color-scheme: dark)");
      const pointerMedia = window.matchMedia?.("(pointer: coarse)");
      const motionMedia = window.matchMedia?.("(prefers-reduced-motion: reduce)");
      const transparencyMedia = window.matchMedia?.("(prefers-reduced-transparency: reduce)");
      const contrastMedia = window.matchMedia?.("(prefers-contrast: more)");

      darkMedia?.addEventListener("change", updateDark);
      pointerMedia?.addEventListener("change", updateViewport);
      motionMedia?.addEventListener("change", updateOptics);
      transparencyMedia?.addEventListener("change", updateOptics);
      contrastMedia?.addEventListener("change", updateOptics);

      return () => {
        window.removeEventListener("resize", updateViewport);
        darkMedia?.removeEventListener("change", updateDark);
        pointerMedia?.removeEventListener("change", updateViewport);
        motionMedia?.removeEventListener("change", updateOptics);
        transparencyMedia?.removeEventListener("change", updateOptics);
        contrastMedia?.removeEventListener("change", updateOptics);
      };
    },
  );

  const platform = createMemo<ResolvedPlatform>(() =>
    resolvePlatform(props.platform ?? "auto", viewport(), props.defaultPlatform ?? "desktop"),
  );

  const theme = createMemo<ResolvedTheme>(() =>
    resolveTheme(props.appearance ?? "system", systemDark()),
  );

  const requestedMaterial = createMemo<MaterialMode>(() => props.material ?? "glass");

  const material = createMemo<ResolvedMaterial>(() =>
    resolveMaterial(requestedMaterial(), {
      ...capabilities(),
      opticsEnabled: props.optics !== false,
    }),
  );

  const accent = createMemo<AccentMode>(() => resolveAccent(props.accent));

  const optics = createMemo<boolean>(() => {
    if (props.optics === false) return false;
    if (material() === "solid" || material() === "classic") return false;
    return svgSupport();
  });

  const scopeAttrs = createMemo<StudiaScopeAttrs>(() => ({
    "data-studia-root": "",
    "data-platform": platform(),
    "data-theme": theme(),
    "data-material": material(),
    "data-accent": accent(),
    "data-optics": optics() ? "on" : "off",
  }));

  const contextValue: StudiaContextValue = {
    platform,
    theme,
    requestedMaterial,
    material,
    accent,
    optics,
    opticsSupported: svgSupport,
    scopeAttrs,
  };

  return (
    <StudiaContext value={contextValue}>
      <div
        data-studia-root=""
        data-platform={platform()}
        data-theme={theme()}
        data-material={material()}
        data-accent={accent()}
        data-optics={optics() ? "on" : "off"}
        data-transparent={props.transparent ? "true" : undefined}
        class={props.class}
        style={props.style}
      >
        {props.children}
      </div>
    </StudiaContext>
  );
}

export function useStudia(): StudiaContextValue {
  return useContext(StudiaContext);
}
