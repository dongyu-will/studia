import { describe, expect, it } from "vitest";
import {
  formatBarcodeDate,
  formatElapsedClock,
  intervalTickCount,
  parseDateKeyDays,
} from "../src/study";
import { resolveAdaptiveOptionColumns } from "../src/study/optionLayout";
import {
  DEFAULT_MASTERY_RATINGS,
  FSRS_FOUR_RATINGS,
  resolveOptionShortcutIndex,
  resolveOptionStatus,
  toggleOptionSelection,
} from "../src/study/state";

describe("toggleOptionSelection", () => {
  it("replaces selection in single mode and supports deselectable toggle", () => {
    expect(toggleOptionSelection([], "a", "single")).toEqual(["a"]);
    expect(toggleOptionSelection(["a"], "b", "single")).toEqual(["b"]);
    expect(toggleOptionSelection(["a"], "a", "single", false)).toEqual(["a"]);
    expect(toggleOptionSelection(["a"], "a", "single", true)).toEqual([]);
  });

  it("adds and removes options cleanly in multiple mode", () => {
    const first = toggleOptionSelection([], "a", "multiple");
    expect(first).toEqual(["a"]);
    const second = toggleOptionSelection(first, "c", "multiple");
    expect(second).toEqual(["a", "c"]);
    const removed = toggleOptionSelection(second, "a", "multiple");
    expect(removed).toEqual(["c"]);
  });
});

describe("resolveOptionStatus", () => {
  it("resolves default and selected before reveal", () => {
    expect(
      resolveOptionStatus({
        value: "a",
        selected: ["a"],
        correctValues: ["b"],
        revealed: false,
      }),
    ).toBe("selected");
    expect(
      resolveOptionStatus({
        value: "b",
        selected: ["a"],
        correctValues: ["b"],
        revealed: false,
      }),
    ).toBe("default");
  });

  it("resolves correct, incorrect, missed, and default after reveal", () => {
    const correctValues = ["a", "c"];
    const selected = ["a", "b"];

    expect(resolveOptionStatus({ value: "a", selected, correctValues, revealed: true })).toBe(
      "correct",
    );
    expect(resolveOptionStatus({ value: "b", selected, correctValues, revealed: true })).toBe(
      "incorrect",
    );
    expect(resolveOptionStatus({ value: "c", selected, correctValues, revealed: true })).toBe(
      "missed",
    );
    expect(resolveOptionStatus({ value: "d", selected, correctValues, revealed: true })).toBe(
      "default",
    );
  });

  it("falls back to selected/default when no correctValues are supplied", () => {
    expect(resolveOptionStatus({ value: "a", selected: ["a"], revealed: true })).toBe("selected");
    expect(resolveOptionStatus({ value: "b", selected: ["a"], revealed: true })).toBe("default");
  });
});

describe("resolveOptionShortcutIndex", () => {
  it("maps numeric and letter shortcuts within bounds", () => {
    expect(resolveOptionShortcutIndex("1", 4)).toBe(0);
    expect(resolveOptionShortcutIndex("4", 4)).toBe(3);
    expect(resolveOptionShortcutIndex("a", 4)).toBe(0);
    expect(resolveOptionShortcutIndex("D", 4)).toBe(3);
  });

  it("returns null for out-of-range or unrelated keys", () => {
    expect(resolveOptionShortcutIndex("5", 4)).toBeNull();
    expect(resolveOptionShortcutIndex("e", 4)).toBeNull();
    expect(resolveOptionShortcutIndex("0", 4)).toBeNull();
    expect(resolveOptionShortcutIndex("Enter", 4)).toBeNull();
    expect(resolveOptionShortcutIndex("1", 0)).toBeNull();
  });
});

describe("study rating presets", () => {
  it("provides unique rating keys for default mastery and FSRS presets", () => {
    const masteryValues = DEFAULT_MASTERY_RATINGS.map((r) => r.value);
    expect(new Set(masteryValues).size).toBe(DEFAULT_MASTERY_RATINGS.length);
    expect(masteryValues).toEqual(["again", "fuzzy", "mastered"]);

    const fsrsValues = FSRS_FOUR_RATINGS.map((r) => r.value);
    expect(new Set(fsrsValues).size).toBe(FSRS_FOUR_RATINGS.length);
    expect(fsrsValues).toEqual(["again", "hard", "good", "easy"]);
  });
});

describe("resolveAdaptiveOptionColumns", () => {
  it("resolves 1 or 2 columns from container width and threshold edge cases", () => {
    expect(resolveAdaptiveOptionColumns(0, 320)).toBe(1);
    expect(resolveAdaptiveOptionColumns(500, null)).toBe(1);
    expect(resolveAdaptiveOptionColumns(500, Number.POSITIVE_INFINITY)).toBe(1);
    expect(resolveAdaptiveOptionColumns(419, 420)).toBe(1);
    expect(resolveAdaptiveOptionColumns(420, 420)).toBe(2);
    expect(resolveAdaptiveOptionColumns(640, 420)).toBe(2);
  });
});

describe("InlineTimerControl & AttemptBarcode pure helpers", () => {
  it("formats elapsed clocks cleanly", () => {
    expect(formatElapsedClock(0)).toBe("00:00");
    expect(formatElapsedClock(65)).toBe("01:05");
    expect(formatElapsedClock(3605)).toBe("60:05");
    expect(formatElapsedClock(-10)).toBe("00:00");
    expect(formatElapsedClock(Number.NaN)).toBe("00:00");
  });

  it("parses date keys and clamps barcode interval ticks", () => {
    expect(formatBarcodeDate("2026-12-14")).toBe("12-14");
    expect(formatBarcodeDate("12-14")).toBe("12-14");
    const day1 = parseDateKeyDays("2026-12-10");
    const day2 = parseDateKeyDays("2026-12-14");
    expect(day1).not.toBeNull();
    expect(day2! - day1!).toBe(4);
    expect(parseDateKeyDays("invalid")).toBeNull();

    expect(intervalTickCount(null, 5)).toBe(0);
    expect(intervalTickCount(0, 5)).toBe(0);
    expect(intervalTickCount(3, 5)).toBe(3);
    expect(intervalTickCount(12, 5)).toBe(5);
  });
});
