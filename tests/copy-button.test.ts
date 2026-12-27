import { renderToString } from "@solidjs/web";
import { createComponent } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { copyTextToClipboard, resolveCopyText } from "../src/components/CopyButton/clipboard";
import { CopyButton } from "../src/components/CopyButton/CopyButton";
import { StudiaProvider } from "../src/provider";

describe("CopyButton clipboard helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders sibling status and alert live regions outside the button without duplicating copied text", () => {
    const html = renderToString(() =>
      createComponent(StudiaProvider, {
        get children() {
          return createComponent(CopyButton, {
            copied: true,
            label: "Copy",
            copiedLabel: "Copied",
            copiedAriaLabel: "Copied to clipboard",
            onClick: () => {},
          });
        },
      }),
    ).replace(/<!--.*?-->/g, "");

    const buttonMatch = html.match(/<button[^>]*st-copy-button[^>]*>[\s\S]*?<\/button>/);
    expect(buttonMatch).not.toBeNull();
    expect(buttonMatch?.[0]).toContain("st-copy-button-icon");
    expect(buttonMatch?.[0]).not.toContain("aria-live");
    expect(buttonMatch?.[0]).not.toContain("st-sr-only");
    expect(html).toContain(
      '<span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true">Copied to clipboard</span>',
    );
    expect(html).toContain('<span class="st-sr-only" role="alert" aria-atomic="true"></span>');
  });

  it("resolves static strings and lazy getter functions", () => {
    expect(resolveCopyText("∫ x dx")).toBe("∫ x dx");
    expect(resolveCopyText(() => "e^x + C")).toBe("e^x + C");
  });

  it("uses navigator.clipboard.writeText when available", async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    const ok = await copyTextToClipboard("copied-value");
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith("copied-value");
  });

  it("returns false cleanly when neither clipboard API nor DOM is available", async () => {
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("document", undefined);

    const ok = await copyTextToClipboard("fallback-value");
    expect(ok).toBe(false);
  });

  it("returns false when clipboard.writeText rejects without a DOM fallback", async () => {
    const writeText = vi.fn(async () => {
      throw new Error("Permission denied");
    });
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    vi.stubGlobal("document", undefined);

    const ok = await copyTextToClipboard("blocked");
    expect(ok).toBe(false);
  });
});
