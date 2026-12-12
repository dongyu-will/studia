import { describe, expect, it } from "vitest";
import { acquireLiquidGlassFilter, getActiveFilterPoolStats } from "../src/optics/filterPool";
import { computeLiquidGlassSample, evaluateOpticsSupport } from "../src/optics/refraction";
import {
  computeLiquidStretch,
  isSpringSettled,
  SPRING_PRESETS,
  stepSpring,
} from "../src/optics/spring";

describe("spring physics", () => {
  it("converges smoothly with dt clamping and computes liquid stretch", () => {
    let state = { value: 0, velocity: 0, settled: false };
    for (let i = 0; i < 120; i += 1) {
      state = stepSpring(state, 1, 1 / 60, SPRING_PRESETS.loupe);
    }
    expect(state.settled).toBe(true);
    expect(state.value).toBe(1);
    expect(state.velocity).toBe(0);
    expect(isSpringSettled(state, 1)).toBe(true);

    const safeStep = stepSpring({ value: 0, velocity: 0 }, 100, 1.5, SPRING_PRESETS.track);
    expect(Number.isFinite(safeStep.value)).toBe(true);
    expect(safeStep.value).toBeGreaterThan(0);
    expect(safeStep.value).toBeLessThan(100);

    const idle = computeLiquidStretch(0, false);
    expect(idle.scaleX).toBe(1);
    expect(idle.scaleY).toBe(1);

    const moving = computeLiquidStretch(900, false);
    expect(moving.scaleX).toBeGreaterThan(1);
    expect(moving.scaleY).toBeLessThan(1);

    const dragging = computeLiquidStretch(0, true);
    expect(dragging.scaleX).toBeGreaterThan(1.04);
    expect(dragging.scaleY).toBeGreaterThan(1.04);
  });

  it("returns unchanged values on zero dt", () => {
    const initial = { value: 0.3, velocity: 1.5 };
    expect(stepSpring(initial, 1, 0)).toEqual({
      value: 0.3,
      velocity: 1.5,
      settled: false,
    });
  });
});

describe("Snell meniscus refraction", () => {
  it("models flat inner plateau, symmetric inward refraction, and top-left Fresnel specular", () => {
    const base = { width: 120, height: 60, radius: 30, bezelWidth: 18 };

    const center = computeLiquidGlassSample({ ...base, x: 60, y: 30 });
    expect(center.dx).toBe(0);
    expect(center.dy).toBe(0);
    expect(center.specAlpha).toBe(0);

    const leftEdge = computeLiquidGlassSample({ ...base, x: 2, y: 29.5 });
    const rightEdge = computeLiquidGlassSample({ ...base, x: 117, y: 29.5 });
    expect(leftEdge.dx).toBeGreaterThan(1);
    expect(rightEdge.dx).toBeLessThan(-1);
    expect(Math.abs(leftEdge.dx + rightEdge.dx)).toBeLessThan(1e-6);
    expect(Math.abs(leftEdge.dy)).toBeLessThan(1e-6);

    const topEdge = computeLiquidGlassSample({ ...base, x: 59.5, y: 2 });
    const bottomEdge = computeLiquidGlassSample({ ...base, x: 59.5, y: 57 });
    expect(topEdge.dy).toBeGreaterThan(1);
    expect(bottomEdge.dy).toBeLessThan(-1);
    expect(Math.abs(topEdge.dy + bottomEdge.dy)).toBeLessThan(1e-6);

    const topLeft = computeLiquidGlassSample({ ...base, x: 10, y: 10 });
    const bottomLeft = computeLiquidGlassSample({ ...base, x: 10, y: 49 });
    expect(topLeft.specAlpha).toBeGreaterThan(bottomLeft.specAlpha);
    expect(topLeft.specAlpha).toBeGreaterThan(0.2);
  });

  it("enables SVG backdrop refraction only on supported Chromium without a11y reduction", () => {
    const chromeUa =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";
    const edgeUa =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0";
    const operaUa =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 OPR/118.0.0.0";
    const safariUa =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Safari/605.1.15";
    const firefoxUa =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:136.0) Gecko/20100101 Firefox/136.0";

    expect(
      evaluateOpticsSupport({
        hasWindow: true,
        supportsUrlBackdrop: true,
        userAgent: chromeUa,
        reducedMotion: false,
        reducedTransparency: false,
      }),
    ).toBe(true);

    expect(
      evaluateOpticsSupport({
        hasWindow: true,
        supportsUrlBackdrop: true,
        userAgent: edgeUa,
        reducedMotion: false,
        reducedTransparency: false,
      }),
    ).toBe(true);

    expect(
      evaluateOpticsSupport({
        hasWindow: true,
        supportsUrlBackdrop: true,
        userAgent: operaUa,
        reducedMotion: false,
        reducedTransparency: false,
      }),
    ).toBe(false);

    expect(
      evaluateOpticsSupport({
        hasWindow: true,
        supportsUrlBackdrop: true,
        userAgent: safariUa,
        reducedMotion: false,
        reducedTransparency: false,
      }),
    ).toBe(false);

    expect(
      evaluateOpticsSupport({
        hasWindow: true,
        supportsUrlBackdrop: true,
        userAgent: firefoxUa,
        reducedMotion: false,
        reducedTransparency: false,
      }),
    ).toBe(false);

    expect(
      evaluateOpticsSupport({
        hasWindow: true,
        supportsUrlBackdrop: true,
        userAgent: chromeUa,
        reducedMotion: true,
        reducedTransparency: false,
      }),
    ).toBe(false);

    expect(
      evaluateOpticsSupport({
        hasWindow: true,
        supportsUrlBackdrop: true,
        userAgent: chromeUa,
        reducedMotion: false,
        reducedTransparency: true,
      }),
    ).toBe(false);
  });
});

describe("singleton SVG filter pool", () => {
  it("deduplicates identical filters by ref count, ignores duplicate release(), and prunes empty pool", () => {
    interface FakeNode {
      tagName: string;
      attrs: Record<string, string>;
      children: FakeNode[];
      parentNode: FakeNode | null;
      isConnected: boolean;
      setAttribute: (k: string, v: string) => void;
      appendChild: (child: FakeNode) => FakeNode;
      remove: () => void;
    }

    function makeFakeNode(tag: string): FakeNode {
      return {
        tagName: tag,
        attrs: {},
        children: [],
        parentNode: null,
        isConnected: false,
        setAttribute(k, v) {
          this.attrs[k] = v;
        },
        appendChild(child) {
          child.parentNode = this;
          child.isConnected = true;
          this.children.push(child);
          return child;
        },
        remove() {
          this.isConnected = false;
          if (this.parentNode) {
            this.parentNode.children = this.parentNode.children.filter((c) => c !== this);
            this.parentNode = null;
          }
        },
      };
    }

    const fakeBody = makeFakeNode("body");
    fakeBody.isConnected = true;

    const prevWindow = globalThis.window;
    const prevNavigatorDesc = Object.getOwnPropertyDescriptor(globalThis, "navigator");
    const prevDocument = globalThis.document;
    const prevCSS = globalThis.CSS;

    Object.assign(globalThis, {
      window: {},
      CSS: { supports: () => true },
      document: {
        body: fakeBody,
        createElement(tag: string) {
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
            };
          }
          return makeFakeNode(tag);
        },
        createElementNS(_ns: string, tag: string) {
          return makeFakeNode(tag);
        },
      },
    });
    Object.defineProperty(globalThis, "navigator", {
      value: {
        userAgent:
          "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
      },
      configurable: true,
    });

    try {
      const params = {
        width: 44,
        height: 44,
        radius: 22,
        bezelWidth: 14,
        strength: 1.0,
        blur: 1.2,
        dispersion: 0.08,
        theme: "light" as const,
      };

      const h1 = acquireLiquidGlassFilter(params);
      const h2 = acquireLiquidGlassFilter(params);
      const h3 = acquireLiquidGlassFilter({ ...params, width: 120 });

      const stronger = acquireLiquidGlassFilter({ ...params, saturation: 1.22 });
      const softer = acquireLiquidGlassFilter({ ...params, specular: 0.28 });
      expect(new Set([h1?.id, stronger?.id, softer?.id]).size).toBe(3);
      stronger?.release();
      softer?.release();
      expect(h1).not.toBeNull();
      expect(h2).not.toBeNull();
      expect(h3).not.toBeNull();
      expect(h1?.id).toBe(h2?.id);
      expect(h1?.id).not.toBe(h3?.id);
      expect(getActiveFilterPoolStats()).toEqual({ filterCount: 2, totalRefs: 3 });
      expect(fakeBody.children.length).toBe(1);

      h1?.release();
      h1?.release();
      expect(getActiveFilterPoolStats()).toEqual({ filterCount: 2, totalRefs: 2 });

      h2?.release();
      expect(getActiveFilterPoolStats()).toEqual({ filterCount: 1, totalRefs: 1 });

      h3?.release();
      expect(getActiveFilterPoolStats()).toEqual({ filterCount: 0, totalRefs: 0 });
      expect(fakeBody.children.length).toBe(0);
    } finally {
      globalThis.window = prevWindow;
      if (prevNavigatorDesc) {
        Object.defineProperty(globalThis, "navigator", prevNavigatorDesc);
      } else {
        Reflect.deleteProperty(globalThis, "navigator");
      }
      globalThis.document = prevDocument;
      globalThis.CSS = prevCSS;
    }
  });
});
