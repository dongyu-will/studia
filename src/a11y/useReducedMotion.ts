import { createSignal, onCleanup, type Accessor } from "solid-js";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** One-shot SSR-safe check for the user's `prefers-reduced-motion: reduce` media preference. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Standalone Solid 2.0 hook subscribing to `window.matchMedia("(prefers-reduced-motion: reduce)")`.
 * Satisfies WCAG 2.2 SC 2.3.3 (SCR40) without adding global state to `StudiaProvider`.
 */
export function useReducedMotion(): Accessor<boolean> {
  const mediaQuery =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia(REDUCED_MOTION_QUERY)
      : null;

  const [reduced, setReduced] = createSignal<boolean>(mediaQuery?.matches ?? false);

  if (mediaQuery) {
    const handleChange = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      onCleanup(() => mediaQuery.removeEventListener("change", handleChange));
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(handleChange);
      onCleanup(() => mediaQuery.removeListener(handleChange));
    }
  }

  return reduced;
}
