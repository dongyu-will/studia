import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test.describe("playground routing, lazy chunks, search, theme & language", () => {
  test("navigates across lazy-loaded top-level sections without runtime errors", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/");
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.locator("main h1")).toBeVisible();

    const nav = page.getByRole("navigation", { name: "Primary navigation" });
    await nav.getByRole("link", { name: "Docs" }).click();
    await expect(page).toHaveURL(/#\/docs$/);
    await expect(page.locator("main h1")).toBeVisible();

    await nav.getByRole("link", { name: "Core" }).click();
    await expect(page).toHaveURL(/#\/components\/buttons$/);
    await expect(page.getByRole("heading", { level: 1, name: "Buttons" })).toBeVisible();

    await nav.getByRole("link", { name: "Extensions" }).click();
    await expect(page).toHaveURL(/#\/components\/progress-breakdown-card$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await nav.getByRole("link", { name: "Icons" }).click();
    await expect(page).toHaveURL(/#\/components\/icons-wall$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    tracker.assertNoErrors();
  });

  test("opens global command palette, filters, and navigates to target component", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/");
    await page.getByRole("button", { name: "Search components and docs" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const searchInput = dialog.getByRole("combobox", { name: "Search components" });
    await expect(searchInput).toBeFocused();
    await searchInput.fill("Transfer");

    const transferOption = dialog.getByRole("option", { name: /Transfer board/i }).first();
    await expect(transferOption).toBeVisible();
    await transferOption.click();

    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#\/components\/transfer-board$/);
    await expect(page.getByRole("heading", { level: 1, name: /Transfer board/i })).toBeVisible();

    tracker.assertNoErrors();
  });

  test("switches appearance theme and bilingual language while preserving route", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/buttons");
    await expect(page.getByRole("heading", { level: 1, name: "Buttons" })).toBeVisible();

    const root = page.locator("[data-studia-root]").first();
    await page.getByRole("radio", { name: "Dark" }).click();
    await expect(root).toHaveAttribute("data-theme", "dark");

    await page.getByRole("radio", { name: "Light" }).click();
    await expect(root).toHaveAttribute("data-theme", "light");

    await page.getByRole("button", { name: "切换到中文" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page).toHaveTitle("按钮 · Studia");
    await expect(page.getByRole("heading", { level: 1, name: "按钮" })).toBeVisible();
    await expect(page).toHaveURL(/#\/components\/buttons$/);

    await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle("Buttons · Studia");
    await expect(page.getByRole("heading", { level: 1, name: "Buttons" })).toBeVisible();

    tracker.assertNoErrors();
  });
});
