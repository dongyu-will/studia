import { describe, expect, it } from "vitest";
import { resolveNextTabIndex } from "../src/components/TabBar/navigation";

const ITEMS = [{ disabled: false }, { disabled: true }, { disabled: false }, { disabled: false }];

describe("resolveNextTabIndex", () => {
  it("moves forward and skips disabled tabs on ArrowRight", () => {
    expect(resolveNextTabIndex(ITEMS, 0, "ArrowRight")).toBe(2);
    expect(resolveNextTabIndex(ITEMS, 2, "ArrowRight")).toBe(3);
    expect(resolveNextTabIndex(ITEMS, 3, "ArrowRight")).toBe(0);
  });

  it("moves backward and wraps on ArrowLeft", () => {
    expect(resolveNextTabIndex(ITEMS, 0, "ArrowLeft")).toBe(3);
    expect(resolveNextTabIndex(ITEMS, 2, "ArrowLeft")).toBe(0);
  });

  it("jumps to first and last enabled tabs on Home and End", () => {
    expect(resolveNextTabIndex([{ disabled: true }, { disabled: false }], 1, "Home")).toBe(1);
    expect(resolveNextTabIndex(ITEMS, 0, "End")).toBe(3);
  });

  it("returns null for non-navigation keys or when all tabs are disabled", () => {
    expect(resolveNextTabIndex(ITEMS, 0, "Enter")).toBeNull();
    expect(
      resolveNextTabIndex([{ disabled: true }, { disabled: true }], 0, "ArrowRight"),
    ).toBeNull();
  });
});
