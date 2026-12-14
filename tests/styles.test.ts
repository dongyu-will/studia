import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT_DIR = resolve(import.meta.dirname, "..");
const STYLES_DIR = join(ROOT_DIR, "src/styles");

function readStyle(name: string): string {
  return readFileSync(join(STYLES_DIR, name), "utf8");
}

function readStyleBundle(name: string): string {
  const source = readStyle(name);
  return source.replace(/@import\s+"\.\/([^"]+)";/g, (_match, rel: string) => readStyle(rel));
}

function collectCssFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectCssFiles(full, out);
    else if (entry.isFile() && entry.name.endsWith(".css")) out.push(full);
  }
  return out;
}

const RUNTIME_OR_OPTIONAL_ST_VARS = new Set([
  "--st-button-filter",
  "--st-button-gap",
  "--st-button-px",
  "--st-button-px-sm",
  "--st-button-px-xs",
  "--st-button-radius-sm",
  "--st-button-tracking",
  "--st-dialog-limit",
  "--st-dialog-top",
  "--st-drawer-progress",
  "--st-glass-backdrop",
  "--st-icon-size",
  "--st-mobile-glass-panel-tint",
  "--st-pill-radius",
  "--st-px",
  "--st-py",
  "--st-segmented-border",
  "--st-segmented-count-size",
  "--st-segmented-drag-gap",
  "--st-segmented-gap",
  "--st-segmented-highlight",
  "--st-segmented-px",
  "--st-sidebar-width",
]);

describe("extracted stylesheet architecture & token integrity", () => {
  it("wires surfaces.css into core.css while keeping cards.css, ui-sdk.css, and mobile.css opt-in", () => {
    const coreCss = readStyle("core.css");
    expect(coreCss).toContain('@import "./surfaces.css";');
    expect(coreCss).not.toContain("cards.css");
    expect(coreCss).not.toContain("ui-sdk.css");
    expect(coreCss).not.toContain("mobile.css");
  });

  it("declares @property --st-menu-open at top level in mobile.css outside @layer", () => {
    const mobileCss = readStyle("mobile.css");
    const propIdx = mobileCss.indexOf("@property --st-menu-open");
    const layerIdx = mobileCss.indexOf("@layer components");
    expect(propIdx).toBeGreaterThanOrEqual(0);
    expect(layerIdx).toBeGreaterThan(propIdx);
  });

  it("exposes expected extracted selectors across surfaces, ui-sdk, mobile, and study layers", () => {
    const surfacesCss = readStyle("surfaces.css");
    for (const selector of [
      ".st-surface-interactive",
      ".st-floating",
      ".st-plain-button",
      ".st-nav-item",
      ".st-app-icon",
      ".st-brand-toggle",
      ".st-header-frost",
      ".st-no-scrollbar",
      ".st-scrollbar-thin",
      ".st-composer",
      ".st-composer-elevated",
      ".st-search-well",
      ".st-expandable-search",
      ".st-toast-region-floating",
      ".st-toast-inverted",
      ".st-dialog-anchored",
      ".st-dialog-scroll",
      ".st-lightbox-backdrop",
      ".st-lightbox-content",
      ".st-underline-tabs",
      ".st-pill-toggle-group",
      ".st-grid-toggle-group",
      ".st-responsive-nav-tabs",
      ".st-paper-dot",
      ".st-paper-grid",
      ".st-scan-image",
    ]) {
      expect(surfacesCss).toContain(selector);
    }

    const cardsCss = readStyle("cards.css");
    for (const selector of [
      ".st-home-card",
      ".st-home-row",
      ".st-home-chip",
      ".st-breakdown-track",
      ".st-callout-card",
      ".st-card-customizer",
      ".st-card-slot-zone",
      ".st-card-field-chip",
      ".st-card-hidden-tray",
    ]) {
      expect(cardsCss).toContain(selector);
    }

    const uiSdkCss = readStyle("ui-sdk.css");
    for (const selector of [
      '[data-slot="input-group"]',
      '[data-slot="number-input-group"]',
      '[data-slot="collapsible-panel"]',
      '[data-slot="dialog-content"]',
      '[data-slot="alert-dialog-content"]:not([class])',
      '[data-slot="menu-content"]',
      '[data-slot="command"]',
      ".st-compact-command",
      '[data-slot="waterfall"]',
    ]) {
      expect(uiSdkCss).toContain(selector);
    }

    const mobileCss = readStyle("mobile.css");
    for (const selector of [
      ".st-mobile-glass",
      ".st-mobile-glass-interactive",
      ".st-loupe",
      ".st-mobile-glass-menu",
      ".st-trigger-menu",
      ".st-mobile-divided-menu",
      ".st-mobile-search-pill",
      ".st-mobile-dialog-sheet",
      ".st-mobile-shell-viewport",
      ".st-mobile-nav-drawer",
      ".st-mobile-stage-frame",
      ".st-mobile-floating-shift",
    ]) {
      expect(mobileCss).toContain(selector);
    }

    const studyCss = readStyle("study.css");
    for (const selector of [
      ".st-annotation-mark",
      ".st-annotation-mark--block",
      ".st-annotation-badge",
      ".st-annotation-pulse",
      ".st-mastery-pill",
      ".st-mastery-pill-dot",
    ]) {
      expect(studyCss).toContain(selector);
    }
  });

  it("never references an undefined --st-* CSS variable across src/styles", () => {
    const cssFiles = collectCssFiles(STYLES_DIR);
    const defined = new Set<string>(RUNTIME_OR_OPTIONAL_ST_VARS);
    const referenced: Array<{ file: string; name: string }> = [];

    for (const file of cssFiles) {
      const text = readFileSync(file, "utf8");
      for (const match of text.matchAll(/(--st-[a-z0-9-]+)\s*:/g)) {
        defined.add(match[1]);
      }
      for (const match of text.matchAll(/var\((--st-[a-z0-9-]+)/g)) {
        referenced.push({ file, name: match[1] });
      }
    }

    const missing = referenced
      .filter((item) => !defined.has(item.name))
      .map((item) => `${item.file}: ${item.name}`);

    expect(missing).toEqual([]);
  });

  it("preserves CSS correctness invariants from review", () => {
    const materialsEntry = readStyle("materials.css");
    const componentCssFiles = collectCssFiles(join(STYLES_DIR, "components")).map((file) =>
      file.slice(STYLES_DIR.length + 1),
    );
    expect(componentCssFiles.length).toBeGreaterThan(0);
    for (const rel of componentCssFiles) {
      expect(materialsEntry).toContain(`@import "./${rel}";`);
    }

    const materialsCss = readStyleBundle("materials.css");
    const surfacesCss = readStyle("surfaces.css");
    const uiSdkCss = readStyle("ui-sdk.css");

    expect(materialsCss).not.toMatch(/st-collapsible-panel\[data-open\][^}]*overflow:\s*visible/);
    expect(uiSdkCss).not.toMatch(/collapsible-panel"\)\]\[data-open\][^}]*overflow:\s*visible/);
    expect(uiSdkCss).not.toContain('[value="confirm"]');
    expect(surfacesCss).not.toContain("135%");
    expect(surfacesCss).toContain(":where(.st-plain-button:not(.st-surface, .st-floating))");
    expect(surfacesCss).toContain(
      '.st-expandable-search[data-expanded="false"]:has(:focus-visible)',
    );
    expect(surfacesCss).not.toMatch(
      /\.st-toast-region-floating\[data-side="top"\][^}]*safe-area-inset-top/,
    );
    expect(materialsCss).not.toMatch(/input\[type="search"\]\.st-input[^}]*--st-field-fill/);
    expect(surfacesCss).toMatch(/\.st-composer\s*\{[^}]*var\(--st-input-background\)/);
    expect(surfacesCss).toMatch(/\.st-search-well\s*\{[^}]*var\(--st-input-background\)/);
    expect(surfacesCss).toMatch(/\[data-slot="textarea"\]\s*\{[^}]*resize:\s*none;/);
    expect(materialsCss).toContain("var(--st-input-focus-shadow)");
    expect(surfacesCss).toContain("var(--st-input-focus-shadow)");
    expect(uiSdkCss).toContain("var(--st-input-focus-shadow)");
    expect(materialsCss).not.toContain("0 0 0 3px var(--st-input-ring-focus)");
    expect(surfacesCss).not.toContain("0 0 0 3px var(--st-input-ring-focus)");
    expect(uiSdkCss).not.toContain("0 0 0 3px var(--st-input-ring-focus)");

    const mobileCss = readStyle("mobile.css");
    const studyCss = readStyle("study.css");
    const tokensCss = readStyle("tokens.css");
    expect(uiSdkCss).toContain(':is([data-invalid], [aria-invalid="true"])');
    expect(tokensCss).toContain("--st-input-border: #8e8e93;");
    const dialogScrollIdx = surfacesCss.indexOf(".st-dialog-anchored .st-dialog-scroll");
    const dialogMediaIdx = surfacesCss.indexOf('[data-slot="dialog-content"].st-dialog-anchored');
    expect(dialogScrollIdx).toBeGreaterThanOrEqual(0);
    expect(dialogScrollIdx).toBeLessThan(dialogMediaIdx);
    expect(surfacesCss).toContain(
      '[data-slot="dialog-content"].st-dialog-anchored[data-platform="desktop"]',
    );
    expect(mobileCss).toContain("--st-mobile-surface-bg: var(--st-mobile-glass-tint);");
    expect(mobileCss).not.toContain('[data-material="glass"]\n      [data-material="solid"]');
    expect(materialsCss).toContain(".st-slider-thumb:not([data-disabled], [data-dragging]):hover");
    expect(materialsCss).not.toMatch(
      /calendar-day"\):focus-visible\s*\{[^}]*outline-offset:\s*-2px/,
    );
    expect(mobileCss).toContain('[data-slot="menu-radio-item"]');
    expect(studyCss).toContain('[data-platform="mobile"] .st-mastery-pill');
    expect(studyCss).toContain('.st-question-card[data-compact="true"]');
    expect(readStyle("icons.css")).not.toMatch(/var\(\s*--st-[a-z0-9-]+\s*\)/);

    expect(materialsCss).toContain(".st-combobox-select-all");
    expect(materialsCss).toContain(".st-combobox-create");
    expect(materialsCss).toContain(".st-empty-state-extra");
    expect(materialsCss).toContain(".st-command-empty:not([data-empty])");
    expect(materialsCss).toContain(
      ".st-calendar-day:is([data-in-range], [data-range-middle]):not(",
    );
    expect(materialsCss).toContain(".st-tree-item:focus-visible");
    expect(materialsCss).toContain(".st-timeline-item:focus-visible");
    expect(materialsCss).toContain(".st-select-trigger:is(:focus-visible, [data-open])");
    expect(materialsCss).toContain(".st-tabs-tab:focus-visible");
  });
});
