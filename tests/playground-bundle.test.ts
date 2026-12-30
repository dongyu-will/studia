import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "..");
const ASSETS_DIR = resolve(ROOT, "dist-playground/assets");

// Budgets guard against regressions that re-bundle lazy overlays or non-core CSS into entry.
// Baseline before splitting: ~376 KB JS raw (~132 KB gzip), ~290 KB CSS raw (~43 KB gzip).
const MAX_ENTRY_JS_RAW_BYTES = 260 * 1024;
const MAX_ENTRY_JS_GZIP_BYTES = 95 * 1024;
const MAX_ENTRY_CSS_RAW_BYTES = 240 * 1024;
const MAX_ENTRY_CSS_GZIP_BYTES = 36 * 1024;

describe("playground production bundle boundaries", () => {
  let assetFiles: string[] = [];

  beforeAll(() => {
    execFileSync(process.execPath, [resolve(ROOT, "node_modules/vite/bin/vite.js"), "build"], {
      cwd: ROOT,
      env: { ...process.env, NODE_ENV: "production" },
      stdio: "pipe",
    });
    assetFiles = readdirSync(ASSETS_DIR);
  }, 30_000);

  it("keeps entry JS within budget and splits CommandPalette and CategoryPickerSheet", () => {
    const entryJsName = assetFiles.find(
      (file) => file.startsWith("index-") && file.endsWith(".js"),
    );
    expect(entryJsName).toBeDefined();

    const entryJsBuf = readFileSync(resolve(ASSETS_DIR, entryJsName!));
    const entryJsGzip = gzipSync(entryJsBuf);
    const entryJs = entryJsBuf.toString("utf8");

    expect(entryJsBuf.length).toBeLessThanOrEqual(MAX_ENTRY_JS_RAW_BYTES);
    expect(entryJsGzip.length).toBeLessThanOrEqual(MAX_ENTRY_JS_GZIP_BYTES);

    // Hidden overlays and their UI SDK primitives must not be inlined into the entry chunk.
    expect(entryJs).not.toContain("command-input");
    expect(entryJs).not.toContain("st-dialog-backdrop");
    expect(entryJs).not.toContain("st-sheet-backdrop");

    // Heavy SVG optics engine must stay out of the solid-mode entry chunk.
    expect(entryJs).not.toContain("data-st-filter-pool");
    expect(entryJs).not.toContain("toDataURL");
    const filterPoolChunkName = assetFiles.find(
      (file) => file.startsWith("filterPool-") && file.endsWith(".js"),
    );
    expect(filterPoolChunkName).toBeDefined();
    const filterPoolChunk = readFileSync(resolve(ASSETS_DIR, filterPoolChunkName!), "utf8");
    expect(filterPoolChunk).toContain("feDisplacementMap");
    expect(filterPoolChunk).toContain("toDataURL");

    // Lazy overlay chunks must be emitted separately.
    expect(
      assetFiles.some((file) => file.startsWith("CommandPalette-") && file.endsWith(".js")),
    ).toBe(true);
    expect(
      assetFiles.some((file) => file.startsWith("CategoryPickerSheet-") && file.endsWith(".js")),
    ).toBe(true);
  });

  it("keeps entry CSS within budget and splits non-core feature stylesheets", () => {
    const entryCssName = assetFiles.find(
      (file) => file.startsWith("index-") && file.endsWith(".css"),
    );
    expect(entryCssName).toBeDefined();

    const entryCssBuf = readFileSync(resolve(ASSETS_DIR, entryCssName!));
    const entryCssGzip = gzipSync(entryCssBuf);
    const entryCss = entryCssBuf.toString("utf8");

    expect(entryCssBuf.length).toBeLessThanOrEqual(MAX_ENTRY_CSS_RAW_BYTES);
    expect(entryCssGzip.length).toBeLessThanOrEqual(MAX_ENTRY_CSS_GZIP_BYTES);

    // Non-core library stylesheets and colocated overlay/showcase styles must stay out of entry CSS.
    expect(entryCss).not.toContain(".st-mobile-push-drawer");
    expect(entryCss).not.toContain(".st-home-card");
    expect(entryCss).not.toContain(".st-chat-dock-panel");
    expect(entryCss).not.toContain(".st-attempt-barcode-bar");
    expect(entryCss).not.toContain(".st-annotation-mark");
    expect(entryCss).not.toContain("@keyframes st-ic-");
    expect(entryCss).not.toContain(".pg-command-palette");
    expect(entryCss).not.toContain(".pg-bento-grid");
    expect(entryCss).not.toContain(".pg-mobile-frame");
    expect(entryCss).not.toContain(".pg-mastery-track");

    // Separate CSS chunks must be emitted for lazy overlays and feature showcases.
    const extraCssChunks = assetFiles.filter(
      (file) => file.endsWith(".css") && file !== entryCssName,
    );
    expect(extraCssChunks.length).toBeGreaterThanOrEqual(4);
    expect(extraCssChunks.some((file) => file.startsWith("CommandPalette-"))).toBe(true);
  });
});
