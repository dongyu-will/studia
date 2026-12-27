import { render } from "@solidjs/web";
import { createSignal, flush, Show } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AppBootScreen,
  AUTO_HIDE_SCROLLBAR_ATTR,
  AUTO_HIDE_SCROLLBAR_ROOT_ATTR,
  AUTO_HIDE_SCROLLBAR_WIDTH_VAR,
  initAutoHideScrollbars,
  OverlayBoundary,
} from "../src/components/Shell";
import { StudiaProvider } from "../src/provider";

function createScrollElement(
  opts: {
    scrollHeight?: number;
    clientHeight?: number;
    scrollWidth?: number;
    clientWidth?: number;
    offsetWidth?: number;
    offsetHeight?: number;
    clientLeft?: number;
    clientTop?: number;
    classes?: string[];
    direction?: "ltr" | "rtl";
  } = {},
): HTMLDivElement {
  const el = document.createElement("div");
  for (const cls of opts.classes ?? []) el.classList.add(cls);
  Object.defineProperties(el, {
    scrollHeight: { value: opts.scrollHeight ?? 400, configurable: true },
    clientHeight: { value: opts.clientHeight ?? 200, configurable: true },
    scrollWidth: { value: opts.scrollWidth ?? 200, configurable: true },
    clientWidth: { value: opts.clientWidth ?? 200, configurable: true },
    offsetWidth: { value: opts.offsetWidth ?? 212, configurable: true },
    offsetHeight: { value: opts.offsetHeight ?? 200, configurable: true },
    clientLeft: { value: opts.clientLeft ?? 0, configurable: true },
    clientTop: { value: opts.clientTop ?? 0, configurable: true },
  });
  el.style.direction = opts.direction ?? "ltr";
  el.getBoundingClientRect = () =>
    ({
      left: 100,
      top: 50,
      right: 100 + (opts.offsetWidth ?? 212),
      bottom: 50 + (opts.offsetHeight ?? 200),
      width: opts.offsetWidth ?? 212,
      height: opts.offsetHeight ?? 200,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    }) as DOMRect;
  return el;
}

describe("initAutoHideScrollbars (client)", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.documentElement.removeAttribute(AUTO_HIDE_SCROLLBAR_ROOT_ATTR);
    document.documentElement.removeAttribute(AUTO_HIDE_SCROLLBAR_ATTR);
    document.documentElement.style.removeProperty(AUTO_HIDE_SCROLLBAR_WIDTH_VAR);
  });

  it("reveals scrolling elements, respects hold/RTL/skipClasses, ref-counts root attr, and cleans up idempotently", () => {
    vi.useFakeTimers();

    const rootEl =
      document.scrollingElement instanceof HTMLElement
        ? document.scrollingElement
        : document.documentElement;
    Object.defineProperties(rootEl, {
      scrollHeight: { value: 2000, configurable: true },
      clientHeight: { value: 800, configurable: true },
      clientWidth: { value: 1268, configurable: true },
    });

    const cleanupA = initAutoHideScrollbars({ hideDelayMs: 500 });
    const cleanupB = initAutoHideScrollbars({ hideDelayMs: 500 });
    expect(document.documentElement.getAttribute(AUTO_HIDE_SCROLLBAR_ROOT_ATTR)).toBe("true");
    expect(document.documentElement.style.getPropertyValue(AUTO_HIDE_SCROLLBAR_WIDTH_VAR)).toMatch(
      /^\d+px$/,
    );

    // Root scroll reveals and extends on repeated scroll events.
    document.dispatchEvent(new Event("scroll", { bubbles: false }));
    expect(rootEl.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBe("true");
    vi.advanceTimersByTime(300);
    expect(rootEl.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBe("true");
    document.dispatchEvent(new Event("scroll", { bubbles: false }));
    vi.advanceTimersByTime(300);
    expect(rootEl.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBe("true");
    vi.advanceTimersByTime(200);
    expect(rootEl.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBeNull();

    // Non-scrollable and .no-scrollbar / .st-no-scrollbar elements stay hidden.
    const staticEl = createScrollElement({ scrollHeight: 200, clientHeight: 200 });
    const noSbEl = createScrollElement({ classes: ["no-scrollbar"] });
    const stNoSbEl = createScrollElement({ classes: ["st-no-scrollbar"] });
    for (const el of [staticEl, noSbEl, stNoSbEl]) {
      document.body.appendChild(el);
      el.dispatchEvent(new Event("scroll", { bubbles: false }));
      expect(el.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBeNull();
      el.remove();
    }

    // Inner LTR scrollable gutter hold until mouseup.
    const ltrEl = createScrollElement({ direction: "ltr" });
    document.body.appendChild(ltrEl);
    ltrEl.dispatchEvent(new Event("scroll", { bubbles: false }));
    expect(ltrEl.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBe("true");
    ltrEl.dispatchEvent(new MouseEvent("mousedown", { clientX: 306, clientY: 100 }));
    vi.advanceTimersByTime(1500);
    expect(ltrEl.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBe("true");
    window.dispatchEvent(new MouseEvent("mouseup"));
    vi.advanceTimersByTime(499);
    expect(ltrEl.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBe("true");
    vi.advanceTimersByTime(1);
    expect(ltrEl.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBeNull();

    // Inner RTL scrollbar gutter on left side holds until blur.
    const rtlEl = createScrollElement({ direction: "rtl" });
    document.body.appendChild(rtlEl);
    rtlEl.dispatchEvent(new Event("scroll", { bubbles: false }));
    rtlEl.dispatchEvent(new MouseEvent("mousedown", { clientX: 104, clientY: 100 }));
    vi.advanceTimersByTime(1000);
    expect(rtlEl.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBe("true");
    window.dispatchEvent(new Event("blur"));
    vi.advanceTimersByTime(500);
    expect(rtlEl.getAttribute(AUTO_HIDE_SCROLLBAR_ATTR)).toBeNull();

    // Ref-count keeps root attr and width var until last cleanup runs; duplicate cleanup is safe.
    cleanupA();
    cleanupA();
    expect(document.documentElement.getAttribute(AUTO_HIDE_SCROLLBAR_ROOT_ATTR)).toBe("true");
    expect(document.documentElement.style.getPropertyValue(AUTO_HIDE_SCROLLBAR_WIDTH_VAR)).toMatch(
      /^\d+px$/,
    );
    cleanupB();
    expect(document.documentElement.getAttribute(AUTO_HIDE_SCROLLBAR_ROOT_ATTR)).toBeNull();
    expect(document.documentElement.style.getPropertyValue(AUTO_HIDE_SCROLLBAR_WIDTH_VAR)).toBe("");

    ltrEl.remove();
    rtlEl.remove();
  });
});

describe("AppBootScreen and OverlayBoundary (client)", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("transitions AppBootScreen through grace -> loading -> stalled, retries, reloads, and cleans up", () => {
    vi.useFakeTimers();
    const onRetry = vi.fn();
    const onReload = vi.fn();
    const host = document.createElement("div");
    document.body.appendChild(host);

    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <AppBootScreen graceMs={100} stallMs={500} onRetry={onRetry} onReload={onReload} />
        </StudiaProvider>
      ),
      host,
    );
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    flush();

    expect(host.querySelector('[data-boot-phase="grace"]')).not.toBeNull();

    vi.advanceTimersByTime(100);
    flush();
    expect(host.querySelector('[data-boot-phase="loading"]')).not.toBeNull();

    vi.advanceTimersByTime(400);
    flush();
    expect(host.querySelector('[data-boot-phase="stalled"]')).not.toBeNull();

    const retryBtn = Array.from(host.querySelectorAll("button")).find((btn) =>
      btn.textContent?.includes("Retry"),
    )!;
    retryBtn.click();
    flush();
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(host.querySelector('[data-boot-phase="loading"]')).not.toBeNull();

    vi.advanceTimersByTime(500);
    flush();
    const reloadBtn = Array.from(host.querySelectorAll("button")).find((btn) =>
      btn.textContent?.includes("Reload page"),
    )!;
    reloadBtn.click();
    expect(onReload).toHaveBeenCalledTimes(1);

    // Unmount clears pending timers cleanly.
    dispose();
    vi.advanceTimersByTime(10_000);
  });

  it("recovers OverlayBoundary in inline mode and handles dismiss, retry toast, and reopen reset in toast mode", () => {
    // 1. Inline mode: test close callback and explicit retry reset while boundary holds error.
    let inlineShouldFail = true;
    const onInlineDismiss = vi.fn();
    const inlineHost = document.createElement("div");
    document.body.appendChild(inlineHost);

    function InlineCrash(): null {
      if (inlineShouldFail) throw new Error("Inline crash");
      return null;
    }

    const disposeInline = render(
      () => (
        <StudiaProvider platform="desktop">
          <OverlayBoundary mode="inline" label="panel" onDismiss={onInlineDismiss}>
            <InlineCrash />
            <span data-ok="true">Recovered</span>
          </OverlayBoundary>
        </StudiaProvider>
      ),
      inlineHost,
    );
    cleanups.push(() => {
      disposeInline();
      inlineHost.remove();
    });
    flush();

    expect(inlineHost.textContent).toContain("Failed to load panel");
    expect(inlineHost.textContent).toContain("Inline crash");

    const closeBtn = Array.from(inlineHost.querySelectorAll("button")).find((btn) =>
      btn.textContent?.includes("Close"),
    )!;
    closeBtn.click();
    flush();
    expect(onInlineDismiss).toHaveBeenCalledTimes(1);

    inlineShouldFail = false;
    const retryBtn = Array.from(inlineHost.querySelectorAll("button")).find((btn) =>
      btn.textContent?.includes("Retry"),
    )!;
    retryBtn.click();
    flush();
    expect(inlineHost.querySelector('[data-ok="true"]')?.textContent).toBe("Recovered");

    // 2. Toast mode
    const [open, setOpen] = createSignal(true);
    let toastShouldFail = true;
    const onToastDismiss = vi.fn(() => setOpen(false));
    const onToastRetry = vi.fn(() => {
      toastShouldFail = false;
      setOpen(true);
    });
    const dismissNotice = vi.fn();
    let capturedAction: (() => void) | undefined;
    const feedback = {
      notify: vi.fn(() => "n-1"),
      notifyAction: vi.fn((_title: string, opts: { onAction: () => void }) => {
        capturedAction = opts.onAction;
        return "toast-retry-1";
      }),
      dismissNotice,
    };

    function ToastCrash(): null {
      if (toastShouldFail) throw new Error("Toast crash");
      return null;
    }

    const [toastTrigger, setToastTrigger] = createSignal(0);
    const toastHost = document.createElement("div");
    document.body.appendChild(toastHost);
    const disposeToast = render(
      () => (
        <StudiaProvider platform="desktop">
          <OverlayBoundary
            mode="toast"
            label="dialog"
            open={open()}
            onDismiss={onToastDismiss}
            onRetry={onToastRetry}
            feedback={feedback}
          >
            <Show when={toastTrigger() % 2 === 0}>
              <ToastCrash />
            </Show>
            <span data-ok="true">Recovered</span>
          </OverlayBoundary>
        </StudiaProvider>
      ),
      toastHost,
    );
    cleanups.push(() => {
      disposeToast();
      toastHost.remove();
    });
    flush();

    expect(onToastDismiss).toHaveBeenCalledTimes(1);
    expect(feedback.notifyAction).toHaveBeenCalledTimes(1);

    // Clicking retry resets boundary and recovers content; bridge cleanup dismisses the toast.
    capturedAction?.();
    flush();
    expect(onToastRetry).toHaveBeenCalledTimes(1);
    expect(toastHost.querySelector('[data-ok="true"]')?.textContent).toBe("Recovered");
    expect(dismissNotice).toHaveBeenCalledWith("toast-retry-1");

    // Re-trigger error, then reopen via open false -> true to verify automatic reset.
    toastShouldFail = true;
    setOpen(true);
    setToastTrigger(1);
    flush();
    setToastTrigger(2);
    flush();
    expect(feedback.notifyAction).toHaveBeenCalledTimes(2);
    toastShouldFail = false;
    setOpen(false);
    flush();
    setOpen(true);
    flush();
    expect(toastHost.querySelector('[data-ok="true"]')?.textContent).toBe("Recovered");
  });
});
