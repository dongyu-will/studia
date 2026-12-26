import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  clearBrowserSelection,
  CommandDialog,
  CommandEmpty,
  CommandItem,
  CommandList,
  computeRectsBounds,
  CopyButton,
  createInlineEditableController,
  createSharedTooltip,
  ExpandableSearch,
  filterBaselineOption,
  FilterPopover,
  GraphCanvas,
  HeatmapCell,
  HeatmapGrid,
  HeatmapRow,
  HintTooltip,
  InlineEditableText,
  nonButtonTooltipProps,
  Popover,
  PopoverContent,
  resolveReadableFitPlan,
  resolveVisibleFilterSections,
  SelectionFloatingToolbar,
  SharedTooltip,
  SharedTooltipTrigger,
  StudiaProvider,
  Tooltip,
  TooltipContent,
  toSelectionVirtualAnchor,
  TruncatedTextTooltip,
  type FilterSection,
} from "../src/index";

function renderInProvider(ui: () => ReturnType<typeof StudiaProvider>) {
  return renderToString(() => <StudiaProvider>{ui()}</StudiaProvider>).replace(/<!--.*?-->/g, "");
}

describe("extracted primitives pure logic & SSR", () => {
  it("resolves visible filter and sort sections deterministically", () => {
    const noop = () => {};
    const sections: FilterSection[] = [
      {
        id: "empty-counts",
        label: "Empty",
        value: "all",
        defaultValue: "all",
        onChange: noop,
        options: [
          { value: "all", label: "All", count: 4 },
          { value: "none", label: "None", count: 0 },
        ],
      },
      {
        id: "redundant-single",
        label: "Redundant",
        value: "all",
        defaultValue: "all",
        onChange: noop,
        options: [
          { value: "all", label: "All", count: 5 },
          { value: "only", label: "Only", count: 5 },
        ],
      },
      {
        id: "active-even-zero",
        label: "Status",
        value: "due",
        defaultValue: "all",
        onChange: noop,
        options: [
          { value: "all", label: "All", count: 5 },
          { value: "due", label: "Due", count: 0 },
        ],
      },
      {
        id: "single-sort",
        label: "Sort",
        kind: "sort",
        value: "recent",
        defaultValue: "recent",
        onChange: noop,
        options: [{ value: "recent", label: "Recent" }],
      },
      {
        id: "multi-sort",
        label: "Sort",
        kind: "sort",
        value: "recent",
        defaultValue: "recent",
        onChange: noop,
        options: [
          { value: "recent", label: "Recent" },
          { value: "alpha", label: "A–Z" },
        ],
      },
    ];

    const visible = resolveVisibleFilterSections(sections);
    expect(visible.map((s) => s.id)).toEqual(["active-even-zero", "multi-sort"]);
    expect(visible[0]?.options.map((o) => o.value)).toEqual(["all", "due"]);
  });

  it("resolves visible multi-select filter sections deterministically", () => {
    const noop = () => {};
    const sections: FilterSection[] = [
      {
        id: "multi-empty",
        label: "Multi empty",
        multiple: true,
        value: [],
        onChange: noop,
        options: [filterBaselineOption(4), { value: "none", label: "None", count: 0 }],
      },
      {
        id: "multi-redundant",
        label: "Multi redundant",
        multiple: true,
        value: [],
        onChange: noop,
        options: [filterBaselineOption(5), { value: "only", label: "Only", count: 5 }],
      },
      {
        id: "multi-baseline-only",
        label: "Multi baseline only",
        multiple: true,
        value: ["all", "all"],
        onChange: noop,
        options: [filterBaselineOption(5), { value: "only", label: "Only", count: 5 }],
      },
      {
        id: "multi-active-zero",
        label: "Multi active zero",
        multiple: true,
        value: ["ghost", "ghost", "all"],
        onChange: noop,
        options: [
          filterBaselineOption(5),
          { value: "ghost", label: "Ghost", count: 0 },
          { value: "zero", label: "Zero", count: 0 },
          { value: "ok", label: "OK", count: 2 },
        ],
      },
      {
        id: "multi-normal",
        label: "Multi normal",
        multiple: true,
        value: [],
        onChange: noop,
        options: [
          filterBaselineOption(10),
          { value: "a", label: "A", count: 4 },
          { value: "b", label: "B", count: 0 },
          { value: "c", label: "C", count: 6 },
        ],
      },
    ];

    const visible = resolveVisibleFilterSections(sections);
    expect(visible.map((s) => s.id)).toEqual(["multi-active-zero", "multi-normal"]);
    expect(visible[0]?.options.map((o) => o.value)).toEqual(["all", "ghost", "ok"]);
    expect(visible[1]?.options.map((o) => o.value)).toEqual(["all", "a", "c"]);
  });

  it("builds virtual selection anchors and strips button-only tooltip props", () => {
    const anchor = toSelectionVirtualAnchor({ x: 12, y: 24, width: 80, height: 18 });
    expect("getBoundingClientRect" in anchor).toBe(true);
    if ("getBoundingClientRect" in anchor) {
      const rect = anchor.getBoundingClientRect() as DOMRect;
      expect(rect.left).toBe(12);
      expect(rect.top).toBe(24);
      expect(rect.right).toBe(92);
      expect(rect.bottom).toBe(42);
      expect(rect.width).toBe(80);
      expect(rect.height).toBe(18);
    }

    const stripped = nonButtonTooltipProps({
      type: "button",
      "data-slot": "tooltip-trigger",
      "aria-describedby": "tip-1",
      tabIndex: 0,
    });
    expect(stripped).toEqual({ "aria-describedby": "tip-1", tabIndex: 0 });
    expect(() => clearBrowserSelection()).not.toThrow();
  });

  it("renders HintTooltip, SharedTooltip, and TruncatedTextTooltip", () => {
    const html = renderInProvider(() => {
      const controller = createSharedTooltip();
      return (
        <>
          <HintTooltip
            label="Save note"
            shortcut="⌘S"
            render={(tp) => (
              <button {...tp} type="button">
                Save
              </button>
            )}
          />
          <SharedTooltip controller={controller} />
          <SharedTooltipTrigger
            controller={controller}
            label="Copy link"
            shortcuts={["⌘C", "Y"]}
            render={(tp) => (
              <button {...tp} type="button">
                Copy
              </button>
            )}
          />
          <TruncatedTextTooltip label="Long truncated title" as="h1" class="truncate">
            Long truncated title
          </TruncatedTextTooltip>
        </>
      );
    });

    expect(html).toContain(">Save</button>");
    expect(html).toContain(">Copy</button>");
    expect(html).toContain("<h1");
    expect(html).toContain("Long truncated title");
  });

  it("renders ExpandableSearch in collapsed and expanded states", () => {
    const collapsed = renderInProvider(() => (
      <ExpandableSearch
        value=""
        onValueChange={() => {}}
        placeholder="Search..."
        ariaLabel="Search items"
        size="sm"
        triggerVariant="ghost"
      />
    ));
    expect(collapsed).toContain("st-expandable-search");
    expect(collapsed).toContain('data-expanded="false"');
    expect(collapsed).toContain('data-trigger-variant="ghost"');
    expect(collapsed).toContain('aria-label="Search items"');
    expect(collapsed).toContain(
      '<span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true"></span>',
    );

    const expanded = renderInProvider(() => (
      <ExpandableSearch
        value="integral"
        onValueChange={() => {}}
        placeholder="Search..."
        ariaLabel="Search items"
        clearAriaLabel="Reset query"
        size="base"
        icon={<span data-testid="custom-search-icon" />}
      />
    ));
    expect(expanded).toContain('data-expanded="true"');
    expect(expanded).toContain('value="integral"');
    expect(expanded).toContain('placeholder="Search..."');
    expect(expanded).toContain('data-testid="custom-search-icon"');
  });

  it("renders FilterPopover with default, single-active, and multi-active triggers", () => {
    const noop = () => {};
    const makeSections = (status: string, kind: string): FilterSection[] => [
      {
        id: "status",
        label: "Status",
        value: status,
        defaultValue: "all",
        onChange: noop,
        options: [
          { value: "all", label: "All", count: 10 },
          { value: "due", label: "Due", count: 4, triggerLabel: "Due only" },
        ],
      },
      {
        id: "kind",
        label: "Kind",
        value: kind,
        defaultValue: "all",
        onChange: noop,
        options: [
          { value: "all", label: "All", count: 10 },
          { value: "notes", label: "Notes", count: 6 },
        ],
      },
    ];

    const extractTrigger = (html: string) =>
      html.match(/<button[^>]*st-filter-popover-trigger[^>]*>[\s\S]*?<\/button>/)?.[0] ?? "";

    const idleHtml = renderInProvider(() => (
      <FilterPopover sections={makeSections("all", "all")} ariaLabel="Filter items" />
    ));
    const idleTrigger = extractTrigger(idleHtml);
    expect(idleTrigger).toContain('data-icon-only="true"');
    expect(idleTrigger).toContain('aria-label="Filter items"');
    expect(idleTrigger).toContain('data-slot="popover-trigger"');
    expect(idleTrigger).not.toContain("<span");
    expect(idleTrigger).not.toContain('data-active="true"');
    expect(idleHtml).toContain("<span>Filter items</span>");
    expect(idleHtml).toContain(
      '<span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true"></span>',
    );

    const singleHtml = renderInProvider(() => (
      <FilterPopover sections={makeSections("due", "all")} />
    ));
    const singleTrigger = extractTrigger(singleHtml);
    expect(singleTrigger).toContain('data-active="true"');
    expect(singleTrigger).not.toContain('data-icon-only="true"');
    expect(singleTrigger).toContain(">Due only<");
    expect(singleHtml).not.toContain("st-filter-popover-clear");
    expect(singleHtml).not.toContain("st-filter-popover-footer");

    const multiHtml = renderInProvider(() => (
      <FilterPopover
        sections={makeSections("due", "notes")}
        ariaLabel="Filter items"
        tooltipLabel="Filters"
      />
    ));
    const multiTrigger = extractTrigger(multiHtml);
    expect(multiTrigger).toContain('data-active="true"');
    expect(multiTrigger).not.toContain('data-icon-only="true"');
    expect(multiTrigger).toContain('class="st-filter-popover-count">2<');
    expect(multiTrigger).not.toContain(">Filters<");
    expect(multiHtml).toContain("<span>Filters</span>");

    expect(filterBaselineOption(10)).toEqual({ value: "all", label: "", count: 10 });
    expect(filterBaselineOption(5, "none")).toEqual({ value: "none", label: "", count: 5 });

    const fnIconIdleHtml = renderInProvider(() => (
      <FilterPopover
        sections={makeSections("all", "all")}
        icon={(active) => <span data-fn-icon={active ? "on" : "off"} />}
      />
    ));
    expect(fnIconIdleHtml).toContain('data-fn-icon="off"');

    const fnIconActiveHtml = renderInProvider(() => (
      <FilterPopover
        sections={makeSections("due", "all")}
        icon={(active) => <span data-fn-icon={active ? "on" : "off"} />}
      />
    ));
    expect(fnIconActiveHtml).toContain('data-fn-icon="on"');
  });

  it("renders CopyButton in both uncontrolled and controlled iconOnly tooltip modes", () => {
    const uncontrolledHtml = renderInProvider(() => (
      <CopyButton value="x + y" label="Copy formula" copiedLabel="Copied!" />
    ));
    expect(uncontrolledHtml).toContain('type="button"');
    expect(uncontrolledHtml).toContain("st-copy-button");
    expect(uncontrolledHtml).toContain(">Copy formula<");
    expect(uncontrolledHtml).not.toContain("st-tooltip-content");

    const controlledHtml = renderInProvider(() => (
      <CopyButton
        copied
        onClick={() => {}}
        iconOnly
        focusableWhenDisabled
        disabled
        copyAriaLabel="Copy question"
        copiedAriaLabel="Copied question"
        tooltip="Copy question"
        copiedTooltip="Copied!"
        icon={(active) => <span data-copy-fn-icon={active ? "active" : "idle"} />}
        class={["host-copy", { active: true }]}
      />
    ));
    expect(controlledHtml).toContain('data-copied="true"');
    expect(controlledHtml).toContain('data-icon-only="true"');
    expect(controlledHtml).toContain('aria-disabled="true"');
    expect(controlledHtml).toContain('data-copy-fn-icon="active"');
    expect(controlledHtml).toContain("host-copy active");
    expect(controlledHtml).toContain(">Copied!<");
    expect(controlledHtml).toContain(
      '<span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true">Copied question</span>',
    );
    expect(controlledHtml).toContain(
      '<span class="st-sr-only" role="alert" aria-atomic="true"></span>',
    );

    const nativeDisabledTooltipHtml = renderInProvider(() => (
      <CopyButton disabled tooltip="Copy question" copyAriaLabel="Copy question" />
    ));
    expect(nativeDisabledTooltipHtml).toContain("disabled");
    expect(nativeDisabledTooltipHtml).not.toContain("st-tooltip-content");
    expect(nativeDisabledTooltipHtml).not.toContain("aria-describedby");
  });

  it("renders InlineEditableText, HeatmapGrid, GraphCanvas, and SelectionFloatingToolbar", () => {
    const html = renderInProvider(() => (
      <div>
        <InlineEditableText id="row-1" value="Linear Algebra" onCommit={() => {}} />
        <HeatmapGrid rows={2} cols={2} defaultActive={{ row: 0, col: 1 }} aria-label="Activity">
          <HeatmapRow>
            <HeatmapCell id="c-0-0" row={0} col={0}>
              0
            </HeatmapCell>
            <HeatmapCell id="c-0-1" row={0} col={1}>
              1
            </HeatmapCell>
          </HeatmapRow>
        </HeatmapGrid>
        <GraphCanvas aria-label="Concept graph" overlay={<span>HUD</span>}>
          <div data-graph-node="">Node 1</div>
        </GraphCanvas>
        <SelectionFloatingToolbar
          ariaLabel="Selection actions"
          selection={null}
          onToolbarRef={() => {}}
        >
          {() => <button type="button">Hidden</button>}
        </SelectionFloatingToolbar>
        <SelectionFloatingToolbar
          ariaLabel="Selection actions"
          selection={{ text: "selected", rect: { x: 10, y: 20, width: 40, height: 16 } }}
          onToolbarRef={() => {}}
        >
          {(snap) => <button type="button">{snap().text}</button>}
        </SelectionFloatingToolbar>
      </div>
    ));

    expect(html).toContain("Linear Algebra");
    expect(html).toContain('role="grid"');
    expect(html).toContain('role="row"');
    expect(html).toContain('role="gridcell"');
    expect(html).toContain("Node 1");
    expect(html).toContain("HUD");
    expect(html).not.toContain(">Hidden<");
    expect(html).toContain("st-floating st-selection-toolbar");
    expect(html).toContain(">selected<");
  });

  it("applies focusability, disabled heatmap skip, and optional provider attrs", () => {
    const html = renderInProvider(() => (
      <div>
        <InlineEditableText id="row-enabled" value="Enabled" onCommit={() => {}} />
        <InlineEditableText id="row-disabled" value="Disabled" disabled onCommit={() => {}} />
        <InlineEditableText
          id="row-manual"
          trigger="manual"
          value="Manual Row"
          onCommit={() => {}}
        />
        <HeatmapGrid rows={1} cols={2} aria-label="Disabled skip grid">
          <HeatmapCell id="d-0-0" row={0} col={0} disabled>
            0
          </HeatmapCell>
          <HeatmapCell id="d-0-1" row={0} col={1}>
            1
          </HeatmapCell>
        </HeatmapGrid>
      </div>
    ));

    expect(html).toMatch(/role="button"[^>]*tabindex="0"[^>]*>Enabled</);
    expect(html).toMatch(/role="button"[^>]*aria-disabled="true"[^>]*>Disabled</);
    expect(html).not.toMatch(/tabindex="0"[^>]*>Disabled</);
    expect(html).not.toMatch(/role="button"[^>]*>Manual Row</);
    expect(html).not.toMatch(/tabindex="0"[^>]*>Manual Row</);
    expect(html).not.toMatch(/aria-label="Manual Row"/);

    const ctrl = createInlineEditableController();
    expect(ctrl.isEditing()).toBe(false);
    expect(ctrl.start()).toBe(false);
    expect(ctrl.commit()).toBe(false);
    const cmdHtml = renderInProvider(() => (
      <CommandDialog
        open
        onOpenChange={() => {}}
        query="calc"
        onQueryChange={() => {}}
        anchored={false}
        instant
        commandClass="custom-cmd"
        headerClass="custom-header"
        inputClass="custom-input"
      >
        <CommandEmpty>None</CommandEmpty>
        <CommandList>
          <CommandItem value="calculus">Calculus</CommandItem>
        </CommandList>
      </CommandDialog>
    ));
    expect(cmdHtml).toContain("data-motion-instant");
    expect(cmdHtml).not.toContain("st-dialog-anchored");
    expect(cmdHtml).toContain("custom-cmd");
    expect(cmdHtml).toContain("custom-header");
    expect(cmdHtml).toContain("custom-input");
    expect(html).toContain('tabindex="-1" disabled>0<');
    expect(html).toContain('tabindex="0">1<');

    const unscopedOverlayHtml = renderToString(() => (
      <div>
        <Popover open>
          <PopoverContent data-testid="unscoped-popover">Popover body</PopoverContent>
        </Popover>
        <Tooltip open>
          <TooltipContent data-testid="unscoped-tooltip">Tooltip body</TooltipContent>
        </Tooltip>
      </div>
    )).replace(/<!--.*?-->/g, "");

    expect(unscopedOverlayHtml).toContain("unscoped-popover");
    expect(unscopedOverlayHtml).toContain("unscoped-tooltip");
    expect(unscopedOverlayHtml).not.toContain('data-theme="light"');

    const scopedOverlayHtml = renderInProvider(() => (
      <div>
        <Popover open>
          <PopoverContent data-testid="scoped-popover">Popover body</PopoverContent>
        </Popover>
        <Tooltip open>
          <TooltipContent data-testid="scoped-tooltip">Tooltip body</TooltipContent>
        </Tooltip>
      </div>
    ));

    expect(scopedOverlayHtml).toMatch(/data-testid="scoped-popover"[^>]*data-theme="light"/);
    expect(scopedOverlayHtml).toMatch(/data-testid="scoped-tooltip"[^>]*data-theme="light"/);
  });

  it("computes GraphCanvas bounds and readable adaptive fit plans", () => {
    expect(computeRectsBounds([])).toBeNull();
    const fullBounds = computeRectsBounds([
      { left: 10, top: 20, right: 110, bottom: 70 },
      { left: 400, top: 300, right: 620, bottom: 480 },
    ]);
    expect(fullBounds).toEqual({ left: 10, top: 20, right: 620, bottom: 480 });

    const focusBounds = { left: 120, top: 100, right: 320, bottom: 200 };

    // Small graph fits comfortably inside a wide viewport -> fit full bounds.
    expect(
      resolveReadableFitPlan({
        fullBounds: { left: 0, top: 0, right: 400, bottom: 240 },
        focusBounds,
        viewportWidth: 800,
        viewportHeight: 600,
      }),
    ).toEqual({
      kind: "fit",
      bounds: { left: 0, top: 0, right: 400, bottom: 240 },
      padding: 28,
      maxZoom: 1.35,
    });

    // Huge graph shrinks below 0.85 -> fits readable focus bounds instead.
    expect(
      resolveReadableFitPlan({
        fullBounds: { left: 0, top: 0, right: 2000, bottom: 1400 },
        focusBounds,
        viewportWidth: 600,
        viewportHeight: 400,
      }),
    ).toEqual({
      kind: "fit",
      bounds: focusBounds,
      padding: 36,
      maxZoom: 1.25,
    });

    // Even local focus bounds would shrink below 0.85 -> fallback zoom and center on focusBounds.
    expect(
      resolveReadableFitPlan({
        fullBounds: { left: 0, top: 0, right: 2000, bottom: 1400 },
        focusBounds: { left: 0, top: 0, right: 900, bottom: 600 },
        viewportWidth: 400,
        viewportHeight: 300,
      }),
    ).toEqual({
      kind: "center",
      bounds: { left: 0, top: 0, right: 900, bottom: 600 },
      zoom: 0.95,
    });

    // When fallbackAnchorRect is provided and focusBounds is unreadable, center on the anchor node rect.
    const fallbackAnchorRect = { left: 100, top: 80, right: 220, bottom: 130 };
    expect(
      resolveReadableFitPlan({
        fullBounds: { left: 0, top: 0, right: 2000, bottom: 1400 },
        focusBounds: { left: 0, top: 0, right: 900, bottom: 600 },
        fallbackAnchorRect,
        viewportWidth: 400,
        viewportHeight: 300,
      }),
    ).toEqual({
      kind: "center",
      bounds: fallbackAnchorRect,
      zoom: 0.95,
    });

    // When only fallbackAnchorRect is supplied on an unreadable full graph, fall back cleanly to it.
    expect(
      resolveReadableFitPlan({
        fullBounds: { left: 0, top: 0, right: 2000, bottom: 1400 },
        fallbackAnchorRect,
        viewportWidth: 400,
        viewportHeight: 300,
      }),
    ).toEqual({
      kind: "center",
      bounds: fallbackAnchorRect,
      zoom: 0.95,
    });
  });
});
