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

  test("TransferBoard moves items across columns via keyboard", async ({ page }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/transfer-board");
    const section = page.locator('[data-example-id="transfer-board"]');
    const lists = section.locator('[data-slot="transfer-board-list"]');
    const queueList = lists.filter({ hasText: "To review" });
    const doneList = lists.filter({ hasText: "Reviewed" });

    await expect(queueList).toContainText("Limits & Continuity");
    await expect(doneList).not.toContainText("Limits & Continuity");

    const item = queueList.locator('[data-slot="transfer-board-item"]', {
      hasText: "Limits & Continuity",
    });
    await item.focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");

    await expect(doneList).toContainText("Limits & Continuity");
    await expect(queueList).not.toContainText("Limits & Continuity");

    tracker.assertNoErrors();
  });

  test("CardLayoutCustomizer switches presets and resets cleanly", async ({ page }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/card-layout-customizer");
    const section = page.locator('[data-example-id="card-layout-customizer"]');
    await expect(section).toBeVisible();

    const presetGroup = section.getByRole("group", { name: /layout presets|presets/i }).first();
    const presets = presetGroup.locator("button");
    const presetCount = await presets.count();
    expect(presetCount).toBeGreaterThanOrEqual(2);

    await presets.nth(1).click();
    await expect(presets.nth(1)).toHaveAttribute("aria-pressed", "true");

    const resetButton = section.getByRole("button", { name: /Reset/i }).first();
    await expect(resetButton).toBeVisible();
    await resetButton.click();

    await expect(presets.nth(0)).toHaveAttribute("aria-pressed", "true");

    tracker.assertNoErrors();
  });
});
