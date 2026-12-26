import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test.describe("extracted primitives and dashboard card customizer", () => {
  test("InlineEditableText commits on Enter and cancels on Escape via F2", async ({ page }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/inline-editable");
    const section = page.locator('[data-example-id="inline-editable"]');
    const firstTitle = section.getByText("Calculus — Limits & Continuity");
    await expect(firstTitle).toBeVisible();

    await firstTitle.dblclick();
    const editInput = section.getByRole("textbox", {
      name: "Edit Calculus — Limits & Continuity",
    });
    await expect(editInput).toBeFocused();
    await editInput.fill("Multivariable Calculus");
    await page.keyboard.press("Enter");

    await expect(section.getByRole("status")).toContainText("Renamed to: Multivariable Calculus");
    const renamed = section.getByText("Multivariable Calculus").first();
    await expect(renamed).toBeVisible();

    await renamed.focus();
    await page.keyboard.press("F2");
    const secondEditInput = section.getByRole("textbox", { name: "Edit Multivariable Calculus" });
    await expect(secondEditInput).toBeFocused();
    await secondEditInput.fill("Discarded Draft");
    await page.keyboard.press("Escape");

    await expect(secondEditInput).toBeHidden();
    await expect(section.getByText("Multivariable Calculus").first()).toBeVisible();

    tracker.assertNoErrors();
  });

  test("InlineEditableText controller starts editing and CommandDialog syncs controlled query", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/inline-editable");
    const inlineSection = page.locator('[data-example-id="inline-editable"]');
    await inlineSection.getByRole("button", { name: "Rename" }).click();
    const manualInput = inlineSection.getByRole("textbox", { name: "Edit manual title" });
    await expect(manualInput).toBeFocused();
    await manualInput.fill("Conditional Probability");
    await page.keyboard.press("Enter");
    await expect(inlineSection.getByRole("status")).toContainText(
      "Renamed to: Conditional Probability",
    );

    await page.goto("/#/components/avatar-hover-command");
    const cmdSection = page.locator('[data-example-id="avatar-hover-command"]');
    await cmdSection.getByRole("button", { name: "Open command palette" }).click();
    const cmdInput = page.getByRole("combobox", { name: "Search commands" });
    await cmdInput.fill("cards");
    await expect(page.getByRole("dialog").getByText("Query: cards")).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Clear" }).click();
    await expect(cmdInput).toHaveValue("");
    await page.keyboard.press("Escape");

    tracker.assertNoErrors();
  });

  test("HeatmapGrid supports 2D roving keyboard navigation", async ({ page }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/heatmap-grid");
    const section = page.locator('[data-example-id="heatmap-grid"]');
    await expect(section).toContainText("(2, 3)");

    const startCell = section.getByRole("gridcell", { name: /Row 2 Col 3:/ });
    await startCell.focus();
    await expect(startCell).toBeFocused();

    await page.keyboard.press("ArrowRight");
    await expect(section.getByRole("gridcell", { name: /Row 2 Col 4:/ })).toBeFocused();
    await expect(section).toContainText("(2, 4)");

    await page.keyboard.press("ArrowDown");
    await expect(section.getByRole("gridcell", { name: /Row 3 Col 4:/ })).toBeFocused();
    await expect(section).toContainText("(3, 4)");

    tracker.assertNoErrors();
  });

  test("Bento canvas and dock share default keyboard and add actions", async ({ page }) => {
    const tracker = trackPageErrors(page);
    await page.goto("/#/components/bento-grid-editor");
    await page.getByRole("button", { name: "Customize Grid" }).click();
    const card = page.locator(".st-bento-cell").filter({ hasText: "Countdown" });
    await expect(card).toHaveCSS("grid-column-start", "3");
    await card.press("ArrowRight");
    await expect(card).toHaveCSS("grid-column-start", "4");
    await card.press("Delete");
    await expect(card).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Earlier" })).toHaveCount(0);
    await page.getByRole("button", { name: "Open widget dock" }).click();
    await page.getByRole("button", { name: "Add Countdown" }).click();
    await expect(card).toHaveCSS("grid-column-start", "3");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Done" }).click();
    await expect(card).not.toHaveAttribute("tabindex");
    tracker.assertNoErrors();
  });

  test("Bento preserves memo focus and selection across saves and resizes", async ({ page }) => {
    const tracker = trackPageErrors(page);
    await page.goto("/#/components/bento-grid-editor");
    await page.getByRole("button", { name: "Customize Grid" }).click();
    await page.getByRole("button", { name: "Open widget dock" }).click();
    await page.getByText("Tools", { exact: true }).click();
    await page.getByRole("button", { name: "Add Quick Memo" }).click();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Done" }).click();

    const note = page.getByRole("textbox", { name: "Quick Memo" });
    const size = page.locator('[data-slot="quick-note-card"]').getByText(/^\d+×\d+$/);
    await expect(size).toBeVisible();
    const initial = await size.innerText();
    await note.fill("ac");
    await expect(note).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.insertText("b");
    await expect(note).toHaveValue("abc");
    await page.locator(".st-bento-grid").evaluate((grid) => {
      grid.style.width = "80%";
    });
    await expect(size).not.toHaveText(initial);
    await expect(note).toBeFocused();
    await page.keyboard.insertText("!");
    await expect(note).toHaveValue("ab!c");
    tracker.assertNoErrors();
  });

  test("dashboard cards switch across 1x1, 1x2, 2x1, 2x2 bento grid sizes", async ({ page }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/progress-breakdown-card");
    const progressSection = page.locator('[data-example-id="progress-breakdown-card"]');
    await expect(progressSection).toHaveAttribute("data-example-platform", "desktop");
    await expect(
      progressSection.getByRole("radiogroup", { name: /Component viewport|组件预览端/i }),
    ).toHaveCount(0);
    const progressGroup = progressSection.getByRole("radiogroup", {
      name: /Progress card layout|统计卡布局/i,
    });
    const progressCard = progressSection.locator('[data-slot="progress-breakdown-card"]').first();
    const progressTiles = progressCard.locator(".st-metric-tile");

    await progressGroup.getByRole("radio", { name: "1×2" }).click();
    await expect(progressCard).toHaveAttribute("data-layout", "1x2");
    await expect(progressTiles).toHaveCount(3);
    const box1x2 = await progressCard.boundingBox();
    expect(box1x2).not.toBeNull();
    const progress1x2Overflow = await progressCard.evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));
    expect(progress1x2Overflow.scrollHeight).toBeLessThanOrEqual(
      progress1x2Overflow.clientHeight + 2,
    );
    expect(progress1x2Overflow.scrollWidth).toBeLessThanOrEqual(
      progress1x2Overflow.clientWidth + 2,
    );

    await progressGroup.getByRole("radio", { name: "2×2" }).click();
    await expect(progressCard).toHaveAttribute("data-layout", "2x2");
    await expect(progressTiles).toHaveCount(3);
    const box2x2 = await progressCard.boundingBox();
    expect(box2x2).not.toBeNull();
    expect(box2x2!.height).toBeGreaterThan(box1x2!.height * 1.5);
    const progress2x2Overflow = await progressCard.evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));
    expect(progress2x2Overflow.scrollHeight).toBeLessThanOrEqual(
      progress2x2Overflow.clientHeight + 2,
    );
    expect(progress2x2Overflow.scrollWidth).toBeLessThanOrEqual(
      progress2x2Overflow.clientWidth + 2,
    );

    // createCardBoxSize ignores hidden-tab resizes and resyncs when visibility returns.
    const meters2x2 = await progressCard.locator('[data-slot="meter"]').count();
    expect(meters2x2).toBeGreaterThan(0);
    await page.evaluate(() => {
      const win = window as Window & { __stHidden?: boolean };
      win.__stHidden = true;
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => (win.__stHidden ? "hidden" : "visible"),
      });
    });
    await progressGroup.getByRole("radio", { name: "1×2" }).click();
    await expect(progressCard).toHaveAttribute("data-layout", "1x2");
    await page.waitForTimeout(100);
    await expect(progressCard.locator('[data-slot="meter"]')).toHaveCount(meters2x2);
    await page.evaluate(() => {
      const win = window as Window & { __stHidden?: boolean };
      win.__stHidden = false;
      document.dispatchEvent(new Event("visibilitychange"));
      Reflect.deleteProperty(document, "visibilityState");
    });
    await expect(progressCard.locator('[data-slot="meter"]')).toHaveCount(0);

    await page.goto("/#/components/metric-card");
    const metricSection = page.locator('[data-example-id="metric-card"]');
    await expect(metricSection).toHaveAttribute("data-example-platform", "desktop");
    await expect(
      metricSection.getByRole("radiogroup", { name: /Component viewport|组件预览端/i }),
    ).toHaveCount(0);
    const metricGroup = metricSection.getByRole("radiogroup", {
      name: /Metric card layout|指标卡布局/i,
    });
    const metricCard = metricSection.locator('[data-slot="metric-card"]').first();
    const metricTiles = metricCard.locator(".st-metric-tile");

    await metricGroup.getByRole("radio", { name: "1×1" }).click();
    await expect(metricCard).toHaveAttribute("data-layout", "1x1");
    await expect(metricTiles).toHaveCount(0);
    const metricBox1x1 = await metricCard.boundingBox();
    expect(metricBox1x1).not.toBeNull();

    await metricGroup.getByRole("radio", { name: "1×2" }).click();
    await expect(metricCard).toHaveAttribute("data-layout", "1x2");
    await expect(metricTiles).toHaveCount(2);
    const metricBox1x2 = await metricCard.boundingBox();
    expect(metricBox1x2).not.toBeNull();
    expect(metricBox1x2!.width).toBeGreaterThan(metricBox1x1!.width * 1.5);
    const desktopOverflow = await metricCard.evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));
    expect(desktopOverflow.scrollHeight).toBeLessThanOrEqual(desktopOverflow.clientHeight + 2);
    expect(desktopOverflow.scrollWidth).toBeLessThanOrEqual(desktopOverflow.clientWidth + 2);

    await page.goto("/#/components/action-list-card");
    const actionSection = page.locator('[data-example-id="action-list-card"]');
    await expect(actionSection).toHaveAttribute("data-example-platform", "desktop");
    await expect(
      actionSection.getByRole("radiogroup", { name: /Component viewport|组件预览端/i }),
    ).toHaveCount(0);
    const actionGroup = actionSection.getByRole("radiogroup", {
      name: /Action list card size|行动列表卡尺寸/i,
    });
    const actionCard = actionSection.locator('[data-slot="action-list-card"]').first();
    for (const [label, layout] of [
      ["2×1", "2x1"],
      ["3×1", "3x1"],
      ["4×1", "4x1"],
      ["2×2", "2x2"],
      ["3×2", "3x2"],
      ["4×2", "4x2"],
    ] as const) {
      await actionGroup.getByRole("radio", { name: label }).click();
      await expect(actionCard).toHaveAttribute("data-layout", layout);
    }

    await actionGroup.getByRole("radio", { name: "2×1" }).click();
    await expect(actionCard).toHaveAttribute("data-layout", "2x1");
    const firstActionRow = actionCard.locator(".st-home-row").first();
    await expect(firstActionRow).toBeVisible();
    await firstActionRow.evaluate((el) => {
      (el as HTMLElement & { __stRowTag?: string }).__stRowTag = "kept";
    });
    for (const [label, layout] of [
      ["2×2", "2x2"],
      ["3×2", "3x2"],
    ] as const) {
      await actionGroup.getByRole("radio", { name: label }).click();
      await expect(actionCard).toHaveAttribute("data-layout", layout);
      const tag = await actionCard
        .locator(".st-home-row")
        .first()
        .evaluate((el) => (el as HTMLElement & { __stRowTag?: string }).__stRowTag);
      expect(tag).toBe("kept");
    }

    await page.goto("/#/components/checklist-card");
    const checklistSection = page.locator('[data-example-id="checklist-card"]');
    const firstCheck = checklistSection.locator('[role="checkbox"]').first();
    await expect(firstCheck).toBeVisible();
    const initialChecked = await firstCheck.getAttribute("aria-checked");
    await firstCheck.evaluate((el) => {
      (el as HTMLElement & { __stCheckTag?: string }).__stCheckTag = "kept";
    });
    await firstCheck.focus();
    await firstCheck.press("Space");
    await expect(firstCheck).toHaveAttribute(
      "aria-checked",
      initialChecked === "true" ? "false" : "true",
    );
    const checkState = await firstCheck.evaluate((el) => ({
      tag: (el as HTMLElement & { __stCheckTag?: string }).__stCheckTag,
      focused: document.activeElement === el,
    }));
    expect(checkState).toEqual({ tag: "kept", focused: true });

    await page.goto("/#/components/quick-search-card");
    const searchSection = page.locator('[data-example-id="quick-search-card"]');
    await expect(searchSection).toHaveAttribute("data-example-platform", "desktop");
    await expect(
      searchSection.getByRole("radiogroup", { name: /Component viewport|组件预览端/i }),
    ).toHaveCount(0);
    const searchGroup = searchSection.getByRole("radiogroup", {
      name: /Quick search card size|快捷搜题卡尺寸/i,
    });
    const searchCard = searchSection.locator('[data-slot="quick-search-card"]').first();
    for (const [label, layout] of [
      ["1×2", "1x2"],
      ["2×2", "2x2"],
    ] as const) {
      await searchGroup.getByRole("radio", { name: label }).click();
      await expect(searchCard).toHaveAttribute("data-layout", layout);
    }

    tracker.assertNoErrors();
  });

  test("study extension components support interactive option reveal and review rating", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/option-list");
    const optionSection = page.locator('[data-example-id="option-list"]');
    const resetButton = optionSection.getByRole("button", { name: /Reset|清空/i });
    const optA = optionSection.locator('[data-option-value="a"]');
    const optB = optionSection.locator('[data-option-value="b"]');

    await resetButton.click();
    await optA.focus();
    await page.keyboard.press("ArrowDown");
    await expect(optB).toBeFocused();
    await expect(optB).toHaveAttribute("aria-checked", "true");

    await optionSection.getByRole("switch", { name: /Arrow selects|方向键选中/i }).click();
    await resetButton.click();
    await optA.focus();
    await page.keyboard.press("ArrowDown");
    await expect(optB).toBeFocused();
    await expect(optB).toHaveAttribute("aria-checked", "false");
    await expect(optB).toHaveAttribute("tabindex", "0");
    await expect(optionSection.getByRole("status")).toContainText(
      /Selected:\s*(None|无)|已选:\s*无/i,
    );

    await resetButton.focus();
    await expect(optA).toHaveAttribute("tabindex", "0");
    await expect(optB).toHaveAttribute("tabindex", "-1");

    await optA.focus();
    await page.keyboard.press("End");
    const optD = optionSection.locator('[data-option-value="d"]');
    await expect(optD).toBeFocused();
    await expect(optD).toHaveAttribute("aria-checked", "false");

    await page.keyboard.press("Home");
    await expect(optA).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(optB).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(optB).toHaveAttribute("aria-checked", "true");

    await resetButton.click();
    await optA.focus();
    await page.keyboard.press("ArrowDown");
    await expect(optB).toBeFocused();
    await page.keyboard.press("Space");
    await expect(optB).toHaveAttribute("aria-checked", "true");

    await optionSection.getByRole("radio", { name: /Lagrange Mean Value/i }).click();
    await optionSection.getByRole("button", { name: /Check answer/i }).click();
    await expect(optionSection.getByRole("status")).toContainText(/Answer: A/i);
    await expect(optionSection.locator('[data-option-value="a"]')).toHaveAttribute(
      "data-status",
      "correct",
    );

    await page.goto("/#/components/review-bar");
    const reviewSection = page.locator('[data-example-id="review-bar"]');
    await reviewSection.getByRole("button", { name: /Show answer/i }).click();
    await reviewSection.getByRole("button", { name: /Mastered/i }).click();
    await expect(reviewSection.getByRole("status")).toContainText(/Rated: mastered/i);

    tracker.assertNoErrors();
  });

  test("VirtualList keeps the visible row still on every frame when earlier rows resize", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);
    await page.goto("/#/components/virtual-list");
    const list = page.locator('[data-example-id="virtual-list"] [data-virtual-list]');
    await expect(list.locator('[data-virtual-index="0"]')).toBeVisible();
    const result = await list.evaluate(async (el) => {
      const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const row = (i: number) => el.querySelector<HTMLElement>(`[data-virtual-index="${i}"]`)!;
      await document.fonts.ready;
      await frame();
      el.scrollTop = 130;
      await frame();
      await frame();
      const anchor = row(4);
      const above = row(0);
      const top = anchor.getBoundingClientRect().top;
      const initial = el.scrollTop;
      const drift: number[] = [];
      const offsets: number[] = [];
      const h = above.getBoundingClientRect().height;
      for (const padding of [80, 0]) {
        above.style.height = h + padding + "px";
        for (let i = 0; i < 3; i++) {
          await frame();
          drift.push(Math.abs(anchor.getBoundingClientRect().top - top));
        }
        offsets.push(el.scrollTop - initial);
      }
      return { drift, offsets };
    });
    expect(result.offsets).toEqual([80, 0]);
    expect(Math.max(...result.drift)).toBeLessThanOrEqual(1);
    tracker.assertNoErrors();
  });

  test("VirtualList controller scrolls to a distant row and back", async ({ page }) => {
    const tracker = trackPageErrors(page);
    await page.goto("/#/components/virtual-list");
    const section = page.locator('[data-example-id="virtual-list"]');
    const first = section.locator('[data-virtual-index="0"]');
    const target = section.locator('[data-virtual-index="119"]');
    await expect(first).toBeInViewport();
    await expect(target).toHaveCount(0);
    await section.getByRole("button", { name: "Jump to #120" }).click();
    await expect(target).toBeInViewport();
    await expect(first).toHaveCount(0);
    await section.getByRole("button", { name: "Top", exact: true }).click();
    await expect(first).toBeInViewport();
    await expect(target).toHaveCount(0);
    tracker.assertNoErrors();
  });

  test("FilterPopover defaults to icon-only with tooltip and expands for active filters", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/filter-popover");
    const section = page.locator('[data-example-id="filter-popover"]');
    const trigger = section.locator(".st-filter-popover-trigger");
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute("data-icon-only", "true");
    await expect(trigger).toHaveText("");

    const idleBox = await trigger.boundingBox();
    expect(idleBox).not.toBeNull();
    expect(Math.abs((idleBox?.width ?? 0) - (idleBox?.height ?? 0))).toBeLessThanOrEqual(1);

    await trigger.hover();
    const tooltip = page.getByRole("tooltip", { name: /Filters and sorting|筛选与排序/ });
    await expect(tooltip).toBeVisible();

    await trigger.click();
    const popover = page.locator(".st-filter-popover-content");
    await expect(popover).toBeVisible();
    await expect(tooltip).toBeHidden();

    const popoverBox = await popover.boundingBox();
    expect(popoverBox).not.toBeNull();
    expect(popoverBox?.width ?? 0).toBeGreaterThan(0);
    expect(popoverBox?.width ?? 0).toBeLessThanOrEqual(384);
    const popoverOverflow = await popover.evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(popoverOverflow).toBe(false);

    await popover.getByRole("button", { name: /Due|待复习/ }).click();
    await expect(trigger).toHaveAttribute("data-active", "true");
    await expect(trigger).not.toHaveAttribute("data-icon-only", "true");
    await expect(trigger).toContainText(/Due|待复习/);

    const calculusChip = popover.getByRole("button", { name: /Calculus|微积分/ });
    const algebraChip = popover.getByRole("button", { name: /Linear Algebra|线性代数/ });
    await calculusChip.click();
    await expect(calculusChip).toHaveAttribute("aria-pressed", "true");
    await expect(trigger.locator(".st-filter-popover-count")).toHaveText("2");
    await expect(trigger).not.toContainText(/Filters|筛选/);

    await algebraChip.click();
    await expect(calculusChip).toHaveAttribute("aria-pressed", "true");
    await expect(algebraChip).toHaveAttribute("aria-pressed", "true");
    await expect(trigger.locator(".st-filter-popover-count")).toHaveText("3");

    await calculusChip.click();
    await expect(calculusChip).toHaveAttribute("aria-pressed", "false");
    await expect(algebraChip).toHaveAttribute("aria-pressed", "true");
    await expect(trigger.locator(".st-filter-popover-count")).toHaveText("2");

    await expect(section.locator(".st-filter-popover-clear")).toHaveCount(0);
    await expect(popover.locator(".st-filter-popover-footer")).toHaveCount(0);

    await popover.getByRole("button", { name: /Due|待复习/ }).click();
    await algebraChip.click();
    await page.keyboard.press("Escape");
    await expect(popover).toBeHidden();

    await expect(trigger).toHaveAttribute("data-icon-only", "true");
    await expect(trigger).not.toHaveAttribute("data-active", "true");
    await expect(trigger).toHaveText("");

    tracker.assertNoErrors();
  });

  test("hardened primitives support keyboard operability and valid ARIA semantics", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    // 1. TruncatedTextTooltip: focusable when overflowing, opens tooltip on keyboard focus, Escape dismisses.
    await page.goto("/#/components/tooltips");
    const tooltipSection = page.locator('[data-example-id="tooltips"]');
    const truncated = tooltipSection
      .locator("span.truncate")
      .filter({ hasText: /Mean Value Theorem & Taylor Expansion Summary Notes/ });
    await expect(truncated).toBeVisible();
    await expect(truncated).toHaveAttribute("tabindex", "0");

    // Focus previous button and press Tab so keyboard modality triggers focus tooltip.
    const highlightBtn = tooltipSection.getByRole("button", { name: "H", exact: true });
    await highlightBtn.focus();
    await page.keyboard.press("Tab");
    await expect(truncated).toBeFocused();
    const overflowTip = page.getByRole("tooltip", {
      name: /Mean Value Theorem & Taylor Expansion Summary Notes/,
    });
    await expect(overflowTip).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(overflowTip).toBeHidden();
    await expect(truncated).toBeFocused();

    // 2. InlineEditableText: exposes role="button" and activates edit mode on Enter and Space.
    await page.goto("/#/components/inline-editable");
    const editableSection = page.locator('[data-example-id="inline-editable"]');
    const editableBtn = editableSection
      .locator('[role="button"]')
      .filter({ hasText: "Calculus — Limits & Continuity" })
      .first();
    await expect(editableBtn).toBeVisible();
    await editableBtn.focus();
    await page.keyboard.press("Enter");
    const enterInput = editableSection.getByRole("textbox", {
      name: "Edit Calculus — Limits & Continuity",
    });
    await expect(enterInput).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(enterInput).toBeHidden();

    await editableBtn.focus();
    await page.keyboard.press("Space");
    await expect(enterInput).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(enterInput).toBeHidden();

    // 3. ActivityHeatmapCard: every gridcell is inside a role="row" under role="grid" with non-contents layout and roving focus.
    await page.goto("/#/components/activity-heatmap-card");
    const heatmapSection = page.locator('[data-example-id="activity-heatmap-card"]');
    const heatmapGrid = heatmapSection.locator('[role="grid"]').first();
    await expect(heatmapGrid).toBeVisible();
    const gridAudit = await heatmapGrid.evaluate((grid) => {
      const rows = Array.from(grid.querySelectorAll<HTMLElement>('[role="row"]'));
      const cells = Array.from(grid.querySelectorAll<HTMLElement>('[role="gridcell"]'));
      const invalidCells = cells.filter(
        (cell) => cell.parentElement?.getAttribute("role") !== "row",
      ).length;
      const contentsRows = rows.filter(
        (row) => getComputedStyle(row).display === "contents",
      ).length;
      const firstCellRect = cells[0]?.getBoundingClientRect();
      return {
        rowCount: rows.length,
        cellCount: cells.length,
        invalidCells,
        contentsRows,
        cellWidth: firstCellRect?.width ?? 0,
        cellHeight: firstCellRect?.height ?? 0,
      };
    });
    expect(gridAudit.rowCount).toBeGreaterThan(0);
    expect(gridAudit.cellCount).toBeGreaterThan(0);
    expect(gridAudit.invalidCells).toBe(0);
    expect(gridAudit.contentsRows).toBe(0);
    expect(Math.abs(gridAudit.cellWidth - gridAudit.cellHeight)).toBeLessThanOrEqual(1);

    const enabledCells = heatmapGrid.locator('[role="gridcell"]:not([disabled])');
    const firstEnabled = enabledCells.first();
    await firstEnabled.focus();
    await expect(firstEnabled).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(firstEnabled).not.toBeFocused();
    const focusedRole = await page.evaluate(() => document.activeElement?.getAttribute("role"));
    expect(focusedRole).toBe("gridcell");

    // 4. TrendCard: focusable chart viewport navigates points with ArrowLeft/ArrowRight/Home/End without nested-interactive conflicts.
    await page.goto("/#/components/trend-card");
    const trendSection = page.locator('[data-example-id="trend-card"]');
    const trendCard = trendSection.locator('[data-slot="trend-card"]').first();
    await expect(trendCard).toBeVisible();
    await expect(trendCard).not.toHaveAttribute("role", "button");

    const chartViewport = trendCard.locator('[data-slot="trend-chart-viewport"]');
    const liveRegion = chartViewport.locator('[aria-live="polite"]');
    await chartViewport.focus();
    await expect(chartViewport).toBeFocused();
    const initialSummary = (await liveRegion.textContent())?.trim() ?? "";
    expect(initialSummary.length).toBeGreaterThan(0);

    await page.keyboard.press("Home");
    const firstSummary = (await liveRegion.textContent())?.trim() ?? "";
    expect(firstSummary.length).toBeGreaterThan(0);
    expect(firstSummary).not.toBe(initialSummary);

    await page.keyboard.press("ArrowRight");
    const secondSummary = (await liveRegion.textContent())?.trim() ?? "";
    expect(secondSummary).not.toBe(firstSummary);

    await page.keyboard.press("End");
    await expect(liveRegion).toHaveText(initialSummary);

    // Settings dialog did not open during chart keyboard navigation.
    await expect(page.getByRole("dialog")).toHaveCount(0);

    tracker.assertNoErrors();
  });
});
