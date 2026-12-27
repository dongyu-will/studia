import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

const SAMPLE_SCAN_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" fill="rgb(248,249,251)"/><text x="24" y="96" font-size="18" fill="rgb(29,29,31)">Sample scan</text></svg>';

test.describe("SplitPane and FileDropzone", () => {
  test("supports keyboard resize, pointer drag, double-click reset, and mobile stacking", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);
    await page.goto("/#/components/split-pane");

    const section = page.locator('[data-example-id="split-pane"]');
    const split = section.locator(".st-split-pane");
    const handle = section.getByRole("separator", { name: "Resize study panes" });
    const ratio = section.getByTestId("split-pane-ratio");

    await expect(split).toHaveAttribute("data-stacked", "false");
    await expect(handle).toBeVisible();
    await expect(ratio).toHaveText("48% / 52%");

    // Keyboard stepping
    await handle.focus();
    await page.keyboard.press("ArrowRight");
    await expect(ratio).toHaveText("50% / 50%");

    await page.keyboard.press("Shift+ArrowRight");
    await expect(ratio).toHaveText("60% / 40%");

    // Double-click resets back to default proportions
    await handle.dblclick();
    await expect(ratio).toHaveText("48% / 52%");

    // Pointer drag adjusts width
    const box = await handle.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 - 80, box.y + box.height / 2, { steps: 6 });
      await page.mouse.up();
    }
    await expect(ratio).not.toHaveText("48% / 52%");

    // Reset again via double-click
    await handle.dblclick();
    await expect(ratio).toHaveText("48% / 52%");

    // Switch stage to Mobile -> single-column stacked degradation
    await section.getByRole("radio", { name: "Mobile" }).click();
    await expect(split).toHaveAttribute("data-stacked", "true");
    await expect(handle).toBeHidden();

    tracker.assertNoErrors();
  });

  test("completes dropzone upload, rejection feedback, thumbnail strip, and cropper loop", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);
    await page.goto("/#/components/file-dropzone");

    const section = page.locator('[data-example-id="file-dropzone"]');
    const dropzone = section.locator(".st-file-dropzone");
    await expect(dropzone).toBeVisible();
    await expect(section.getByText("Drop problem photos here")).toBeVisible();

    const fileInput = section.locator('input[type="file"][multiple]');

    // Reject non-image file
    await fileInput.setInputFiles({
      name: "notes.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("hello"),
    });
    await expect(section.getByRole("alert")).toContainText("Only image files are accepted");

    // Accept valid image >= 64x64
    await fileInput.setInputFiles({
      name: "question.svg",
      mimeType: "image/svg+xml",
      buffer: Buffer.from(SAMPLE_SCAN_SVG, "utf8"),
    });
    await expect(section.getByRole("button", { name: "Preview image 1" })).toBeVisible();

    // Open DocumentImageCropper modal and dismiss cleanly
    await section.getByRole("button", { name: "Crop #1" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Crop & Enhance Scan")).toBeVisible();
    await dialog.getByRole("button", { name: "Use original" }).click();
    await expect(dialog).toBeHidden();

    // Remove thumbnail
    await section.getByRole("button", { name: "Remove image" }).click();
    await expect(section.getByText("Drop problem photos here")).toBeVisible();

    tracker.assertNoErrors();
  });

  test("keeps composite dropzone wrappers at full contrast when disabled at max files", async ({
    page,
  }) => {
    const tracker = trackPageErrors(page);
    await page.goto("/#/components/file-dropzone");

    const section = page.locator('[data-example-id="file-dropzone"]');
    const dropzone = section.locator(".st-file-dropzone");
    const loadSample = section.getByRole("button", { name: "Load sample scan" });

    for (let i = 0; i < 4; i += 1) {
      await loadSample.click();
    }

    await expect(dropzone).toHaveAttribute("data-disabled", "");
    const style = await dropzone.evaluate((el) => {
      const computed = getComputedStyle(el);
      return { opacity: computed.opacity, cursor: computed.cursor };
    });
    expect(style.opacity).toBe("1");
    expect(style.cursor).not.toBe("not-allowed");

    const cropFirst = section.getByRole("button", { name: "Crop #1" });
    await expect(cropFirst).toBeVisible();
    await expect(cropFirst).toBeEnabled();

    const removeButtons = section.getByRole("button", { name: "Remove image" });
    await expect(removeButtons).toHaveCount(4);
    await expect(removeButtons.first()).toBeEnabled();

    await removeButtons.first().click();
    await expect(dropzone).not.toHaveAttribute("data-disabled", "");
    await expect(removeButtons).toHaveCount(3);

    tracker.assertNoErrors();
  });
});
