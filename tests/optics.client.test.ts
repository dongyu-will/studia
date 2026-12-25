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

describe("lazy optics engine & gated reactive lifecycle (client)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
    vi.doUnmock("../src/optics/filterPool");
  });

  function makeDomRect(width: number, height: number): DOMRect {
    return {
      left: 0,
      top: 0,
      right: width,
      bottom: height,
      width,
      height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    };
  }

  function stubChromiumOpticsEnvironment() {
    const prevCssDesc = Object.getOwnPropertyDescriptor(globalThis, "CSS");
    const prevNavigatorDesc = Object.getOwnPropertyDescriptor(globalThis, "navigator");
    const prevCreateElement = document.createElement.bind(document);

    Object.defineProperty(globalThis, "CSS", {
      value: { supports: () => true },
      configurable: true,
    });
    Object.defineProperty(globalThis, "navigator", {
      value: {
        userAgent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
      },
      configurable: true,
    });
    const createElementSpy = vi.spyOn(document, "createElement").mockImplementation(((
      tag: string,
      options?: ElementCreationOptions,
    ) => {
      if (tag === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: () => ({
            createImageData: (w: number, h: number) => ({
              data: new Uint8ClampedArray(w * h * 4),
            }),
            putImageData: () => {},
          }),
          toDataURL: () => "data:image/png;base64,AA==",
        } as unknown as HTMLCanvasElement;
      }
      return prevCreateElement(tag, options);
    }) as typeof document.createElement);

    return () => {
      createElementSpy.mockRestore();
      if (prevCssDesc) {
        Object.defineProperty(globalThis, "CSS", prevCssDesc);
      }
      if (prevNavigatorDesc) {
        Object.defineProperty(globalThis, "navigator", prevNavigatorDesc);
      }
    };
  }

  it("does not load filterPool, allocate ResizeObserver, or read options on theme toggles in solid mode", async () => {
    vi.resetModules();
    const filterPoolLoaded = vi.fn();
    vi.doMock("../src/optics/filterPool", () => {
      filterPoolLoaded();
      return {
        acquireLiquidGlassFilter: vi.fn(() => null),
        getActiveFilterPoolStats: () => ({ filterCount: 0, totalRefs: 0 }),
      };
    });

    const prevResizeObserver = globalThis.ResizeObserver;
    const resizeObserverCtor = vi.fn();
    class SpyResizeObserver {
      constructor() {
        resizeObserverCtor();
      }
      observe() {}
      disconnect() {}
    }
    globalThis.ResizeObserver = SpyResizeObserver as unknown as typeof ResizeObserver;

    const { createComponent, createSignal, flush: freshFlush } = await import("solid-js");
    const { render } = await import("@solidjs/web");
    const { StudiaProvider } = await import("../src/provider/StudiaProvider");
    const { liquidGlass } = await import("../src/optics/liquidGlass");

    const mountHost = document.createElement("div");
    document.body.appendChild(mountHost);
    const readOptsSpy = vi.fn(() => ({ enabled: true, interactive: true }));
    const [appearance, setAppearance] = createSignal<"light" | "dark">("light");

    let targetEl: HTMLDivElement | undefined;
    const dispose = render(
      () =>
        createComponent(StudiaProvider, {
          get appearance() {
            return appearance();
          },
          get children() {
            const glassRef = liquidGlass(readOptsSpy);
            const el = document.createElement("div");
            targetEl = el;
            glassRef(el);
            return el;
          },
        }),
      mountHost,
    );

    try {
      freshFlush();
      await Promise.resolve();

      expect(readOptsSpy).toHaveBeenCalledTimes(0);
      expect(resizeObserverCtor).toHaveBeenCalledTimes(0);
      expect(filterPoolLoaded).toHaveBeenCalledTimes(0);
      expect(targetEl?.hasAttribute("data-st-refract")).toBe(false);

      // Toggle theme 10 times in solid mode: zero option recomputations
      for (let i = 0; i < 10; i += 1) {
        setAppearance(i % 2 === 0 ? "dark" : "light");
        freshFlush();
      }

      expect(readOptsSpy).toHaveBeenCalledTimes(0);
      expect(resizeObserverCtor).toHaveBeenCalledTimes(0);
      expect(filterPoolLoaded).toHaveBeenCalledTimes(0);
    } finally {
      dispose();
      mountHost.remove();
      globalThis.ResizeObserver = prevResizeObserver;
    }
  });

  it("loads filterPool when switching StudiaProvider from solid to glass and releases on switch back to solid", async () => {
    vi.resetModules();
    const restoreEnv = stubChromiumOpticsEnvironment();

    const { createComponent, createSignal, flush: freshFlush } = await import("solid-js");
    const { render } = await import("@solidjs/web");
    const { StudiaProvider } = await import("../src/provider/StudiaProvider");
    const { liquidGlass } = await import("../src/optics/liquidGlass");
    const { getActiveFilterPoolStats } = await import("../src/optics/filterPool");

    const mountHost = document.createElement("div");
    document.body.appendChild(mountHost);
    const [material, setMaterial] = createSignal<"solid" | "glass">("solid");

    let directEl: HTMLDivElement | undefined;
    let varEl: HTMLDivElement | undefined;

    const dispose = render(
      () =>
        createComponent(StudiaProvider, {
          get material() {
            return material();
          },
          get children() {
            const directRef = liquidGlass({ enabled: true });
            const varRef = liquidGlass({ enabled: true }, "--st-test-filter");

            const el1 = document.createElement("div");
            vi.spyOn(el1, "getBoundingClientRect").mockReturnValue(makeDomRect(120, 48));
            directEl = el1;
            directRef(el1);

            const el2 = document.createElement("div");
            vi.spyOn(el2, "getBoundingClientRect").mockReturnValue(makeDomRect(120, 48));
            varEl = el2;
            varRef(el2);

            return [el1, el2];
          },
        }),
      mountHost,
    );

    try {
      freshFlush();
      expect(directEl?.hasAttribute("data-st-refract")).toBe(false);
      expect(varEl?.style.getPropertyValue("--st-test-filter")).toBe("");
      expect(getActiveFilterPoolStats()).toEqual({ filterCount: 0, totalRefs: 0 });

      // Switch to glass: dynamically loads filterPool and attaches refraction
      setMaterial("glass");
      freshFlush();
      await vi.waitFor(() => {
        expect(directEl?.getAttribute("data-st-refract")).toBe("true");
        expect(varEl?.style.getPropertyValue("--st-test-filter")).toMatch(/^url\(#st-pool-\d+\)$/);
      });
      expect(getActiveFilterPoolStats().totalRefs).toBe(2);

      // Switch back to solid: disposes effects, releases filters, and clears DOM attributes
      setMaterial("solid");
      freshFlush();
      expect(directEl?.hasAttribute("data-st-refract")).toBe(false);
      expect(directEl?.style.backdropFilter).toBe("");
      expect(varEl?.style.getPropertyValue("--st-test-filter")).toBe("");
      expect(getActiveFilterPoolStats()).toEqual({ filterCount: 0, totalRefs: 0 });
    } finally {
      dispose();
      mountHost.remove();
      restoreEnv();
    }
  });

  it("cancels pending filterPool resolution without leaking handles or DOM attributes on unmount or switch to solid", async () => {
    vi.resetModules();

    let resolveFilterPool!: (mod: {
      acquireLiquidGlassFilter: () => { id: string; release: () => void };
      getActiveFilterPoolStats: () => { filterCount: number; totalRefs: number };
    }) => void;
    const acquireSpy = vi.fn(() => ({
      id: "st-pool-pending",
      release: vi.fn(),
    }));

    vi.doMock("../src/optics/filterPool", () => {
      return new Promise((resolve) => {
        resolveFilterPool = resolve;
      });
    });

    const { createRoot: freshRoot, createSignal, flush: freshFlush } = await import("solid-js");
    const { createLiquidGlassRef } = await import("../src/optics/liquidGlass");

    const elA = document.createElement("div");
    vi.spyOn(elA, "getBoundingClientRect").mockReturnValue(makeDomRect(100, 44));
    const elB = document.createElement("div");
    vi.spyOn(elB, "getBoundingClientRect").mockReturnValue(makeDomRect(100, 44));

    const [enabledB, setEnabledB] = createSignal(true);

    const disposeA = freshRoot((d) => {
      const refA = createLiquidGlassRef(() => ({ enabled: true }));
      refA(elA);
      return d;
    });
    const disposeB = freshRoot((d) => {
      const refB = createLiquidGlassRef(() => ({ enabled: enabledB() }), "--st-pending-filter");
      refB(elB);
      return d;
    });

    freshFlush();
    await vi.waitFor(() => {
      expect(typeof resolveFilterPool).toBe("function");
    });

    // Unmount elA and disable elB while dynamic import("./filterPool") is still pending
    disposeA();
    setEnabledB(false);
    freshFlush();

    // Resolve the pending module import now
    resolveFilterPool({
      acquireLiquidGlassFilter: acquireSpy,
      getActiveFilterPoolStats: () => ({ filterCount: 0, totalRefs: 0 }),
    });
    await Promise.resolve();
    await Promise.resolve();

    expect(acquireSpy).toHaveBeenCalledTimes(0);
    expect(elA.hasAttribute("data-st-refract")).toBe(false);
    expect(elA.style.backdropFilter).toBe("");
    expect(elB.style.getPropertyValue("--st-pending-filter")).toBe("");

    disposeB();
  });
});
