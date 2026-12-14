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
  });
});
