import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test("touch hold excludes a multiple choice without checking it", async ({ page }) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/option-list");
  const group = page.locator('[data-example-id="option-list"]');
  await group.getByText("Multiple", { exact: true }).tap();
  const c = group.locator('[data-option-value="c"]');
  await c.scrollIntoViewIfNeeded();
  const pointer = { pointerId: 5, pointerType: "touch", button: 0, isPrimary: true };
  await c.dispatchEvent("pointerdown", pointer);
  await expect(c).toHaveAttribute("data-eliminated", "");
  await c.dispatchEvent("pointerup", pointer);
  await c.dispatchEvent("click");
  await expect(c).toHaveAttribute("aria-checked", "false");
  await expect(c).toHaveAttribute("data-eliminated", "");
  await c.tap();
  await expect(c).not.toHaveAttribute("data-eliminated", "");
  await expect(c).toHaveAttribute("aria-checked", "false");
  tracker.assertNoErrors();
});

test("mobile 3D zoom and reset work in dark mode", async ({ page }) => {
  const tracker = trackPageErrors(page);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/#/components/activity-heatmap-card");
  await page.getByRole("button", { name: "3D view" }).tap();
  const stage = page.locator(".st-isometric-heatmap");
  const scene = stage.locator("svg > g");
  await expect(stage).toBeVisible();
  await expect(stage.locator("g[tabindex='0']")).toHaveCount(1);
  const initial = await scene.getAttribute("transform");
  // Windows WebKit reports CSS coordinates while touchscreen.tap uses the scaled viewport.
  async function tapControl(name: string) {
    const control = stage.getByRole("button", { name });
    await expect(control).toBeVisible();
    const rect = await control.boundingBox();
    const viewport = page.viewportSize();
    if (!rect || !viewport) throw new Error("Missing mobile viewport");
    const scale =
      viewport.width /
      (await page.evaluate(() => window.visualViewport?.width ?? window.innerWidth));
    await page.touchscreen.tap(
      (rect.x + rect.width / 2) * scale,
      (rect.y + rect.height / 2) * scale,
    );
  }
  await tapControl("Zoom in");
  await expect(scene).not.toHaveAttribute("transform", initial!);
  await tapControl("Reset view");
  await expect(scene).toHaveAttribute("transform", initial!);
  tracker.assertNoErrors();
});
