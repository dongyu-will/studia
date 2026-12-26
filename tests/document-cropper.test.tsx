import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  applyPreparedDocumentEnhancement,
  computeScaledImageDimensions,
  type DocumentPreviewCache,
  type DocumentScanPreset,
  DocumentImageCropper,
  enhanceDocumentPixels,
  prepareDocumentSource,
  renderProcessedCanvas,
} from "../src/components/DocumentCropper";
import { Dialog } from "../src/components/Dialog/Dialog";
import { StudiaProvider } from "../src/provider";

describe("studia-ui/document-cropper", () => {
  it("normalizes lighting, suppresses colored ink, and preserves alpha across presets", () => {
    const w = 16;
    const h = 16;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i += 1) {
      const p = i * 4;
      // Paper gray background, dark text pixel at index 0, red ink pixel at index 1
      if (i === 0) {
        rgba[p] = 20;
        rgba[p + 1] = 20;
        rgba[p + 2] = 20;
      } else if (i === 1) {
        rgba[p] = 220;
        rgba[p + 1] = 35;
        rgba[p + 2] = 35;
      } else {
        rgba[p] = 210;
        rgba[p + 1] = 205;
        rgba[p + 2] = 198;
      }
      rgba[p + 3] = 255;
    }

    const orig = enhanceDocumentPixels(rgba, w, h, {
      preset: "original",
      strength: 50,
      removeColorInk: false,
    });
    expect(orig[4]).toBe(220);

    const clean = enhanceDocumentPixels(rgba, w, h, {
      preset: "clean-white",
      strength: 50,
      removeColorInk: true,
    });
    // Text stays dark, red ink washes neutral/bright, paper normalized brighter
    expect(clean[0]).toBeLessThan(60);
    expect(clean[4]).toBeGreaterThan(220);
    expect(clean[8]).toBeGreaterThanOrEqual(210);
    expect(clean[3]).toBe(255);

    const bw = enhanceDocumentPixels(rgba, w, h, {
      preset: "sharp-bw",
      strength: 60,
      removeColorInk: true,
    });
    expect(bw[0]).toBeLessThan(20);
    expect(bw[4]).toBe(255);
  });

  it("scales dimensions proportionally within maxEdge and renders DocumentImageCropper SSR shell", () => {
    expect(computeScaledImageDimensions(3200, 1600, 1600)).toEqual({ width: 1600, height: 800 });
    expect(computeScaledImageDimensions(800, 600, 1600)).toEqual({ width: 800, height: 600 });

    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <Dialog open={false}>
          <DocumentImageCropper
            src="blob:mock"
            file={new Blob(["test"])}
            title="Crop question"
            enableDocumentTools
            onConfirm={() => {}}
            onSkipOriginal={() => {}}
            onCancel={() => {}}
          />
        </Dialog>
      </StudiaProvider>
    ));
    expect(html).toContain("Crop question");
    expect(html).toContain("1. Crop &amp; rotate");
    expect(html).toContain("Next: Enhance");
    expect(html).toContain('role="status" aria-live="polite" aria-atomic="true"');
    expect(html).toContain("st-sr-only");
    expect(html).toContain('aria-label="Crop"');
    expect(html).toContain('aria-roledescription="crop area"');
    expect(html).toContain('aria-roledescription="resize handle"');
  });

  it("applies localized ARIA labels, role descriptions, and valuetext override", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <Dialog open={false}>
          <DocumentImageCropper
            src="blob:mock"
            file={new Blob(["test"])}
            title="裁切题目"
            enableDocumentTools
            onConfirm={() => {}}
            onSkipOriginal={() => {}}
            onCancel={() => {}}
            labels={{
              selectionAriaLabel: "裁切选区",
              selectionRoleDescription: "裁切区域",
              selectionValueText: (crop) => `宽 ${crop.width}、高 ${crop.height} 像素`,
              handleAriaLabels: {
                nw: "左上角",
                n: "上边缘",
                ne: "右上角",
                e: "右边缘",
                se: "右下角",
                s: "下边缘",
                sw: "左下角",
                w: "左边缘",
              },
              handleRoleDescription: "缩放手柄",
              handleValueText: (crop) => `宽 ${crop.width}、高 ${crop.height} 像素`,
            }}
          />
        </Dialog>
      </StudiaProvider>
    ));
    expect(html).toContain('aria-label="裁切选区"');
    expect(html).toContain('aria-roledescription="裁切区域"');
    expect(html).toContain('aria-label="左上角"');
    expect(html).toContain('aria-label="右下角"');
    expect(html).toContain('aria-roledescription="缩放手柄"');
    expect(html).toMatch(/aria-valuetext(?:="")?(?=[\s>])/);
    expect(html).not.toContain('aria-label="Crop"');
    expect(html).not.toContain('aria-roledescription="crop area"');
    expect(html).not.toContain('aria-roledescription="resize handle"');
    expect(html).not.toContain('aria-label="Top left corner"');
  });

  it("matches enhanceDocumentPixels within 1 channel unit across all presets, strengths, and removeColorInk states", () => {
    const w = 32;
    const h = 24;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y += 1) {
      const shade = 165 + Math.round((y / (h - 1)) * 60);
      for (let x = 0; x < w; x += 1) {
        const idx = y * w + x;
        const p = idx * 4;
        if (x % 9 === 0 && y % 5 === 0) {
          // Dark printed text
          rgba[p] = 24;
          rgba[p + 1] = 26;
          rgba[p + 2] = 28;
        } else if (x % 7 === 1 && y % 4 === 1) {
          // Red pen ink
          rgba[p] = 222;
          rgba[p + 1] = 38;
          rgba[p + 2] = 40;
        } else if (x % 7 === 2 && y % 4 === 2) {
          // Blue pen ink
          rgba[p] = 35;
          rgba[p + 1] = 65;
          rgba[p + 2] = 215;
        } else if (x % 7 === 3 && y % 4 === 3) {
          // Green diagram (not removed by colored ink filter)
          rgba[p] = 35;
          rgba[p + 1] = 170;
          rgba[p + 2] = 55;
        } else if (y < 4 && x < 4) {
          // Dark solid block to exercise localMean floor at 108
          rgba[p] = 40;
          rgba[p + 1] = 40;
          rgba[p + 2] = 40;
        } else {
          rgba[p] = shade;
          rgba[p + 1] = Math.max(0, shade - 5);
          rgba[p + 2] = Math.max(0, shade - 12);
        }
        rgba[p + 3] = idx % 13 === 0 ? 180 : 255;
      }
    }

    const prepared = prepareDocumentSource(rgba, w, h);
    const presets: DocumentScanPreset[] = ["original", "clean-white", "sharp-bw"];
    const strengths = [0, 25, 50, 75, 100, Number.NaN, Number.POSITIVE_INFINITY];

    for (const preset of presets) {
      for (const removeColorInk of [false, true]) {
        for (const strength of strengths) {
          const opts = { preset, strength, removeColorInk };
          const expected = enhanceDocumentPixels(rgba, w, h, opts);
          const actual = applyPreparedDocumentEnhancement(prepared, opts);
          expect(actual.length).toBe(expected.length);
          for (let i = 0; i < expected.length; i += 1) {
            expect(Math.abs(actual[i] - expected[i])).toBeLessThanOrEqual(1);
          }
        }
      }
    }
  });

  it("mutates a reusable output buffer in place and safely handles zero or invalid dimensions", () => {
    const w = 8;
    const h = 8;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i += 1) {
      const p = i * 4;
      rgba[p] = i === 0 ? 20 : i === 1 ? 220 : 205;
      rgba[p + 1] = i === 0 ? 20 : i === 1 ? 30 : 200;
      rgba[p + 2] = i === 0 ? 20 : i === 1 ? 30 : 195;
      rgba[p + 3] = 255;
    }

    const prepared = prepareDocumentSource(rgba, w, h);
    const reusable = new Uint8ClampedArray(w * h * 4);

    const out1 = applyPreparedDocumentEnhancement(
      prepared,
      { preset: "clean-white", strength: 40, removeColorInk: false },
      reusable,
    );
    expect(out1).toBe(reusable);
    const firstRedInkChannel = reusable[4];

    const out2 = applyPreparedDocumentEnhancement(
      prepared,
      { preset: "sharp-bw", strength: 80, removeColorInk: true },
      reusable,
    );
    expect(out2).toBe(reusable);
    expect(reusable[4]).toBe(255);
    expect(reusable[4]).not.toBe(firstRedInkChannel);

    // Undersized target buffer safely falls back to a newly allocated buffer
    const tiny = new Uint8ClampedArray(4);
    const fallbackOut = applyPreparedDocumentEnhancement(
      prepared,
      { preset: "clean-white", strength: 50, removeColorInk: false },
      tiny,
    );
    expect(fallbackOut).not.toBe(tiny);
    expect(fallbackOut.length).toBe(w * h * 4);

    // Zero dimensions and short input buffer return safely without throwing
    const zeroPrepared = prepareDocumentSource(new Uint8ClampedArray(0), 0, 0);
    expect(zeroPrepared.width).toBe(0);
    expect(zeroPrepared.height).toBe(0);
    expect(
      applyPreparedDocumentEnhancement(zeroPrepared, {
        preset: "clean-white",
        strength: 50,
        removeColorInk: true,
      }).length,
    ).toBe(0);

    const shortRgba = new Uint8ClampedArray([10, 20, 30, 255]);
    const invalidPrepared = prepareDocumentSource(shortRgba, 4, 4);
    expect(invalidPrepared.width).toBe(0);
    expect(
      Array.from(
        applyPreparedDocumentEnhancement(invalidPrepared, {
          preset: "clean-white",
          strength: 50,
          removeColorInk: false,
        }),
      ),
    ).toEqual([10, 20, 30, 255]);
  });

  it("lazily prepares, reuses, and resets preview cache when source canvas changes", () => {
    function createMockCanvas(width: number, height: number, fillPixel: [number, number, number]) {
      const pixels = new Uint8ClampedArray(width * height * 4);
      for (let i = 0; i < width * height; i += 1) {
        const p = i * 4;
        pixels[p] = fillPixel[0];
        pixels[p + 1] = fillPixel[1];
        pixels[p + 2] = fillPixel[2];
        pixels[p + 3] = 255;
      }

      const counters = { getImageData: 0, createImageData: 0, putImageData: 0, drawImage: 0 };
      let lastPutData: Uint8ClampedArray | null = null;

      const ctx = {
        getImageData: () => {
          counters.getImageData += 1;
          return { width, height, data: new Uint8ClampedArray(pixels) };
        },
        createImageData: (w: number, h: number) => {
          counters.createImageData += 1;
          return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
        },
        putImageData: (imgData: ImageData) => {
          counters.putImageData += 1;
          lastPutData = new Uint8ClampedArray(imgData.data);
        },
        drawImage: () => {
          counters.drawImage += 1;
        },
      };

      const canvas = {
        width,
        height,
        getContext: () => ctx,
      } as unknown as HTMLCanvasElement;

      return { canvas, counters, getLastPutData: () => lastPutData };
    }

    const srcA = createMockCanvas(8, 8, [220, 35, 35]);
    const srcB = createMockCanvas(8, 8, [25, 25, 25]);
    const srcC = createMockCanvas(10, 6, [210, 210, 210]);
    const target = createMockCanvas(8, 8, [0, 0, 0]);
    const cache: DocumentPreviewCache = {
      sourceCanvas: null,
      prepared: null,
      outputImageData: null,
    };

    // Original preset without ink removal stays on fast drawImage path and does not prepare
    renderProcessedCanvas(
      srcA.canvas,
      target.canvas,
      { preset: "original", strength: 50, removeColorInk: false },
      [],
      cache,
    );
    expect(target.counters.drawImage).toBe(1);
    expect(srcA.counters.getImageData).toBe(0);
    expect(cache.prepared).toBeNull();

    // First enhancement pass prepares source once and allocates reusable ImageData once
    renderProcessedCanvas(
      srcA.canvas,
      target.canvas,
      { preset: "clean-white", strength: 40, removeColorInk: true },
      [],
      cache,
    );
    expect(srcA.counters.getImageData).toBe(1);
    expect(target.counters.createImageData).toBe(1);
    expect(target.counters.putImageData).toBe(1);
    const preparedA = cache.prepared;
    const outputDataA = cache.outputImageData;
    expect(preparedA).not.toBeNull();
    expect(outputDataA).not.toBeNull();

    // Subsequent slider tick reuses prepared tables and output ImageData with zero extra allocations
    renderProcessedCanvas(
      srcA.canvas,
      target.canvas,
      { preset: "sharp-bw", strength: 70, removeColorInk: true },
      [],
      cache,
    );
    expect(srcA.counters.getImageData).toBe(1);
    expect(target.counters.createImageData).toBe(1);
    expect(target.counters.putImageData).toBe(2);
    expect(cache.prepared).toBe(preparedA);
    expect(cache.outputImageData).toBe(outputDataA);
    expect(target.getLastPutData()?.[0]).toBe(255);

    // Switching to a new source canvas with identical dimensions invalidates prepared source
    renderProcessedCanvas(
      srcB.canvas,
      target.canvas,
      { preset: "sharp-bw", strength: 70, removeColorInk: true },
      [],
      cache,
    );
    expect(srcB.counters.getImageData).toBe(1);
    expect(cache.sourceCanvas).toBe(srcB.canvas);
    expect(cache.prepared).not.toBe(preparedA);
    expect(target.getLastPutData()?.[0]).toBeLessThan(20);

    // Switching to a source canvas with different dimensions also reallocates output ImageData
    renderProcessedCanvas(
      srcC.canvas,
      target.canvas,
      { preset: "clean-white", strength: 50, removeColorInk: false },
      [],
      cache,
    );
    expect(srcC.counters.getImageData).toBe(1);
    expect(target.counters.createImageData).toBe(2);
    expect(cache.outputImageData?.width).toBe(10);
    expect(cache.outputImageData?.height).toBe(6);
  });
});
