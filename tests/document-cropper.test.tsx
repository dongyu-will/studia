import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  computeScaledImageDimensions,
  DocumentImageCropper,
  enhanceDocumentPixels,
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
});
