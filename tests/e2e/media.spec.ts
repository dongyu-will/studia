import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test("custom lightbox images follow zoom changes in both directions", async ({ page }) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/media-viewer");
  const section = page.locator('[data-example-id="media-viewer"]');
  await section.getByRole("button", { name: "View full image (1)" }).click();

  const dialog = page.getByRole("dialog");
  const image = dialog.locator("img[data-dark-adapt]").first();
  await expect(image).toHaveClass(/cursor-zoom-in/);
  await image.click();
  await expect(image).toHaveClass(/cursor-zoom-out/);
  await dialog.getByText("Fit window", { exact: true }).click();
  await expect(image).toHaveClass(/cursor-zoom-in/);
  tracker.assertNoErrors();
});
