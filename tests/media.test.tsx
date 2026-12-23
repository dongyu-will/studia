import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  DocumentImageList,
  FileDropzone,
  FileDropzoneTrigger,
  FilePickerTrigger,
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

  it("renders FileDropzone empty state with paste hint and camera capture trigger", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <FileDropzone
          multiple
          accept="image/*"
          capture="environment"
          title="Drop photos"
          triggerLabel="Browse photos"
          captureLabel="Snap photo"
          onFiles={() => {}}
        />
      </StudiaProvider>
    ));

    expect(html).toContain("st-file-dropzone");
    expect(html).toContain('data-variant="surface"');
    expect(html).toContain("Drop photos");
    expect(html).toContain("Browse photos");
    expect(html).toContain("Snap photo");
    expect(html).toContain('capture="environment"');
    expect(html).toContain("paste from clipboard");
  });

  it("renders FileDropzone plain wrapper mode with ImageThumbnailStrip and selected/disabled flags", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <FileDropzone variant="plain" selected disabled onFiles={() => {}}>
          <ImageThumbnailStrip images={SAMPLE_IMAGES} editable onRemove={() => {}} />
          <FileDropzoneTrigger variant="ghost">Add image</FileDropzoneTrigger>
        </FileDropzone>
      </StudiaProvider>
    ));

    expect(html).toContain('data-variant="plain"');
    expect(html).toContain("data-selected");
    expect(html).toContain("data-disabled");
    expect(html).toContain("Page 1");
    expect(html).toContain("Add image");
  });

  it("renders FilePickerTrigger in button and controller-only modes and ImageThumbnailStrip slots", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <FilePickerTrigger
          accept="image/*"
          capture="environment"
          variant="secondary"
          onFiles={() => {}}
        >
          Snap photo
        </FilePickerTrigger>
        <FilePickerTrigger accept=".md" onFiles={() => {}} />
        <ImageThumbnailStrip
          size="lg"
          images={SAMPLE_IMAGES}
          editable
          onRemove={() => {}}
          removeIcon={<span>REM</span>}
          itemBadge={(item) => <span>{item.documentTone ? "BADGE" : ""}</span>}
          itemAction={(item) => <button type="button">Crop {item.id}</button>}
        />
      </StudiaProvider>
    ));

    expect(html).toContain("st-file-picker-root");
    expect(html).toContain("Snap photo");
    expect(html).toContain('capture="environment"');
    expect(html).toContain('accept=".md"');
    expect(html).toContain("h-24 w-32");
    expect(html).toContain("REM");
    expect(html).toContain("BADGE");
    expect(html).toContain("Crop 1");
    expect(html).toContain("Crop 2");
  });
});
