import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test.describe("core interactive components", () => {
  test("Undo toast shows one actionable notice and restores the sample card", async ({ page }) => {
    const tracker = trackPageErrors(page);
    await page.goto("/#/components/toasts");
    await page.getByRole("button", { name: "Undo toast" }).click();
    const notices = page.locator('[data-slot="toast"]');
    const removed = notices.filter({ hasText: "Removed sample card" });
    await expect(removed).toHaveCount(1);
    await expect(removed.locator(".st-toast-action-progress")).toBeVisible();
    await removed.getByRole("button", { name: "Undo", exact: true }).click();
    await expect(notices.filter({ hasText: "Restored sample card" })).toHaveCount(1);
    await expect(removed).toHaveCount(0);
    tracker.assertNoErrors();
  });

  test("SegmentedControl keyboard navigation updates SegmentedOptions counts and stage platform", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/segments");
    const section = page.locator('[data-example-id="segments"]');
    await expect(section).toBeVisible();

    const weekOption = section.getByRole("radio", { name: "Week" });
    await expect(weekOption).toHaveAttribute("aria-checked", "true");
    await expect(section.getByRole("radio", { name: /All\s*24/ })).toBeVisible();

    await weekOption.focus();
    await page.keyboard.press("ArrowRight");
    await expect(section.getByRole("radio", { name: "Month" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(section.getByRole("radio", { name: /All\s*90/ })).toBeVisible();

    await section.getByRole("radio", { name: "Today" }).click();
    await expect(section.getByRole("radio", { name: /Due\s*0/ })).toBeVisible();

    await section.getByRole("radio", { name: "Mobile" }).click();
    await expect(section).toHaveAttribute("data-example-platform", "mobile");

    tracker.assertNoErrors();
  });

  test("RichInput supports keyboard autocomplete insertion, submit, and clear", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/rich-input");
    const section = page.locator('[data-example-id="rich-input"]');
    const input = section.getByRole("combobox", { name: "Structured query input" });
    await expect(input).toBeVisible();

    await section.getByRole("button", { name: "Clear query" }).click();
    await expect(input).toHaveValue("");

    await input.click();
    await input.pressSequentially("status:");

    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible();

    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(input).toHaveValue(/status:\S+/);

    await page.keyboard.press("Enter");
    await expect(section.getByRole("status").filter({ hasText: "Submitted:" })).toBeVisible();

    tracker.assertNoErrors();
  });

  test("Dialog inherits dark scope in portal and restores focus to trigger on Escape", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/dialogs");
    await page.getByRole("radio", { name: "Dark" }).click();

    const trigger = page.getByRole("button", { name: "Open anchored dialog" });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Anchored scrollable dialog" })).toBeVisible();
    await expect(dialog).toHaveAttribute("data-studia-root", "");
    await expect(dialog).toHaveAttribute("data-theme", "dark");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    tracker.assertNoErrors();
  });

  test("Select updates active option and Switch toggles invalid state on form controls", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/form-controls");
    const formSection = page.locator('[data-example-id="form-controls"]');
    const selectTrigger = formSection.getByRole("combobox", { name: "Subject" });
    await expect(selectTrigger).toContainText("Calculus");

    await selectTrigger.click();
    await page.getByRole("option", { name: "Linear Algebra" }).click();
    await expect(selectTrigger).toContainText("Linear Algebra");

    const topicInput = formSection.getByLabel("Topic filter");
    await expect(topicInput).toBeVisible();
    await expect(selectTrigger).not.toHaveAttribute("aria-invalid", "true");
    await expect(topicInput).not.toHaveAttribute("aria-invalid", "true");

    await formSection.getByRole("switch", { name: "Invalid state" }).click();
    await expect(selectTrigger).toHaveAttribute("aria-invalid", "true");
    await expect(topicInput).toHaveAttribute("aria-invalid", "true");

    tracker.assertNoErrors();
  });

  test("Glass floating toolbar toggles material state and updates pagination boundaries", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/glass");
    const section = page.locator('[data-example-id="glass"]');
    const toolbar = section.getByTestId("floating-chrome-sample");
    await expect(toolbar).toBeVisible();

    const scopedToolbarRoot = toolbar.locator("xpath=ancestor::*[@data-studia-root][1]");
    await expect(scopedToolbarRoot).toHaveAttribute("data-material", "glass");

    await section.getByRole("switch", { name: "Glass toolbar" }).click();
    await expect(scopedToolbarRoot).toHaveAttribute("data-material", "solid");

    const prevBtn = toolbar.getByRole("button", { name: "Previous" });
    const nextBtn = toolbar.getByRole("button", { name: "Next" });
    await expect(prevBtn).toBeDisabled();
    await expect(section.locator('[aria-live="polite"]')).toHaveText("Integration by parts");

    await nextBtn.click();
    await expect(prevBtn).toBeEnabled();
    await expect(section.locator('[aria-live="polite"]')).toHaveText("Definite integrals");

    await nextBtn.click();
    await expect(nextBtn).toBeDisabled();
    await expect(section.locator('[aria-live="polite"]')).toHaveText("Substitution");

    tracker.assertNoErrors();
  });
});
