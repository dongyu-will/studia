import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type * as StudiaCore from "../src/index";

function collectLocalImports(entryFile: string, seen = new Set<string>()): string[] {
  const abs = resolve(entryFile);
  if (seen.has(abs) || !existsSync(abs)) return [];
  seen.add(abs);
  const src = readFileSync(abs, "utf8");
  const specifiers: string[] = [];
  for (const match of src.matchAll(
    /\b(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']/g,
  )) {
    const spec = match[1];
    specifiers.push(spec);
    if (spec.startsWith(".")) {
      const base = resolve(dirname(abs), spec);
      const candidates = [base, `${base}.ts`, `${base}.tsx`, resolve(base, "index.ts")];
      const next = candidates.find((c) => existsSync(c));
      if (next) {
        specifiers.push(...collectLocalImports(next, seen));
      }
    }
  }
  return specifiers;
}

const EXPECTED_CORE_EXPORTS = [
  "StudiaProvider",
  "useStudia",
  "Avatar",
  "AvatarImage",
  "AvatarFallback",
  "Button",
  "Command",
  "CommandDialog",
  "CommandInput",
  "CommandList",
  "CommandItem",
  "CopyButton",
  "copyTextToClipboard",
  "createCopyFlag",
  "createCopyKey",
  "createTransientTimer",
  "resolveCopyText",
  "Dialog",
  "DialogActionButton",
  "DialogCancelButton",
  "DialogCloseButton",
  "GroupPicker",
  "HoverCard",
  "HoverCardArrow",
  "HoverCardContent",
  "HoverCardTrigger",
  "Input",
  "LikeButton",
  "Menu",
  "Meter",
  "NavigationBar",
  "Popover",
  "RangeSelect",
  "SegmentedControl",
  "Select",
  "Sheet",
  "SplitPane",
  "SplitPanePanel",
  "SplitPaneHandle",
  "createSplitPaneController",
  "splitPaneStorageKey",
  "Slider",
  "HighlightedText",
  "RichInput",
  "parseRichQuery",
  "getActiveRichContext",
  "applyRichFieldSuggestion",
  "applyRichValueSuggestion",
  "filterRichFields",
  "filterRichOptions",
  "formatRichValue",
  "Switch",
  "TabBar",
  "AppToastHost",
  "Toast",
  "ToastAction",
  "ToastClose",
  "ToastDescription",
  "ToastProgress",
  "ToastRegion",
  "ToastTitle",
  "createToaster",
  "createToastFeedback",
  "resolveToastPlacement",
  "toast",
  "Toggle",
  "ToggleGroup",
  "ToggleIcon",
  "createToggleController",
  "createToggleGroupController",
  "Toolbar",
  "Tooltip",
  "HintTooltip",
  "nonButtonTooltipProps",
  "createDelegatedTooltip",
  "createSharedTooltip",
  "SharedTooltip",
  "SharedTooltipTrigger",
  "TruncatedTextTooltip",
  "ExpandableSearch",
  "FilterPopover",
  "filterBaselineOption",
  "resolveVisibleFilterSections",
  "createInlineEditableController",
  "InlineEditableText",
  "HeatmapGrid",
  "HeatmapRow",
  "HeatmapCell",
  "GraphCanvas",
  "SelectionFloatingToolbar",
  "createSelectionAnchor",
  "toSelectionVirtualAnchor",
  "clearBrowserSelection",
] as const;

type ExportKey = (typeof EXPECTED_CORE_EXPORTS)[number];
type _VerifyExportsExistInTypes = Pick<typeof StudiaCore, ExportKey>;
const _typeGuard: _VerifyExportsExistInTypes | null = null;
void _typeGuard;

const COMPONENT_MODULES = [
  "Avatar/Avatar.tsx",
  "Button/Button.tsx",
  "Command/Command.tsx",
  "CopyButton/CopyButton.tsx",
  "Dialog/Dialog.tsx",
  "Dialog/DialogParts.tsx",
  "ExpandableSearch/ExpandableSearch.tsx",
  "FilterPopover/FilterPopover.tsx",
  "GraphCanvas/GraphCanvas.tsx",
  "GroupPicker/GroupPicker.tsx",
  "HeatmapGrid/HeatmapGrid.tsx",
  "HighlightedText/HighlightedText.tsx",
  "HoverCard/HoverCard.tsx",
  "InlineEditableText/InlineEditableText.tsx",
  "Input/Input.tsx",
  "LikeButton/LikeButton.tsx",
  "Menu/Menu.tsx",
  "Meter/Meter.tsx",
  "NavigationBar/NavigationBar.tsx",
  "Popover/Popover.tsx",
  "RangeSelect/RangeSelect.tsx",
  "RichInput/RichInput.tsx",
  "SegmentedControl/SegmentedControl.tsx",
  "Select/Select.tsx",
  "SelectionFloatingToolbar/SelectionFloatingToolbar.tsx",
  "Sheet/Sheet.tsx",
  "SplitPane/SplitPane.tsx",
  "Slider/Slider.tsx",
  "Switch/Switch.tsx",
  "TabBar/TabBar.tsx",
  "Toast/Toast.tsx",
  "Toggle/Toggle.tsx",
  "Toolbar/Toolbar.tsx",
  "Tooltip/Tooltip.tsx",
] as const;

describe("studia-ui public core exports", () => {
  it("keeps all 34 component modules and barrel exports wired", () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const indexTs = readFileSync(resolve(rootDir, "src/index.ts"), "utf8");
    const componentsBarrel = readFileSync(resolve(rootDir, "src/components/index.ts"), "utf8");

    expect(indexTs).toContain('export * from "./components"');
    expect(indexTs).toContain('export * from "./provider"');
    expect(COMPONENT_MODULES).toHaveLength(34);

    for (const moduleRel of COMPONENT_MODULES) {
      expect(existsSync(resolve(rootDir, "src/components", moduleRel))).toBe(true);
      const importPath = `./${moduleRel.replace(/\.tsx$/, "")}`;
      expect(componentsBarrel).toContain(`from "${importPath}"`);
    }

    const providerTs = readFileSync(resolve(rootDir, "src/provider/StudiaProvider.tsx"), "utf8");
    const combined = `${componentsBarrel}\n${providerTs}`;
    for (const symbol of EXPECTED_CORE_EXPORTS) {
      expect(combined).toContain(symbol);
    }
  });

  it("exposes modular subpath exports whose files exist", () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const pkg = JSON.parse(readFileSync(resolve(rootDir, "package.json"), "utf8")) as {
      exports: Record<string, string | { types: string; default: string }>;
    };

    const requiredSubpaths = [
      ".",
      "./avatar",
      "./button",
      "./command",
      "./copy-button",
      "./copy-button/state",
      "./dialog-parts",
      "./group-picker",
      "./hover-card",
      "./like-button",
      "./range-select",
      "./sheet",
      "./split-pane",
      "./toast",
      "./toast/feedback",
      "./segmented-control",
      "./select",
      "./highlighted-text",
      "./rich-input",
      "./tooltip",
      "./expandable-search",
      "./filter-popover",
      "./inline-editable-text",
      "./heatmap-grid",
      "./graph-canvas",
      "./selection-floating-toolbar",
      "./scratchpad",
      "./scratchpad/core",
      "./cards",
      "./cards.css",
      "./shell.css",
      "./core.css",
      "./controls.css",
      "./sheet.css",
      "./materials.css",
      "./surfaces.css",
      "./surfaces-shell.css",
      "./surfaces-widgets.css",
      "./components/forms-basic.css",
      "./components/overlays-basic.css",
      "./components/surfaces-nav.css",
      "./components/disclosure-feedback.css",
      "./components/indicators.css",
      "./components/data-rich.css",
      "./ui-sdk.css",
      "./mobile.css",
      "./study",
      "./icons",
      "./icons.css",
      "./icons-base.css",
      "./icons-motion.css",
      "./mobile",
      "./shell",
      "./shell/shortcuts",
      "./media",
      "./file-dropzone",
      "./document-cropper",
      "./document-cropper/processor",
      "./virtual-list",
      "./optics",
      "./optics/math",
      "./provider",
      "./styles.css",
      "./tailwind.css",
      "./base.css",
      "./study.css",
      "./tokens.css",
      "./theme.css",
    ];

    for (const subpath of requiredSubpaths) {
      const target = pkg.exports[subpath];
      expect(target).toBeDefined();
      const targetPath = typeof target === "string" ? target : target.default;
      expect(existsSync(resolve(rootDir, targetPath))).toBe(true);
    }
  });

  it("keeps pure TS subpaths free of Solid JSX/UI runtime leaks and guards DOM helpers in Node", async () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const pureEntries = [
      "src/components/Toast/toastFeedback.ts",
      "src/optics/math.ts",
      "src/components/DocumentCropper/processor.ts",
      "src/components/Scratchpad/core.ts",
    ];

    for (const rel of pureEntries) {
      const deps = collectLocalImports(resolve(rootDir, rel));
      expect(deps, `${rel} must not depend on @ui-sdk/solid`).not.toEqual(
        expect.arrayContaining([expect.stringMatching(/^@ui-sdk\/solid(\/|$)/)]),
      );
      expect(deps, `${rel} must not depend on @solidjs/web`).not.toEqual(
        expect.arrayContaining([expect.stringMatching(/^@solidjs\/web(\/|$)/)]),
      );
      if (rel === "src/optics/math.ts") {
        expect(deps, `${rel} must not depend on solid-js`).not.toContain("solid-js");
      }
    }

    await expect(import("../src/components/Toast/toastFeedback")).resolves.toBeDefined();
    await expect(import("../src/optics/math")).resolves.toBeDefined();
    const cropper = await import("../src/components/DocumentCropper/processor");
    const scratchpad = await import("../src/components/Scratchpad/core");

    await expect(cropper.loadImageFromBlob(new Blob())).rejects.toThrow(
      /requires a browser environment/,
    );
    await expect(
      cropper.exportProcessedCanvasBlob(
        {} as HTMLCanvasElement,
        { preset: "original", strength: 50, removeColorInk: false },
        [],
      ),
    ).rejects.toThrow(/requires a browser environment/);
    expect(() =>
      scratchpad.renderScratchpadCanvasWithBounds({
        strokes: [],
        width: 100,
        height: 100,
        paper: "blank",
        theme: "light",
      }),
    ).toThrow(/requires a browser environment/);
    expect(() =>
      scratchpad.exportScratchpadPng("out.png", {
        strokes: [],
        width: 100,
        height: 100,
        paper: "blank",
        theme: "light",
      }),
    ).toThrow(/requires a browser environment/);
  });
});
