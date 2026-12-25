import type { JSX } from "@solidjs/web";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  useContext,
  type Accessor,
} from "solid-js";
import { detectSvgBackdropSupport } from "../internal/opticsCapability";
import {
  buildStudiaScopeAttrs,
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
  type StudiaScopeAttrs,
  type ViewportMetrics,
} from "./platform";

export type { StudiaScopeAttrs };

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

const DEFAULT_MATERIAL: MaterialMode = "solid";

const DEFAULT_SCOPE_ATTRS: StudiaScopeAttrs = buildStudiaScopeAttrs({
  platform: "desktop",
  theme: "light",
  material: DEFAULT_MATERIAL,
  accent: "blue",
  optics: false,
});

const FALLBACK_CONTEXT: StudiaContextValue = {
  platform: () => "desktop",
  theme: () => "light",
  requestedMaterial: () => DEFAULT_MATERIAL,
  material: () => DEFAULT_MATERIAL,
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

  const requestedMaterial = createMemo<MaterialMode>(() => props.material ?? DEFAULT_MATERIAL);

  const material = createMemo(() => resolveMaterial(requestedMaterial(), capabilities()));

  const accent = createMemo<AccentMode>(() => resolveAccent(props.accent));

  const opticsSupported = createMemo(() => svgSupport() && !capabilities().moreContrast);
  const optics = createMemo(
    () => material() === "glass" && props.optics !== false && opticsSupported(),
  );

  const scopeAttrs = createMemo<StudiaScopeAttrs>(() =>
    buildStudiaScopeAttrs({
      platform: platform(),
      theme: theme(),
      material: material(),
      accent: accent(),
      optics: optics(),
    }),
  );

  const contextValue: StudiaContextValue = {
    platform,
    theme,
    requestedMaterial,
    material,
    accent,
    optics,
    opticsSupported,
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

// Unscoped hosts keep their own theme on portaled sheets.
export function useOptionalStudia() {
  const context = useContext(StudiaContext);
  return context === FALLBACK_CONTEXT ? undefined : context;
}

export function useStudia(): StudiaContextValue {
  return useContext(StudiaContext);
}
