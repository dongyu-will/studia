import { createEffect, onCleanup, type Accessor } from "solid-js";

export type RouteFocusTarget = string | HTMLElement | null | undefined;

export interface RouteFocusOptions {
  /** Focus the resolved target on initial mount (defaults to `false`). */
  focusOnMount?: boolean;
  /** Prevent scrolling when transferring focus (defaults to `true`). */
  preventScroll?: boolean;
  /** Resolve the target element or selector for the current route state. */
  resolveTarget?: () => RouteFocusTarget;
  /** Fallback selector or element if `resolveTarget` is omitted or returns nullish (defaults to `"#main-content, main"`). */
  fallbackTarget?: string;
}

export interface RouteFocusController {
  /** Imperatively move focus to a target landmark, heading, or selector without positive `tabindex`. */
  focusTarget: (target?: RouteFocusTarget, options?: { preventScroll?: boolean }) => boolean;
}

const DEFAULT_FALLBACK_SELECTOR = "#main-content, main";

function resolveElement(target: RouteFocusTarget): HTMLElement | null {
  if (typeof document === "undefined" || !target) return null;
  if (typeof target !== "string") {
    return target.isConnected ? target : null;
  }
  const trimmed = target.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("#")) {
    const byId = document.getElementById(trimmed.slice(1));
    if (byId) return byId;
  }
  return document.querySelector<HTMLElement>(trimmed);
}

/**
 * Moves focus to a landmark or heading element using `tabindex="-1"` when needed
 * (never positive `tabindex`, avoiding WCAG 2.2 Common Failure F44).
 */
export function focusRouteTarget(
  target: RouteFocusTarget,
  options?: { preventScroll?: boolean },
): boolean {
  const el = resolveElement(target);
  if (!el) return false;

  if (el.getAttribute("tabindex") === null && el.tabIndex < 0) {
    el.setAttribute("tabindex", "-1");
  }

  el.focus({ preventScroll: options?.preventScroll ?? true });
  return document.activeElement === el;
}

/**
 * Standalone route focus helper satisfying WCAG 2.2 SC 2.4.3 (G59).
 * Subscribes to an optional reactive route source and transfers focus to `<main>` or
 * the resolved target landmark/heading on route changes, while also returning an
 * imperative `focusTarget` helper for overlays and custom navigation flows.
 */
export function useRouteFocus(
  source?: Accessor<unknown>,
  options?: RouteFocusOptions,
): RouteFocusController {
  const fallbackSelector = options?.fallbackTarget ?? DEFAULT_FALLBACK_SELECTOR;
  const preventScroll = options?.preventScroll ?? true;

  let pendingFrame: number | undefined;
  let stopListeningFocus: (() => void) | undefined;

  const cancelPending = () => {
    if (pendingFrame !== undefined && typeof window !== "undefined") {
      window.cancelAnimationFrame(pendingFrame);
      pendingFrame = undefined;
    }
    if (stopListeningFocus) {
      stopListeningFocus();
      stopListeningFocus = undefined;
    }
  };

  onCleanup(cancelPending);

  const focusTarget: RouteFocusController["focusTarget"] = (target, callOptions) => {
    const resolved = target ?? options?.resolveTarget?.() ?? fallbackSelector;
    const shouldPreventScroll = callOptions?.preventScroll ?? preventScroll;
    if (focusRouteTarget(resolved, { preventScroll: shouldPreventScroll })) {
      return true;
    }
    if (resolved !== fallbackSelector) {
      return focusRouteTarget(fallbackSelector, { preventScroll: shouldPreventScroll });
    }
    return false;
  };

  if (source) {
    let initialized = false;
    createEffect(
      () => source(),
      () => {
        if (!initialized) {
          initialized = true;
          if (!options?.focusOnMount) return;
        }
        if (typeof window === "undefined") return;
        cancelPending();
        if (typeof document !== "undefined") {
          const onFocusIn = () => {
            cancelPending();
          };
          document.addEventListener("focusin", onFocusIn, true);
          stopListeningFocus = () => document.removeEventListener("focusin", onFocusIn, true);
        }
        pendingFrame = window.requestAnimationFrame(() => {
          pendingFrame = undefined;
          if (stopListeningFocus) {
            stopListeningFocus();
            stopListeningFocus = undefined;
          }
          focusTarget();
        });
      },
    );
  }

  return { focusTarget };
}
