import { formatFileSize } from "@ui-sdk/core/file-input";
import { treeFromPaths, visibleTreeRows } from "@ui-sdk/core/tree";
import { describe, expect, it } from "vitest";

describe("UI SDK tree & file-input utilities", () => {
  it("builds structured tree items from paths and filters visible rows by expanded branches", () => {
    const items = treeFromPaths(["calculus/parts.md", "calculus/taylor.md", "readme.md"]);
    const collapsedRows = visibleTreeRows(items, []);
    expect(collapsedRows.map((row) => row.item.value)).toEqual(["calculus", "readme.md"]);

    const expandedRows = visibleTreeRows(items, ["calculus"]);
    expect(expandedRows.map((row) => row.item.value)).toEqual([
      "calculus",
      "calculus/parts.md",
      "calculus/taylor.md",
      "readme.md",
    ]);
  });

  it("formats byte sizes into locale-aware labels", () => {
    expect(formatFileSize(512, "en-US")).toBe("512 bytes");
    expect(formatFileSize(1500, "en-US")).toBe("1.5 kB");
  });
});
