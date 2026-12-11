import { paginationRange } from "@ui-sdk/core/pagination";
import { ariaKeyshortcuts, formatShortcut } from "@ui-sdk/solid/shortcuts";
import { describe, expect, it } from "vitest";

describe("UI SDK shortcuts & pagination integration", () => {
  it("formats platform-aware shortcut hints and aria-keyshortcuts", () => {
    expect(formatShortcut("mod+k", true)).toContain("⌘K");
    expect(formatShortcut("mod+k", false)).toContain("Ctrl+K");
    expect(ariaKeyshortcuts("mod+k", true)).toBe("Meta+K");
    expect(ariaKeyshortcuts("mod+k", false)).toBe("Control+K");
  });

  it("computes bounded pagination ranges with ellipsis markers", () => {
    const items = paginationRange({
      page: 5,
      pageCount: 10,
      siblings: 1,
      boundaries: 1,
    });

    expect(items).toEqual([1, "ellipsis-start", 4, 5, 6, "ellipsis-end", 10]);
  });
});
