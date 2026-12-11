import { describe, expect, it } from "vitest";
import { resolveSelectPresentation } from "../src/components/Select/presentation";

describe("resolveSelectPresentation", () => {
  it("defaults to popover on desktop and sheet on mobile when presentation is auto or omitted", () => {
    expect(resolveSelectPresentation(undefined, "desktop")).toBe("popover");
    expect(resolveSelectPresentation("auto", "desktop")).toBe("popover");
    expect(resolveSelectPresentation(undefined, "mobile")).toBe("sheet");
    expect(resolveSelectPresentation("auto", "mobile")).toBe("sheet");
  });

  it("respects explicit popover or sheet overrides regardless of platform", () => {
    expect(resolveSelectPresentation("sheet", "desktop")).toBe("sheet");
    expect(resolveSelectPresentation("popover", "mobile")).toBe("popover");
  });
});
