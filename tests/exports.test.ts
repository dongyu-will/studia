import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type * as StudiaCore from "../src/index";

const EXPECTED_CORE_EXPORTS = [
  "StudiaProvider",
  "useStudia",
  "Button",
  "CopyButton",
  "copyTextToClipboard",
  "resolveCopyText",
  "Dialog",
  "Input",
  "Menu",
  "Meter",
  "NavigationBar",
  "Popover",
  "SegmentedControl",
  "Select",
  "Sheet",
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
  "Toast",
  "ToastAction",
  "ToastClose",
  "ToastDescription",
  "ToastProgress",
  "ToastRegion",
  "ToastTitle",
  "createToaster",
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
  "createSharedTooltip",
  "SharedTooltip",
  "SharedTooltipTrigger",
  "TruncatedTextTooltip",
  "ExpandableSearch",
  "FilterPopover",
  "filterBaselineOption",
  "resolveVisibleFilterSections",
  "InlineEditableText",
  "HeatmapGrid",
  "HeatmapCell",
  "TransferBoard",
  "TransferBoardList",
  "TransferBoardItem",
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
  "Button/Button.tsx",
  "CopyButton/CopyButton.tsx",
  "Dialog/Dialog.tsx",
  "ExpandableSearch/ExpandableSearch.tsx",
  "FilterPopover/FilterPopover.tsx",
  "GraphCanvas/GraphCanvas.tsx",
  "HeatmapGrid/HeatmapGrid.tsx",
  "HighlightedText/HighlightedText.tsx",
  "InlineEditableText/InlineEditableText.tsx",
  "Input/Input.tsx",
  "Menu/Menu.tsx",
  "Meter/Meter.tsx",
  "NavigationBar/NavigationBar.tsx",
  "Popover/Popover.tsx",
  "RichInput/RichInput.tsx",
  "SegmentedControl/SegmentedControl.tsx",
  "Select/Select.tsx",
  "SelectionFloatingToolbar/SelectionFloatingToolbar.tsx",
  "Sheet/Sheet.tsx",
  "Slider/Slider.tsx",
  "Switch/Switch.tsx",
  "TabBar/TabBar.tsx",
  "Toast/Toast.tsx",
  "Toggle/Toggle.tsx",
  "Toolbar/Toolbar.tsx",
  "Tooltip/Tooltip.tsx",
  "TransferBoard/TransferBoard.tsx",
] as const;

describe("studia-ui public core exports", () => {
  it("keeps all 27 component modules and barrel exports wired", () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const indexTs = readFileSync(resolve(rootDir, "src/index.ts"), "utf8");
    const componentsBarrel = readFileSync(resolve(rootDir, "src/components/index.ts"), "utf8");

    expect(indexTs).toContain('export * from "./components"');
    expect(indexTs).toContain('export * from "./provider"');
    expect(COMPONENT_MODULES).toHaveLength(27);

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
      "./button",
      "./copy-button",
      "./sheet",
      "./segmented-control",
      "./highlighted-text",
      "./rich-input",
      "./tooltip",
      "./expandable-search",
      "./filter-popover",
      "./inline-editable-text",
      "./heatmap-grid",
      "./transfer-board",
      "./graph-canvas",
      "./selection-floating-toolbar",
      "./cards",
      "./cards.css",
      "./core.css",
      "./surfaces.css",
      "./ui-sdk.css",
      "./mobile.css",
      "./study",
      "./icons",
      "./icons.css",
      "./mobile",
      "./shell",
      "./media",
      "./document-cropper",
      "./document-cropper/processor",
      "./virtual-list",
      "./optics",
      "./optics/math",
      "./provider",
      "./styles.css",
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
});
