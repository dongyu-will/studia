import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test.describe("mobile WebKit sheet navigation and touch controls", () => {
  test("can reach the complete mobile example and copy control on a narrow screen", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/#/docs");
    const header = page.getByRole("banner");
    const menu = header.getByRole("button", { name: "Docs", exact: true });
    const home = header.getByRole("link", { name: /^Studia/ });
    await menu.tap({ trial: true });
    await home.tap({ trial: true });
    expect(await menu.evaluate((el) => el.getBoundingClientRect().right)).toBeLessThanOrEqual(
      await home.evaluate((el) => el.getBoundingClientRect().left),
    );
    const app = page.locator("#doc-provider");
    await app.getByRole("radio", { name: "Mobile" }).tap();
    await expect(app.locator("pre")).toContainText("MobileSheet");
    await expect(app.getByRole("button", { name: "Copy code snippet" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      await page.evaluate(() => window.innerWidth),
    );
    tracker.assertNoErrors();
  });

  test("localizes the current topic and preserves the sheet body on mobile", async ({ page }) => {
    const tracker = trackPageErrors(page);
    await page.goto("/#/components/mobile-suite");
    await page.getByText("Mean Value Theorem", { exact: true }).tap();
    await page.getByRole("button", { name: "切换到中文" }).tap();
    await expect(page.getByText("微分中值定理", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "返回", exact: true }).tap();
    await page.getByRole("button", { name: "打开面板" }).tap();
    const sheet = page.getByRole("dialog", { name: "专题面板" });
    await expect(sheet.locator(".st-sheet-body")).toHaveClass(/text-st-muted/);
    await expect(sheet.locator(".st-sheet-body")).toContainText("安全区");
    tracker.assertNoErrors();
  });

  test("Bento edit mode switches narrow cards to labels without resize errors", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);
    await page.goto("/#/components/bento-grid-editor");
    const countdown = page.locator("[data-widget-body]").filter({ hasText: "Countdown" });
    await expect(countdown).toContainText("Target date milestone");
    await page.getByRole("button", { name: "Customize Grid" }).tap();
    await expect(countdown).toHaveText("Countdown");
    await page.getByRole("button", { name: "Done" }).tap();
    await expect(countdown).toContainText("Target date milestone");
    tracker.assertNoErrors();
  });

  test("opens directory bottom sheet, navigates to a component, and closes cleanly", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/");
    const openMenuButton = page.getByRole("banner").getByRole("button", { name: "Intro" });
    await expect(openMenuButton).toBeVisible();
    await openMenuButton.tap();

    const sheet = page.getByRole("dialog", { name: "Directory" });
    await expect(sheet).toBeVisible();

    await sheet.getByRole("button", { name: /Inputs & controls/ }).tap();
    await sheet.getByRole("link", { name: "Buttons" }).tap();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/#\/components\/buttons$/);
    await expect(page.getByRole("heading", { level: 1, name: "Buttons" })).toBeVisible();

    tracker.assertNoErrors();
  });

  test("switches mobile glass material cleanly on mobile-only showcase", async ({ page }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/mobile-glass");
    const section = page.locator('[data-example-id="mobile-glass"]');
    await expect(section).toBeVisible();
    await expect(section).toHaveAttribute("data-example-platform", "mobile");

    const solidRadio = section.getByRole("radio", { name: "Solid" });
    const glassRadio = section.getByRole("radio", { name: "Glass" });
    await expect(glassRadio).toHaveAttribute("aria-checked", "true");

    await solidRadio.tap();
    await expect(solidRadio).toHaveAttribute("aria-checked", "true");

    await glassRadio.tap();
    await expect(glassRadio).toHaveAttribute("aria-checked", "true");

    tracker.assertNoErrors();
  });

  test("opens MobilePushDrawer, shifts stage outlet, and closes cleanly on Escape", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/mobile-suite");
    const section = page.locator('[data-example-id="mobile-suite"]');
    const stage = section.locator(".st-mobile-push-stage");
    await expect(stage).toBeVisible();

    const trigger = section.getByRole("button", { name: "Open Push Drawer" });
    await trigger.tap();

    const drawer = page.getByRole("dialog", { name: "Navigation drawer" });
    await expect(drawer).toBeVisible();
    await expect
      .poll(async () => stage.evaluate((el) => getComputedStyle(el).transform))
      .not.toBe("none");

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect
      .poll(async () => stage.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41))
      .toBeLessThan(1);

    tracker.assertNoErrors();
  });
});
