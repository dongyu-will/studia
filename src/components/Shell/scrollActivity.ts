export const AUTO_HIDE_SCROLLBAR_ATTR = "data-st-scrolling";
export const AUTO_HIDE_SCROLLBAR_ROOT_ATTR = "data-st-auto-hide-scrollbars";
export const AUTO_HIDE_SCROLLBAR_WIDTH_VAR = "--st-auto-hide-scrollbar-width";

const DEFAULT_HIDE_DELAY_MS = 750;
const DEFAULT_SKIP_CLASSES = ["no-scrollbar", "st-no-scrollbar"] as const;
const rootStyleCounts = new WeakMap<HTMLElement, { count: number; onResize: () => void }>();

function measureAutoHideScrollbarWidth(): number {
  if (typeof document === "undefined" || !document.body) return 0;
  const probe = document.createElement("div");
  probe.className = "st-scrollbar-auto-hide";
  const supportsScrollbarColor =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("scrollbar-color", "auto");
  probe.style.cssText = `position:fixed;top:-9999px;left:-9999px;width:100px;height:100px;overflow-y:scroll;${supportsScrollbarColor ? "scrollbar-width:thin;" : ""}visibility:hidden;pointer-events:none;`;
  document.body.appendChild(probe);
  const width = Math.max(0, probe.offsetWidth - probe.clientWidth);
  probe.remove();
  return width;
}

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
    const existing = rootStyleCounts.get(rootEl);
    if (existing) {
      existing.count += 1;
    } else {
      rootEl.setAttribute(AUTO_HIDE_SCROLLBAR_ROOT_ATTR, "true");
      const syncWidth = () => {
        rootEl.style.setProperty(
          AUTO_HIDE_SCROLLBAR_WIDTH_VAR,
          `${measureAutoHideScrollbarWidth()}px`,
        );
      };
      syncWidth();
      window.addEventListener("resize", syncWidth, { passive: true });
      rootStyleCounts.set(rootEl, { count: 1, onResize: syncWidth });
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
      const entry = rootStyleCounts.get(rootEl);
      if (entry) {
        entry.count -= 1;
        if (entry.count <= 0) {
          window.removeEventListener("resize", entry.onResize);
          rootStyleCounts.delete(rootEl);
          rootEl.removeAttribute(AUTO_HIDE_SCROLLBAR_ROOT_ATTR);
          rootEl.style.removeProperty(AUTO_HIDE_SCROLLBAR_WIDTH_VAR);
        }
      }
    }
  };
}
