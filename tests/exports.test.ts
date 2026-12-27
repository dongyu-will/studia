import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type * as StudiaAvatar from "../src/components/Avatar/Avatar";
import type * as StudiaCommand from "../src/components/Command/Command";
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
  "AvatarPresetPicker",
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

type AssertEqual<T, U> =
  (<G>() => G extends T ? 1 : 2) extends <G>() => G extends U ? 1 : 2 ? true : never;

const _propTypeChecks: [
  AssertEqual<StudiaCore.AvatarFallbackProps, Parameters<typeof StudiaCore.AvatarFallback>[0]>,
  AssertEqual<StudiaCore.StudiaAvatarFallbackProps, StudiaCore.AvatarFallbackProps>,
  AssertEqual<StudiaAvatar.AvatarFallbackProps, Parameters<typeof StudiaAvatar.AvatarFallback>[0]>,
  AssertEqual<StudiaAvatar.StudiaAvatarFallbackProps, StudiaAvatar.AvatarFallbackProps>,
  AssertEqual<StudiaCore.CommandProps, Parameters<typeof StudiaCore.Command>[0]>,
  AssertEqual<StudiaCore.StudiaCommandProps, StudiaCore.CommandProps>,
  AssertEqual<StudiaCommand.CommandProps, Parameters<typeof StudiaCommand.Command>[0]>,
  AssertEqual<StudiaCommand.StudiaCommandProps, StudiaCommand.CommandProps>,
] = [true, true, true, true, true, true, true, true];
void _propTypeChecks;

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
  it("keeps all 33 component modules and barrel exports wired", () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const indexTs = readFileSync(resolve(rootDir, "src/index.ts"), "utf8");
    const componentsBarrel = readFileSync(resolve(rootDir, "src/components/index.ts"), "utf8");

    expect(indexTs).toContain('export * from "./components"');
    expect(indexTs).toContain('export * from "./provider"');
    expect(COMPONENT_MODULES).toHaveLength(33);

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

  it("exposes modular subpath exports, aligns peerDependencies, and dynamically imports every JS/TS subpath", async () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const pkg = JSON.parse(readFileSync(resolve(rootDir, "package.json"), "utf8")) as {
      exports: Record<string, string | { types: string; default: string }>;
      peerDependencies: Record<string, string>;
    };

    expect(pkg.peerDependencies.tailwindcss).toBe("^4.0.0");
    expect(pkg.peerDependencies["@ui-sdk/core"]).toBe(">=0.1.0-beta.26");
    expect(pkg.peerDependencies["@ui-sdk/solid"]).toBe(">=0.1.0-beta.26");

    const requiredSubpaths = [
      ".",
      "./avatar",
      "./button",
      "./command",
      "./copy-button",
      "./copy-button/state",
      "./dialog",
      "./dialog-parts",
      "./group-picker",
      "./hover-card",
      "./input",
      "./like-button",
      "./menu",
      "./meter",
      "./navigation-bar",
      "./popover",
      "./range-select",
      "./sheet",
      "./slider",
      "./split-pane",
      "./switch",
      "./tab-bar",
      "./toast",
      "./toast/feedback",
      "./toggle",
      "./toolbar",
      "./segmented-control",
      "./select",
      "./highlighted-text",
      "./tooltip",
      "./expandable-search",
      "./filter-popover",
      "./inline-editable-text",
      "./heatmap-grid",
      "./graph-canvas",
      "./selection-floating-toolbar",
      "./scratchpad",
      "./scratchpad/core",
      "./handwriting",
      "./handwriting/core",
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
      "./ui-sdk.css",
      "./mobile.css",
      "./study",
      "./icons",
      "./icons/kubai",
      "./icons/kubai/core",
      "./icons.css",
      "./icons-base.css",
      "./icons-motion.css",
      "./mobile",
      "./shell",
      "./shell/boot",
      "./shell/overlay-boundary",
      "./shell/scroll-activity",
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
      expect(pkg.exports[subpath], `Missing export ${subpath}`).toBeDefined();
    }

    const expectedSymbols: Record<string, string[]> = {
      ".": ["StudiaProvider", "useStudia", "Button", "Dialog"],
      "./dialog": ["Dialog"],
      "./input": ["Input"],
      "./menu": ["Menu"],
      "./meter": ["Meter"],
      "./navigation-bar": ["NavigationBar"],
      "./popover": ["Popover"],
      "./slider": ["Slider"],
      "./switch": ["Switch"],
      "./tab-bar": ["TabBar"],
      "./toggle": ["Toggle", "ToggleGroup"],
      "./toolbar": ["Toolbar"],
      "./provider": ["StudiaProvider", "useStudia", "useOptionalStudia"],
      "./shell": [
        "AppBootScreen",
        "CreditsBalanceCard",
        "CreditsDialogShell",
        "CreditsLedgerSection",
        "CreditsPackGrid",
        "CreditsPaymentPanel",
        "OverlayBoundary",
        "StageToolbar",
        "ToolbarIconButton",
        "SplitPrimaryAction",
        "initAutoHideScrollbars",
        "createBootShellController",
        "handleOverlayBoundaryError",
      ],
      "./shell/boot": ["createBootShellController"],
      "./shell/overlay-boundary": ["handleOverlayBoundaryError", "formatOverlayErrorTitle"],
      "./shell/scroll-activity": [
        "initAutoHideScrollbars",
        "AUTO_HIDE_SCROLLBAR_ATTR",
        "AUTO_HIDE_SCROLLBAR_ROOT_ATTR",
        "AUTO_HIDE_SCROLLBAR_WIDTH_VAR",
      ],
      "./media": ["ImageUploadTrigger", "ImageUploadPickerButton"],
      "./file-dropzone": ["ImageUploadTrigger", "ImageUploadPickerButton"],
      "./study": [
        "AttemptBarcode",
        "InlineTimerControl",
        "createAdaptiveOptionColumns",
        "createOptionEliminateGesture",
      ],
      "./handwriting": [
        "HandwritingDocument",
        "extractInkFeatures",
        "splitInkIntoLines",
        "chooseDualRecognitionResult",
        "splitPastedMathLines",
        "remapQueuedCursorTarget",
      ],
      "./handwriting/core": [
        "extractInkFeatures",
        "splitInkIntoLines",
        "parsePpocrDict",
        "rasterizeStrokesForPpocr",
        "decodePpocrCtc",
        "analyzeStrokeGeometry",
        "chooseDualRecognitionResult",
        "shouldUseDisplayMath",
        "wrapInlineMathInZhText",
        "spliceInlineRecognition",
        "splitPastedMathLines",
        "remapQueuedCursorTarget",
      ],
      "./icons/kubai": ["KubaiIcon", "createKubaiIcon", "line", "animate"],
      "./icons/kubai/core": ["line", "lineMarkup", "lineStill", "animate", "parseSvgFragment"],
      "./optics": ["liquidGlass", "detectSvgBackdropSupport", "evaluateOpticsSupport"],
      "./optics/math": [
        "computeLiquidGlassSample",
        "detectSvgBackdropSupport",
        "evaluateOpticsSupport",
      ],
    };

    for (const [subpath, target] of Object.entries(pkg.exports)) {
      const targetPath = typeof target === "string" ? target : target.default;
      const absPath = resolve(rootDir, targetPath);
      expect(existsSync(absPath), `Missing target for ${subpath}: ${targetPath}`).toBe(true);

      if (subpath.endsWith(".css")) {
        continue;
      }

      const mod = (await import(absPath)) as Record<string, unknown>;
      expect(Object.keys(mod).length, `${subpath} should export runtime symbols`).toBeGreaterThan(
        0,
      );

      for (const symbol of expectedSymbols[subpath] ?? []) {
        expect(mod, `${subpath} missing export ${symbol}`).toHaveProperty(symbol);
      }
    }
  });

  it("keeps src/provider free of imports from src/optics and resolves Vite aliases accurately", async () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const providerDeps = collectLocalImports(resolve(rootDir, "src/provider/index.ts"));
    expect(providerDeps).not.toEqual(
      expect.arrayContaining([expect.stringMatching(/(?:^|\/)optics(?:\/|$)/)]),
    );

    const { default: viteConfig } = await import("../vite.config");
    const aliases = Array.isArray(viteConfig.resolve?.alias) ? viteConfig.resolve.alias : [];
    const resolveSpecifier = (specifier: string) => {
      for (const entry of aliases) {
        if (entry.find instanceof RegExp) {
          if (entry.find.test(specifier)) {
            return specifier.replace(entry.find, entry.replacement);
          }
        } else if (specifier === entry.find || specifier.startsWith(`${entry.find}/`)) {
          return specifier.replace(entry.find, entry.replacement);
        }
      }
      return undefined;
    };

    expect(resolveSpecifier("studia-ui/optics/math")).toBe(resolve(rootDir, "src/optics/math.ts"));
    expect(resolveSpecifier("studia-ui/optics")).toBe(resolve(rootDir, "src/optics/index.ts"));
    expect(resolveSpecifier("studia-ui/provider")).toBe(resolve(rootDir, "src/provider/index.ts"));
    expect(resolveSpecifier("studia-ui/dialog")).toBe(
      resolve(rootDir, "src/components/Dialog/Dialog.tsx"),
    );
    expect(resolveSpecifier("studia-ui")).toBe(resolve(rootDir, "src/index.ts"));
  });

  it("keeps pure TS subpaths free of Solid JSX/UI runtime leaks and guards DOM helpers in Node", async () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const pureEntries = [
      "src/components/Shell/bootShellState.ts",
      "src/components/Shell/overlayBoundaryHelpers.ts",
      "src/components/Shell/scrollActivity.ts",
      "src/components/Toast/toastFeedback.ts",
      "src/icons/kubai/core/index.ts",
      "src/optics/math.ts",
      "src/components/DocumentCropper/processor.ts",
      "src/components/Scratchpad/core.ts",
      "src/components/Handwriting/core.ts",
    ];

    for (const rel of pureEntries) {
      const deps = collectLocalImports(resolve(rootDir, rel));
      expect(deps, `${rel} must not depend on @ui-sdk/solid`).not.toEqual(
        expect.arrayContaining([expect.stringMatching(/^@ui-sdk\/solid(\/|$)/)]),
      );
      expect(deps, `${rel} must not depend on @solidjs/web`).not.toEqual(
        expect.arrayContaining([expect.stringMatching(/^@solidjs\/web(\/|$)/)]),
      );
      if (
        rel === "src/icons/kubai/core/index.ts" ||
        rel === "src/optics/math.ts" ||
        rel === "src/components/Shell/scrollActivity.ts" ||
        rel === "src/components/Shell/overlayBoundaryHelpers.ts" ||
        rel === "src/components/Handwriting/core.ts"
      ) {
        expect(deps, `${rel} must not depend on solid-js`).not.toContain("solid-js");
      }
    }

    await expect(import("../src/components/Shell/bootShellState")).resolves.toBeDefined();
    await expect(import("../src/components/Shell/overlayBoundaryHelpers")).resolves.toBeDefined();
    await expect(import("../src/components/Shell/scrollActivity")).resolves.toBeDefined();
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
