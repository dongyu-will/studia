import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  DocumentImageList,
  ImageLightbox,
  ImageThumbnailStrip,
  type MediaImageItem,
} from "../src/media";
import { StudiaProvider } from "../src/provider";

const SAMPLE_IMAGES: MediaImageItem[] = [
  {
    id: "1",
    url: "https://example.com/a.png",
    name: "Page 1",
    width: 800,
    height: 600,
    documentTone: true,
  },
  { id: "2", url: "https://example.com/b.png", name: "Page 2" },
];

describe("studia-ui/media", () => {
  it("renders ImageThumbnailStrip, DocumentImageList, and controlled ImageLightbox", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <ImageThumbnailStrip
          images={SAMPLE_IMAGES}
          editable
          onRemove={() => {}}
          onSelect={() => {}}
        />
        <DocumentImageList images={SAMPLE_IMAGES} compact onSelect={() => {}} />
        <ImageLightbox
          open
          onOpenChange={() => {}}
          images={SAMPLE_IMAGES}
          index={0}
          onIndexChange={() => {}}
        />
      </StudiaProvider>
    ));

    expect(html).toContain("Page 1");
    expect(html).toContain("Page 2");
    expect(html).toContain("st-scan-image");
    expect(html).toContain('data-dark-adapt="true"');
    expect(html).toContain("Night invert");
    expect(html).toContain("1 / 2");
    expect(html).toContain("Actual size");
  });
});
