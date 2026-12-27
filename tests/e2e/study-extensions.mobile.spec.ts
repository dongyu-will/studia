import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test("mobile 3D zoom and reset work in dark mode", async ({ page }) => {
  const tracker = trackPageErrors(page);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/#/components/activity-heatmap-card");
  await page.getByRole("button", { name: "3D view" }).tap();
  const stage = page.locator(".st-isometric-heatmap");
  const scene = stage.locator("svg > g");
  await expect(stage).toBeVisible();
  await expect(stage.getByRole("toolbar")).toHaveCount(0);
  const active = stage.locator("g[tabindex='0']");
  await expect(active).toHaveCount(1);
  const initial = await scene.getAttribute("transform");
  await active.focus();
  await page.keyboard.press("+");
  await expect(scene).not.toHaveAttribute("transform", initial!);
  await page.keyboard.press("0");
  await expect(scene).toHaveAttribute("transform", initial!);
  tracker.assertNoErrors();
});
