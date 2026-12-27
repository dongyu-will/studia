import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test.describe("playground routing, lazy chunks, search, theme & language", () => {
  test("copies the selected setup and app without mixing snippets", async ({ page }) => {
    const tracker = trackPageErrors(page);
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          async writeText(code: string) {
            document.body.dataset.copied = code;
          },
        },
      });
    });
    await page.goto("/#/docs");
    const install = page.locator("#doc-install");
    await expect(install.locator("pre").first()).toContainText("file:../studia");
    await install.getByRole("radio", { name: "GitHub" }).click();
    await expect(install.locator("pre").first()).toContainText("github:dongyu-will/studia");
    const styles = page.locator("#doc-styles");
    await expect(styles.locator("pre")).toContainText("studia-ui/tailwind.css");
    await expect(styles.locator("pre")).not.toContainText("@source");
    await styles.getByRole("radio", { name: "Core + cards" }).click();
    await expect(styles.locator("pre")).toContainText("@source");
    await expect(styles.locator("pre")).not.toContainText("studia-ui/tailwind.css");
    const app = page.locator("#doc-provider");
    await expect(app.locator("pre")).toContainText("SettingsDialogShell");
    await app.getByRole("radio", { name: "Mobile" }).click();
    await expect(app.locator("pre")).toContainText("MobileSheet");
    await expect(app.locator("pre")).not.toContainText("Bento");
    await app.getByRole("radio", { name: "Bento" }).click();
    await expect(app.locator("pre")).toContainText("createBentoGridEditor");
    await app.getByRole("button", { name: "Copy code snippet" }).click();
    await expect(page.locator("body")).toHaveAttribute(
      "data-copied",
      await app.locator("code").innerText(),
    );
    await page.getByRole("button", { name: "切换到中文" }).click();
    await expect(app.getByRole("radio", { name: "桌面看板" })).toBeChecked();
    await expect(install.getByRole("radio", { name: "GitHub" })).toBeChecked();
    await expect(styles.getByRole("radio", { name: "按需引入" })).toBeChecked();
    tracker.assertNoErrors();
  });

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
    await searchInput.fill("Heatmap");

    const heatmapOption = dialog.getByRole("option", { name: /Heatmap grid/i }).first();
    await expect(heatmapOption).toBeVisible();
    await heatmapOption.click();

    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#\/components\/heatmap-grid$/);
    await expect(page.getByRole("heading", { level: 1, name: /Heatmap grid/i })).toBeVisible();

    tracker.assertNoErrors();
  });

  test("toggles lazy command palette open and closed via Ctrl+K", async ({ page }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveCount(0);

    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("combobox", { name: "Search components" })).toBeFocused();

    await page.keyboard.press("Control+k");
    await expect(dialog).toBeHidden();

    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();

    tracker.assertNoErrors();
  });

  test("opens lazy mobile directory sheet on first click and navigates cleanly", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/");

    const trigger = page.getByRole("banner").getByRole("button", { name: "Intro" });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const sheet = page.getByRole("dialog", { name: "Directory" });
    await expect(sheet).toBeVisible();

    await sheet.getByRole("button", { name: /Inputs & controls/ }).click();
    await sheet.getByRole("link", { name: "Buttons" }).click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/#\/components\/buttons$/);
    await expect(page.getByRole("heading", { level: 1, name: "Buttons" })).toBeVisible();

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

  test("keeps widths stable when vertical scrollbars appear and syncs root dark theme", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/#/components/buttons");
    await expect(page.getByRole("heading", { level: 1, name: "Buttons" })).toBeVisible();

    const shortMetrics = await page.evaluate(() => {
      const html = document.documentElement;
      const headerInner = document.querySelector("header")?.firstElementChild;
      const headerRect = headerInner?.getBoundingClientRect();
      const mainRect = document.querySelector("main")?.getBoundingClientRect();
      const sidebar = document.querySelector<HTMLElement>(".catalog-sidebar");
      const firstItem = sidebar?.querySelector<HTMLElement>(".pg-dir-item");
      return {
        scrollHeight: html.scrollHeight,
        clientHeight: html.clientHeight,
        bodyWidth: document.body.getBoundingClientRect().width,
        headerLeft: headerRect?.left ?? 0,
        headerWidth: headerRect?.width ?? 0,
        mainLeft: mainRect?.left ?? 0,
        mainWidth: mainRect?.width ?? 0,
        sidebarClientWidth: sidebar?.clientWidth ?? 0,
        itemWidth: firstItem?.getBoundingClientRect().width ?? 0,
      };
    });
    expect(shortMetrics.scrollHeight).toBeLessThanOrEqual(shortMetrics.clientHeight);

    // Expand all sidebar groups at a shorter height so the sidebar overflows vertically.
    await page.setViewportSize({ width: 1280, height: 700 });
    await page.evaluate(() => {
      for (const btn of document.querySelectorAll<HTMLButtonElement>(
        '.catalog-sidebar button[aria-expanded="false"]',
      )) {
        btn.click();
      }
    });
    const expandedSidebar = await page.evaluate(() => {
      const sidebar = document.querySelector<HTMLElement>(".catalog-sidebar");
      const firstItem = sidebar?.querySelector<HTMLElement>(".pg-dir-item");
      return {
        overflows: (sidebar?.scrollHeight ?? 0) > (sidebar?.clientHeight ?? 0),
        clientWidth: sidebar?.clientWidth ?? 0,
        itemWidth: firstItem?.getBoundingClientRect().width ?? 0,
      };
    });
    expect(expandedSidebar.overflows).toBe(true);
    expect(expandedSidebar.clientWidth).toBe(shortMetrics.sidebarClientWidth);
    expect(expandedSidebar.itemWidth).toBe(shortMetrics.itemWidth);

    // Navigate to a tall route so the document overflows vertically.
    await page.setViewportSize({ width: 1280, height: 900 });
    await page
      .getByRole("navigation", { name: "Primary navigation" })
      .getByRole("link", { name: "Icons" })
      .click();
    await expect(page).toHaveURL(/#\/components\/icons-wall$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollHeight > document.documentElement.clientHeight,
        ),
      )
      .toBe(true);

    const tallMetrics = await page.evaluate(() => {
      const html = document.documentElement;
      const headerInner = document.querySelector("header")?.firstElementChild;
      const headerRect = headerInner?.getBoundingClientRect();
      const mainRect = document.querySelector("main")?.getBoundingClientRect();
      const sidebar = document.querySelector<HTMLElement>(".catalog-sidebar");
      return {
        overflows: html.scrollHeight > html.clientHeight,
        bodyWidth: document.body.getBoundingClientRect().width,
        headerLeft: headerRect?.left ?? 0,
        headerWidth: headerRect?.width ?? 0,
        mainLeft: mainRect?.left ?? 0,
        mainWidth: mainRect?.width ?? 0,
        sidebarClientWidth: sidebar?.clientWidth ?? 0,
      };
    });
    expect(tallMetrics.overflows).toBe(true);
    expect(tallMetrics.bodyWidth).toBe(shortMetrics.bodyWidth);
    expect(tallMetrics.headerLeft).toBe(shortMetrics.headerLeft);
    expect(tallMetrics.headerWidth).toBe(shortMetrics.headerWidth);
    expect(tallMetrics.mainLeft).toBe(shortMetrics.mainLeft);
    expect(tallMetrics.mainWidth).toBe(shortMetrics.mainWidth);
    expect(tallMetrics.sidebarClientWidth).toBe(shortMetrics.sidebarClientWidth);

    // Switching to dark mode syncs html[data-theme] and root background to match the app gutter.
    await page.getByRole("radio", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const themeColors = await page.evaluate(() => ({
      htmlBg: getComputedStyle(document.documentElement).backgroundColor,
      rootBg: getComputedStyle(document.querySelector("[data-studia-root]")!).backgroundColor,
    }));
    expect(themeColors.htmlBg).toBe(themeColors.rootBg);

    tracker.assertNoErrors();
  });
});
