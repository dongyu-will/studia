import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test.describe("platform-scoped shared layout modes", () => {
  test("shell-primitives switches PageHeader, SidebarShell, and SettingsDialogShell by StudiaProvider platform at 1280px and 540px", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    // 1. Wide desktop viewport (1280px): Desktop vs explicit Mobile override.
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#/components/shell-primitives");

    const stage = page.locator("[data-studia-root]").nth(1);
    await expect(stage).toHaveAttribute("data-platform", "desktop");

    const subtitle = stage.locator(".page-header-secondary");
    await expect(subtitle).toHaveCSS("display", "block");

    const navPane = stage.locator(".st-sidebar-floating .st-sidebar-nav-pane");
    await expect(navPane).toHaveCSS("width", "224px");

    await stage.getByRole("button", { name: "Settings Shell" }).click();
    const dialog = page.getByRole("dialog", { name: "Settings" });
    await expect(dialog).toHaveAttribute("data-platform", "desktop");
    const settingsTabs = dialog.locator(".st-settings-nav-tabs");
    await expect(settingsTabs).toHaveCSS("flex-direction", "row");
    await expect(settingsTabs).toHaveAttribute("data-orientation", "vertical");
    await expect(settingsTabs.locator("aside")).toHaveCSS("width", "232px");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Switch stage to explicit platform="mobile" while staying at 1280px viewport.
    await page.getByRole("radio", { name: "Mobile" }).click();
    await expect(stage).toHaveAttribute("data-platform", "mobile");

    await expect(subtitle).toHaveCSS("display", "none");
    const sidebarBox = await stage.locator(".st-sidebar-floating").boundingBox();
    const navPaneBox = await navPane.boundingBox();
    expect(sidebarBox).not.toBeNull();
    expect(navPaneBox).not.toBeNull();
    expect(Math.abs((sidebarBox?.width ?? 0) - (navPaneBox?.width ?? 0))).toBeLessThanOrEqual(4);

    await stage.getByRole("button", { name: "Settings Shell" }).click();
    await expect(dialog).toHaveAttribute("data-platform", "mobile");
    await expect(settingsTabs).toHaveCSS("flex-direction", "column");
    await expect(settingsTabs).toHaveAttribute("data-orientation", "horizontal");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // 2. Narrow viewport (540px) with explicit platform="desktop": desktop layout still applies.
    await page.setViewportSize({ width: 540, height: 800 });
    await page.getByRole("radio", { name: "Desktop" }).click();
    await expect(stage).toHaveAttribute("data-platform", "desktop");

    await expect(subtitle).toHaveCSS("display", "block");
    await expect(navPane).toHaveCSS("width", "224px");

    await stage.getByRole("button", { name: "Settings Shell" }).click();
    await expect(dialog).toHaveAttribute("data-platform", "desktop");
    await expect(settingsTabs).toHaveCSS("flex-direction", "row");
    await expect(settingsTabs.locator("aside")).toHaveCSS("width", "232px");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    tracker.assertNoErrors();
  });

  test("OptionList two-column grid follows data-platform at 540px desktop and 1280px mobile", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#/components/option-list");

    const stage = page.locator("[data-studia-root]").nth(1);
    await stage.getByRole("radio", { name: "2 cols" }).click();

    const twoColList = stage.locator('.st-option-list[data-columns="2"]').first();
    await expect(twoColList).toBeVisible();
    await expect(twoColList).toHaveCSS("display", "grid");

    // Explicit mobile at 1280px viewport switches fixed 2-column OptionList to single-column flex.
    await page.getByRole("radio", { name: "Mobile" }).click();
    await expect(stage).toHaveAttribute("data-platform", "mobile");
    await stage.getByRole("radio", { name: "2 cols" }).click();
    await expect(twoColList).toHaveCSS("display", "flex");
    await expect(twoColList).toHaveCSS("flex-direction", "column");

    // Explicit desktop at 540px narrow viewport renders two-column grid.
    await page.setViewportSize({ width: 540, height: 800 });
    await page.getByRole("radio", { name: "Desktop" }).click();
    await expect(stage).toHaveAttribute("data-platform", "desktop");
    await stage.getByRole("radio", { name: "2 cols" }).click();
    await expect(twoColList).toHaveCSS("display", "grid");

    tracker.assertNoErrors();
  });

  test("BentoWidgetDock renders two-column gallery grid at 540px viewport under desktop platform", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.setViewportSize({ width: 540, height: 800 });
    await page.goto("/#/components/bento-grid-editor");

    await page.getByRole("button", { name: "Customize Grid" }).click();
    const dockTrigger = page.locator("[data-bento-widget-dock] button").first();
    await dockTrigger.click();

    const popover = page.locator('[data-slot="popover-content"]').first();
    await expect(popover).toBeVisible();
    await expect(popover).toHaveAttribute("data-platform", "desktop");

    const grid = popover.locator(".grid").first();
    const colCount = await grid.evaluate(
      (el) => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length,
    );
    expect(colCount).toBe(2);

    tracker.assertNoErrors();
  });
});
