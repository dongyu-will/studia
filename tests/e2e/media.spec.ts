import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test("custom lightbox images follow zoom changes in both directions", async ({ page }) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/media-viewer");
  const section = page.locator('[data-example-id="media-viewer"]');
  await section.getByRole("button", { name: "View full image (1)" }).click();

  const dialog = page.getByRole("dialog");
  const image = dialog.locator("img[data-dark-adapt]").first();
  const zoomToggle = dialog.getByRole("button", { name: "Actual size", exact: true });
  await expect(zoomToggle).toHaveAttribute("aria-pressed", "false");
  await expect(image).toHaveClass(/cursor-zoom-in/);
  await image.click();
  await expect(image).toHaveClass(/cursor-zoom-out/);
  await expect(zoomToggle).toHaveAttribute("aria-pressed", "true");
  await zoomToggle.click();
  await expect(zoomToggle).toHaveAttribute("aria-pressed", "false");
  await expect(image).toHaveClass(/cursor-zoom-in/);
  tracker.assertNoErrors();
});
