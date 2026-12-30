import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  buildIsometricBarGrid,
  computeIsometricAngle,
  computeIsometricBarFaces,
  computeIsometricProjection,
  computeIsometricQuadrant,
  createFrameCoalescer,
  orderIsometricBars,
} from "../src/cards/IsometricHeatmap";
import {
  ACTION_LIST_SIZES,
  ActionListCard,
  ACTIVITY_HEATMAP_SIZES,
  ActivityHeatmapCard,
  BentoGridCanvas,
  BentoPlacedCard,
  BentoWidgetDock,
  buildActivityHeatmapMatrix,
  canAddBentoWidget,
  canPlaceBentoRect,
  CARD_SIZES,
  CardSettingsDialog,
  CardSettingsField,
  ChecklistCard,
  clampBentoGridItem,
  computeBentoGridRowCount,
  computeActivityHeatmapBandCapacity,
  computeActivityHeatmapCellLayout,
  computeActivityHeatmapColumnCapacity,
  computeAdaptiveActivityHeatmapGrid,
  computeChecklistStats,
  computeCountdownDays,
  computeHeatmapLevel,
  computeItemPercent,
  computeProgressSegments,
  computeTrendGeometry,
  createBentoGridEditor,
  findFirstAvailableBentoSlot,
  formatCardSizeSpan,
  getCardSizeSpan,
  getPomodoroCardMetrics,
  isCardSize,
  METRIC_SIZES,
  MetricCard,
  nudgeBentoItem,
  POMODORO_SIZES,
  PROGRESS_BREAKDOWN_SIZES,
  ProgressBreakdownCard,
  QuickNoteCard,
  reorderBentoItem,
  resolveBentoGridPlacement,
  resolveBentoItemSizeChange,
  resolveBentoWidgetSizes,
  resolveActivityHeatmapGap,
  sliceActionListItems,
  TREND_SIZES,
  TrendCard,
  type BentoGridConfig,
  type BentoGridItem,
  type BentoWidgetCategory,
  type BentoWidgetSpec,
} from "../src/cards/index";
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

  it("slices action list items and validates card size helpers", () => {
    expect(sliceActionListItems(undefined, 2)).toEqual([]);
    expect(sliceActionListItems(["a", "b", "c"], 2)).toEqual(["a", "b"]);
    expect(sliceActionListItems(["a", "b"], 0)).toEqual([]);
    expect(sliceActionListItems(["a", "b"], -1)).toEqual([]);
    expect(sliceActionListItems(["a", "b"])).toEqual(["a", "b"]);

    expect(CARD_SIZES).toEqual(["compact", "wide", "tall", "large"]);
    expect(getCardSizeSpan("compact")).toEqual({ colSpan: 1, rowSpan: 1 });
    expect(getCardSizeSpan("wide")).toEqual({ colSpan: 2, rowSpan: 1 });
    expect(getCardSizeSpan("tall")).toEqual({ colSpan: 1, rowSpan: 2 });
    expect(getCardSizeSpan("large")).toEqual({ colSpan: 2, rowSpan: 2 });
    expect(formatCardSizeSpan("wide")).toBe("2×1");
    expect(formatCardSizeSpan("tall")).toBe("1×2");
    expect(isCardSize("compact")).toBe(true);
    expect(isCardSize("2x1")).toBe(false);
    expect(ACTION_LIST_SIZES).toEqual(["tall", "large"]);
  });

  it("computes heatmap intensity levels, column-major matrices, trend geometry, and checklist stats", () => {
    expect(computeHeatmapLevel(0, 20)).toBe(0);
    expect(computeHeatmapLevel(-3, 20)).toBe(0);
    expect(computeHeatmapLevel(4, 20)).toBe(1);
    expect(computeHeatmapLevel(10, 20)).toBe(2);
    expect(computeHeatmapLevel(15, 20)).toBe(3);
    expect(computeHeatmapLevel(20, 20)).toBe(4);
    expect(ACTIVITY_HEATMAP_SIZES).toEqual(["compact", "wide", "large"]);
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
    expect(POMODORO_SIZES).toEqual(["compact"]);
    expect(getPomodoroCardMetrics("compact")).toEqual({
      mode: "compact",
      ringSize: 48,
      strokeWidth: 4.5,
      showRingMeta: false,
    });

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
    "renders ProgressBreakdownCard wide overview and large breakdown sizes on %s",
    (platform) => {
      for (const size of PROGRESS_BREAKDOWN_SIZES) {
        const html = renderInProvider(platform, () => (
          <ProgressBreakdownCard
            size={size}
            surface={size === "wide" ? "plain" : "card"}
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
        expect(html).toContain(`data-size="${size}"`);
        expect(html).toContain("st-breakdown-track");
        expect(html).toContain('role="img"');
        expect(html).toContain('aria-label="Distribution 64 22 14"');

        if (size === "wide") {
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
          size="large"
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
      expect(METRIC_SIZES).toEqual(["compact", "wide"]);
      for (const size of METRIC_SIZES) {
        const html = renderInProvider(platform, () => (
          <MetricCard
            size={size}
            surface={size === "compact" ? "plain" : "card"}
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
        expect(html).toContain(`data-size="${size}"`);
        expect(html).toContain('data-tone="destructive"');
        expect(html).toContain("Exam countdown");
        expect(html).toContain("42");
        expect(html).toContain("days");

        if (size === "compact") {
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
          size="wide"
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
            { date: "12-16", count: 0 },
            { date: "12-17", count: 4 },
            { date: "12-18", count: 8 },
            { date: "12-19", count: 12 },
            { date: "12-20", count: 16 },
          ]}
        />
      ));
      expect(heatmapHtml).toContain('data-slot="activity-heatmap-card"');
      expect(heatmapHtml).toContain('data-size="wide"');
      expect(heatmapHtml).toContain("grid-template-rows:repeat(7, 12px)");
      expect(heatmapHtml).toContain("grid-template-columns:repeat(1, 12px)");
      expect(heatmapHtml).toContain('role="grid"');
      expect(heatmapHtml).toContain('role="row"');
      for (const level of ["0", "1", "2", "3", "4"]) {
        expect(heatmapHtml).toContain(
          `class="st-heatmap-legend-dot" data-tone="success" data-level="${level}"`,
        );
        expect(heatmapHtml).toContain(`data-tone="success" data-level="${level}"`);
      }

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

      for (const size of TREND_SIZES) {
        for (const kind of ["line", "bar"] as const) {
          const trendHtml = renderInProvider(platform, () => (
            <TrendCard
              size={size}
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
          expect(trendHtml).toContain('data-slot="trend-chart-viewport"');
          expect(trendHtml).toContain('aria-live="polite"');
          expect(trendHtml).toContain(`data-size="${size}"`);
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
      expect(checklistHtml).toContain(
        'role="status" aria-live="polite" aria-atomic="true" class="shrink-0 text-xs font-normal text-st-subtle-foreground tabular-nums">1/2<',
      );
      expect(checklistHtml).toContain(
        '<span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true"></span>',
      );
      expect(checklistHtml).toContain('role="checkbox"');

      const emptyChecklistHtml = renderInProvider(platform, () => (
        <ChecklistCard title="Empty goals" items={[]} />
      ));
      expect(emptyChecklistHtml).toContain(
        'role="status" aria-live="polite" aria-atomic="true" lang="en"',
      );
      expect(emptyChecklistHtml).toContain("No items");
      expect(checklistHtml).toContain('aria-checked="true"');
      expect(checklistHtml).toContain('aria-checked="false"');
      expect(checklistHtml).toContain("st-checklist-add-input");
      expect(checklistHtml).toContain("content-start auto-rows-max");
      expect(checklistHtml).toContain("@[720px]/st-card:grid-cols-3");

      const settingsHtml = renderInProvider(platform, () => (
        <MetricCard
          size="compact"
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
      expect(settingsHtml).toContain("st-card-click-trigger");
      expect(settingsHtml).not.toContain('role="button"');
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

  it("honors explicit columns={1} and responsive size layouts on ActionListCard", () => {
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
    expect(html).toContain("grid-cols-1 content-start auto-rows-[minmax(max-content,4.75rem)]");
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

    const tallHtml = renderInProvider("desktop", () => (
      <ActionListCard
        title="Tall Single Column"
        size="tall"
        items={[
          { id: "a", title: "First" },
          { id: "b", title: "Second" },
        ]}
      />
    ));
    expect(tallHtml).toContain('data-size="tall"');
    expect(tallHtml).toContain("grid-cols-1 content-start auto-rows-[minmax(max-content,4.75rem)]");
    expect(tallHtml).not.toContain("grid-cols-2");

    const largeHtml = renderInProvider("desktop", () => (
      <ActionListCard
        title="Large Grid"
        size="large"
        items={[
          { id: "a", title: "First" },
          { id: "b", title: "Second" },
        ]}
      />
    ));
    expect(largeHtml).toContain('data-size="large"');
    expect(largeHtml).toContain("@[440px]/st-card:grid-cols-2");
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
      defaultSize: "large",
      sizes: ["wide", "tall", "large"],
      defaultConfig: { showPercent: true },
    },
    timer: {
      id: "timer",
      label: "Focus Timer",
      category: "tools",
      description: "Pomodoro block",
      defaultSize: "compact",
    },
    notes: {
      id: "notes",
      label: "Sticky Note",
      category: "tools",
      description: "Pinned memo",
      allowMultiple: true,
      defaultSize: "wide",
      sizes: ["compact", "wide", "tall", "large"],
    },
  };
  const config: BentoGridConfig<WidgetId> = {
    cols: 4,
    maxRows: 8,
    minEditRows: 4,
    widgets,
  };

  it("validates bounds, resolves preset switches, swaps on single collision, adds with fallback, reorders, and nudges", () => {
    const base: BentoGridItem<WidgetId>[] = [
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, size: "large" },
      { instanceId: "timer", widgetId: "timer", col: 2, row: 0, size: "compact" },
    ];

    expect(resolveBentoWidgetSizes({ defaultSize: "wide", sizes: ["compact", "compact"] })).toEqual(
      ["wide", "compact"],
    );

    expect(
      clampBentoGridItem(
        { instanceId: "x", widgetId: "stats", col: 9, row: 9, size: "large" },
        config,
      ),
    ).toMatchObject({
      col: 2,
      row: 6,
      size: "large",
      config: { showPercent: true },
    });

    expect(
      canPlaceBentoRect(
        base,
        { instanceId: "n", widgetId: "notes", col: 3, row: 0, size: "compact" },
        config,
      ),
    ).toBe(true);
    expect(
      canPlaceBentoRect(
        base,
        { instanceId: "n", widgetId: "notes", col: 0, row: 0, size: "compact" },
        config,
      ),
    ).toBe(false);

    // Preset size changes: free switch, edge inward shift, blocked, disallowed, and no-op
    const shrunk = resolveBentoItemSizeChange(base, "stats", "wide", config);
    expect(shrunk?.find((i) => i.instanceId === "stats")).toMatchObject({
      col: 0,
      row: 0,
      size: "wide",
    });
    expect(resolveBentoItemSizeChange(base, "stats", "compact", config)).toBeNull();
    expect(resolveBentoItemSizeChange(base, "stats", "large", config)).toBeNull();
    expect(resolveBentoItemSizeChange(base, "timer", "wide", config)).toBeNull();

    const edgeItems: BentoGridItem<WidgetId>[] = [
      { instanceId: "notes-1", widgetId: "notes", col: 3, row: 0, size: "compact" },
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, size: "large" },
    ];
    const shifted = resolveBentoItemSizeChange(edgeItems, "notes-1", "wide", config);
    expect(shifted?.find((i) => i.instanceId === "notes-1")).toMatchObject({
      col: 2,
      row: 0,
      size: "wide",
    });
    expect(resolveBentoItemSizeChange(edgeItems, "notes-1", "large", config)).toMatchObject([
      { instanceId: "notes-1", col: 2, row: 0, size: "large" },
      { instanceId: "stats", col: 0, row: 0, size: "large" },
    ]);

    const blockedEdge: BentoGridItem<WidgetId>[] = [
      { instanceId: "notes-1", widgetId: "notes", col: 3, row: 0, size: "compact" },
      { instanceId: "timer", widgetId: "timer", col: 2, row: 0, size: "compact" },
    ];
    expect(resolveBentoItemSizeChange(blockedEdge, "notes-1", "wide", config)).toBeNull();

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
      size: "wide",
    });

    // When default "wide" cannot fit in row 0..1, fallback picks smaller allowed preset "compact"
    const narrowGapItems: BentoGridItem<WidgetId>[] = [
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, size: "large" },
      { instanceId: "timer", widgetId: "timer", col: 2, row: 0, size: "compact" },
      { instanceId: "notes-a", widgetId: "notes", col: 2, row: 1, size: "wide" },
    ];
    const fallbackSlot = findFirstAvailableBentoSlot(narrowGapItems, "notes", "notes-b", {
      ...config,
      maxRows: 2,
    });
    expect(fallbackSlot).toEqual({
      instanceId: "notes-b",
      widgetId: "notes",
      col: 3,
      row: 0,
      size: "compact",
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
      expect(editor.canSetWidgetSize("stats", "tall")).toBe(true);
      expect(editor.setWidgetSize("stats", "tall")).toBe(true);
      expect(editor.items().find((item) => item.instanceId === "stats")?.size).toBe("tall");
      expect(editor.setWidgetSize("stats", "compact")).toBe(false);
      expect(editor.nudgeWidget("timer", 1, 0)).toBe(false);
      expect(editor.nudgeWidget("timer", 0, 1)).toBe(true);
      expect(editor.items().find((item) => item.instanceId === "timer")?.row).toBe(1);
      expect(editor.reorderWidget("timer", -1)).toBe(true);
      expect(editor.reorderWidget("timer", -1)).toBe(false);
      expect(editor.removeWidget("timer")).toBe(true);
      expect(editor.removeWidget("timer")).toBe(false);
      expect(() => editor.focusSelectedCard()).not.toThrow();
      expect(commits).toBe(6);
      expect(current).toMatchObject([
        { widgetId: "stats", size: "tall", config: { showPercent: true } },
      ]);
      return null;
    });
  });

  it("shares the controlled layout, widget order and grid geometry with the canvas and dock", () => {
    const html = renderInProvider("desktop", () => {
      const editor = createBentoGridEditor<WidgetId>({
        items: () => [{ instanceId: "stats", widgetId: "stats", col: 0, row: 0, size: "large" }],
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
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, size: "large" },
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

  it("renders BentoGridCanvas and BentoPlacedCard in view and edit modes, hiding size selector on single-size widgets", () => {
    const multiItems: BentoGridItem<WidgetId>[] = [
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, size: "large" },
    ];
    const singleItems: BentoGridItem<WidgetId>[] = [
      { instanceId: "timer", widgetId: "timer", col: 0, row: 0, size: "compact" },
    ];
    const renderCanvas = (items: BentoGridItem<WidgetId>[], startEdit: boolean) =>
      renderInProvider("desktop", () => {
        const editor = createBentoGridEditor<WidgetId>({
          items: () => items,
          onCommit: () => {},
          widgets,
          initialEditMode: startEdit,
        });
        return (
          <BentoGridCanvas
            editor={editor}
            widgets={widgets}
            originalItems={items}
            onRemove={() => {}}
            onNudge={() => true}
            onReorder={() => {}}
            renderWidget={(item) => <span>Widget:{item.instanceId}</span>}
          />
        );
      });

    const viewHtml = renderCanvas(multiItems, false);
    expect(viewHtml).toContain("st-bento-grid");
    expect(viewHtml).toContain("Widget:stats");
    expect(viewHtml).not.toContain("data-edit-remove");

    const editMultiHtml = renderCanvas(multiItems, true);
    expect(editMultiHtml).toContain("data-edit-remove");
    expect(editMultiHtml).toContain("data-edit-size");
    expect(editMultiHtml).not.toContain("data-edit-resize");

    const editSingleHtml = renderCanvas(singleItems, true);
    expect(editSingleHtml).toContain("data-edit-remove");
    expect(editSingleHtml).not.toContain("data-edit-size");
  });

  it("indexes orderedDisplayedItems in orderedIndexById and keeps BentoPlacedCard compatible without originalItemsById", () => {
    const current: BentoGridItem<WidgetId>[] = [
      { instanceId: "timer", widgetId: "timer", col: 2, row: 1, size: "compact" },
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, size: "large" },
      { instanceId: "notes", widgetId: "notes", col: 2, row: 0, size: "wide" },
    ];
    const html = renderInProvider("desktop", () => {
      const editor = createBentoGridEditor<WidgetId>({
        items: () => current,
        onCommit: () => {},
        widgets,
        initialEditMode: true,
      });
      const indexMap = editor.orderedIndexById();
      expect(indexMap.get("stats")).toBe(0);
      expect(indexMap.get("notes")).toBe(1);
      expect(indexMap.get("timer")).toBe(2);
      expect(indexMap.get("missing")).toBeUndefined();
      return (
        <BentoPlacedCard
          item={current[0]}
          label="Timer"
          editor={editor}
          originalItems={current}
          onRemove={() => {}}
          renderWidget={(item) => <span>Standalone:{item.instanceId}</span>}
        />
      );
    });
    expect(html).toContain("Standalone:timer");
  });
});

describe("IsometricHeatmap quadrant order, scalar faces, and rAF coalescing", () => {
  it("orders bars back-to-front across all four yaw quadrants and reuses bar references", () => {
    const matrix = buildActivityHeatmapMatrix(
      [
        { id: "c0r0", date: "2026-01-01", count: 0 },
        { id: "c0r1", date: "2026-01-02", count: 4 },
        { id: "c1r0", date: "2026-01-03", count: 9 },
        { id: "c1r1", date: "2026-01-04", count: 16 },
        { id: "c2r0", date: "2026-01-05", count: 25 },
      ],
      2,
    );
    const barGrid = buildIsometricBarGrid(matrix);
    const baseOffset = computeIsometricAngle(0, matrix.cols);

    // Choose yaw values placing total angle in each of the four 90-degree quadrants
    // Q0: angle = pi/4 (sin > 0, cos > 0) -> col 0..2, row 0..1
    // Q1: angle = -pi/4 (sin < 0, cos > 0) -> col 2..0, row 0..1
    // Q2: angle = 3*pi/4 (sin > 0, cos < 0) -> col 0..2, row 1..0
    // Q3: angle = -3*pi/4 (sin < 0, cos < 0) -> col 2..0, row 1..0
    const cases = [
      {
        yaw: Math.PI / 4 - baseOffset,
        quadrant: 0,
        ids: ["c0r0", "c0r1", "c1r0", "c1r1", "c2r0"],
      },
      {
        yaw: -Math.PI / 4 - baseOffset,
        quadrant: 1,
        ids: ["c2r0", "c1r0", "c1r1", "c0r0", "c0r1"],
      },
      {
        yaw: (3 * Math.PI) / 4 - baseOffset,
        quadrant: 2,
        ids: ["c0r1", "c0r0", "c1r1", "c1r0", "c2r0"],
      },
      {
        yaw: (-3 * Math.PI) / 4 - baseOffset,
        quadrant: 3,
        ids: ["c2r0", "c1r1", "c1r0", "c0r1", "c0r0"],
      },
    ];

    const firstById = new Map(orderIsometricBars(barGrid, 0).map((item) => [item.cell.id, item]));
    for (const tc of cases) {
      const q = computeIsometricQuadrant(tc.yaw, matrix.cols);
      expect(q).toBe(tc.quadrant);
      const ordered = orderIsometricBars(barGrid, q);
      expect(ordered.map((b) => b.cell.id)).toEqual(tc.ids);
      // Every bar reuses the exact precomputed object reference
      for (const bar of ordered) {
        expect(bar).toBe(firstById.get(bar.cell.id));
      }
      // Within any column or row, depth is non-decreasing along traversal order
      const proj = computeIsometricProjection(tc.yaw, 0.72, matrix.cols, matrix.rows);
      for (let i = 0; i < ordered.length; i += 1) {
        for (let j = i + 1; j < ordered.length; j += 1) {
          const a = ordered[i].cell;
          const b = ordered[j].cell;
          if (a.col === b.col || a.row === b.row) {
            const depthA = proj.sin * a.col + proj.cos * a.row;
            const depthB = proj.sin * b.col + proj.cos * b.row;
            expect(depthB).toBeGreaterThanOrEqual(depthA - 1e-12);
          }
        }
      }
    }

    // Boundary angles where sin === 0 or cos === 0 align with dx/dy sign checks (< 0)
    expect(computeIsometricQuadrant(-baseOffset, matrix.cols)).toBe(0);
    expect(computeIsometricQuadrant(Math.PI - baseOffset, matrix.cols)).toBe(2);

    // Empty days matrix produces an empty ordered list across all quadrants
    const emptyGrid = buildIsometricBarGrid(buildActivityHeatmapMatrix([], 7));
    for (let q = 0; q < 4; q += 1) {
      expect(orderIsometricBars(emptyGrid, q)).toEqual([]);
    }
  });

  it("keeps quadrant and bar ordering stable across pitch-only and same-quadrant yaw changes", () => {
    const matrix = buildActivityHeatmapMatrix(
      [
        { id: "a", date: "2026-01-01", count: 2 },
        { id: "b", date: "2026-01-02", count: 8 },
        { id: "c", date: "2026-01-03", count: 5 },
      ],
      2,
    );
    const barGrid = buildIsometricBarGrid(matrix);
    const initialQuadrant = computeIsometricQuadrant(0, matrix.cols);
    const initialIds = orderIsometricBars(barGrid, initialQuadrant).map((b) => b.cell.id);

    // Pitch-only updates change projection tilt/rise while quadrant depends solely on yaw & cols
    const p1 = computeIsometricProjection(0, 0.35, matrix.cols, matrix.rows);
    const p2 = computeIsometricProjection(0, 1.3, matrix.cols, matrix.rows);
    expect(p1.tilt).toBeCloseTo(Math.sin(0.35), 12);
    expect(p2.tilt).toBeCloseTo(Math.sin(1.3), 12);
    expect(computeIsometricQuadrant(0, matrix.cols)).toBe(initialQuadrant);

    // Same-quadrant yaw updates keep the same quadrant and identical bar order
    expect(computeIsometricQuadrant(0.15, matrix.cols)).toBe(initialQuadrant);
    expect(
      orderIsometricBars(barGrid, computeIsometricQuadrant(0.15, matrix.cols)).map(
        (b) => b.cell.id,
      ),
    ).toEqual(initialIds);

    // Crossing into another quadrant changes the quadrant and bar order
    const nextQuadrant = computeIsometricQuadrant(-1.2, matrix.cols);
    expect(nextQuadrant).not.toBe(initialQuadrant);
    expect(orderIsometricBars(barGrid, nextQuadrant).map((b) => b.cell.id)).not.toEqual(initialIds);
  });

  it("produces scalar polygon coordinates matching reference point projection across all quadrants", () => {
    const matrix = buildActivityHeatmapMatrix(
      [
        { id: "z", date: "2026-01-01", count: 0 },
        { id: "m", date: "2026-01-02", count: 9 },
        { id: "h", date: "2026-01-03", count: 16 },
      ],
      2,
    );
    const barGrid = buildIsometricBarGrid(matrix);
    const bars = orderIsometricBars(barGrid, 0);

    const parsePoints = (poly: string) =>
      poly.split(" ").map((pair) => pair.split(",").map(Number));

    const yaws = [0.2, -1.1, 2.2, -2.5];
    const pitches = [0.25, 0.72, 1.35];

    for (const yaw of yaws) {
      for (const pitch of pitches) {
        const proj = computeIsometricProjection(yaw, pitch, matrix.cols, matrix.rows);
        const angle = computeIsometricAngle(yaw, matrix.cols);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const tilt = Math.sin(pitch);
        const rise = Math.cos(pitch);
        const dx = sin < 0 ? -0.43 : 0.43;
        const dy = cos < 0 ? -0.43 : 0.43;
        const refPoint = (x: number, y: number, z: number): [number, number] => [
          cos * x - sin * y,
          (sin * x + cos * y) * tilt - z * rise,
        ];

        for (const bar of bars) {
          const faces = computeIsometricBarFaces(bar, proj);
          const count = bar.day.count;
          const h = count > 0 ? 2.8 * Math.sqrt(count / matrix.maxCount) : 0.04;
          const x = bar.cell.col + 0.5;
          const y = bar.cell.row + 0.5;

          const a = refPoint(x + dx, y + dy, h);
          const b = refPoint(x - dx, y + dy, h);
          const c = refPoint(x - dx, y - dy, h);
          const d = refPoint(x + dx, y - dy, h);
          const b0 = refPoint(x - dx, y + dy, 0);
          const d0 = refPoint(x + dx, y - dy, 0);
          const base = refPoint(x + dx, y + dy, 0);

          const expected = {
            top: [a, b, c, d],
            left: [a, b, b0, base],
            right: [a, d, d0, base],
          };

          for (const face of ["top", "left", "right"] as const) {
            const actual = parsePoints(faces[face]);
            expect(actual).toHaveLength(4);
            for (let i = 0; i < 4; i += 1) {
              expect(actual[i][0]).toBeCloseTo(expected[face][i][0], 12);
              expect(actual[i][1]).toBeCloseTo(expected[face][i][1], 12);
            }
          }
        }
      }
    }
  });

  it("coalesces rapid drag updates per animation frame, flushes on normal end, and cancels on escape", () => {
    const committed: Array<{ yaw: number; pitch: number }> = [];
    const queue = new Map<number, FrameRequestCallback>();
    let nextId = 1;
    const cancelledIds: number[] = [];

    const coalescer = createFrameCoalescer<{ yaw: number; pitch: number }>(
      (cam) => committed.push(cam),
      (cb) => {
        const id = nextId++;
        queue.set(id, cb);
        return id;
      },
      (id) => {
        cancelledIds.push(id);
        queue.delete(id);
      },
    );

    // Multiple rapid pointermove events schedule only one rAF callback
    coalescer.schedule({ yaw: 0.1, pitch: 0.72 });
    coalescer.schedule({ yaw: 0.2, pitch: 0.74 });
    coalescer.schedule({ yaw: 0.35, pitch: 0.78 });
    expect(queue.size).toBe(1);
    expect(committed).toEqual([]);

    // Running the frame commits only the latest camera target
    const firstCb = queue.get(1)!;
    queue.delete(1);
    firstCb(16);
    expect(committed).toEqual([{ yaw: 0.35, pitch: 0.78 }]);

    // Normal drag completion flushes a pending target and cancels its frame
    coalescer.schedule({ yaw: 0.5, pitch: 0.8 });
    expect(queue.size).toBe(1);
    coalescer.flush();
    expect(queue.size).toBe(0);
    expect(cancelledIds).toEqual([2]);
    expect(committed).toEqual([
      { yaw: 0.35, pitch: 0.78 },
      { yaw: 0.5, pitch: 0.8 },
    ]);

    // Escape/cancel drops the pending update and cancels the scheduled frame
    coalescer.schedule({ yaw: 0.9, pitch: 0.9 });
    expect(queue.size).toBe(1);
    const staleCb = queue.get(3)!;
    coalescer.cancel();
    expect(queue.size).toBe(0);
    expect(cancelledIds).toEqual([2, 3]);
    // Even if a stale callback were invoked, it must not commit
    staleCb(32);
    expect(committed).toEqual([
      { yaw: 0.35, pitch: 0.78 },
      { yaw: 0.5, pitch: 0.8 },
    ]);
  });
});
