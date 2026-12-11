import { describe, expect, it } from "vitest";
import { resolveToastPlacement } from "../src/components/Toast/placement";

describe("resolveToastPlacement", () => {
  it("uses bottom-end on desktop and top-center on mobile by default", () => {
    expect(resolveToastPlacement("desktop")).toEqual({ side: "bottom", align: "end" });
    expect(resolveToastPlacement("mobile")).toEqual({ side: "top", align: "center" });
  });

  it("preserves explicit side and align overrides", () => {
    expect(resolveToastPlacement("mobile", "bottom", "start")).toEqual({
      side: "bottom",
      align: "start",
    });
    expect(resolveToastPlacement("desktop", "top")).toEqual({
      side: "top",
      align: "end",
    });
    expect(resolveToastPlacement("desktop", undefined, "center")).toEqual({
      side: "bottom",
      align: "center",
    });
  });
});
