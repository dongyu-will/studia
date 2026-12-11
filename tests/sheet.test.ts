import { describe, expect, it } from "vitest";
import { resolveSheetSide } from "../src/components/Sheet/presentation";

describe("resolveSheetSide", () => {
  it("keeps explicit side overrides on both platforms", () => {
    expect(resolveSheetSide("left", "mobile")).toBe("left");
    expect(resolveSheetSide("top", "desktop")).toBe("top");
    expect(resolveSheetSide("bottom", "desktop")).toBe("bottom");
    expect(resolveSheetSide("right", "mobile")).toBe("right");
  });

  it("adapts automatic side to right on desktop and bottom on mobile", () => {
    expect(resolveSheetSide(undefined, "desktop")).toBe("right");
    expect(resolveSheetSide(undefined, "mobile")).toBe("bottom");
  });
});
