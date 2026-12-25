import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { acquireLiquidGlassFilter, getActiveFilterPoolStats } from "../src/optics/filterPool";
import {
  buildLiquidGlassMaps,
  computeLiquidGlassSample,
  evaluateOpticsSupport,
} from "../src/optics/refraction";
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

  it("quantizes dimensions to an 8px grid, reuses filters across small width changes, and stretches feImage to 100%", () => {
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
      const base = {
        width: 100,
        height: 48,
        radius: 16,
        bezelWidth: 14,
        strength: 1.0,
        blur: 1.2,
        dispersion: 0.08,
        theme: "light" as const,
      };

      // 100 and 102 both quantize to 104; 48 and 46 both quantize to 48
      const h1 = acquireLiquidGlassFilter(base);
      const h2 = acquireLiquidGlassFilter({ ...base, width: 102, height: 46 });
      expect(h1).not.toBeNull();
      expect(h2).not.toBeNull();
      expect(h1?.id).toBe(h2?.id);
      expect(getActiveFilterPoolStats()).toEqual({ filterCount: 1, totalRefs: 2 });

      // Both feImage nodes must stretch to 100% x 100% with preserveAspectRatio="none"
      const poolDefs = fakeBody.children[0]?.children[0];
      const filterEl = poolDefs?.children[0];
      const feImages = filterEl?.children.filter((c) => c.tagName === "feImage") ?? [];
      expect(feImages).toHaveLength(2);
      for (const img of feImages) {
        expect(img.attrs.width).toBe("100%");
        expect(img.attrs.height).toBe("100%");
        expect(img.attrs.preserveAspectRatio).toBe("none");
      }

      // Small dimensions clamp to 8px minimum
      const tiny1 = acquireLiquidGlassFilter({ ...base, width: 3, height: 5 });
      const tiny2 = acquireLiquidGlassFilter({ ...base, width: 8, height: 8 });
      expect(tiny1).not.toBeNull();
      expect(tiny1?.id).toBe(tiny2?.id);

      h1?.release();
      h2?.release();
      tiny1?.release();
      tiny2?.release();
      expect(getActiveFilterPoolStats()).toEqual({ filterCount: 0, totalRefs: 0 });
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

describe("bezel-only map generation equivalence", () => {
  it("matches full-grid computeLiquidGlassSample output pixel-for-pixel across interior, corner-arc, and small surfaces", () => {
    const prevDocument = globalThis.document;
    const capturedImages: Uint8ClampedArray[] = [];

    Object.assign(globalThis, {
      document: {
        createElement(tag: string) {
          if (tag !== "canvas") return {};
          return {
            width: 0,
            height: 0,
            getContext: () => ({
              createImageData: (w: number, h: number) => ({
                data: new Uint8ClampedArray(w * h * 4),
              }),
              putImageData: (img: { data: Uint8ClampedArray }) => {
                capturedImages.push(new Uint8ClampedArray(img.data));
              },
            }),
            toDataURL: () => "data:image/png;base64,AA==",
          };
        },
      },
    });

    try {
      const cases = [
        // Standard rounded rect with flat interior plateau
        { width: 64, height: 48, radius: 12, bezelWidth: 10, strength: 1.11 },
        // Corner radius > bezelWidth: corner arcs extend past the bezel inset
        { width: 80, height: 64, radius: 24, bezelWidth: 8, strength: 1.12 },
        // Small surface where width <= 2*bezel and height <= 2*bezel (no flat interior)
        { width: 24, height: 16, radius: 8, bezelWidth: 14, strength: 1.13 },
      ];

      const clampVal = (v: number, min: number, max: number) => (v < min ? min : v > max ? max : v);

      for (const cfg of cases) {
        capturedImages.length = 0;
        const result = buildLiquidGlassMaps({
          ...cfg,
          theme: "light",
          specular: 0.78,
        });
        expect(result).not.toBeNull();
        expect(capturedImages).toHaveLength(2);

        const [dispData, specData] = capturedImages;
        const w = result!.width;
        const h = result!.height;
        expect(w).toBe(cfg.width);
        expect(h).toBe(cfg.height);

        // Full-grid reference using exported computeLiquidGlassSample
        const dxArr = new Float32Array(w * h);
        const dyArr = new Float32Array(w * h);
        const specArr = new Float32Array(w * h);
        let maxDisp = 0;

        for (let y = 0; y < h; y += 1) {
          for (let x = 0; x < w; x += 1) {
            const idx = y * w + x;
            const sample = computeLiquidGlassSample({
              x,
              y,
              width: w,
              height: h,
              radius: cfg.radius,
              bezelWidth: cfg.bezelWidth,
            });
            dxArr[idx] = sample.dx;
            dyArr[idx] = sample.dy;
            specArr[idx] = sample.specAlpha;
            const mag = Math.hypot(sample.dx, sample.dy);
            if (mag > maxDisp) maxDisp = mag;
          }
        }

        const safeMaxDisp = Math.max(0.001, maxDisp);
        const expectedScale = Math.round(safeMaxDisp * 2 * cfg.strength * 100) / 100;
        expect(result!.scale).toBe(expectedScale);

        for (let i = 0; i < w * h; i += 1) {
          const p = i * 4;
          const expectedR = Math.round(128 + clampVal(dxArr[i] / safeMaxDisp, -1, 1) * 127);
          const expectedG = Math.round(128 + clampVal(dyArr[i] / safeMaxDisp, -1, 1) * 127);
          const expectedA = Math.round(clampVal(specArr[i] * 0.78, 0, 1) * 255);

          expect(dispData[p]).toBe(expectedR);
          expect(dispData[p + 1]).toBe(expectedG);
          expect(dispData[p + 2]).toBe(128);
          expect(dispData[p + 3]).toBe(255);

          expect(specData[p + 3]).toBe(expectedA);
          if (expectedA > 0) {
            expect(specData[p]).toBe(255);
            expect(specData[p + 1]).toBe(255);
            expect(specData[p + 2]).toBe(255);
          }
        }
      }
    } finally {
      globalThis.document = prevDocument;
    }
  });
});

describe("lazy optics module boundaries", () => {
  it("keeps liquidGlass.ts free of static filterPool/refraction imports and keeps ExpandableSearch/OptionList free of src/optics", () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const liquidGlassSrc = readFileSync(resolve(rootDir, "src/optics/liquidGlass.ts"), "utf8");
    const expandableSearchSrc = readFileSync(
      resolve(rootDir, "src/components/ExpandableSearch/ExpandableSearch.tsx"),
      "utf8",
    );
    const optionListSrc = readFileSync(resolve(rootDir, "src/study/OptionList.tsx"), "utf8");

    expect(liquidGlassSrc).not.toMatch(/\bimport\s+[^;]*from\s+["']\.\/filterPool["']/);
    expect(liquidGlassSrc).not.toMatch(/\bimport\s+[^;]*from\s+["']\.\/refraction["']/);
    expect(liquidGlassSrc).toContain('import("./filterPool")');
    expect(expandableSearchSrc).not.toMatch(/from\s+["'][^"']*optics["']/);
    expect(optionListSrc).not.toMatch(/from\s+["'][^"']*optics["']/);
  });
});
