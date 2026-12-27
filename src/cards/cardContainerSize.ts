import { createEffect, createSignal } from "solid-js";

export interface CardBoxSize {
  width: number;
  height: number;
}

/**
 * Tracks an element's integer `clientWidth`/`clientHeight` via ResizeObserver.
 * Safe during SSR where `ResizeObserver` is unavailable (returns `{ width: 0, height: 0 }`).
 */
export function createCardBoxSize() {
  const [el, setEl] = createSignal<HTMLElement | undefined>();
  const [size, setSize] = createSignal<CardBoxSize>({ width: 0, height: 0 });

  createEffect(el, (node) => {
    if (!node) return;
    const sync = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      const width = Math.floor(node.clientWidth);
      const height = Math.floor(node.clientHeight);
      if (width <= 0 || height <= 0) return;
      setSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        sync();
      }
    };
    sync();
    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", onVisibilityChange);
    }
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : undefined;
    observer?.observe(node);
    return () => {
      observer?.disconnect();
      if (typeof document !== "undefined" && typeof document.removeEventListener === "function") {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
    };
  });

  return {
    ref: setEl,
    size,
  };
}
