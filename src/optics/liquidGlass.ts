import { createEffect, createMemo, createSignal, type Accessor } from "solid-js";
import { composeRefs } from "../internal/compose";
import { useOptionalStudia } from "../provider/StudiaProvider";
import { acquireLiquidGlassFilter } from "./filterPool";
import { quantizeGlassDimension } from "./refraction";

export { composeRefs };

const RESIZE_DEBOUNCE_MS = 120;

export interface LiquidGlassDirectiveOptions {
  enabled?: boolean;
  bezelWidth?: number;
  strength?: number;
  blur?: number;
  dispersion?: number;
  ior?: number;
  thickness?: number;
  radius?: number | ((w: number, h: number) => number);
  theme?: "light" | "dark";
  interactive?: boolean;
  saturation?: number;
  specular?: number;
}

function updatePointerCoords(el: HTMLElement, rect: DOMRect, clientX: number, clientY: number) {
  if (rect.width <= 0 || rect.height <= 0) return;
  const px = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
  const py = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
  el.style.setProperty("--st-px", `${px.toFixed(1)}%`);
  el.style.setProperty("--st-py", `${py.toFixed(1)}%`);
}

/**
 * Solid 2.0 `ref` behavior primitive that attaches pooled physical optical refraction
 * (Snell's-law squircle meniscus + RGB dispersion) and optional pointer-tracking
 * specular glow directly onto any DOM element, wired to `StudiaProvider`.
 */
export function liquidGlass(
  options?: LiquidGlassDirectiveOptions | Accessor<LiquidGlassDirectiveOptions>,
  filterProperty?: `--${string}`,
): (el: HTMLElement | undefined) => void {
  const studia = useOptionalStudia();
  if (!studia) return () => {};
  const readOpts = (): LiquidGlassDirectiveOptions =>
    typeof options === "function" ? options() : (options ?? {});

  return createLiquidGlassRef(() => {
    const opts = readOpts();
    const glass = studia.material() === "glass";
    return {
      ...opts,
      theme: opts.theme ?? studia.theme(),
      enabled: glass && studia.optics() && opts.enabled !== false,
      interactive: glass && opts.enabled !== false && opts.interactive,
    };
  }, filterProperty);
}

/** For hosts that provide their own theme. A CSS variable keeps refraction on a background layer. */
export function createLiquidGlassRef(
  readOpts: Accessor<LiquidGlassDirectiveOptions>,
  filterProperty?: `--${string}`,
): (el: HTMLElement | undefined) => void {
  const [hostEl, setHostEl] = createSignal<HTMLElement | undefined>(undefined, {
    ownedWrite: true,
  });
  const activeHost = createMemo(() => (readOpts().enabled === false ? undefined : hostEl()));
  const [box, setBox] = createSignal<{ el: HTMLElement; w: number; h: number } | null>(null);
  let invalidatePointerRect: (() => void) | null = null;

  createEffect(
    () => activeHost(),
    (el) => {
      if (!el) {
        setBox(null);
        return;
      }

      const updateRect = () => {
        const rect = el.getBoundingClientRect();
        const rawW = Math.round(rect.width);
        const rawH = Math.round(rect.height);
        setBox((prev) => {
          if (rawW < 8 || rawH < 8) return null;
          const w = quantizeGlassDimension(rawW);
          const h = quantizeGlassDimension(rawH);
          return prev?.el === el && prev.w === w && prev.h === h ? prev : { el, w, h };
        });
      };

      updateRect();
      if (typeof ResizeObserver === "undefined") return;
      let resizeTimer: ReturnType<typeof setTimeout> | undefined;
      const ro = new ResizeObserver(() => {
        invalidatePointerRect?.();
        if (resizeTimer !== undefined) {
          clearTimeout(resizeTimer);
        }
        resizeTimer = setTimeout(() => {
          resizeTimer = undefined;
          updateRect();
        }, RESIZE_DEBOUNCE_MS);
      });
      ro.observe(el);
      return () => {
        if (resizeTimer !== undefined) {
          clearTimeout(resizeTimer);
          resizeTimer = undefined;
        }
        ro.disconnect();
      };
    },
  );

  createEffect(
    () => {
      const size = box();
      if (!size || size.el !== activeHost()) return null;
      const el = size.el;
      const opts = readOpts();

      const resolvedRadius =
        typeof opts.radius === "function"
          ? opts.radius(size.w, size.h)
          : (opts.radius ?? Math.min(size.w, size.h) * 0.5);

      return {
        el,
        width: size.w,
        height: size.h,
        radius: resolvedRadius,
        bezelWidth: opts.bezelWidth ?? 16,
        strength: opts.strength ?? 1.15,
        blur: opts.blur ?? 1.5,
        dispersion: opts.dispersion ?? 0.08,
        ior: opts.ior,
        thickness: opts.thickness,
        theme: opts.theme ?? "light",
        saturation: opts.saturation,
        specular: opts.specular,
      };
    },
    (spec) => {
      if (!spec) return;
      const handle = acquireLiquidGlassFilter(spec);
      if (!handle) return;

      const filterUrl = `url(#${handle.id})`;
      if (filterProperty) {
        spec.el.style.setProperty(filterProperty, filterUrl);
        return () => {
          handle.release();
          spec.el.style.removeProperty(filterProperty);
        };
      }
      spec.el.style.backdropFilter = filterUrl;
      spec.el.style.setProperty("-webkit-backdrop-filter", filterUrl);
      spec.el.setAttribute("data-st-refract", "true");

      return () => {
        handle.release();
        spec.el.style.backdropFilter = "";
        spec.el.style.removeProperty("-webkit-backdrop-filter");
        spec.el.removeAttribute("data-st-refract");
      };
    },
  );

  createEffect(
    () => ({
      el: hostEl(),
      interactive: Boolean(readOpts().interactive),
    }),
    ({ el, interactive }) => {
      if (!el || !interactive) return;

      const addedClass = !filterProperty && !el.classList.contains("st-interactive");
      if (addedClass) {
        el.classList.add("st-interactive");
      }

      let cachedRect: DOMRect | null = null;
      const invalidateRect = () => {
        cachedRect = null;
      };
      const readRect = (): DOMRect => {
        if (!cachedRect) {
          cachedRect = el.getBoundingClientRect();
        }
        return cachedRect;
      };
      invalidatePointerRect = invalidateRect;

      const onEnter = () => {
        cachedRect = el.getBoundingClientRect();
      };
      const onDown = (e: PointerEvent) => {
        cachedRect = el.getBoundingClientRect();
        updatePointerCoords(el, cachedRect, e.clientX, e.clientY);
        el.setAttribute("data-st-pressed", "true");
      };
      const onMove = (e: PointerEvent) => {
        if (e.buttons > 0 || e.pointerType === "mouse") {
          updatePointerCoords(el, readRect(), e.clientX, e.clientY);
        }
      };
      const onRelease = () => {
        el.removeAttribute("data-st-pressed");
      };
      const onLeave = () => {
        onRelease();
        invalidateRect();
      };

      el.addEventListener("pointerenter", onEnter, { passive: true });
      el.addEventListener("pointerdown", onDown, { passive: true });
      el.addEventListener("pointermove", onMove, { passive: true });
      el.addEventListener("pointerup", onRelease, { passive: true });
      el.addEventListener("pointercancel", onRelease, { passive: true });
      el.addEventListener("pointerleave", onLeave, { passive: true });
      if (typeof window !== "undefined") {
        window.addEventListener("resize", invalidateRect, { passive: true });
        window.addEventListener("scroll", invalidateRect, { passive: true, capture: true });
      }

      return () => {
        if (invalidatePointerRect === invalidateRect) {
          invalidatePointerRect = null;
        }
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onRelease);
        el.removeEventListener("pointercancel", onRelease);
        el.removeEventListener("pointerleave", onLeave);
        if (typeof window !== "undefined") {
          window.removeEventListener("resize", invalidateRect);
          window.removeEventListener("scroll", invalidateRect, { capture: true });
        }
        el.removeAttribute("data-st-pressed");
        el.style.removeProperty("--st-px");
        el.style.removeProperty("--st-py");
        if (addedClass) {
          el.classList.remove("st-interactive");
        }
      };
    },
  );

  return setHostEl;
}
