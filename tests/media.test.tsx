import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  DocumentImageList,
  FileDropzone,
  FileDropzoneTrigger,
  FilePickerTrigger,
  ImageLightbox,
  ImageThumbnailStrip,
  ImageUploadPickerButton,
  ImageUploadTrigger,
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
    expect(html).toContain('role="status" aria-live="polite" aria-atomic="true"');
    expect(html).toContain("1 / 2");
    expect(html).toContain("Actual size");
    expect(html).toContain("min-h-6 min-w-6");
    expect(html).toContain("after:h-1.5 after:w-4");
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

  it("applies localized carousel, slide, and fallback alt ARIA labels without English defaults", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <ImageLightbox
          open
          onOpenChange={() => {}}
          images={[
            { id: "1", url: "https://example.com/a.png" },
            { id: "2", url: "https://example.com/b.png" },
          ]}
          index={0}
          onIndexChange={() => {}}
          labels={{
            defaultTitle: "图片预览",
            carouselAriaLabel: "预览图片轮播",
            carouselRoleDescription: "轮播图",
            slideRoleDescription: "幻灯片",
            slideAriaLabel: (idx) => `第 ${idx + 1} 张`,
            slideItemAriaLabel: (idx, total) => `第 ${idx + 1} / ${total} 张`,
            thumbAriaLabel: (idx) => `查看第 ${idx + 1} 张图片`,
          }}
        />
      </StudiaProvider>
    ));

    expect(html).toContain('aria-label="预览图片轮播"');
    expect(html).toContain('aria-roledescription="轮播图"');
    expect(html).toContain('aria-roledescription="幻灯片"');
    expect(html).toContain('aria-label="第 1 / 2 张"');
    expect(html).toContain('aria-label="第 2 / 2 张"');
    expect(html).toContain('alt="图片预览"');
    expect(html).toContain('alt="查看第 1 张图片"');
    expect(html).not.toContain('aria-roledescription="carousel"');
    expect(html).not.toContain('aria-roledescription="slide"');
    expect(html).not.toContain("Preview image");
    expect(html).not.toContain("Thumbnail 1");
  });

  it("renders ImageUploadTrigger and ImageUploadPickerButton with busy, variant, custom icon, and lang='en' defaults", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <FileDropzone variant="plain" onFiles={() => {}}>
          <ImageUploadTrigger />
          <ImageUploadTrigger variant="primary" busy busyLabel="上传中…" />
        </FileDropzone>
        <ImageUploadPickerButton
          variant="secondary"
          disabled
          icon={<span>IC</span>}
          onFiles={() => {}}
        />
      </StudiaProvider>
    ));

    expect(html).toContain("st-upload-trigger");
    expect(html).toContain('data-variant="ghost"');
    expect(html).toContain('data-variant="primary"');
    expect(html).toContain('data-variant="secondary"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('lang="en">Upload image</span>');
    expect(html).toContain("上传中…");
    expect(html).toContain("IC");
    expect(html).toContain("disabled");
  });

  it("scopes FileDropzone disabled dimming to standalone empty-card mode", () => {
    const css = readFileSync(resolve("src/styles/components/surfaces-nav.css"), "utf8");
    expect(css).toMatch(
      /\.st-file-dropzone\[data-slot="file-input-dropzone"\]\[data-disabled\]\s*\{\s*opacity:\s*1;\s*cursor:\s*auto;\s*\}/,
    );
    expect(css).toMatch(
      /\.st-file-dropzone\[data-slot="file-input-dropzone"\]\[data-disabled\]:has\(> \.st-file-dropzone-empty\)\s*\{\s*opacity:\s*0\.55;\s*cursor:\s*not-allowed;\s*\}/,
    );
  });

  it("keeps DocumentImageList toggle on variant styling and resets toggle-group offsets", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <DocumentImageList images={SAMPLE_IMAGES} />
      </StudiaProvider>
    ));
    const toggleTag = html.match(/<button\b[^>]*data-slot="toggle"[^>]*>/)?.[0];
    expect(toggleTag).toBeDefined();
    expect(toggleTag).toContain('data-variant="subtle"');
    expect(toggleTag).not.toContain("bg-st-surface-subtle");

    const css = readFileSync(resolve("src/styles/components/disclosure-feedback.css"), "utf8");
    expect(css).toMatch(/\.st-toggle-group\s*\{[^}]*padding-inline-start:\s*0;/);
    expect(css).toMatch(/\.st-toggle-group\s+\.st-toggle\s*\{[^}]*margin-inline-start:\s*0;/);
  });
});
