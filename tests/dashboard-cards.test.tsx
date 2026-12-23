import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  ACTION_LIST_LAYOUTS,
  ActionListCard,
  ACTIVITY_HEATMAP_LAYOUTS,
  ActivityHeatmapCard,
  BentoGridCanvas,
  BentoWidgetDock,
  buildActivityHeatmapMatrix,
  canAddBentoWidget,
  canPlaceBentoRect,
  CARD_GRID_SIZES,
  CalloutCard,
  CardLayoutCustomizer,
  CardLayoutCustomizerDialog,
  CardSettingsDialog,
  CardSettingsField,
  ChecklistCard,
  clampBentoGridItem,
  clampBentoResizeToFreeSpace,
  computeBentoGridRowCount,
  computeActivityHeatmapBandCapacity,
  computeActivityHeatmapCellLayout,
  computeActivityHeatmapColumnCapacity,
  computeAdaptiveActivityHeatmapGrid,
  computeChecklistStats,
  computeCountdownDays,
  computeHeatmapLevel,
  computeItemPercent,
  computePomodoroCardMetrics,
  computeProgressSegments,
  computeTrendGeometry,
  createBentoGridEditor,
  findFirstAvailableBentoSlot,
  getHiddenCardFields,
  METRIC_LAYOUTS,
  MetricCard,
  moveCardField,
  normalizeQuickSearchChip,
  nudgeBentoItem,
  parseActionListLayout,
  PROGRESS_BREAKDOWN_LAYOUTS,
  ProgressBreakdownCard,
  QuickNoteCard,
  QuickSearchCard,
  reorderBentoItem,
  resolveActiveCardPreset,
  resolveBentoGridPlacement,
  resolveActivityHeatmapGap,
  sanitizeCardSlotLayout,
  sliceActionListItems,
  toggleCardField,
  TREND_LAYOUTS,
  TrendCard,
  type BentoGridConfig,
  type BentoGridItem,
  type BentoWidgetCategory,
  type BentoWidgetSpec,
  type CardLayoutField,
  type CardLayoutPreset,
  type CardSlotLayout,
} from "../src/cards/index";
import {
  computeHorizontalDropIndex,
  TransferBoard,
  TransferBoardItem,
  TransferBoardList,
} from "../src/components/TransferBoard/TransferBoard";
import { StudiaProvider } from "../src/index";

function renderInProvider(
  platform: "desktop" | "mobile",
  ui: () => ReturnType<typeof ProgressBreakdownCard>,
) {
  return renderToString(() => <StudiaProvider platform={platform}>{ui()}</StudiaProvider>).replace(
    /<!--.*?-->/g,
    "",
  );
}

describe("first-screen data card pure helpers", () => {
  it("computes segment percentages summing to 100 with largest-remainder rounding", () => {
    const res = computeProgressSegments([
      { id: "a", label: "Mastered", value: 1, tone: "success" },
      { id: "b", label: "Fuzzy", value: 1, tone: "warning" },
      { id: "c", label: "Unfamiliar", value: 1, tone: "destructive" },
    ]);
    expect(res.map((s) => s.percent)).toEqual([34, 33, 33]);
    expect(res.reduce((acc, s) => acc + s.percent, 0)).toBe(100);

    const withZeroAndNegative = computeProgressSegments([
      { id: "ok", label: "OK", value: 3 },
      { id: "zero", label: "Zero", value: 0 },
      { id: "neg", label: "Neg", value: -5 },
      { id: "nan", label: "NaN", value: Number.NaN },
    ]);
    expect(withZeroAndNegative.map((s) => s.percent)).toEqual([100, 0, 0, 0]);

    const allZero = computeProgressSegments([
      { id: "x", label: "X", value: 0 },
      { id: "y", label: "Y", value: -1 },
    ]);
    expect(allZero.map((s) => s.percent)).toEqual([0, 0]);
  });

  it("computes clamped item percentages for direct and fractional inputs", () => {
    expect(computeItemPercent(42)).toBe(42);
    expect(computeItemPercent(145)).toBe(100);
    expect(computeItemPercent(-10)).toBe(0);
    expect(computeItemPercent(Number.NaN)).toBe(0);
    expect(computeItemPercent(15, 60)).toBe(25);
    expect(computeItemPercent(90, 60)).toBe(100);
    expect(computeItemPercent(5, 0)).toBe(0);
    expect(computeItemPercent(5, -3)).toBe(0);
  });

  it("computes signed countdown days in local calendar days and rejects invalid dates", () => {
    const base = new Date(2026, 11, 13, 21, 30, 0);
    expect(computeCountdownDays("2026-12-20", base)).toBe(7);
    expect(computeCountdownDays("2026-12-13", base)).toBe(0);
    expect(computeCountdownDays("2026-12-10", base)).toBe(-3);
    expect(computeCountdownDays(new Date(2026, 11, 15, 2, 0, 0), base)).toBe(2);

    expect(computeCountdownDays("2026-02-31", base)).toBeNull();
    expect(computeCountdownDays("not-a-date", base)).toBeNull();
    expect(computeCountdownDays("2026-12-20", new Date("invalid"))).toBeNull();
  });

  it("slices action list items and normalizes quick search chips", () => {
    expect(sliceActionListItems(undefined, 2)).toEqual([]);
    expect(sliceActionListItems(["a", "b", "c"], 2)).toEqual(["a", "b"]);
    expect(sliceActionListItems(["a", "b"], 0)).toEqual([]);
    expect(sliceActionListItems(["a", "b"], -1)).toEqual([]);
    expect(sliceActionListItems(["a", "b"])).toEqual(["a", "b"]);

    expect(normalizeQuickSearchChip("Limits")).toEqual({ value: "Limits", label: "Limits" });
    expect(normalizeQuickSearchChip({ value: "calc", label: "Calculus" })).toEqual({
      value: "calc",
      label: "Calculus",
    });
    expect(CARD_GRID_SIZES).toEqual(["1x1", "1x2", "2x1", "2x2"]);
    expect(ACTION_LIST_LAYOUTS).toEqual(["2x1", "3x1", "4x1", "2x2", "3x2", "4x2"]);
    expect(parseActionListLayout("2x1")).toEqual({ rows: 2, cols: 1 });
    expect(parseActionListLayout("3x1")).toEqual({ rows: 3, cols: 1 });
    expect(parseActionListLayout("4x1")).toEqual({ rows: 4, cols: 1 });
    expect(parseActionListLayout("5x2")).toEqual({ rows: 5, cols: 2 });
    expect(parseActionListLayout("0x1")).toBeUndefined();
    expect(parseActionListLayout("invalid")).toBeUndefined();
  });

  it("computes heatmap intensity levels, column-major matrices, trend geometry, and checklist stats", () => {
    expect(computeHeatmapLevel(0, 20)).toBe(0);
    expect(computeHeatmapLevel(-3, 20)).toBe(0);
    expect(computeHeatmapLevel(4, 20)).toBe(1);
    expect(computeHeatmapLevel(10, 20)).toBe(2);
    expect(computeHeatmapLevel(15, 20)).toBe(3);
    expect(computeHeatmapLevel(20, 20)).toBe(4);
    expect(ACTIVITY_HEATMAP_LAYOUTS).toEqual(["1x1", "1x2", "2x1", "2x2", "3x2"]);
    expect(computeActivityHeatmapCellLayout(512, 72, 7, 12)).toEqual({ cellPx: 8, gapPx: 2 });
    expect(computeActivityHeatmapCellLayout(512, 206, 7, 12)).toEqual({ cellPx: 26, gapPx: 4 });
    expect(computeActivityHeatmapCellLayout(237, 206, 7, 12)).toEqual({ cellPx: 17, gapPx: 3 });
    expect(computeActivityHeatmapCellLayout(512, 206, 7, 26)).toEqual({ cellPx: 16, gapPx: 3 });
    expect(computeActivityHeatmapCellLayout(512, 340, 7, 26)).toEqual({ cellPx: 16, gapPx: 3 });
    expect(computeActivityHeatmapCellLayout(512, 340, 7, 16)).toEqual({ cellPx: 28, gapPx: 4 });
    expect(computeActivityHeatmapCellLayout(0, 0, 7, 12)).toEqual({ cellPx: 12, gapPx: 3 });
    expect(computeActivityHeatmapColumnCapacity(512, 8, 2)).toBe(51);
    expect(computeActivityHeatmapColumnCapacity(237, 8, 2)).toBe(23);
    expect(computeActivityHeatmapColumnCapacity(512, 26, 4)).toBe(17);
    expect(computeActivityHeatmapColumnCapacity(237, 26, 4)).toBe(8);
    expect(computeActivityHeatmapColumnCapacity(0, 8, 2)).toBe(0);
    expect(resolveActivityHeatmapGap(8)).toBe(2);
    expect(resolveActivityHeatmapGap(10)).toBe(3);
    expect(resolveActivityHeatmapGap(16)).toBe(4);
    expect(computeActivityHeatmapBandCapacity(72, 7, 8, 2, 8)).toBe(1);
    expect(computeActivityHeatmapBandCapacity(206, 7, 8, 2, 8)).toBe(2);
    expect(computeActivityHeatmapBandCapacity(340, 7, 8, 2, 8)).toBe(4);
    expect(computeAdaptiveActivityHeatmapGrid(237, 72)).toEqual({
      rows: 4,
      cols: 14,
      cellPx: 14,
      gapPx: 3,
    });
    expect(computeAdaptiveActivityHeatmapGrid(512, 72)).toEqual({
      rows: 4,
      cols: 30,
      cellPx: 14,
      gapPx: 3,
    });
    expect(computeAdaptiveActivityHeatmapGrid(237, 206)).toEqual({
      rows: 12,
      cols: 14,
      cellPx: 14,
      gapPx: 3,
    });
    expect(computeAdaptiveActivityHeatmapGrid(512, 206)).toEqual({
      rows: 12,
      cols: 30,
      cellPx: 14,
      gapPx: 3,
    });
    expect(computeAdaptiveActivityHeatmapGrid(512, 340)).toEqual({
      rows: 20,
      cols: 30,
      cellPx: 14,
      gapPx: 3,
    });
    expect(computeAdaptiveActivityHeatmapGrid(0, 0)).toEqual({
      rows: 7,
      cols: 1,
      cellPx: 14,
      gapPx: 3,
    });
    expect(computePomodoroCardMetrics(0, 0)).toEqual({
      mode: "inline",
      ringSize: 80,
      strokeWidth: 6,
      showRingMeta: true,
    });
    const compactPomodoro = computePomodoroCardMetrics(237, 124);
    expect(compactPomodoro.mode).toBe("compact");
    expect(compactPomodoro.showRingMeta).toBe(false);
    expect(compactPomodoro.ringSize).toBeGreaterThanOrEqual(44);
    expect(compactPomodoro.ringSize).toBeLessThanOrEqual(54);
    const inlinePomodoro = computePomodoroCardMetrics(512, 124);
    expect(inlinePomodoro.mode).toBe("inline");
    expect(inlinePomodoro.ringSize).toBeGreaterThanOrEqual(60);
    expect(inlinePomodoro.ringSize).toBeLessThanOrEqual(80);
    const stackedPomodoro = computePomodoroCardMetrics(237, 258);
    expect(stackedPomodoro.mode).toBe("stacked");
    expect(stackedPomodoro.ringSize).toBeGreaterThanOrEqual(84);
    expect(stackedPomodoro.ringSize).toBeLessThanOrEqual(128);
    const spaciousPomodoro = computePomodoroCardMetrics(512, 258);
    expect(spaciousPomodoro.mode).toBe("spacious");
    expect(spaciousPomodoro.ringSize).toBeGreaterThanOrEqual(96);
    expect(spaciousPomodoro.ringSize).toBeLessThanOrEqual(156);
    const tallerPomodoro = computePomodoroCardMetrics(512, 392);
    expect(tallerPomodoro.mode).toBe("spacious");
    expect(tallerPomodoro.ringSize).toBeGreaterThan(spaciousPomodoro.ringSize);

    const matrix = buildActivityHeatmapMatrix(
      [
        { date: "12-01", count: 0 },
        { date: "12-02", count: 5 },
        { date: "12-03", count: 20 },
      ],
      2,
    );
    expect(matrix.rows).toBe(2);
    expect(matrix.cols).toBe(2);
    expect(matrix.maxCount).toBe(20);
    expect(matrix.cells).toHaveLength(4);
    expect(matrix.cells[0]).toMatchObject({ row: 0, col: 0, level: 0, disabled: false });
    expect(matrix.cells[2]).toMatchObject({ row: 0, col: 1, level: 4, disabled: false });
    expect(matrix.cells[3]).toMatchObject({ row: 1, col: 1, day: null, disabled: true });

    const tallMatrix = buildActivityHeatmapMatrix(
      Array.from({ length: 12 }, (_, idx) => ({ date: `12-${idx + 1}`, count: idx })),
      10,
    );
    expect(tallMatrix.rows).toBe(10);
    expect(tallMatrix.cols).toBe(2);
    expect(tallMatrix.cells).toHaveLength(20);

    const overridden = buildActivityHeatmapMatrix([{ date: "12-01", count: 5 }], 1, 20);
    expect(overridden.maxCount).toBe(20);
    expect(overridden.cells[0]).toMatchObject({ level: 1 });

    expect(computeTrendGeometry([]).coords).toEqual([]);
    const single = computeTrendGeometry([{ label: "Mon", value: 12 }], 100, 40);
    expect(single.coords).toHaveLength(1);
    expect(single.linePath).toContain("M 6 ");
    const flat = computeTrendGeometry(
      [
        { label: "A", value: 10 },
        { label: "B", value: 10 },
      ],
      100,
      40,
    );
    expect(flat.delta).toBe(0);
    expect(flat.coords[0].y).toBe(flat.coords[1].y);

    const trend = computeTrendGeometry(
      [
        { label: "D1", value: 10 },
        { label: "D2", value: Number.NaN },
        { label: "D3", value: 30 },
      ],
      120,
      50,
    );
    expect(trend.min).toBe(0);
    expect(trend.max).toBe(30);
    expect(trend.delta).toBe(20);
    expect(trend.areaPath.endsWith("Z")).toBe(true);

    expect(computeChecklistStats([])).toEqual({ completed: 0, total: 0, percent: 0 });
    expect(
      computeChecklistStats([
        { id: "1", label: "One", checked: true },
        { id: "2", label: "Two", checked: false },
        { id: "3", label: "Three", checked: true },
      ]),
    ).toEqual({ completed: 2, total: 3, percent: 67 });
  });
});

describe("first-screen data card SSR across desktop & mobile", () => {
  it.each(["desktop", "mobile"] as const)(
    "renders ProgressBreakdownCard 1x2 overview and 2x2 breakdown sizes on %s",
    (platform) => {
      for (const size of PROGRESS_BREAKDOWN_LAYOUTS) {
        const html = renderInProvider(platform, () => (
          <ProgressBreakdownCard
            layout={size}
            surface={size === "1x2" ? "plain" : "card"}
            title="Mastery"
            summary="64/100"
            value="64%"
            subtitle="Overall rate"
            distributionAriaLabel="Distribution 64 22 14"
            segments={[
              { id: "m", label: "Mastered", value: 64, tone: "success" },
              { id: "f", label: "Fuzzy", value: 22, tone: "warning" },
              { id: "u", label: "Unfamiliar", value: 14, tone: "destructive" },
            ]}
            items={[
              { id: "calc", label: "Calculus", value: 40, max: 50, onClick: () => {} },
              { id: "la", label: "Linear Algebra", value: 24, max: 50 },
            ]}
            footer={<button type="button">Details</button>}
          />
        ));
        expect(html).toContain('data-slot="progress-breakdown-card"');
        expect(html).toContain(`data-layout="${size}"`);
        expect(html).toContain("st-breakdown-track");
        expect(html).toContain('role="img"');
        expect(html).toContain('aria-label="Distribution 64 22 14"');

        if (size === "1x2") {
          expect(html).toContain('data-surface="plain"');
          expect(html).not.toContain("st-surface ");
          expect(html).toContain("64/100");
          expect(html).toContain("Overall rate");
          expect(html).toContain("st-metric-tile");
          expect(html).not.toContain("st-home-row");
          expect(html).not.toContain("Details");
        } else {
          expect(html).toContain('data-surface="card"');
          expect(html).toContain("st-home-row");
          expect(html).toContain("Calculus");
          expect(html).toContain("80%");
          expect(html).toContain("st-metric-tile");
          expect(html).toContain("Details");
          expect(html).toContain("auto-rows-[minmax(max-content,4.75rem)]");
          expect(html).toContain("content-center");
        }
      }

      const fourSubjectsHtml = renderInProvider(platform, () => (
        <ProgressBreakdownCard
          layout="2x2"
          title="Mastery"
          value="65%"
          items={[
            { id: "1", label: "Calculus", value: 40, max: 56 },
            { id: "2", label: "Linear Algebra", value: 14, max: 24 },
            { id: "3", label: "Probability", value: 10, max: 20 },
            { id: "4", label: "General Studies", value: 16, max: 24 },
          ]}
        />
      ));
      expect(fourSubjectsHtml).toContain("@[420px]/st-card:grid-cols-2");
      expect(fourSubjectsHtml).toContain("content-start auto-rows-max");
    },
  );

  it.each(["desktop", "mobile"] as const)(
    "renders MetricCard supported sizes on %s",
    (platform) => {
      expect(METRIC_LAYOUTS).toEqual(["1x1", "1x2"]);
      for (const size of METRIC_LAYOUTS) {
        const html = renderInProvider(platform, () => (
          <MetricCard
            layout={size}
            surface={size === "1x1" ? "plain" : "card"}
            tone="destructive"
            title="Exam countdown"
            value={42}
            unit="days"
            badge="6 weeks"
            caption="On track"
            details={[
              { label: "Target date", value: "2026-12-20" },
              { label: "Pace", value: "18/day" },
            ]}
          />
        ));
        expect(html).toContain('data-slot="metric-card"');
        expect(html).toContain(`data-layout="${size}"`);
        expect(html).toContain('data-tone="destructive"');
        expect(html).toContain("Exam countdown");
        expect(html).toContain("42");
        expect(html).toContain("days");

        if (size === "1x1") {
          expect(html).toContain('data-surface="plain"');
          expect(html).not.toContain("6 weeks");
          expect(html).not.toContain("2026-12-20");
        } else {
          expect(html).toContain('data-surface="card"');
          expect(html).toContain("6 weeks");
          expect(html).toContain("2026-12-20");
          expect(html).toContain("st-metric-tile");
        }
      }

      const withSlotsHtml = renderInProvider(platform, () => (
        <MetricCard
          layout="1x2"
          title="Weekly accuracy"
          value="86.4%"
          details={[{ label: "Streak", value: "12 days" }]}
          footer={<span>Updated</span>}
          action={<button type="button">Details</button>}
        />
      ));
      expect(withSlotsHtml).toContain("Streak");
      expect(withSlotsHtml).toContain("Updated");
      expect(withSlotsHtml).toContain("Details");
    },
  );

  it.each(["desktop", "mobile"] as const)(
    "renders ActionListCard rows, links, and empty state on %s",
    (platform) => {
      const html = renderInProvider(platform, () => (
        <ActionListCard
          title="Continue learning"
          meta="12/40"
          heading="Core Deck"
          progress={{ value: 12, max: 40, ariaLabel: "Core Deck progress" }}
          maxItems={3}
          items={[
            { id: "1", title: "Item One", subtitle: "Chapter 1", onClick: () => {} },
            { id: "2", title: "Item Two", href: "#item-2", meta: "2d", progress: 75 },
            { id: "3", title: "Item Three", subtitle: "Static row" },
            { id: "4", title: "Item Four" },
          ]}
          actionLabel="Resume"
          onAction={() => {}}
        />
      ));
      expect(html).toContain('data-slot="action-list-card"');
      expect(html).toContain("Core Deck");
      expect(html).toContain("st-action-list-cta");
      expect(html).toContain("Item One");
      expect(html).toContain('href="#item-2"');
      expect(html).toContain('data-static="true"');
      expect(html).toContain("Item Three");
      expect(html).not.toContain("Item Four");

      const emptyHtml = renderInProvider(platform, () => (
        <ActionListCard title="Due today" items={[]} emptyText="All caught up" />
      ));
      expect(emptyHtml).toContain("All caught up");
    },
  );

  it.each(["desktop", "mobile"] as const)(
    "renders QuickSearchCard compact form with grouped or flat chips on %s",
    (platform) => {
      const html = renderInProvider(platform, () => (
        <QuickSearchCard
          title="Quick search"
          value="integral"
          placeholder="Search topics..."
          submitLabel="Find"
          groups={[
            {
              id: "hot",
              label: "Popular",
              items: ["Limits", { value: "eigen", label: "Eigen" }],
            },
          ]}
        />
      ));
      expect(html).toContain('data-slot="quick-search-card"');
      expect(html).toContain("Quick search");
      expect(html).toContain('value="integral"');
      expect(html).toContain("Limits");
      expect(html).toContain("Eigen");
      expect(html).toContain("Find");
      expect(html).not.toContain("Popular");

      const flatHtml = renderInProvider(platform, () => (
        <QuickSearchCard
          surface="plain"
          defaultValue="series"
          suggestions={["Taylor", "Fourier"]}
          submitLabel={null}
        />
      ));
      expect(flatHtml).toContain('data-surface="plain"');
      expect(flatHtml).toContain("Taylor");
      expect(flatHtml).toContain("Fourier");
    },
  );

  it.each(["desktop", "mobile"] as const)(
    "renders CalloutCard interactive, link, and static modes on %s",
    (platform) => {
      const buttonHtml = renderInProvider(platform, () => (
        <CalloutCard
          tone="orange"
          title="Sign in"
          description="Sync across devices"
          actionLabel="Continue"
          ariaHasPopup="dialog"
          onClick={() => {}}
        />
      ));
      expect(buttonHtml).toContain("<button");
      expect(buttonHtml).toContain("st-callout-card");
      expect(buttonHtml).toContain('data-interactive="true"');
      expect(buttonHtml).toContain('aria-haspopup="dialog"');
      expect(buttonHtml).not.toContain('aria-label="Sign in"');
      expect(buttonHtml).toContain("Sync across devices");

      const linkHtml = renderInProvider(platform, () => (
        <CalloutCard href="#docs" ariaHasPopup={false} title="Read guide" actionLabel="Open" />
      ));
      expect(linkHtml).toContain("<a ");
      expect(linkHtml).not.toContain("<button");
      expect(linkHtml).toContain('data-slot="callout-card"');
      expect(linkHtml).toContain('href="#docs"');

      const staticHtml = renderInProvider(platform, () => (
        <CalloutCard surface="plain" title="No pending items" description="Enjoy your break" />
      ));
      expect(staticHtml).toContain("<section");
      expect(staticHtml).toContain('data-slot="callout-card"');
      expect(staticHtml).toContain('data-surface="plain"');
      expect(staticHtml).not.toContain('data-interactive="true"');
    },
  );

  it.each(["desktop", "mobile"] as const)(
    "renders ActivityHeatmapCard, TrendCard, QuickNoteCard, and ChecklistCard on %s",
    (platform) => {
      const heatmapHtml = renderInProvider(platform, () => (
        <ActivityHeatmapCard
          title="Study activity"
          summary="14d streak"
          showLegend
          legendLowLabel="Less"
          legendHighLabel="More"
          days={[
            { date: "12-18", count: 0 },
            { date: "12-19", count: 6 },
            { date: "12-20", count: 14 },
          ]}
        />
      ));
      expect(heatmapHtml).toContain('data-slot="activity-heatmap-card"');
      expect(heatmapHtml).toContain('data-layout="1x2"');
      expect(heatmapHtml).toContain("grid-template-rows:repeat(7, 12px)");
      expect(heatmapHtml).toContain("grid-template-columns:repeat(1, 12px)");
      expect(heatmapHtml).toContain('role="grid"');

      const fixedHtml = renderInProvider(platform, () => (
        <ActivityHeatmapCard
          title="Fixed cell"
          cellSize={10}
          days={[
            { date: "12-19", count: 4 },
            { date: "12-20", count: 8 },
          ]}
        />
      ));
      expect(fixedHtml).toContain("grid-template-rows:repeat(7, 10px)");
      expect(fixedHtml).toContain("grid-template-columns:repeat(1, 10px)");
      expect(fixedHtml).toContain("gap:3px");
      expect(heatmapHtml).toContain('role="gridcell"');
      expect(heatmapHtml).toContain("14d streak");
      expect(heatmapHtml).toContain("st-heatmap-legend-dot");

      for (const size of TREND_LAYOUTS) {
        for (const kind of ["line", "bar"] as const) {
          const trendHtml = renderInProvider(platform, () => (
            <TrendCard
              layout={size}
              kind={kind}
              title="Daily practice"
              value={38}
              unit="Qs"
              delta="+22%"
              caption="10-day avg"
              points={[
                { label: "12-18", value: 20 },
                { label: "12-19", value: 28 },
                { label: "12-20", value: 38 },
              ]}
            />
          ));
          expect(trendHtml).toContain('data-slot="trend-card"');
          expect(trendHtml).toContain(`data-layout="${size}"`);
          expect(trendHtml).toContain(`data-kind="${kind}"`);
          expect(trendHtml).toContain('role="img"');
          expect(trendHtml).not.toContain('preserveAspectRatio="none"');
          expect(trendHtml).toContain("+22%");
        }
      }

      const noteHtml = renderInProvider(platform, () => (
        <QuickNoteCard title="Study memo" defaultValue="Check Taylor remainder" maxLength={120} />
      ));
      expect(noteHtml).toContain('data-slot="quick-note-card"');
      expect(noteHtml).toContain("22/120");
      expect(noteHtml).toContain("Check Taylor remainder");

      const checklistHtml = renderInProvider(platform, () => (
        <ChecklistCard
          title="Today's goals"
          items={[
            { id: "1", label: "Limits drill", checked: true, meta: "15m" },
            { id: "2", label: "Review mistakes", checked: false },
          ]}
          onToggleItem={() => {}}
          onAddItem={() => {}}
        />
      ));
      expect(checklistHtml).toContain('data-slot="checklist-card"');
      expect(checklistHtml).toContain("1/2");
      expect(checklistHtml).toContain('role="checkbox"');
      expect(checklistHtml).toContain('aria-checked="true"');
      expect(checklistHtml).toContain('aria-checked="false"');
      expect(checklistHtml).toContain("st-checklist-add-input");
      expect(checklistHtml).toContain("content-start auto-rows-max");
      expect(checklistHtml).toContain("@[720px]/st-card:grid-cols-3");

      const settingsHtml = renderInProvider(platform, () => (
        <MetricCard
          layout="1x1"
          title="Countdown"
          value={42}
          onCardClick={() => {}}
          cardClickAriaLabel="Open countdown settings"
          headerAction={
            <CardSettingsDialog
              open
              title="Countdown settings"
              description="Configure target date"
              doneLabel="Done"
              onReset={() => {}}
            >
              <CardSettingsField label="Target date" inline>
                <input type="date" value="2026-12-20" />
              </CardSettingsField>
            </CardSettingsDialog>
          }
        />
      ));
      expect(settingsHtml).toContain('data-interactive="true"');
      expect(settingsHtml).toContain('role="button"');
      expect(settingsHtml).toContain('aria-label="Open countdown settings"');
      expect(settingsHtml).toContain("st-card-settings-trigger");
      expect(settingsHtml).toContain("data-card-settings-trigger");
      expect(settingsHtml).toContain("st-card-settings-dialog");
      expect(settingsHtml).toContain("Countdown settings");
      expect(settingsHtml).toContain('data-slot="card-settings-field"');
      expect(settingsHtml).toContain("Target date");
      expect(settingsHtml).toContain("Done");

      const directClickDialogHtml = renderInProvider(platform, () => (
        <CardSettingsDialog trigger={null} open title="Direct settings">
          <span>Body</span>
        </CardSettingsDialog>
      ));
      expect(directClickDialogHtml).not.toContain("data-card-settings-trigger");
      expect(directClickDialogHtml).toContain("Direct settings");
    },
  );
});

describe("card layout customizer pure helpers & SSR", () => {
  type TestField = "index" | "source" | "note" | "answer" | "mastery";
  const fields: readonly CardLayoutField<TestField>[] = [
    { id: "index", label: "Index", defaultSlot: "topLeft" },
    { id: "source", label: "Source", defaultSlot: "topLeft" },
    { id: "note", label: "Notes", defaultSlot: "bottomLeft" },
    { id: "answer", label: "Answer", defaultSlot: "bottomLeft" },
    { id: "mastery", label: "Mastery", shortLabel: "Mastery", defaultSlot: "bottomRight" },
  ];
  const baseLayout: CardSlotLayout<TestField> = {
    topLeft: ["index", "source"],
    topRight: [],
    bottomLeft: ["answer"],
    bottomRight: ["mastery"],
  };
  const presets: readonly CardLayoutPreset<TestField>[] = [
    { id: "standard", label: "Standard", layout: baseLayout },
    {
      id: "minimal",
      label: "Minimal",
      layout: { topLeft: ["index"], topRight: [], bottomLeft: [], bottomRight: [] },
    },
  ];

  it("moves, toggles, detects hidden fields, resolves presets, and sanitizes layouts", () => {
    const movedLeft = moveCardField(baseLayout, "source", "topLeft", 0);
    expect(movedLeft.topLeft).toEqual(["source", "index"]);

    const movedRight = moveCardField(movedLeft, "source", "topLeft", 1);
    expect(movedRight.topLeft).toEqual(["index", "source"]);

    const crossSlot = moveCardField(baseLayout, "answer", "topRight");
    expect(crossSlot.bottomLeft).toEqual([]);
    expect(crossSlot.topRight).toEqual(["answer"]);

    const hiddenNote = getHiddenCardFields(baseLayout, fields);
    expect(hiddenNote.map((f) => f.id)).toEqual(["note"]);

    const hiddenAfterToggle = toggleCardField(baseLayout, "source", fields);
    expect(hiddenAfterToggle.topLeft).toEqual(["index"]);
    const restoredToRemembered = toggleCardField(hiddenAfterToggle, "source", fields, "topRight");
    expect(restoredToRemembered.topRight).toEqual(["source"]);
    const restoredToDefault = toggleCardField(baseLayout, "note", fields);
    expect(restoredToDefault.bottomLeft).toEqual(["answer", "note"]);

    expect(resolveActiveCardPreset(baseLayout, presets)).toBe("standard");
    expect(resolveActiveCardPreset(crossSlot, presets)).toBe("custom");

    const validIds = new Set<TestField>(fields.map((f) => f.id));
    expect(sanitizeCardSlotLayout("invalid", validIds, baseLayout)).toEqual(baseLayout);
    expect(
      sanitizeCardSlotLayout(
        {
          topLeft: ["index", "index", "unknown"],
          topRight: [123, "source"],
          bottomLeft: ["source"],
        },
        validIds,
        baseLayout,
      ),
    ).toEqual({
      topLeft: ["index"],
      topRight: ["source"],
      bottomLeft: [],
      bottomRight: [],
    });
  });

  it.each(["desktop", "mobile"] as const)(
    "renders CardLayoutCustomizer and CardLayoutCustomizerDialog on %s",
    (platform) => {
      const emptyBottomLayout: CardSlotLayout<TestField> = {
        topLeft: ["index", "source"],
        topRight: [],
        bottomLeft: [],
        bottomRight: [],
      };
      const html = renderInProvider(platform, () => (
        <CardLayoutCustomizer
          layout={emptyBottomLayout}
          onLayoutChange={() => {}}
          fields={fields}
          presets={presets}
          defaultLayout={baseLayout}
          pinnedTopRight
        />
      ));
      expect(html).toContain('data-slot="card-layout-customizer"');
      expect(html).toContain('data-card-slot="topLeft"');
      expect(html).toContain('data-card-slot="topRight"');
      expect(html).toContain('data-card-slot="bottomLeft"');
      expect(html).toContain('data-card-slot="bottomRight"');
      expect(html).toContain('data-card-slot="hidden"');
      expect(html).not.toContain("st-card-slot-zone min-w-0");
      expect(html).toContain("Standard");
      expect(html).toContain("Minimal");
      expect(html).toContain("Bottom slots are empty");

      const dialogHtml = renderInProvider(platform, () => (
        <CardLayoutCustomizerDialog
          open
          onOpenChange={() => {}}
          layout={baseLayout}
          onLayoutChange={() => {}}
          fields={fields}
          presets={presets}
        />
      ));
      expect(dialogHtml).toContain("st-card-customizer-dialog");
      expect(dialogHtml).not.toContain("st-dialog-anchored");
      expect(dialogHtml).toContain("Customize card layout");
      expect(dialogHtml).toContain("st-dialog-close-icon");
    },
  );

  it("supports anchored opt-in, hiding dialog close button, and transfer customization props", () => {
    const slotMemory = new Map<TestField, "topLeft" | "topRight" | "bottomLeft" | "bottomRight">([
      ["note", "topRight"],
    ]);
    const customDialogHtml = renderInProvider("desktop", () => (
      <CardLayoutCustomizerDialog
        open
        anchored
        showCloseButton={false}
        slotMemory={slotMemory}
        ignoreSelector="[data-hide-field]"
        formatTransferMessage={(msg) => `msg:${msg.type}`}
        onOpenChange={() => {}}
        layout={baseLayout}
        onLayoutChange={() => {}}
        fields={fields}
        presets={presets}
        labels={{ hiddenListLabel: "Hidden Pool" }}
      />
    ));
    expect(customDialogHtml).toContain("st-dialog-anchored");
    expect(customDialogHtml).not.toContain("st-dialog-close-icon");
  });

  it("honors explicit columns={1} on ActionListCard and forwards native aria attributes on CalloutCard", () => {
    const html = renderInProvider("desktop", () => (
      <ActionListCard
        title="Single Column"
        columns={1}
        items={[
          { id: "a", title: "First" },
          { id: "b", title: "Second" },
        ]}
      />
    ));
    expect(html).toContain("flex flex-col gap-1.5");
    expect(html).not.toContain("grid-cols-2");

    const defaultAutoHtml = renderInProvider("desktop", () => (
      <ActionListCard
        title="Auto Grid"
        items={[
          { id: "a", title: "First" },
          { id: "b", title: "Second" },
        ]}
      />
    ));
    expect(defaultAutoHtml).toContain("grid-cols-2");

    for (const singleColLayout of ["2x1", "3x1", "4x1", "5x1"] as const) {
      const tallHtml = renderInProvider("desktop", () => (
        <ActionListCard
          title="Tall Single Column"
          layout={singleColLayout}
          items={[
            { id: "a", title: "First" },
            { id: "b", title: "Second" },
          ]}
        />
      ));
      expect(tallHtml).toContain(`data-layout="${singleColLayout}"`);
      expect(tallHtml).toContain("flex flex-col gap-1.5");
      expect(tallHtml).not.toContain("grid-cols-2");
    }

    for (const wideLayout of ["2x2", "3x2", "4x2"] as const) {
      const wideHtml = renderInProvider("desktop", () => (
        <ActionListCard
          title="Wide Grid"
          layout={wideLayout}
          items={[
            { id: "a", title: "First" },
            { id: "b", title: "Second" },
          ]}
        />
      ));
      expect(wideHtml).toContain(`data-layout="${wideLayout}"`);
      expect(wideHtml).toContain("@[440px]/st-card:grid-cols-2");
    }

    const linkCalloutHtml = renderInProvider("desktop", () => (
      <CalloutCard
        title="Link Callout"
        href="https://example.com"
        aria-label="Open menu link"
        aria-haspopup="menu"
      />
    ));
    expect(linkCalloutHtml).toContain('aria-label="Open menu link"');
    expect(linkCalloutHtml).toContain("@container/st-card");
    expect(linkCalloutHtml).toContain('aria-haspopup="menu"');

    const btnCalloutHtml = renderInProvider("desktop", () => (
      <CalloutCard
        title="Button Callout"
        onClick={() => {}}
        aria-label="Open menu button"
        aria-haspopup="dialog"
      />
    ));
    expect(btnCalloutHtml).toContain('aria-label="Open menu button"');
    expect(btnCalloutHtml).toContain('aria-haspopup="dialog"');
  });

  it("renders separate keyboard restore button on hidden chips and localized DialogClose", () => {
    const html = renderInProvider("desktop", () => (
      <CardLayoutCustomizerDialog
        open
        onOpenChange={() => {}}
        layout={baseLayout}
        onLayoutChange={() => {}}
        fields={fields}
        presets={presets}
        labels={{
          closeLabel: "Close editor",
          showFieldAriaLabel: (name) => `Show ${name}`,
        }}
      />
    ));

    expect(html).toContain('data-hidden-field="note"');
    expect(html).not.toMatch(/<div[^>]*data-hidden-field="note"[^>]*aria-label="Show Notes"/);
    expect(html).toMatch(
      /<button[^>]*data-transfer-ignore\b[^>]*data-restore-field="note"[^>]*aria-label="Show Notes"/,
    );
    expect(html).toContain('aria-label="Close editor"');
    expect(html).toContain("st-dialog-close-icon");
  });

  it("computes 2D horizontal drop indices across single-row LTR/RTL and wrapped multi-row layouts", () => {
    const singleRow = [
      { top: 10, bottom: 36, left: 10, width: 60 },
      { top: 10, bottom: 36, left: 78, width: 70 },
      { top: 10, bottom: 36, left: 156, width: 64 },
    ];
    expect(computeHorizontalDropIndex(singleRow, 20, 22)).toBe(0);
    expect(computeHorizontalDropIndex(singleRow, 60, 22)).toBe(1);
    expect(computeHorizontalDropIndex(singleRow, 130, 22)).toBe(2);
    expect(computeHorizontalDropIndex(singleRow, 210, 22)).toBe(3);

    // Pointer vertically above or below a single horizontal row still computes X index.
    expect(computeHorizontalDropIndex(singleRow, 130, 2)).toBe(2);
    expect(computeHorizontalDropIndex(singleRow, 60, 80)).toBe(1);

    // RTL ordering reverses visual midpoints.
    expect(computeHorizontalDropIndex(singleRow, 210, 22, true)).toBe(0);
    expect(computeHorizontalDropIndex(singleRow, 130, 22, true)).toBe(1);
    expect(computeHorizontalDropIndex(singleRow, 20, 22, true)).toBe(3);

    // Wrapped multi-row layout keeps earlier rows ahead of later rows.
    const wrappedRows = [
      { top: 10, bottom: 36, left: 10, width: 80 },
      { top: 10, bottom: 36, left: 98, width: 80 },
      { top: 44, bottom: 70, left: 10, width: 80 },
    ];
    expect(computeHorizontalDropIndex(wrappedRows, 160, 22)).toBe(2);
    expect(computeHorizontalDropIndex(wrappedRows, 20, 56)).toBe(2);
    expect(computeHorizontalDropIndex(wrappedRows, 80, 56)).toBe(3);

    const boardHtml = renderInProvider("desktop", () => (
      <TransferBoard orientation="horizontal" lists={{ topLeft: ["index", "source"] }}>
        <TransferBoardList value="topLeft">
          <TransferBoardItem value="index">Index</TransferBoardItem>
          <TransferBoardItem value="source">Source</TransferBoardItem>
        </TransferBoardList>
      </TransferBoard>
    ));
    expect(boardHtml).toContain("Index");
    expect(boardHtml).toContain("Source");
  });

  it('distinguishes a preset literally named "custom" and wraps pinnedTopRight in data-card-pinned', () => {
    const customPresets: readonly CardLayoutPreset<TestField>[] = [
      ...presets,
      {
        id: "custom",
        label: "Custom Preset",
        layout: {
          topLeft: ["index"],
          topRight: ["answer"],
          bottomLeft: ["source"],
          bottomRight: ["mastery"],
        },
      },
    ];
    const html = renderInProvider("desktop", () => (
      <CardLayoutCustomizer
        layout={customPresets[2].layout}
        onLayoutChange={() => {}}
        fields={fields}
        presets={customPresets}
        pinnedTopRight={<button type="button">Pinned Menu</button>}
      />
    ));
    expect(html).toContain("data-card-pinned");
    const customBtnMatch = /<button[^>]*data-preset-id="custom"[^>]*>/.exec(html);
    expect(customBtnMatch).not.toBeNull();
    expect(customBtnMatch![0]).toContain('aria-pressed="true"');

    const unmatchedHtml = renderInProvider("desktop", () => (
      <CardLayoutCustomizer
        layout={{
          topLeft: ["source", "index"],
          topRight: [],
          bottomLeft: ["answer"],
          bottomRight: ["mastery"],
        }}
        onLayoutChange={() => {}}
        fields={fields}
        presets={customPresets}
      />
    ));
    const unmatchedCustomBtn = /<button[^>]*data-preset-id="custom"[^>]*>/.exec(unmatchedHtml);
    expect(unmatchedCustomBtn).not.toBeNull();
    expect(unmatchedCustomBtn![0]).toContain('aria-pressed="false"');
  });
});

describe("Bento grid math, editor controller, and BentoWidgetDock SSR", () => {
  type WidgetId = "stats" | "timer" | "notes";
  const widgets: Record<WidgetId, BentoWidgetSpec<WidgetId>> = {
    stats: {
      id: "stats",
      label: "Stats",
      category: "overview",
      description: "Mastery breakdown",
      defaultW: 2,
      defaultH: 2,
      minW: 1,
      minH: 1,
      maxW: 4,
      maxH: 3,
      defaultConfig: { showPercent: true },
    },
    timer: {
      id: "timer",
      label: "Focus Timer",
      category: "tools",
      description: "Pomodoro block",
      defaultW: 1,
      defaultH: 1,
      minW: 1,
      minH: 1,
      maxW: 2,
      maxH: 2,
    },
    notes: {
      id: "notes",
      label: "Sticky Note",
      category: "tools",
      description: "Pinned memo",
      allowMultiple: true,
      defaultW: 2,
      defaultH: 1,
      minW: 1,
      minH: 1,
      maxW: 3,
      maxH: 2,
    },
  };
  const config: BentoGridConfig<WidgetId> = {
    cols: 4,
    maxRows: 8,
    minEditRows: 4,
    widgets,
  };

  it("validates bounds, clamps resize, swaps on single collision, adds to first slot, reorders, and nudges", () => {
    const base: BentoGridItem<WidgetId>[] = [
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, colSpan: 2, rowSpan: 2 },
      { instanceId: "timer", widgetId: "timer", col: 2, row: 0, colSpan: 1, rowSpan: 1 },
    ];

    expect(
      clampBentoGridItem(
        { instanceId: "x", widgetId: "stats", col: 9, row: 9, colSpan: 2, rowSpan: 2 },
        config,
      ),
    ).toMatchObject({
      col: 2,
      row: 6,
      config: { showPercent: true },
    });

    expect(
      canPlaceBentoRect(
        base,
        { instanceId: "n", widgetId: "notes", col: 3, row: 0, colSpan: 1, rowSpan: 1 },
        config,
      ),
    ).toBe(true);
    expect(
      canPlaceBentoRect(
        base,
        { instanceId: "n", widgetId: "notes", col: 0, row: 0, colSpan: 1, rowSpan: 1 },
        config,
      ),
    ).toBe(false);

    expect(clampBentoResizeToFreeSpace(base, base[1], 2, 2, config)).toEqual({
      colSpan: 2,
      rowSpan: 2,
    });

    expect(
      resolveBentoGridPlacement(base, { ...base[0], colSpan: 3 }, config, "resize"),
    ).toBeNull();

    const swapped = resolveBentoGridPlacement(base, { ...base[1], col: 0, row: 0 }, config, "move");
    expect(swapped).not.toBeNull();
    const movedStats = swapped!.find((i) => i.instanceId === "stats")!;
    const movedTimer = swapped!.find((i) => i.instanceId === "timer")!;
    expect(movedTimer).toMatchObject({ col: 0, row: 0 });
    expect(movedStats).toMatchObject({ col: 2, row: 0 });

    expect(computeBentoGridRowCount(base, false, config)).toBe(2);
    expect(computeBentoGridRowCount(base, true, config)).toBe(4);

    expect(canAddBentoWidget(base, "stats", widgets)).toBe(false);
    expect(canAddBentoWidget(base, "notes", widgets)).toBe(true);
    const slot = findFirstAvailableBentoSlot(base, "notes", "notes-1", config);
    expect(slot).toEqual({
      instanceId: "notes-1",
      widgetId: "notes",
      col: 2,
      row: 1,
      colSpan: 2,
      rowSpan: 1,
    });

    const reordered = reorderBentoItem(base, "timer", -1, config);
    expect(reordered).not.toBeNull();

    const nudged = nudgeBentoItem(base, "timer", 1, 0, config);
    expect(nudged!.find((i) => i.instanceId === "timer")?.col).toBe(3);
  });

  it("commits only successful editing actions against the latest controlled items", () => {
    let current: BentoGridItem<WidgetId>[] = [];
    let commits = 0;
    renderInProvider("desktop", () => {
      const editor = createBentoGridEditor<WidgetId>({
        items: () => current,
        onCommit(next) {
          commits++;
          current = next;
        },
        widgets,
        cols: 3,
      });
      expect(editor.addWidget("stats")).toBe(true);
      expect(editor.addWidget("timer")).toBe(true);
      expect(editor.addWidget("timer")).toBe(false);
      expect(editor.nudgeWidget("timer", 1, 0)).toBe(false);
      expect(editor.nudgeWidget("timer", 0, 1)).toBe(true);
      expect(editor.items().find((item) => item.instanceId === "timer")?.row).toBe(1);
      expect(editor.reorderWidget("timer", -1)).toBe(true);
      expect(editor.reorderWidget("timer", -1)).toBe(false);
      expect(editor.removeWidget("timer")).toBe(true);
      expect(editor.removeWidget("timer")).toBe(false);
      expect(commits).toBe(5);
      expect(current).toMatchObject([{ widgetId: "stats", config: { showPercent: true } }]);
      return null;
    });
  });

  it("shares the controlled layout, widget order and grid geometry with the canvas and dock", () => {
    const html = renderInProvider("desktop", () => {
      const editor = createBentoGridEditor<WidgetId>({
        items: () => [
          { instanceId: "stats", widgetId: "stats", col: 0, row: 0, colSpan: 2, rowSpan: 2 },
        ],
        onCommit() {},
        widgets,
        widgetIds: ["timer", "stats"],
        cols: 3,
        initialEditMode: true,
        gapPx: 8,
      });
      expect(editor.widgetList).toEqual([widgets.timer, widgets.stats]);
      return (
        <>
          <BentoGridCanvas editor={editor} renderWidget={(item) => <span>{item.widgetId}</span>} />
          <BentoWidgetDock editor={editor} labels={{ triggerLabel: "Widgets" }} />
        </>
      );
    });
    expect(html).toMatch(/--st-bento-cols:\s*3/);
    expect(html).toMatch(/gap:\s*8px/);
    expect(html).toContain("Stats");
    expect(html).toContain("Widgets (1)");
  });

  it("rejects a non-positive or fractional column count before computing any slots", () => {
    for (const cols of [0, -1, 1.5, Infinity]) {
      expect(() =>
        createBentoGridEditor({ items: () => [], widgets, onCommit() {}, cols }),
      ).toThrow("cols must be a positive integer");
    }
  });

  it("renders BentoWidgetDock with custom labels & default SVG icons", () => {
    const categories: readonly BentoWidgetCategory<"overview" | "tools">[] = [
      { id: "overview", label: "Overview" },
      { id: "tools", label: "Tools" },
    ];
    let current: BentoGridItem<WidgetId>[] = [
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, colSpan: 2, rowSpan: 2 },
    ];
    const html = renderInProvider("desktop", () => {
      const editor = createBentoGridEditor<WidgetId>({
        items: () => current,
        onCommit: (next) => {
          current = next;
        },
        widgets,
      });
      return (
        <BentoWidgetDock
          editor={editor}
          widgets={[widgets.stats, widgets.timer, widgets.notes]}
          categories={categories}
          labels={{ triggerLabel: "Widgets", allowMultipleBadge: "Multi" }}
        />
      );
    });

    expect(html).toContain("data-bento-widget-dock");
    expect(html).toContain("Widgets (2)");
    expect(html).toContain("<svg");
  });

  it("renders BentoGridCanvas and BentoPlacedCard in view and edit modes", () => {
    const current: BentoGridItem<WidgetId>[] = [
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, colSpan: 2, rowSpan: 2 },
    ];
    const renderCanvas = (startEdit: boolean) =>
      renderInProvider("desktop", () => {
        const editor = createBentoGridEditor<WidgetId>({
          items: () => current,
          onCommit: () => {},
          widgets,
          initialEditMode: startEdit,
        });
        return (
          <BentoGridCanvas
            editor={editor}
            widgets={widgets}
            originalItems={current}
            onRemove={() => {}}
            onNudge={() => true}
            onReorder={() => {}}
            renderWidget={(item) => <span>Widget:{item.instanceId}</span>}
          />
        );
      });

    const viewHtml = renderCanvas(false);
    expect(viewHtml).toContain("st-bento-grid");
    expect(viewHtml).toContain("Widget:stats");
    expect(viewHtml).not.toContain("data-edit-remove");

    const editHtml = renderCanvas(true);
    expect(editHtml).toContain("data-edit-remove");
    expect(editHtml).toContain("data-edit-resize");
  });
});
