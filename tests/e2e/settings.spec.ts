import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test("settings search focuses the correct control for same-title rows", async ({ page }) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/shell-primitives");
  await page.getByRole("button", { name: "Settings Shell" }).click();

  const dialog = page.getByRole("dialog", { name: "Settings" });
  const search = dialog.getByRole("textbox", { name: "Search settings" });
  const matches = dialog.getByRole("button", { name: /Compact layout/ });
  await search.fill("compact");
  await expect(matches).toHaveCount(2);
  await search.fill("appearance density");
  await expect(matches).toHaveCount(1);
  await search.press("Enter");

  const emptyState = dialog.getByRole("switch", { name: "Compact empty state" });
  await expect(emptyState).toBeFocused();
  await emptyState.press("Space");
  await expect(emptyState).toBeChecked();
  await expect(emptyState).toBeFocused();
  await expect(dialog.getByRole("tab", { name: "Appearance" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await search.fill("enabled");
  await expect(matches).toHaveText(/Compact card enabled/);

  await search.fill("sidebar rail");
  await matches.click();
  const sidebar = dialog.getByRole("switch", { name: "Compact sidebar" });
  await expect(sidebar).toBeFocused();
  await expect(sidebar).not.toBeChecked();
  await sidebar.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Default EmptyState" })).toBeVisible();
  tracker.assertNoErrors();
});
