import { afterEach, describe, expect, it, vi } from "vitest";
import { copyTextToClipboard, resolveCopyText } from "../src/components/CopyButton/clipboard";

describe("CopyButton clipboard helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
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
