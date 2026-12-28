import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";
import { trackPageErrors } from "./helpers";

async function loadSdkSkin(page: Page) {
  // Exercise the optional SDK skin used by hosts, absent from the playground.
  const sdk = createRequire(import.meta.url).resolve("@ui-sdk/core/web.css");
  await page.addStyleTag({ content: `@layer components { ${readFileSync(sdk, "utf8")} }` });
}

test("grouped commands keep keyboard insertion independent of icons", async ({ page }) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/chat-suite");
  const editor = page.getByRole("textbox", { name: "Message input" }).first();
  await editor.click();
  await page.keyboard.type("/");
  const group = page.getByRole("group", { name: "Help", exact: true });
  await expect(group.getByRole("option")).toHaveCount(2);
  await expect(group.locator("svg")).toHaveCount(2);
  await page.keyboard.type("pit");
  await expect(group.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(editor).toContainText("List the most common edge cases here.");
  tracker.assertNoErrors();
});

test("chat composers retain their surfaces inside plain file dropzones", async ({ page }) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/chat-suite");

  for (const variant of ["page", "inline", "dock"]) {
    if (variant === "dock") {
      await page.getByRole("button", { name: "Open floating dock" }).click();
    }
    const surface = page.locator(`.st-chat-surface--${variant}`).first();
    await expect(surface).toBeVisible();
    await expect(surface).toHaveCSS(
      "padding",
      variant === "page" ? "12px 14px 10px" : "10px 12px 8px",
    );
    await expect(surface).toHaveCSS("gap", "6px");
    await expect(surface).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  }
  tracker.assertNoErrors();
});

test("starter buttons grow with their content in the page and dock", async ({ page }) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/chat-suite");
  await loadSdkSkin(page);
  await page.getByRole("button", { name: "Empty state", exact: true }).click();
  for (const layout of ["grid", "stack"]) {
    if (layout === "stack") {
      await page.getByRole("button", { name: "Open floating dock" }).click();
    }
    const button = page.locator(`.st-chat-starter--${layout}`).first();
    await expect(button).toBeVisible();
    await expect(button).toHaveCSS("padding", layout === "grid" ? "12px 16px" : "10px 12px");
    const fits = await button.evaluate((element) => {
      const style = getComputedStyle(element);
      const contentHeight = Math.max(
        ...Array.from(element.children, (child) => child.getBoundingClientRect().height),
      );
      return (
        element.clientHeight >=
        Math.floor(contentHeight + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom))
      );
    });
    expect(fits).toBe(true);
  }
  tracker.assertNoErrors();
});

test("follow-ups wrap inside a narrow chat panel with the SDK skin", async ({ page }) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/chat-suite");
  await loadSdkSkin(page);
  await page.addStyleTag({ content: ".st-chat-followups { width: 9rem; }" });
  const followUp = page.getByRole("button", { name: "Compare cost-efficiency" });
  await expect(followUp).toBeVisible();
  await expect(followUp).toHaveCSS("white-space", "normal");
  expect(
    await followUp.evaluate((button) => {
      const group = button.closest(".st-chat-followups")!;
      return group.scrollWidth <= group.clientWidth && button.scrollHeight <= button.clientHeight;
    }),
  ).toBe(true);
  await followUp.focus();
  await followUp.press("Enter");
  await expect(page.getByText("Compare cost-efficiency", { exact: true })).toHaveCount(2);
  tracker.assertNoErrors();
});

test("keyboard users can reach and dismiss the session menu", async ({ page, browserName }) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/chat-suite");
  await loadSdkSkin(page);
  const row = page.locator(".st-chat-session-row").first();
  const session = row.locator(".st-chat-session-btn");
  const menu = row.locator(".st-chat-session-menu-trigger");
  // macOS WebKit uses Option-Tab to include buttons in sequential navigation.
  const tab = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
  const search = page.getByRole("textbox", { name: "Search conversations" });
  const create = page.getByRole("button", { name: "New conversation", exact: true }).first();
  await search.focus();
  await page.keyboard.press(tab);
  await expect(create).toBeFocused();
  await expect(page.getByRole("tooltip", { name: "New conversation" })).toBeVisible();
  const field = await search.boundingBox();
  const action = await create.boundingBox();
  expect(action!.x).toBeGreaterThan(field!.x + field!.width);
  expect(Math.abs(action!.y + action!.height / 2 - (field!.y + field!.height / 2))).toBeLessThan(2);
  await menu.focus();
  await page.keyboard.press("Shift+" + tab);
  await expect(session).toBeFocused();
  await expect(page.getByRole("tooltip", { name: await session.innerText() })).toBeVisible();
  await page.keyboard.press(tab);
  await expect(menu).toBeFocused();
  await expect(menu).toHaveCSS("opacity", "1");
  await menu.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(menu).toBeFocused();
  tracker.assertNoErrors();
});
