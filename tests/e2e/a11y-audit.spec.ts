import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

const PLAYGROUND_ROUTES = [
  { name: "overview", hash: "/#/" },
  { name: "docs", hash: "/#/docs" },
  { name: "core", hash: "/#/components/buttons" },
  { name: "extensions", hash: "/#/components/progress-breakdown-card" },
  { name: "icons", hash: "/#/components/icons-wall" },
] as const;

test.describe("WCAG 2.2 accessibility audit (skip link, focus order, reduced motion, lang tags)", () => {
  test("provides a visible-on-focus SkipLink that transfers focus to #main-content across all 5 playground routes", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    const main = page.locator("#main-content");
    for (const route of PLAYGROUND_ROUTES) {
      await page.goto(route.hash);
      await expect(main).toBeVisible();
      if (route.name !== "overview") await expect(main).toBeFocused();

      const skipLink = page.locator("a.st-skip-link");
      await expect(skipLink).toHaveCount(1);

      await skipLink.focus();
      await expect(skipLink).toBeFocused();
      const box = await skipLink.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThan(40);
      expect(box!.height).toBeGreaterThan(20);

      const hashBefore = await page.evaluate(() => window.location.hash);
      await page.keyboard.press("Enter");

      await expect(main).toBeFocused();
      const hashAfter = await page.evaluate(() => window.location.hash);
      expect(hashAfter).toBe(hashBefore);
      // The next hash navigation reuses this landmark and must focus it again.
      await main.blur();
    }

    tracker.assertNoErrors();
  });

  test("transfers focus on CatalogDirectory clicks, hash navigation, and CommandPalette selection, while restoring focus on Escape", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/docs");
    await expect(page.locator("#doc-styles")).toBeVisible();

    // CatalogDirectory click moves focus to target doc-* heading
    const dirNav = page.getByRole("navigation", { name: "Section directory" });
    const stylesLink = dirNav.getByRole("link", { name: "Styles" });
    await stylesLink.click();
    await expect(page).toHaveURL(/#\/docs\/styles$/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const active = document.activeElement;
          return Boolean(active && active.closest("#doc-styles"));
        }),
      )
      .toBe(true);

    // CommandPalette Escape restores focus to trigger button (no F85)
    const searchBtn = page.getByRole("button", { name: "Search components and docs" });
    await searchBtn.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(searchBtn).toBeFocused();

    // A shortcut should restore the interrupted control even after a button launch.
    await stylesLink.focus();
    await page.keyboard.press("Control+k");
    const input = dialog.getByRole("combobox", { name: "Search components" });
    await expect(input).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(stylesLink).toBeFocused();

    // CommandPalette selection moves focus to main-content
    await searchBtn.click();
    await expect(dialog).toBeVisible();
    await input.fill("Buttons");
    await dialog
      .getByRole("option", { name: /Buttons/i })
      .first()
      .click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#\/components\/buttons$/);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id ?? ""))
      .toBe("main-content");

    tracker.assertNoErrors();
  });

  test("respects prefers-reduced-motion: reduce and starts IconsShowcase in idle mode", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#/components/icons-motion");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // IconsMotionLabExample starts in idle state, not auto-playing loading
    const aiStateGroup = page.getByRole("radiogroup", { name: "AI state" });
    await expect(aiStateGroup.getByRole("radio", { name: "Idle" })).toBeChecked();

    // Even when manually switched to Loading, reduced motion disables infinite lobe animations
    await aiStateGroup.getByRole("radio", { name: "Loading" }).click();
    const lobeAnimName = await page
      .locator('.st-icon[data-st-loading="true"] .st-ic-ai-lobe-1')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(lobeAnimName).toBe("none");

    tracker.assertNoErrors();
  });

  test("renders localized English SidebarShell labels in ExtractedExtensionsShowcase", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);

    await page.goto("/#/components/shell-primitives");
    await expect(
      page.getByRole("heading", { level: 1, name: "Shell primitives", exact: true }),
    ).toBeVisible();

    const main = page.locator("#main-content");
    await expect(main.getByRole("button", { name: "Collapse sidebar" })).toBeVisible();
    const collapse = main.getByRole("button", { name: "Collapse sidebar" });
    const expand = main.getByRole("button", { name: "Expand sidebar" });
    await collapse.click();
    await expect(expand).toBeVisible();
    await page.reload();
    await expand.click();
    await expect(collapse).toBeVisible();
    await page.reload();
    await expect(collapse).toBeVisible();
    await expect(main.getByRole("navigation", { name: "Primary navigation" })).toBeVisible();
    await expect(main.locator('[aria-label="收起侧栏"], [aria-label="主导航"]')).toHaveCount(0);

    tracker.assertNoErrors();
  });
});
