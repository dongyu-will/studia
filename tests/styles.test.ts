import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT_DIR = resolve(import.meta.dirname, "..");
const STYLES_DIR = join(ROOT_DIR, "src/styles");

function readStyle(name: string): string {
  return readFileSync(join(STYLES_DIR, name), "utf8").replaceAll("\r\n", "\n");
}

function readStyleBundle(name: string, seen = new Set<string>()): string {
  if (seen.has(name)) return "";
  seen.add(name);
  const source = readStyle(name);
  return source.replace(/@import\s+"\.\/([^"]+)";/g, (_match, rel: string) =>
    readStyleBundle(rel, seen),
  );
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
  "--st-auto-hide-scrollbar-width",
  "--st-bento-row",
  "--st-button-filter",
  "--st-button-gap",
  "--st-button-px",
  "--st-button-px-sm",
  "--st-button-px-xs",
  "--st-button-radius-sm",
  "--st-button-tracking",
  "--st-chat-dock-bottom",
  "--st-chat-dock-right",
  "--st-dialog-limit",
  "--st-dialog-top",
  "--st-drawer-progress",
  "--st-glass-backdrop",
  "--st-grid-col",
  "--st-grid-row",
  "--st-icon-size",
  "--st-mobile-glass-panel-tint",
  "--st-pill-radius",
  "--st-px",
  "--st-py",
  "--st-scroll-pe-min",
  "--st-scroll-px",
  "--st-segmented-border",
  "--st-segmented-count-size",
  "--st-segmented-drag-gap",
  "--st-segmented-gap",
  "--st-segmented-highlight",
  "--st-segmented-px",
  "--st-sidebar-panel-width",
  "--st-sidebar-item-height",
  "--st-sidebar-rail-width",
  "--st-sidebar-visual-width",
  "--st-sidebar-width",
]);

describe("extracted stylesheet architecture & token integrity", () => {
  it("bundles Studia layers without global SDK slot skins and preserves the core + study entry", () => {
    const tailwind = readStyle("tailwind.css");
    expect(tailwind.match(/^@import .+;$/gm)).toEqual([
      '@import "./core.css";',
      '@import "./mobile.css";',
      '@import "./cards.css";',
      '@import "./auth.css";',
      '@import "./chat.css";',
      '@import "./study.css";',
      '@import "./icons.css";',
    ]);
    expect(tailwind).toContain('@source "../**/*.{ts,tsx}";');
    expect(readStyle("index.css").match(/^@import .+;$/gm)).toEqual([
      '@import "./core.css";',
      '@import "./study.css";',
    ]);
  });

  it("wires surfaces.css into core.css while keeping cards.css, ui-sdk.css, and mobile.css opt-in", () => {
    const coreCss = readStyle("core.css");
    expect(coreCss).toContain('@import "./surfaces.css";');
    expect(coreCss.indexOf('@import "./surfaces.css";')).toBeGreaterThan(
      coreCss.indexOf('@import "./controls.css";'),
    );
    expect(coreCss.indexOf('@import "./surfaces.css";')).toBeGreaterThan(
      coreCss.indexOf('@import "./materials.css";'),
    );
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

  it("keeps shell.css self-contained for shell primitives and wraps icon CSS in @layer components", () => {
    expect(readStyle("shell.css").match(/^@import .+;$/gm)).toEqual([
      '@import "./tokens.css";',
      '@import "./theme.css";',
      '@import "./base.css";',
      '@import "./controls.css";',
      '@import "./components/forms-basic.css";',
      '@import "./components/overlays-basic.css";',
      '@import "./surfaces-shell.css";',
    ]);
    const shellCss = readStyle("shell.css");
    for (const excluded of [
      "materials.css",
      "sheet.css",
      "surfaces-widgets.css",
      "cards.css",
      "ui-sdk.css",
      "mobile.css",
    ]) {
      expect(shellCss).not.toContain(excluded);
    }
    const shellBundle = readStyleBundle("shell.css");
    for (const selector of [
      ".st-settings-nav-tabs",
      ".st-settings-nav-icon",
      ".st-settings-sidebar-search",
      ".st-dialog-content",
      ".st-input",
      ".st-switch",
      ".st-tooltip-content",
    ]) {
      expect(shellBundle).toContain(selector);
    }
    expect(readStyle("surfaces.css").match(/^@import .+;$/gm)).toEqual([
      '@import "./surfaces-shell.css";',
      '@import "./surfaces-widgets.css";',
    ]);
    expect(readStyle("icons.css").match(/^@import .+;$/gm)).toEqual([
      '@import "./icons-base.css";',
      '@import "./icons-motion.css";',
    ]);
    expect(readStyle("icons-base.css")).toMatch(/@layer components\s*\{/);
    expect(readStyle("icons-motion.css")).toMatch(/@layer components\s*\{/);
    expect(readStyle("icons-base.css")).not.toMatch(/var\(\s*--st-[a-z0-9-]+\s*\)/);
    expect(readStyle("icons-motion.css")).not.toMatch(/var\(\s*--st-[a-z0-9-]+\s*\)/);
  });

  it("exposes expected extracted selectors across surfaces, ui-sdk, mobile, and study layers", () => {
    const surfacesCss = readStyleBundle("surfaces.css");
    for (const selector of [
      ".st-surface-interactive",
      ".st-floating",
      ".st-plain-button",
      ".st-nav-item",
      ".st-sidebar-floating",
      ".st-sidebar-spacer",
      ".st-settings-nav-tabs",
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
      ".st-scratchpad-surface",
      ".st-scan-image",
    ]) {
      expect(surfacesCss).toContain(selector);
    }

    const cardsCss = readStyle("cards.css");
    for (const selector of [
      ".st-home-card",
      ".st-home-row",
      ".st-breakdown-track",
      ".st-bento-grid",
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
      file.slice(STYLES_DIR.length + 1).replaceAll("\\", "/"),
    );
    expect(componentCssFiles.length).toBeGreaterThan(0);
    for (const rel of componentCssFiles) {
      expect(materialsEntry).toContain(`@import "./${rel}";`);
    }

    const materialsCss = readStyleBundle("materials.css");
    const surfacesCss = readStyleBundle("surfaces.css");
    const uiSdkCss = readStyle("ui-sdk.css");

    expect(materialsCss).not.toMatch(/st-collapsible-panel\[data-open\][^}]*overflow:\s*visible/);
    expect(uiSdkCss).not.toMatch(
      /collapsible-panel"\)\]\[data-open\](?!:is\(\s*\[style\*="--collapsible-panel-height:\s*auto")[^}]*overflow:\s*visible/,
    );
    expect(uiSdkCss).toContain(':where([data-slot="collapsible-panel"])[data-open]:is(');
    expect(uiSdkCss).toContain('[style*="--collapsible-panel-height: auto"]');
    expect(uiSdkCss).toContain(
      ':where([data-slot="tooltip-content"]):is([data-ending-style], [data-closed]) {\n    pointer-events: none;',
    );
    expect(uiSdkCss).not.toMatch(
      /:where\(\[data-slot="tooltip-content"\]\)\s*\{[^}]*pointer-events:\s*none;/,
    );
    expect(materialsCss).toMatch(
      /\.st-tooltip-content:is\(\[data-ending-style\],\s*\[data-closed\]\)\s*\{[^}]*pointer-events:\s*none;/,
    );
    expect(materialsCss).not.toMatch(/\.st-tooltip-content\s*\{[^}]*pointer-events:\s*none;/);
    expect(uiSdkCss).toContain('[data-slot="combobox-input"]');
    const sheetCss = readStyle("sheet.css");
    expect(uiSdkCss).toContain("@media (prefers-reduced-transparency: reduce)");
    expect(sheetCss).toContain("@media (prefers-reduced-transparency: reduce)");
    expect(sheetCss).toMatch(/\.st-sheet-body\s*\{[^}]*flex:\s*1\s+1\s+auto;/);
    expect(sheetCss).toMatch(/\.st-sheet-content\[data-side="bottom"\]\s*\{[^}]*height:\s*auto;/);
    expect(sheetCss).toMatch(/\.st-sheet-content\[data-side="top"\]\s*\{[^}]*height:\s*auto;/);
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
    const dialogScrollIdx = surfacesCss.indexOf(".st-dialog-scroll");
    const dialogMediaIdx = surfacesCss.indexOf('[data-slot="dialog-content"].st-dialog-anchored');
    expect(dialogScrollIdx).toBeGreaterThanOrEqual(0);
    expect(dialogScrollIdx).toBeLessThan(dialogMediaIdx);
    expect(surfacesCss).not.toContain(".st-dialog-anchored .st-dialog-scroll");
    expect(surfacesCss).toMatch(/\.st-dialog-scroll\s*\{[^}]*flex:\s*1\s+1\s+auto;/);
    expect(mobileCss).toContain(".st-mobile-sheet-surface");
    expect(mobileCss).toContain('[data-platform="mobile"][data-material="solid"]');
    expect(mobileCss).toContain(
      '[data-platform="mobile"]:has([data-slot="drawer-content"][data-side="bottom"][data-open])',
    );
    expect(surfacesCss).toContain(
      '[data-slot="dialog-content"].st-dialog-anchored[data-platform="desktop"]',
    );
    expect(mobileCss).toContain("--st-mobile-surface-bg: var(--st-mobile-glass-tint);");
    expect(mobileCss).not.toContain('[data-material="glass"]\n      [data-material="solid"]');
    expect(materialsCss).toContain(".st-slider-thumb:not([data-disabled], [data-dragging]):hover");
    expect(mobileCss).toContain('[data-slot="menu-radio-item"]');
    expect(studyCss).toContain('[data-platform="mobile"] .st-mastery-pill');
    expect(studyCss).toContain('.st-mastery-pill[data-suggested="true"]');
    expect(studyCss).toContain(".st-attempt-barcode-bar");
    expect(studyCss).toContain(".st-annotation-mark");
    expect(surfacesCss).toContain("min(94vw, 1440px)");
    expect(surfacesCss).toContain("max-height: 94dvh;");
    expect(readStyleBundle("icons.css")).not.toMatch(/var\(\s*--st-[a-z0-9-]+\s*\)/);

    expect(materialsCss).toContain(".st-select-trigger:is(:focus-visible, [data-open])");
    expect(materialsCss).toContain(".st-select-item-label");
    expect(materialsCss).toContain(".st-select-item-indicator");
    expect(surfacesCss).toMatch(
      /\.st-like-button\[data-pressed\][^}]*border-color:\s*transparent;/,
    );
    expect(surfacesCss).toContain(
      '[data-slot="toggle"].st-like-button[data-size="xs"]:not([data-has-count="true"])',
    );
    expect(surfacesCss).toMatch(/\.st-range-select-content\s*\{[^}]*width:\s*max-content;/);
    expect(surfacesCss).toMatch(
      /\.st-group-picker-item\[data-slot="toggle"\]\s*\{[^}]*min-height:\s*0;/,
    );
    expect(uiSdkCss).toMatch(
      /:where\(\[data-slot="select-content"\]\)\s*\{[^}]*width:\s*max-content;/,
    );
    expect(tokensCss).toContain("--st-motion-slow: 300ms;");
    expect(tokensCss).toContain("--st-press-scale: 0.96;");
    expect(tokensCss).toContain("--st-press-scale-surface: 0.99;");
    expect(surfacesCss).toContain(":root[data-theme-switching] *::before");
    expect(surfacesCss).toContain(":root[data-theme-switching] *::after");
    expect(materialsCss).toContain("[data-swipe-direction=");
    expect(materialsCss).toContain("[data-motion-instant]");
    expect(uiSdkCss).toContain('[data-slot="switch-thumb"]:not(.st-switch-thumb)');
    expect(uiSdkCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?:where\(\[data-slot="meter-indicator"\]\)/,
    );
    expect(materialsCss).toMatch(
      /\.st-toast-region\[data-align="center"\]\s*\{[^}]*translate:\s*-50%\s+0;/,
    );
    expect(materialsCss).not.toMatch(
      /\.st-toast-region\[data-align="center"\]\s*\{[^}]*transform:\s*translateX\(-50%\)/,
    );
    expect(readStyle("cards.css")).toMatch(/\.st-home-card\s*\{[^}]*height:\s*100%;/);
    expect(materialsCss).toMatch(
      /\.st-switch-thumb\[data-checked\]\s*\{[^}]*margin-inline-start:\s*0;/,
    );
    const switchSource = readFileSync(join(ROOT_DIR, "src/components/Switch/Switch.tsx"), "utf8");
    expect(switchSource).toContain(
      "var(--st-switch-width) - var(--st-switch-thumb-width) - var(--st-switch-pad) * 2",
    );
    expect(switchSource).not.toContain("--st-switch-pad) * 2 - 2px");
    expect(surfacesCss).toMatch(
      /\[data-slot="carousel"\]\.st-lightbox-carousel\s*\{[^}]*max-width:\s*none;/,
    );
    expect(mobileCss).toMatch(
      /\.st-toast-region-mobile\[data-side="bottom"\]\s*\{[^}]*var\(--st-mobile-toast-bottom/,
    );
    expect(mobileCss).toMatch(
      /\[data-platform="mobile"\]:has\(\[data-slot="drawer-content"\]\[data-side="bottom"\]\[data-open\]\)[\s\S]*?margin-top:\s*0;/,
    );
    expect(tokensCss).toContain("--st-scrollbar-thumb-active:");
    expect(surfacesCss).toContain('html[data-st-auto-hide-scrollbars="true"]');
    expect(surfacesCss).toContain('[data-st-scrolling="true"]');
    expect(surfacesCss).toContain(".st-scrollbar-auto-hide");
    expect(surfacesCss).toMatch(
      /@media \(forced-colors: active\)\s*\{[\s\S]*?\.st-scrollbar-auto-hide[\s\S]*?scrollbar-color:\s*auto;/,
    );
    expect(surfacesCss).toMatch(
      /\[class\]\.st-scroll-gutter-balanced\s*\{[\s\S]*?--st-auto-hide-scrollbar-width/,
    );
    expect(surfacesCss).toMatch(
      /@media \(forced-colors: active\)\s*\{[\s\S]*?\[class\]\.st-scroll-gutter-balanced\s*\{[^}]*padding-inline-end:\s*var\(--st-scroll-px,\s*var\(--st-space-md\)\);/,
    );
    expect(surfacesCss).toMatch(
      /:where\(html\[data-st-auto-hide-scrollbars="true"\]\)\s*\{\s*scrollbar-gutter:\s*stable;/,
    );
    expect(surfacesCss).toMatch(
      /\.st-sidebar-floating:not\(\[data-rail\],\s*\[data-panel\]\)\s+\.st-sidebar-main\s*\{\s*scrollbar-gutter:\s*stable;/,
    );
    expect(surfacesCss).toMatch(
      /\.st-sidebar-floating:not\(\[data-rail\],\s*\[data-panel\]\)\s+\.st-sidebar-main\s*\{[\s\S]*?--st-auto-hide-scrollbar-width/,
    );
    expect(surfacesCss).toMatch(
      /@media \(forced-colors: active\)\s*\{[\s\S]*?\.st-sidebar-floating:not\(\[data-rail\],\s*\[data-panel\]\)\s+\.st-sidebar-main\s*\{\s*padding-inline-end:\s*8px;/,
    );
    expect(surfacesCss).toMatch(
      /\.st-sidebar-floating:is\(\[data-rail\],\s*\[data-panel\]\)\s+\.st-sidebar-main\s*\{\s*scrollbar-gutter:\s*auto;\s*scrollbar-width:\s*none;/,
    );
    expect(surfacesCss).toMatch(
      /\.st-sidebar-floating:is\(\[data-rail\],\s*\[data-panel\]\)\s+\.st-sidebar-main::-webkit-scrollbar\s*\{\s*display:\s*none;/,
    );
    expect(surfacesCss).toMatch(/\.st-dialog-scroll\s*\{[^}]*scrollbar-gutter:\s*stable;/);
    expect(sheetCss).toMatch(/\.st-sheet-body\s*\{[^}]*scrollbar-gutter:\s*stable;/);
    expect(sheetCss).not.toMatch(/\.st-sheet-content\s*\{[^}]*scrollbar-gutter:\s*stable;/);
    expect(readStyle("components/surfaces-nav.css")).toContain(".st-upload-trigger");
    expect(surfacesCss).toMatch(
      /\.st-sidebar-floating \.st-sidebar-footer\s*\{[^}]*padding-top:\s*2px;[^}]*padding-right:\s*max\(8px,\s*var\(--st-auto-hide-scrollbar-width,\s*0px\)\);/,
    );
    expect(surfacesCss).toMatch(
      /\.st-sidebar-floating\[data-rail\] \.st-sidebar-footer\[data-actions="1"\]\s*\{[^}]*padding-top:\s*calc\(var\(--st-sidebar-item-height,\s*2\.125rem\)\s*\+\s*4px\);/,
    );
    expect(surfacesCss).toMatch(
      /\.st-sidebar-floating\[data-rail\] \.st-sidebar-footer\[data-actions="2"\]\s*\{[^}]*padding-top:\s*calc\(var\(--st-sidebar-item-height,\s*2\.125rem\)\s*\*\s*2\s*\+\s*6px\);/,
    );
    expect(surfacesCss).toMatch(
      /\.st-sidebar-floating\[data-rail\] \.st-sidebar-actions\s*\{[^}]*right:\s*8px;[^}]*translate:\s*0 -42px;[^}]*gap:\s*2px;/,
    );
    expect(surfacesCss).toMatch(
      /\.st-settings-nav-tabs \[data-slot="tabs-tab"\]\s*\{[^}]*min-height:\s*var\(--st-sidebar-item-height,\s*2\.125rem\);/,
    );
    expect(surfacesCss).toMatch(
      /\.st-sidebar-floating \.st-sidebar-footer\s*\{[^}]*padding-top var\(--st-motion-disclosure\) var\(--st-ease-disclosure\),[^}]*padding-right var\(--st-motion-disclosure\) var\(--st-ease-disclosure\);/,
    );
    expect(surfacesCss).toContain("var(--st-sidebar-rail-width, 56px)");
    expect(surfacesCss).toMatch(
      /\.st-expandable-search\s*\{[^}]*padding-inline-end 240ms cubic-bezier\(0\.2, 0, 0, 1\)/,
    );
    expect(surfacesCss).toMatch(
      /\.st-expandable-search\[data-expanded="false"\]\s*\{[^}]*padding-inline-end 180ms ease-out/,
    );
    expect(materialsCss).not.toMatch(
      /\.st-select-content\[data-presentation="popover"\][^{]*\{[^}]*transform:\s*scale\(0\.96\)/,
    );
    expect(materialsCss).toMatch(
      /\.st-select-content\[data-presentation="popover"\]\[data-starting-style\]\s*\{[^}]*scale:\s*0\.96;/,
    );
    expect(materialsCss).toMatch(
      /\.st-select-content\[data-presentation="sheet"\]\[data-starting-style\]\s*\{[^}]*scale:\s*1;[^}]*translate:\s*0 1rem;/,
    );
    expect(readStyle("base.css")).toMatch(
      /@media \(prefers-reduced-motion: no-preference\)\s*\{[\s\S]*?\.st-interactive\[data-st-pressed="true"\]:not\(\[data-disabled\]\):not\(\[data-pending\]\)\s*\{\s*transform:\s*scale\(1\.015\);/,
    );

    const indicatorsCss = readStyle("components/indicators.css");
    expect(indicatorsCss).toContain(".st-copy-button-icon");
    expect(indicatorsCss).toContain("@keyframes st-copy-pop");
    expect(indicatorsCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.st-copy-button\[data-copied="true"\] \.st-copy-button-icon\s*\{\s*animation:\s*none;/,
    );
    const srOnlyBlock = indicatorsCss.match(/\.st-sr-only\s*\{[^}]*\}/)?.[0] ?? "";
    expect(srOnlyBlock).toContain("position: absolute;");
    expect(srOnlyBlock).toContain("inset-block-start: 0;");
    expect(srOnlyBlock).toContain("inset-inline-start: 0;");
    expect(srOnlyBlock).toContain("margin: 0;");
    expect(srOnlyBlock).toContain("pointer-events: none;");

    const widgetsCss = readStyle("surfaces-widgets.css");
    expect(widgetsCss).toContain(".st-like-button-icon-wrap");
    expect(widgetsCss).toContain("@keyframes st-like-pop");
    const selectionToolbarBlock = widgetsCss.match(/\.st-selection-toolbar\s*\{[^}]*\}/)?.[0] ?? "";
    expect(selectionToolbarBlock).toContain("animation:");
    expect(selectionToolbarBlock).not.toMatch(/\btransform\s*:/);
    const toolbarInKeyframes =
      widgetsCss.match(/@keyframes st-floating-toolbar-in\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
    expect(toolbarInKeyframes).toContain("scale:");
    expect(toolbarInKeyframes).toContain("translate:");
    expect(toolbarInKeyframes).not.toMatch(/\btransform\s*:/);
    expect(widgetsCss).toMatch(
      /\.st-hover-card-content:is\(\[data-starting-style\],\s*\[data-ending-style\]\)\s*\{\s*opacity:\s*0;/,
    );
    expect(widgetsCss).toContain(".st-hover-card-content[data-starting-style]");
    expect(widgetsCss).toContain(".st-hover-card-content[data-ending-style]");
    expect(widgetsCss).toContain(".st-group-picker-custom");
    expect(surfacesCss).toContain(".st-disclosure-grid");
    expect(surfacesCss).toContain(".st-boot-screen");
    expect(readStyle("cards.css")).toContain("@keyframes st-check-pop");
    expect(readStyle("cards.css")).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.st-checklist-box\[data-checked="true"\]\s*\{\s*animation:\s*none\s*!important;/,
    );
  });

  it("restores visible keyboard focus rings and forced-colors fallbacks across interactive controls", () => {
    const widgetsCss = readStyle("surfaces-widgets.css");
    const sheetCss = readStyle("sheet.css");
    const cardsCss = readStyle("cards.css");
    const overlaysCss = readStyle("components/overlays-basic.css");
    const formsCss = readStyle("components/forms-basic.css");
    const commandPaletteCss = readFileSync(
      join(ROOT_DIR, "playground/src/CommandPalette.css"),
      "utf8",
    ).replaceAll("\r\n", "\n");
    const bentoGridTsx = readFileSync(
      join(ROOT_DIR, "src/cards/BentoGridCanvas.tsx"),
      "utf8",
    ).replaceAll("\r\n", "\n");

    expect(widgetsCss).not.toMatch(/\.st-inline-editable-input\s*\{[^}]*outline:\s*none;/);
    expect(widgetsCss).toMatch(
      /\.st-inline-editable-input:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--st-focus\);[^}]*outline-offset:\s*2px;/,
    );

    expect(widgetsCss).not.toMatch(/\.st-command-input\s*\{[^}]*outline:\s*none;/);
    expect(widgetsCss).toMatch(
      /\.st-command-input:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--st-focus\);[^}]*outline-offset:\s*2px;/,
    );

    expect(commandPaletteCss).not.toMatch(
      /\.pg-command-palette \[data-slot="command-input"\]\s*\{[^}]*outline:\s*none;/,
    );
    expect(commandPaletteCss).toMatch(
      /\.pg-command-palette \[data-slot="command-input"\]:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--st-focus\);/,
    );

    expect(sheetCss).toMatch(
      /\.st-sheet-content:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--st-focus\);[^}]*outline-offset:\s*-2px;/,
    );

    expect(cardsCss).toMatch(
      /\.st-bento-cell:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--st-focus\);/,
    );
    expect(bentoGridTsx).not.toContain("focus-visible:outline-none");
    expect(bentoGridTsx).toContain("st-bento-cell st-focus-ring");

    expect(overlaysCss).not.toMatch(/\.st-menu-item\s*\{[^}]*outline:\s*none;/);
    expect(overlaysCss).toMatch(/\.st-menu-item\s*\{[^}]*outline:\s*2px solid transparent;/);
    expect(overlaysCss).toMatch(
      /@media \(forced-colors: active\)\s*\{[\s\S]*?\.st-menu-item:is\(\[data-highlighted\],\s*:focus-visible\)\s*\{\s*outline-color:\s*Highlight;/,
    );

    expect(formsCss).not.toMatch(/\.st-select-item\s*\{[^}]*outline:\s*none;/);
    expect(formsCss).toMatch(/\.st-select-item\s*\{[^}]*outline:\s*2px solid transparent;/);
    expect(formsCss).toMatch(
      /@media \(forced-colors: active\)\s*\{[\s\S]*?\.st-select-item:is\(\[data-highlighted\],\s*:focus-visible\)\s*\{\s*outline-color:\s*Highlight;/,
    );
  });

  it("enforces 24px minimum desktop hit targets while preserving mobile and coarse-pointer overrides", () => {
    const tokensCss = readStyle("tokens.css");
    const formsCss = readStyle("components/forms-basic.css");
    const navCss = readStyle("components/surfaces-nav.css");

    expect(tokensCss).toMatch(
      /--st-switch-width:\s*38px;\s*--st-switch-height:\s*24px;\s*--st-switch-thumb-width:\s*18px;\s*--st-switch-thumb-height:\s*18px;\s*--st-switch-pad:\s*3px;/,
    );
    expect(tokensCss).toMatch(
      /\[data-platform="mobile"\][\s\S]*?--st-switch-height:\s*28px;[\s\S]*?--st-switch-pad:\s*2px;/,
    );

    expect(formsCss).toMatch(
      /\.st-input-clear\s*\{[^}]*min-width:\s*1\.5rem;[^}]*min-height:\s*1\.5rem;/,
    );
    expect(formsCss).toMatch(
      /\.st-slider-thumb\s*\{[^}]*display:\s*inline-flex;[^}]*align-items:\s*center;[^}]*justify-content:\s*center;[^}]*width:\s*max\(1\.5rem,\s*var\(--st-slider-thumb-width\)\);[^}]*height:\s*max\(1\.5rem,\s*var\(--st-slider-thumb-height\)\);[^}]*min-width:\s*1\.5rem;[^}]*min-height:\s*1\.5rem;/,
    );
    expect(formsCss).toMatch(
      /\.st-slider-thumb-lens\s*\{[^}]*width:\s*var\(--st-slider-thumb-width\);[^}]*height:\s*var\(--st-slider-thumb-height\);/,
    );

    expect(navCss).toMatch(
      /\.st-split-pane-handle\[data-slot="resizable-handle"\]::before\s*\{[^}]*inset:\s*0 -0\.375rem;/,
    );
    expect(navCss).toMatch(
      /\.st-split-pane-handle\[data-slot="resizable-handle"\]\[data-orientation="vertical"\]::before\s*\{[^}]*inset:\s*-0\.375rem 0;/,
    );
    expect(navCss).toMatch(
      /@media \(pointer: coarse\)\s*\{[\s\S]*?inset:\s*0 -0\.5rem;[\s\S]*?inset:\s*-0\.5rem 0;/,
    );
  });

  it("drives shared shell and responsive tabs rules from data-platform with unscoped media fallbacks", () => {
    const shellCss = readStyle("surfaces-shell.css");
    const widgetsCss = readStyle("surfaces-widgets.css");

    // SidebarShell nav-pane width and SettingsDialogShell tabs
    expect(shellCss).toContain(':where([data-platform="desktop"])');
    expect(shellCss).toMatch(
      /\.st-sidebar-floating:where\(:not\(\[data-platform\], \[data-platform\] \*\)\)\s+\.st-sidebar-nav-pane/,
    );
    expect(shellCss).toMatch(
      /\.st-settings-nav-tabs\[data-slot="tabs"\]:where\(:not\(\[data-platform\], \[data-platform\] \*\)\)/,
    );

    // Responsive nav tabs
    expect(widgetsCss).toContain(':where([data-platform="desktop"])');
    expect(widgetsCss).toMatch(
      /\.st-responsive-nav-tabs\[data-slot="tabs"\]:where\(:not\(\[data-platform\], \[data-platform\] \*\)\)/,
    );
    expect(widgetsCss).toMatch(
      /\.st-responsive-nav-tabs:where\(:not\(\[data-platform\], \[data-platform\] \*\)\)\s+\[data-slot="tabs-list"\]/,
    );
  });

  it("provides flat segmented control variant and unified press micro-motion", () => {
    const controlsCss = readStyle("controls.css");
    const shellCss = readStyle("surfaces-shell.css");

    expect(controlsCss).toMatch(/\.st-segmented\s*\{[\s\S]*?width:\s*fit-content;[\s\S]*?\}/);
    expect(controlsCss).toMatch(
      /\.st-segmented\[data-full-width="true"\]\s*\{[\s\S]*?width:\s*100%;[\s\S]*?\}/,
    );
    expect(controlsCss).toContain('.st-segmented[data-variant="flat"]');
    expect(controlsCss).toMatch(
      /\.st-segmented-item:not\(\[data-disabled\], :disabled\):active\s*\{\s*transform: scale\(var\(--st-press-scale\)\);/,
    );
    expect(shellCss).toMatch(
      /\.st-nav-item:not\(:disabled, \[data-disabled\]\):active\s*\{\s*transform: scale\(var\(--st-press-scale-surface\)\);/,
    );
  });

  it("exposes shared extracted utilities for focus rings, keycaps, badges, nav pending, sidebar guards, and header search", () => {
    const baseCss = readStyle("base.css");
    const shellCss = readStyle("surfaces-shell.css");

    expect(baseCss).toContain(".st-focus-ring-inset:focus-visible");
    expect(baseCss).toContain(".st-focus-ring-group:has(:focus-visible)");
    expect(shellCss).toContain(".st-nav-item[data-pending]");
    expect(shellCss).toContain('.st-sidebar-floating:is([data-animated="false"], [data-resizing])');
    expect(shellCss).toContain(
      '[data-page-header-bar] .st-expandable-search[data-expanded="false"]',
    );
    expect(shellCss).toContain(".st-keycap");
    expect(shellCss).toContain(".st-badge");
  });

  it("prevents accidental text selection and touch callouts on buttons and interactive triggers", () => {
    const baseCss = readStyle("base.css");
    const baseLayerBlock = baseCss.match(/@layer base\s*\{[\s\S]*?\n\}/)?.[0] ?? "";
    for (const selector of [
      "button",
      "summary",
      "kbd",
      '[role="button"]',
      '[role="tab"]',
      '[role="menuitem"]',
      '[role="menuitemcheckbox"]',
      '[role="menuitemradio"]',
      '[role="option"]',
      '[role="switch"]',
      '[role="checkbox"]',
      '[role="radio"]',
      '[role="treeitem"]',
      '[role="slider"]',
      '[data-slot="resizable-handle"]',
      '[data-slot="slider-control"]',
      '[data-slot="number-input-scrub-area"]',
      '[data-slot="color-picker-area"]',
      '[data-slot="color-picker-slider"]',
      '[data-slot="image-cropper-viewport"]',
      '[data-slot="graph-canvas"]',
      ".st-nav-item",
      ".st-keycap",
    ]) {
      expect(baseLayerBlock).toContain(selector);
    }
    expect(baseLayerBlock).toContain(":where(");
    expect(baseLayerBlock).toContain("user-select: none;");
    expect(baseLayerBlock).toContain("-webkit-user-select: none;");
    expect(baseLayerBlock).toContain("-webkit-touch-callout: none;");
    expect(baseLayerBlock).toMatch(/label:has\(/);
    expect(baseLayerBlock).toMatch(
      /:where\(\s*input:not\([\s\S]*?\),\s*textarea,\s*\[contenteditable="true"\]\s*\)\s*\{\s*user-select:\s*text;\s*-webkit-user-select:\s*text;/,
    );

    const expectNonSelectableBlock = (css: string, selector: string, requireCallout = true) => {
      const idx = css.indexOf(selector);
      expect(idx, `missing selector ${selector}`).toBeGreaterThanOrEqual(0);
      const block = css.slice(idx, css.indexOf("}", idx) + 1);
      expect(block).toContain("user-select: none;");
      expect(block).toContain("-webkit-user-select: none;");
      if (requireCallout) {
        expect(block).toContain("-webkit-touch-callout: none;");
      }
    };

    const controlsCss = readStyle("controls.css");
    expectNonSelectableBlock(controlsCss, ".st-button {");
    expectNonSelectableBlock(controlsCss, ".st-segmented {");

    const navCss = readStyle("components/surfaces-nav.css");
    expectNonSelectableBlock(navCss, ".st-toolbar-button,");
    expectNonSelectableBlock(navCss, ".st-tabbar {");
    expectNonSelectableBlock(navCss, ".st-tabbar-item {");
    expectNonSelectableBlock(navCss, ".st-tabbar-orb {");
    expectNonSelectableBlock(navCss, '.st-split-pane-handle[data-slot="resizable-handle"] {');
    expectNonSelectableBlock(navCss, ':where([data-slot="image-cropper-viewport"]) {');
    expectNonSelectableBlock(navCss, ':where([data-slot="image-cropper-image"]) {');

    const disclosureCss = readStyle("components/disclosure-feedback.css");
    expectNonSelectableBlock(disclosureCss, ".st-toggle {");

    const mobileCss = readStyle("mobile.css");
    expectNonSelectableBlock(mobileCss, ".st-mobile-glass-interactive,");
    expect(mobileCss).toContain(".st-mobile-tabbar,");
    expect(mobileCss).toContain(".st-mobile-tabbar a");
    expectNonSelectableBlock(mobileCss, ".st-mobile-list-row {");

    const mobileGlassTsx = readFileSync(join(ROOT_DIR, "src/mobile/MobileGlass.tsx"), "utf8");
    expect(mobileGlassTsx).toContain("st-mobile-tabbar");

    const cardsCss = readStyle("cards.css");
    expectNonSelectableBlock(cardsCss, '.st-home-card[data-interactive="true"] {');
    expectNonSelectableBlock(cardsCss, '.st-home-row:not([data-static="true"]) {');
    expectNonSelectableBlock(cardsCss, '.st-bento-cell[data-editing="true"] [data-widget-body] {');

    const bentoGridTsx = readFileSync(join(ROOT_DIR, "src/cards/BentoGridCanvas.tsx"), "utf8");
    expect(bentoGridTsx).toContain('data-editing={props.editor.editMode() ? "true" : undefined}');

    const shellCss = readStyle("surfaces-shell.css");
    expectNonSelectableBlock(shellCss, ".st-sidebar-floating[data-resizing] {", false);
    expectNonSelectableBlock(shellCss, ".st-sidebar-floating .st-sidebar-nav-pane {");
    expectNonSelectableBlock(shellCss, ".st-keycap {");

    const sheetCss = readStyle("sheet.css");
    expectNonSelectableBlock(sheetCss, "\n  .st-sheet-handle {");

    const studyCss = readStyle("study.css");
    const annotationIdx = studyCss.indexOf(".st-annotation-mark {");
    const annotationBlock = studyCss.slice(annotationIdx, studyCss.indexOf("}", annotationIdx) + 1);
    expect(annotationBlock).toContain("user-select: text;");
    expect(annotationBlock).toContain("-webkit-user-select: text;");
    expect(annotationBlock).toContain("-webkit-touch-callout: default;");

    const handwritingDoc = readFileSync(
      join(ROOT_DIR, "src/components/Handwriting/HandwritingDocument.tsx"),
      "utf8",
    );
    expect(handwritingDoc).toContain(
      '"cursor-text select-text rounded-md focus-visible:outline-2 focus-visible:outline-st-focus"',
    );
  });

  it("pairs every user-select: none declaration with -webkit-user-select: none across src/styles", () => {
    const missing: string[] = [];
    for (const file of collectCssFiles(STYLES_DIR)) {
      const text = readFileSync(file, "utf8");
      for (const match of text.matchAll(/\{[^{}]*\}/g)) {
        const block = match[0];
        if (
          /\buser-select:\s*none\s*;/.test(block) &&
          !/-webkit-user-select:\s*none\s*;/.test(block)
        ) {
          missing.push(`${file.slice(STYLES_DIR.length + 1)}: ${block.trim().slice(0, 80)}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("renders mobile glass toasts on an adaptive Liquid Glass surface with a concentric action pill", () => {
    const shellCss = readStyle("surfaces-shell.css");
    expect(shellCss).not.toContain("--st-mobile-surface-bg: var(--st-foreground);");

    const mobileCss = readStyle("mobile.css");
    const mobileGlassIdx = mobileCss.indexOf(
      '[data-platform="mobile"] .st-toast-inverted.st-mobile-glass {',
    );
    expect(mobileGlassIdx).toBeGreaterThan(-1);
    const mobileGlassBlock = mobileCss.slice(
      mobileGlassIdx,
      mobileCss.indexOf("}", mobileGlassIdx) + 1,
    );
    expect(mobileGlassBlock).toContain(
      "--st-mobile-surface-bg: var(--st-mobile-surface-panel-bg, var(--st-mobile-glass-solid));",
    );
    expect(mobileGlassBlock).toContain("overflow: visible;");
    expect(mobileGlassBlock).toContain("color: var(--st-foreground);");
    expect(mobileGlassBlock).not.toContain("--st-mobile-surface-bg: var(--st-foreground);");

    const actionIdx = mobileCss.indexOf(
      '[data-platform="mobile"] .st-toast-inverted.st-mobile-glass .st-toast-inverted-action {',
    );
    expect(actionIdx).toBeGreaterThan(-1);
    const actionBlock = mobileCss.slice(actionIdx, mobileCss.indexOf("}", actionIdx) + 1);
    expect(actionBlock).toContain("height: 2.125rem;");
    expect(actionBlock).toContain("background: var(--st-accent-bg);");
    expect(actionBlock).toContain("color: var(--st-accent-text);");

    const hitAreaIdx = mobileCss.indexOf(".st-toast-inverted-action::after {");
    expect(hitAreaIdx).toBeGreaterThan(-1);
    const hitAreaBlock = mobileCss.slice(hitAreaIdx, mobileCss.indexOf("}", hitAreaIdx) + 1);
    expect(hitAreaBlock).toContain("inset: -0.3125rem;");
  });

  it("keeps stretched row triggers position: static so ::after spans the row under coarse pointers", () => {
    const mobileCss = readStyle("mobile.css");
    const mobileTriggerIdx = mobileCss.indexOf(".st-mobile-list-row-trigger {");
    expect(mobileTriggerIdx).toBeGreaterThan(-1);
    const mobileTriggerBlock = mobileCss.slice(
      mobileTriggerIdx,
      mobileCss.indexOf("}", mobileTriggerIdx) + 1,
    );
    expect(mobileTriggerBlock).toContain("position: static;");
    const mobileAfterIdx = mobileCss.indexOf(".st-mobile-list-row-trigger::after {");
    expect(mobileAfterIdx).toBeGreaterThan(-1);
    const mobileAfterBlock = mobileCss.slice(
      mobileAfterIdx,
      mobileCss.indexOf("}", mobileAfterIdx) + 1,
    );
    expect(mobileAfterBlock).toContain("position: absolute;");
    expect(mobileAfterBlock).toContain("inset: 0;");

    const cardsCss = readStyle("cards.css");
    const homeTriggerIdx = cardsCss.indexOf(".st-home-row-trigger {");
    expect(homeTriggerIdx).toBeGreaterThan(-1);
    const homeTriggerBlock = cardsCss.slice(
      homeTriggerIdx,
      cardsCss.indexOf("}", homeTriggerIdx) + 1,
    );
    expect(homeTriggerBlock).toContain("position: static;");
    const homeAfterIdx = cardsCss.indexOf(".st-home-row-trigger::after {");
    expect(homeAfterIdx).toBeGreaterThan(-1);
    const homeAfterBlock = cardsCss.slice(homeAfterIdx, cardsCss.indexOf("}", homeAfterIdx) + 1);
    expect(homeAfterBlock).toContain("position: absolute;");
    expect(homeAfterBlock).toContain("inset: 0;");
  });
});
