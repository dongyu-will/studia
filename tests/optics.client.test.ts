import { createRoot, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createLiquidGlassRef } from "../src/optics/liquidGlass";

describe("createLiquidGlassRef resize debouncing and pointer rect caching (client)", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function makeDomRect(left: number, top: number, width: number, height: number): DOMRect {
    return {
      left,
      top,
      right: left + width,
      bottom: top + height,
      width,
      height,
      x: left,
      y: top,
      toJSON: () => ({}),
    };
  }

  it("reads initial size immediately, debounces ResizeObserver updates by 120ms, and cancels pending timer on cleanup", () => {
    vi.useFakeTimers();

    const prevResizeObserver = globalThis.ResizeObserver;
    const roCallbacks: Array<() => void> = [];
    const triggerResize = () => {
      for (const cb of roCallbacks) cb();
    };
    const disconnectSpy = vi.fn();

    class FakeResizeObserver {
      constructor(cb: () => void) {
        roCallbacks.push(cb);
      }
      observe() {}
      disconnect() {
        disconnectSpy();
      }
    }

    globalThis.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver;

    const host = document.createElement("div");
    let currentRect = makeDomRect(0, 0, 100, 48);
    const rectSpy = vi.spyOn(host, "getBoundingClientRect").mockImplementation(() => currentRect);
    const radiusSpy = vi.fn((w: number, h: number) => Math.min(w, h) * 0.5);

    try {
      const dispose = createRoot((d) => {
        const ref = createLiquidGlassRef(() => ({
          enabled: true,
          radius: radiusSpy,
        }));
        ref(host);
        return d;
      });
      flush();

      // Immediate mount read quantized 100 -> 104, 48 -> 48
      expect(rectSpy).toHaveBeenCalledTimes(1);
      expect(radiusSpy).toHaveBeenCalledTimes(1);
      expect(radiusSpy).toHaveBeenLastCalledWith(104, 48);

      // Burst of rapid resize callbacks within 120ms should coalesce
      currentRect = makeDomRect(0, 0, 120, 48);
      triggerResize();
      vi.advanceTimersByTime(50);

      currentRect = makeDomRect(0, 0, 144, 48);
      triggerResize();
      vi.advanceTimersByTime(50);

      currentRect = makeDomRect(0, 0, 160, 48);
      triggerResize();
      vi.advanceTimersByTime(119);
      flush();

      // Still debounced: no layout read or radius recompute yet
      expect(rectSpy).toHaveBeenCalledTimes(1);
      expect(radiusSpy).toHaveBeenCalledTimes(1);

      // At 120ms after the last resize event, a single coalesced update runs
      vi.advanceTimersByTime(1);
      flush();
      expect(rectSpy).toHaveBeenCalledTimes(2);
      expect(radiusSpy).toHaveBeenCalledTimes(2);
      expect(radiusSpy).toHaveBeenLastCalledWith(160, 48);

      // Schedule another resize, then dispose before 120ms elapses
      currentRect = makeDomRect(0, 0, 200, 48);
      triggerResize();
      dispose();
      expect(disconnectSpy).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(200);
      flush();
      // Pending timer was cancelled on cleanup
      expect(rectSpy).toHaveBeenCalledTimes(2);
    } finally {
      globalThis.ResizeObserver = prevResizeObserver;
    }
  });

  it("avoids getBoundingClientRect calls on steady pointermove and invalidates cached rect on scroll or resize", () => {
    const host = document.createElement("div");
    let currentRect = makeDomRect(10, 20, 200, 100);
    const rectSpy = vi.spyOn(host, "getBoundingClientRect").mockImplementation(() => currentRect);

    const dispose = createRoot((d) => {
      const ref = createLiquidGlassRef(() => ({
        enabled: false,
        interactive: true,
      }));
      ref(host);
      return d;
    });
    flush();

    // Cache rect on pointerenter
    host.dispatchEvent(new Event("pointerenter"));
    expect(rectSpy).toHaveBeenCalledTimes(1);

    // Steady pointermove events must perform zero getBoundingClientRect calls
    for (let i = 0; i < 10; i += 1) {
      host.dispatchEvent(
        new PointerEvent("pointermove", {
          pointerType: "mouse",
          buttons: 0,
          clientX: 10 + i * 20,
          clientY: 20 + i * 10,
        }),
      );
    }
    expect(rectSpy).toHaveBeenCalledTimes(1);
    expect(host.style.getPropertyValue("--st-px")).toBe("90.0%");
    expect(host.style.getPropertyValue("--st-py")).toBe("90.0%");

    // Scroll invalidates cached rect; next pointermove re-reads once, then stays cached
    currentRect = makeDomRect(10, 70, 200, 100);
    window.dispatchEvent(new Event("scroll"));

    host.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerType: "mouse",
        buttons: 0,
        clientX: 110,
        clientY: 120,
      }),
    );
    host.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerType: "mouse",
        buttons: 0,
        clientX: 210,
        clientY: 170,
      }),
    );
    expect(rectSpy).toHaveBeenCalledTimes(2);
    expect(host.style.getPropertyValue("--st-px")).toBe("100.0%");
    expect(host.style.getPropertyValue("--st-py")).toBe("100.0%");

    // Window resize also invalidates cached rect
    window.dispatchEvent(new Event("resize"));
    host.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerType: "mouse",
        buttons: 0,
        clientX: 110,
        clientY: 120,
      }),
    );
    expect(rectSpy).toHaveBeenCalledTimes(3);

    // pointerdown refreshes cached rect
    host.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerType: "mouse",
        buttons: 1,
        clientX: 110,
        clientY: 120,
      }),
    );
    expect(rectSpy).toHaveBeenCalledTimes(4);

    dispose();
  });
});
