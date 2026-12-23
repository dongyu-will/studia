import { expect, type Page } from "@playwright/test";

export function trackPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") {
      errors.push(`console.${msg.type()}: ${msg.text()}`);
    }
  });
  return {
    assertNoErrors() {
      expect(errors, `Unexpected runtime errors:\n${errors.join("\n")}`).toEqual([]);
    },
  };
}
