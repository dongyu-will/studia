export const AUTO_HIDE_SCROLLBAR_ATTR = "data-st-scrolling";
export const AUTO_HIDE_SCROLLBAR_ROOT_ATTR = "data-st-auto-hide-scrollbars";

const DEFAULT_HIDE_DELAY_MS = 750;
const DEFAULT_SKIP_CLASSES = ["no-scrollbar", "st-no-scrollbar"] as const;
const rootStyleCounts = new WeakMap<HTMLElement, number>();

export interface AutoHideScrollbarsOptions {
  /** Delay in milliseconds before hiding the scrollbar after scrolling stops. Defaults to 750. */
  hideDelayMs?: number;
  /** Attribute toggled to `"true"` on actively scrolling elements. Defaults to `"data-st-scrolling"`. */
  attribute?: string;
  /** Enables reference-counted root `data-st-auto-hide-scrollbars="true"` styling. Defaults to true. */
  enableDocumentStyle?: boolean;
  /** Class names whose scrollbars stay permanently hidden and skip activation. */
  skipClasses?: readonly string[];
}

function resolveScrollElement(target: EventTarget | null): HTMLElement | null {
  if (target === document || target === window) {
    return typeof HTMLElement !== "undefined" && document.scrollingElement instanceof HTMLElement
      ? document.scrollingElement
      : document.documentElement;
  }
  if (typeof HTMLElement !== "undefined" && target instanceof HTMLElement) {
    return target;
  }
  return null;
}

function isScrollableElement(el: HTMLElement, skipClasses: readonly string[]): boolean {
  for (const cls of skipClasses) {
    if (el.classList?.contains(cls)) {
      return false;
    }
  }
  return el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
}

function isPointerOnScrollbar(el: HTMLElement, event: MouseEvent): boolean {
  const isRtl = getComputedStyle(el).direction === "rtl";
  if (el === document.documentElement || el === document.scrollingElement) {
    const onVertical =
      el.clientWidth > 0 &&
      window.innerWidth > el.clientWidth &&
      (isRtl
        ? event.clientX <= window.innerWidth - el.clientWidth
        : event.clientX >= el.clientWidth);
    const onHorizontal =
      el.clientHeight > 0 &&
      window.innerHeight > el.clientHeight &&
      event.clientY >= el.clientHeight;
    return onVertical || onHorizontal;
  }
  const rect = el.getBoundingClientRect();
  const onVertical =
    el.offsetWidth > el.clientWidth &&
    (isRtl
      ? event.clientX <= rect.left + el.clientLeft + (el.offsetWidth - el.clientWidth)
      : event.clientX >= rect.left + el.clientLeft + el.clientWidth);
  const onHorizontal =
    el.offsetHeight > el.clientHeight && event.clientY >= rect.top + el.clientTop + el.clientHeight;
  return onVertical || onHorizontal;
}

/**
 * Tracks active scroll interactions and toggles `data-st-scrolling="true"` on
 * the scrolling element so native scrollbars stay invisible at rest without
 * intercepting scrolling or shifting layout gutters.
 */
export function initAutoHideScrollbars(options?: AutoHideScrollbarsOptions): () => void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return () => {};
  }

  const hideDelayMs = options?.hideDelayMs ?? DEFAULT_HIDE_DELAY_MS;
  const scrollingAttr = options?.attribute ?? AUTO_HIDE_SCROLLBAR_ATTR;
  const enableDocumentStyle = options?.enableDocumentStyle ?? true;
  const skipClasses = options?.skipClasses ?? DEFAULT_SKIP_CLASSES;

  const rootEl = enableDocumentStyle ? document.documentElement : null;
  if (rootEl) {
    const prevCount = rootStyleCounts.get(rootEl) ?? 0;
    rootStyleCounts.set(rootEl, prevCount + 1);
    if (prevCount === 0) {
      rootEl.setAttribute(AUTO_HIDE_SCROLLBAR_ROOT_ATTR, "true");
    }
  }

  const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
  let heldElement: HTMLElement | null = null;
  let disposed = false;

  const clearTimer = (el: HTMLElement) => {
    const id = timers.get(el);
    if (id !== undefined) {
      clearTimeout(id);
      timers.delete(el);
    }
  };

  const scheduleHide = (el: HTMLElement) => {
    clearTimer(el);
    if (heldElement === el || disposed) return;
    const id = setTimeout(() => {
      timers.delete(el);
      if (heldElement === el || disposed) return;
      el.removeAttribute(scrollingAttr);
    }, hideDelayMs);
    timers.set(el, id);
  };

  const onScroll = (event: Event) => {
    const el = resolveScrollElement(event.target);
    if (!el || !isScrollableElement(el, skipClasses)) return;
    if (el.getAttribute(scrollingAttr) !== "true") {
      el.setAttribute(scrollingAttr, "true");
    }
    scheduleHide(el);
  };

  const onMouseDown = (event: MouseEvent) => {
    const el = resolveScrollElement(event.target);
    if (el && el.getAttribute(scrollingAttr) === "true" && isPointerOnScrollbar(el, event)) {
      heldElement = el;
      clearTimer(el);
    }
  };

  const releaseHold = () => {
    if (!heldElement) return;
    const el = heldElement;
    heldElement = null;
    scheduleHide(el);
  };

  document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  document.addEventListener("mousedown", onMouseDown, { capture: true, passive: true });
  window.addEventListener("mouseup", releaseHold, { passive: true });
  window.addEventListener("blur", releaseHold, { passive: true });

  return () => {
    if (disposed) return;
    disposed = true;
    document.removeEventListener("scroll", onScroll, { capture: true });
    document.removeEventListener("mousedown", onMouseDown, { capture: true });
    window.removeEventListener("mouseup", releaseHold);
    window.removeEventListener("blur", releaseHold);
    if (heldElement) {
      heldElement.removeAttribute(scrollingAttr);
      heldElement = null;
    }
    for (const [el, id] of timers) {
      clearTimeout(id);
      el.removeAttribute(scrollingAttr);
    }
    timers.clear();
    if (rootEl) {
      const nextCount = (rootStyleCounts.get(rootEl) ?? 1) - 1;
      if (nextCount <= 0) {
        rootStyleCounts.delete(rootEl);
        rootEl.removeAttribute(AUTO_HIDE_SCROLLBAR_ROOT_ATTR);
      } else {
        rootStyleCounts.set(rootEl, nextCount);
      }
    }
  };
}
