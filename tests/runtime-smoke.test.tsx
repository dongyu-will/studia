import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import * as StudiaCards from "../src/cards/index";
import * as StudiaCore from "../src/index";
import * as StudiaOptics from "../src/optics/index";
import * as StudiaProviderEntry from "../src/provider/index";
import * as StudiaStudy from "../src/study/index";

const ROOT_DIR = resolve(import.meta.dirname, "..");

function collectTsxFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectTsxFiles(full, out);
    else if (entry.isFile() && entry.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

function findOpeningTagByTestId(html: string, testId: string): string {
  const escaped = testId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`<[^>]*data-testid="${escaped}"[^>]*>`).exec(html);
  expect(match, `expected opening tag with data-testid="${testId}"`).not.toBeNull();
  return match![0];
}

function expectPortalScopeTag(tag: string, label: string) {
  expect(tag, `${label} missing data-studia-root`).toMatch(/\bdata-studia-root(?:="")?(?=[\s>])/);
  expect(tag, `${label} missing data-transparent="true"`).toContain('data-transparent="true"');
  expect(tag, `${label} wrong data-platform`).toContain('data-platform="mobile"');
  expect(tag, `${label} wrong data-theme`).toContain('data-theme="dark"');
  expect(tag, `${label} wrong data-material`).toContain('data-material="glass"');
  expect(tag, `${label} wrong data-accent`).toContain('data-accent="amber"');
  expect(tag, `${label} wrong data-optics`).toContain('data-optics="off"');
}

describe("runtime barrel entrypoint smoke tests", () => {
  it("loads core, study, optics, and provider entrypoints at runtime with expected exports", () => {
    expect(typeof StudiaCore.StudiaProvider).toBe("function");
    expect(typeof StudiaCore.useStudia).toBe("function");
    expect(typeof StudiaCore.Button).toBe("function");
    expect(typeof StudiaCore.Dialog).toBe("function");
    expect(typeof StudiaCore.DialogContent).toBe("function");
    expect(typeof StudiaCore.Popover).toBe("function");
    expect(typeof StudiaCore.PopoverContent).toBe("function");
    expect(typeof StudiaCore.Select).toBe("function");
    expect(typeof StudiaCore.Sheet).toBe("function");
    expect(typeof StudiaCore.ToastRegion).toBe("function");
    expect(typeof StudiaCore.TooltipContent).toBe("function");

    expect(typeof StudiaStudy.QuestionCard).toBe("function");
    expect(typeof StudiaStudy.OptionList).toBe("function");
    expect(typeof StudiaStudy.OptionItem).toBe("function");
    expect(typeof StudiaStudy.ReviewBar).toBe("function");
    expect(typeof StudiaStudy.resolveOptionStatus).toBe("function");
    expect(typeof StudiaStudy.getCachedOptionMinTwoColWidth).toBe("function");
    expect(typeof StudiaStudy.setCachedOptionMinTwoColWidth).toBe("function");
    expect(typeof StudiaStudy.clearOptionLayoutCache).toBe("function");
    expect(typeof StudiaStudy.estimateOptionTextWeight).toBe("function");
    expect(typeof StudiaStudy.estimateOptionFallbackMinTwoColPx).toBe("function");

    expect(Array.isArray(StudiaCards.CARD_GRID_SIZES)).toBe(true);
    expect(typeof StudiaCards.ProgressBreakdownCard).toBe("function");
    expect(typeof StudiaCards.MetricCard).toBe("function");
    expect(typeof StudiaCards.ActionListCard).toBe("function");
    expect(typeof StudiaCards.QuickSearchCard).toBe("function");
    expect(typeof StudiaCards.CalloutCard).toBe("function");
    expect(typeof StudiaCards.PomodoroCard).toBe("function");
    expect(typeof StudiaCards.PomodoroMiniRing).toBe("function");
    expect(typeof StudiaCards.PomodoroSidebarBar).toBe("function");
    expect(typeof StudiaCards.PomodoroHeaderControl).toBe("function");
    expect(typeof StudiaCards.ActivityHeatmapCard).toBe("function");
    expect(typeof StudiaCards.TrendCard).toBe("function");
    expect(typeof StudiaCards.QuickNoteCard).toBe("function");
    expect(typeof StudiaCards.ChecklistCard).toBe("function");
    expect(typeof StudiaCards.CardSettingsDialog).toBe("function");
    expect(typeof StudiaCards.CardSettingsField).toBe("function");
    expect(typeof StudiaCards.computeProgressSegments).toBe("function");
    expect(typeof StudiaCards.computeItemPercent).toBe("function");
    expect(typeof StudiaCards.computeCountdownDays).toBe("function");
    expect(typeof StudiaCards.computeHeatmapLevel).toBe("function");
    expect(typeof StudiaCards.buildActivityHeatmapMatrix).toBe("function");
    expect(typeof StudiaCards.computeTrendGeometry).toBe("function");
    expect(typeof StudiaCards.computeChecklistStats).toBe("function");
    expect(typeof StudiaCards.sliceActionListItems).toBe("function");
    expect(typeof StudiaCards.normalizeQuickSearchChip).toBe("function");

    expect(typeof StudiaOptics.evaluateOpticsSupport).toBe("function");
    expect(typeof StudiaOptics.computeLiquidGlassSample).toBe("function");
    expect(typeof StudiaOptics.liquidGlass).toBe("function");
    expect(typeof StudiaOptics.stepSpring).toBe("function");

    expect(typeof StudiaProviderEntry.StudiaProvider).toBe("function");
    expect(typeof StudiaProviderEntry.useStudia).toBe("function");
    expect(StudiaProviderEntry.StudiaProvider).toBe(StudiaCore.StudiaProvider);
    expect(StudiaProviderEntry.useStudia).toBe(StudiaCore.useStudia);
  });

  it("keeps class lists and selection semantics for custom host styles", () => {
    const { Button, Dialog, DialogContent, SegmentedOptions, Toast, ToastRegion, createToaster } =
      StudiaCore;
    const toaster = createToaster();
    const _invertedToastTypeCheck: Parameters<typeof Toast>[0] = { variant: "inverted" };
    void _invertedToastTypeCheck;
    const html = renderToString(() => (
      <>
        <Button
          aria-label="Add"
          variant="tinted"
          iconOnly
          size="xs"
          class={["host", { active: true }]}
          data-testid="action"
        >
          +
        </Button>
        <Button unstyled class="host-row" data-testid="row">
          Open
        </Button>
        <Dialog open>
          <DialogContent anchored data-testid="anchored-dialog">
            Dialog
          </DialogContent>
        </Dialog>
        <ToastRegion
          toaster={toaster}
          class="st-toast-region-floating"
          data-testid="floating-toast-region"
        >
          {() => <Toast variant="inverted">Saved</Toast>}
        </ToastRegion>
        <SegmentedOptions
          aria-label="Density"
          value="small"
          options={[
            { value: "small", label: "Small", count: 0 },
            { value: "large", label: "Large" },
          ]}
          onValueChange={() => {}}
        />
      </>
    ));
    const dialogTag = findOpeningTagByTestId(html, "anchored-dialog");
    expect(dialogTag).toContain("st-dialog-anchored");
    const toastRegionTag = findOpeningTagByTestId(html, "floating-toast-region");
    expect(toastRegionTag).toContain("st-toast-region-floating");
    const tag = findOpeningTagByTestId(html, "action");
    expect(tag).toContain('data-variant="tinted"');
    expect(tag).toContain('data-icon-only="true"');
    expect(tag).toContain('data-size="xs"');
    expect(tag).toContain("host active");
    expect(tag).toContain("st-button");
    const row = findOpeningTagByTestId(html, "row");
    expect(row).toContain('class="host-row"');
    expect(row).toContain('data-slot="button"');
    expect(html.match(/data-slot="segmented-control-indicator"/g)).toHaveLength(1);
    expect(html.match(/role="radio"/g)).toHaveLength(2);
    expect(html.match(/class="st-segmented-count"/g)).toHaveLength(1);
    expect(html).toMatch(/st-segmented-count">(?:<!--.*?-->)*0/);
    expect(html.match(/aria-checked="true"/g)).toHaveLength(1);
  });

  it("replaces iconOnly children with SpinnerIcon while loading, while preserving normal button children", () => {
    const { Button } = StudiaCore;
    const iconOnlyHtml = renderToString(() => (
      <Button iconOnly loading aria-label="Quick save">
        <span data-testid="icon-child">AI</span>
      </Button>
    ));
    expect(iconOnlyHtml).toContain("animate-spin");
    expect(iconOnlyHtml).not.toContain('data-testid="icon-child"');

    const regularHtml = renderToString(() => (
      <Button loading>
        <span data-testid="label-child">Save</span>
      </Button>
    ));
    expect(regularHtml).toContain("animate-spin");
    expect(regularHtml).toContain('data-testid="label-child"');

    const preservedIconOnlyHtml = renderToString(() => (
      <Button iconOnly loading loadingIndicator={null} aria-label="Quick save">
        <span data-testid="self-spin-icon">AI</span>
      </Button>
    ));
    expect(preservedIconOnlyHtml).not.toContain("animate-spin");
    expect(preservedIconOnlyHtml).toContain('data-testid="self-spin-icon"');
  });

  it.each([false, true])("keeps mobile navigation when revealed is %s", (revealed) => {
    const { StudiaProvider } = StudiaCore;
    const { ReviewBar } = StudiaStudy;
    const html = renderToString(() => (
      <StudiaProvider platform="mobile">
        <ReviewBar
          revealed={revealed}
          ratings={[{ value: "again", label: "Retry", hint: "10m" }]}
          selectedRating="again"
          revealLabel="Reveal"
          prevLabel="Previous"
          nextLabel="Next"
          canPrev={false}
          onPrev={() => {}}
          onNext={() => {}}
        />
      </StudiaProvider>
    ));
    expect(html).toMatch(/aria-label="Previous"[^>]*disabled|disabled[^>]*aria-label="Previous"/);
    expect(html).toContain('aria-label="Next"');
    expect(html).toContain(revealed ? "Retry" : "Reveal");
    expect(html).not.toContain(revealed ? "Reveal" : "Retry");
    if (revealed) expect(html).toContain('aria-pressed="true"');
  });

  it("supports auto columns on OptionList and suggested, blind, and completed states on ReviewBar", () => {
    const { StudiaProvider } = StudiaCore;
    const { OptionItem, OptionList, ReviewBar } = StudiaStudy;

    const optionAutoHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <OptionList columns="auto" value={["a"]}>
          <OptionItem value="a" label="A">
            Short A
          </OptionItem>
          <OptionItem value="b" label="B">
            Short B
          </OptionItem>
        </OptionList>
      </StudiaProvider>
    ));
    expect(optionAutoHtml).toContain('data-columns-mode="auto"');
    expect(optionAutoHtml).toContain('data-columns="1"');
    expect(optionAutoHtml).toContain('role="radiogroup"');
    expect(optionAutoHtml).toContain('role="radio"');
    expect(optionAutoHtml).toContain('data-slot="radio-group"');
    expect(optionAutoHtml).toContain('data-slot="radio"');

    const excludedHtml = renderToString(() => (
      <StudiaProvider platform="mobile">
        <OptionList compact eliminable defaultEliminatedValues={["b"]}>
          <OptionItem
            value="b"
            label="B"
            marker={<strong>II</strong>}
            statusLabels={{ eliminated: "Excluded" }}
          >
            Second choice
          </OptionItem>
        </OptionList>
      </StudiaProvider>
    ));
    expect(excludedHtml).toContain("data-eliminated");
    expect(excludedHtml).toContain("Excluded");
    expect(excludedHtml).toContain("<strong>II</strong>");

    const compactRevealedHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <OptionList compact mode="multiple" revealed value={["a", "b"]} correctValues={["a", "c"]}>
          <OptionItem value="a" label="A">
            Correct choice
          </OptionItem>
          <OptionItem value="b" label="B">
            Incorrect choice
          </OptionItem>
          <OptionItem value="c" label="C">
            Missed choice
          </OptionItem>
          <OptionItem value="d" label="D" marker={<strong>IV</strong>} status="correct">
            Custom marker correct
          </OptionItem>
          <OptionItem value="e" label="E" marker={<strong>V</strong>} status="incorrect">
            Custom marker incorrect
          </OptionItem>
        </OptionList>
      </StudiaProvider>
    ));
    expect(compactRevealedHtml).toContain("st-option-status-text");
    expect(compactRevealedHtml.match(/data-status-icon="check"/g)).toHaveLength(3);
    expect(compactRevealedHtml.match(/data-status-icon="cross"/g)).toHaveLength(2);
    expect(compactRevealedHtml).toContain(
      '<span aria-hidden="true" class="st-option-marker">A</span>',
    );
    expect(compactRevealedHtml).toContain(
      '<span aria-hidden="true" class="st-option-marker">B</span>',
    );
    expect(compactRevealedHtml).toContain(
      '<span aria-hidden="true" class="st-option-marker">C</span>',
    );
    expect(compactRevealedHtml).toContain("<strong>IV</strong>");
    expect(compactRevealedHtml).toContain("<strong>V</strong>");
    expect(compactRevealedHtml.match(/class="st-option-status-icon"/g)).toHaveLength(5);

    const optionMultiHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <OptionList mode="multiple" value={["a", "b"]}>
          <OptionItem value="a" label="A">
            Option A
          </OptionItem>
          <OptionItem value="b" label="B">
            Option B
          </OptionItem>
        </OptionList>
      </StudiaProvider>
    ));
    expect(optionMultiHtml).toContain('role="group"');
    expect(optionMultiHtml).toContain('role="checkbox"');
    expect(optionMultiHtml).toContain('data-slot="checkbox-group"');
    expect(optionMultiHtml).toContain('data-slot="checkbox"');

    const _optionClickCheck: Parameters<typeof OptionItem>[0]["onClick"] = (_event, details) => {
      void details.source;
    };
    void _optionClickCheck;

    const standaloneItemHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <OptionItem value="solo" label="A">
          Standalone
        </OptionItem>
      </StudiaProvider>
    ));
    expect(standaloneItemHtml).toContain('data-option-value="solo"');
    expect(standaloneItemHtml).toContain('role="radio"');
    expect(standaloneItemHtml).toContain("Standalone");

    const suggestedBlindHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <ReviewBar
          revealed
          blind
          selectedRating="again"
          suggestedRating="mastered"
          ratings={[
            { value: "again", label: "Again" },
            { value: "mastered", label: "Mastered" },
          ]}
        />
      </StudiaProvider>
    ));
    expect(suggestedBlindHtml).not.toContain('data-selected="true"');
    expect(suggestedBlindHtml).toContain('data-suggested="true"');

    const completedDesktopHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <ReviewBar
          revealed
          completed
          completedLabel="All done"
          completedActionLabel="Restart"
          ratings={[{ value: "again", label: "Again" }]}
        />
      </StudiaProvider>
    ));
    expect(completedDesktopHtml).toContain('data-completed="true"');
    expect(completedDesktopHtml).toContain("st-review-completed");
    expect(completedDesktopHtml).toContain("All done");
    expect(completedDesktopHtml).toContain("Restart");

    const completedMobileHtml = renderToString(() => (
      <StudiaProvider platform="mobile">
        <ReviewBar
          revealed
          completed
          completedLabel="All done"
          completedActionLabel="Finish"
          ratings={[{ value: "again", label: "Again" }]}
        />
      </StudiaProvider>
    ));
    expect(completedMobileHtml).toContain("st-review-mobile-completed");
    expect(completedMobileHtml).toContain("All done");
    expect(completedMobileHtml).toContain("Finish");
  });

  it("only sizes bottom sheets using the expandable preset and leaves host themes alone", () => {
    const { Sheet, SheetContent } = StudiaCore;
    const render = (side: "bottom" | "right", points?: number[]) =>
      findOpeningTagByTestId(
        renderToString(() => (
          <Sheet open side={side} expandable snapPoints={points}>
            <SheetContent data-testid="content" aria-label="Inspector">
              Inspector
            </SheetContent>
          </Sheet>
        )),
        "content",
      );
    expect(render("bottom")).toContain("data-st-expandable");
    expect(render("bottom")).not.toContain("data-theme=");
    expect(render("right")).not.toContain("data-st-expandable");
    expect(render("bottom", [0.3, 0.7])).not.toContain("data-st-expandable");
  });

  it("defaults to solid surfaces and preserves explicit glass requests", () => {
    const { StudiaProvider } = StudiaCore;
    const html = renderToString(() => <StudiaProvider />);
    expect(html).toContain('data-material="solid"');
    expect(html).toContain('data-optics="off"');
    expect(renderToString(() => <StudiaProvider material="glass" />)).toContain(
      'data-material="glass"',
    );
    expect(StudiaCore).not.toHaveProperty("QuestionCard");
    expect(StudiaCore).not.toHaveProperty("AiIcon");
    expect(StudiaCore).not.toHaveProperty("HomeIcon");
    expect(StudiaCore).not.toHaveProperty("ProgressBreakdownCard");
    expect(StudiaCore).not.toHaveProperty("MetricCard");
    expect(StudiaCore).not.toHaveProperty("ActionListCard");
    expect(StudiaCore).not.toHaveProperty("QuickSearchCard");
    expect(StudiaCore).not.toHaveProperty("CalloutCard");
    expect(StudiaCore).not.toHaveProperty("ScratchpadSurface");
    expect(StudiaCore).not.toHaveProperty("TransferBoard");
  });

  it("renders StudiaProvider, every portaled overlay part, and study components with consistent scope attrs", () => {
    const {
      Button,
      Dialog,
      DialogBackdrop,
      DialogContent,
      Menu,
      MenuContent,
      MenuSub,
      MenuSubContent,
      Popover,
      PopoverContent,
      Select,
      SelectContent,
      Sheet,
      SheetBackdrop,
      SheetContent,
      StudiaProvider,
      ToastRegion,
      Tooltip,
      TooltipContent,
      useStudia,
    } = StudiaCore;
    const { OptionItem, OptionList, QuestionCard, QuestionCardStem } = StudiaStudy;

    let fallbackScope: StudiaProviderEntry.StudiaScopeAttrs | undefined;

    function FallbackProbe() {
      const studia = useStudia();
      fallbackScope = studia.scopeAttrs();
      return <div data-testid="fallback-probe" {...studia.scopeAttrs()} />;
    }

    const fallbackHtml = renderToString(() => <FallbackProbe />);
    expect(fallbackScope).toEqual({
      "data-studia-root": "",
      "data-transparent": "true",
      "data-platform": "desktop",
      "data-theme": "light",
      "data-material": "solid",
      "data-accent": "blue",
      "data-optics": "off",
    });
    const fallbackTag = findOpeningTagByTestId(fallbackHtml, "fallback-probe");
    expect(fallbackTag).toMatch(/\bdata-studia-root(?:="")?(?=[\s>])/);
    expect(fallbackTag).toContain('data-transparent="true"');

    const html = renderToString(() => (
      <StudiaProvider platform="mobile" appearance="dark" material="glass" accent="amber">
        <Button variant="primary">Submit</Button>
        <Dialog open>
          <DialogBackdrop data-testid="dialog-backdrop" />
          <DialogContent data-testid="dialog-content">Modal</DialogContent>
        </Dialog>
        <Menu open>
          <MenuContent data-testid="menu-content">
            <MenuSub open>
              <MenuSubContent data-testid="menu-sub-content">Submenu</MenuSubContent>
            </MenuSub>
          </MenuContent>
        </Menu>
        <Popover open>
          <PopoverContent data-testid="popover-content">Details</PopoverContent>
        </Popover>
        <Select open>
          <SelectContent data-testid="select-content">Choices</SelectContent>
        </Select>
        <Sheet open>
          <SheetBackdrop data-testid="sheet-backdrop" />
          <SheetContent data-testid="sheet-content" data-platform="desktop">
            Sheet body
          </SheetContent>
        </Sheet>
        <ToastRegion data-testid="toast-region" />
        <Tooltip open>
          <TooltipContent data-testid="tooltip-content">Tip</TooltipContent>
        </Tooltip>
        <QuestionCard>
          <QuestionCardStem>Which option is correct?</QuestionCardStem>
          <OptionList>
            <OptionItem value="a" label="A">
              Choice A
            </OptionItem>
          </OptionList>
        </QuestionCard>
      </StudiaProvider>
    ));

    const renderedOverlayTestIds = [
      "dialog-backdrop",
      "dialog-content",
      "menu-content",
      "menu-sub-content",
      "popover-content",
      "select-content",
      "sheet-backdrop",
      "sheet-content",
      "toast-region",
      "tooltip-content",
    ] as const;

    for (const testId of renderedOverlayTestIds) {
      expectPortalScopeTag(findOpeningTagByTestId(html, testId), testId);
    }

    // Provider scope wins over a conflicting forwarded data-platform on SheetContent.
    const sheetTag = findOpeningTagByTestId(html, "sheet-content");
    expect(sheetTag).toContain('data-side="bottom"');
    expect(sheetTag).toContain('data-platform="mobile"');
    expect(sheetTag).not.toContain('data-platform="desktop"');

    expect(html).toContain("Submit");
    expect(html).toContain("Which option is correct?");
  });
});

describe("portal scope forwarding & packaging invariants", () => {
  it("forbids hand-rolled portal scope attributes across src/components", () => {
    const componentsDir = resolve(ROOT_DIR, "src/components");
    const handRolledPattern = /\bdata-(?:studia-root|platform|theme|material|accent|optics)=/;

    for (const file of collectTsxFiles(componentsDir)) {
      const source = readFileSync(file, "utf8");
      expect(source, `${file} must not hand-roll portal scope attributes`).not.toMatch(
        handRolledPattern,
      );
    }
  });

  it("covers [data-material='glass'] in tokens.css fallback and contrast media blocks", () => {
    const tokensCss = readFileSync(resolve(ROOT_DIR, "src/styles/tokens.css"), "utf8");
    const glassSelectorMatches = tokensCss.match(/\[data-material="glass"\]/g) ?? [];
    expect(glassSelectorMatches.length).toBeGreaterThanOrEqual(3);
  });

  it("keeps package.json files allowlist and vite.config.ts subpath aliases aligned", async () => {
    const pkg = JSON.parse(readFileSync(resolve(ROOT_DIR, "package.json"), "utf8")) as {
      files?: string[];
    };
    expect(pkg.files).toEqual(expect.arrayContaining(["src", "README.md", "LICENSE"]));
    expect(pkg.files).not.toContain("playground");
    expect(pkg.files).not.toContain("tests");
    expect(pkg.files).not.toContain("scripts");

    const { default: viteConfig } = await import("../vite.config");
    const aliases = Array.isArray(viteConfig.resolve?.alias) ? viteConfig.resolve.alias : [];
    const resolveAlias = (specifier: string) => {
      for (const entry of aliases) {
        if (entry.find instanceof RegExp && entry.find.test(specifier)) {
          return specifier.replace(entry.find, entry.replacement);
        }
      }
      return undefined;
    };

    expect(resolveAlias("studia-ui/study")).toBe(resolve(ROOT_DIR, "src/study/index.ts"));
    expect(resolveAlias("studia-ui/cards")).toBe(resolve(ROOT_DIR, "src/cards/index.ts"));
    expect(resolveAlias("studia-ui/icons")).toBe(resolve(ROOT_DIR, "src/icons/index.ts"));
    expect(resolveAlias("studia-ui/optics")).toBe(resolve(ROOT_DIR, "src/optics/index.ts"));
    expect(resolveAlias("studia-ui/optics/math")).toBe(resolve(ROOT_DIR, "src/optics/math.ts"));
    expect(resolveAlias("studia-ui/provider")).toBe(resolve(ROOT_DIR, "src/provider/index.ts"));
  });
});
