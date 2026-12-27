import { describe, expect, it } from "vitest";
import {
  formatBarcodeDate,
  formatElapsedClock,
  intervalTickCount,
  parseDateKeyDays,
} from "../src/study";
import {
  clearOptionLayoutCache,
  estimateOptionFallbackMinTwoColPx,
  estimateOptionTextWeight,
  getCachedOptionMinTwoColWidth,
  resolveAdaptiveOptionColumns,
  setCachedOptionMinTwoColWidth,
} from "../src/study/optionLayout";

describe("resolveAdaptiveOptionColumns", () => {
  it("resolves 1 or 2 columns from container width and threshold edge cases", () => {
    expect(resolveAdaptiveOptionColumns(0, 320)).toBe(1);
    expect(resolveAdaptiveOptionColumns(500, null)).toBe(1);
    expect(resolveAdaptiveOptionColumns(500, Number.POSITIVE_INFINITY)).toBe(1);
    expect(resolveAdaptiveOptionColumns(419, 420)).toBe(1);
    expect(resolveAdaptiveOptionColumns(420, 420)).toBe(2);
    expect(resolveAdaptiveOptionColumns(640, 420)).toBe(2);
  });

  it("caches and evicts option layout widths with LRU order and computes fallback thresholds", () => {
    clearOptionLayoutCache();
    expect(getCachedOptionMinTwoColWidth("k1")).toBeUndefined();
    setCachedOptionMinTwoColWidth("k1", 480);
    setCachedOptionMinTwoColWidth("k2", 520);
    expect(getCachedOptionMinTwoColWidth("k1")).toBe(480);

    // Fill cache to capacity (800) so "k2" becomes the oldest and gets evicted while "k1" stays.
    for (let i = 0; i < 799; i += 1) {
      setCachedOptionMinTwoColWidth(`fill-${i}`, 400 + i);
    }
    expect(getCachedOptionMinTwoColWidth("k2")).toBeUndefined();
    expect(getCachedOptionMinTwoColWidth("k1")).toBe(480);

    clearOptionLayoutCache();
    expect(getCachedOptionMinTwoColWidth("k1")).toBeUndefined();

    expect(estimateOptionTextWeight("a + b")).toBe(3);
    expect(estimateOptionTextWeight("中文选项")).toBeCloseTo(7.2);
    expect(estimateOptionTextWeight("line1\nline2")).toBe(Number.POSITIVE_INFINITY);

    // Compact matrices (<= 4x4, non-nested) estimate finite horizontal weight.
    expect(estimateOptionTextWeight("\\begin{matrix}1&2\\\\3&4\\end{matrix}")).toBeCloseTo(5.2);
    expect(
      estimateOptionTextWeight("$\\begin{pmatrix}-4&0&0\\\\0&-4&0\\\\0&0&-4\\end{pmatrix}$"),
    ).toBeCloseTo(12.9);
    expect(
      estimateOptionTextWeight("$\\begin{smallmatrix}1&2\\\\3&4\\end{smallmatrix}$"),
    ).toBeCloseTo(3.9);
    expect(
      estimateOptionTextWeight("$\\begin{pmatrix}\n1 & 0 \\\\\n0 & 1\n\\end{pmatrix}$"),
    ).toBeCloseTo(6.7);
    expect(
      estimateOptionFallbackMinTwoColPx([
        "$\\begin{pmatrix}-4&0&0\\\\0&-4&0\\\\0&0&-4\\end{pmatrix}$",
        "$\\begin{pmatrix}4&0&0\\\\0&4&0\\\\0&0&4\\end{pmatrix}$",
      ]),
    ).toBe(448);
    expect(
      estimateOptionFallbackMinTwoColPx([
        "$\\begin{pmatrix}1&1&0&1\\\\1&2&1&3\\\\2&3&1&4\\end{pmatrix}$",
        "$\\begin{pmatrix}1&1&0&1\\\\1&1&2&5\\\\1&1&1&3\\end{pmatrix}$",
      ]),
    ).toBe(448);
    expect(
      estimateOptionFallbackMinTwoColPx([
        "$r\\begin{pmatrix}AX&A\\\\B&O\\end{pmatrix}=r\\begin{pmatrix}O&B\\\\A&YB\\end{pmatrix}=r(A)+r(B)$",
        "$r\\begin{pmatrix}A&O\\\\B&B\\end{pmatrix}=r\\begin{pmatrix}A&A\\\\O&B\\end{pmatrix}=r(A)+r(B)$",
      ]),
    ).toBe(768);

    // Oversized, nested, very wide, or non-matrix multiline LaTeX stay single-column (Infinity).
    expect(estimateOptionTextWeight("\\begin{pmatrix}1\\\\2\\\\3\\\\4\\\\5\\end{pmatrix}")).toBe(
      Number.POSITIVE_INFINITY,
    );
    expect(estimateOptionTextWeight("\\begin{pmatrix}1&2&3&4&5\\end{pmatrix}")).toBe(
      Number.POSITIVE_INFINITY,
    );
    expect(
      estimateOptionTextWeight(
        "\\begin{pmatrix}\\begin{matrix}1&2\\\\3&4\\end{matrix}&0\\\\0&1\\end{pmatrix}",
      ),
    ).toBe(Number.POSITIVE_INFINITY);
    expect(
      estimateOptionFallbackMinTwoColPx([
        `\\begin{pmatrix}${"x".repeat(25)}&${"y".repeat(25)}\\end{pmatrix}`,
        "0",
      ]),
    ).toBe(Number.POSITIVE_INFINITY);
    expect(estimateOptionTextWeight("\\begin{aligned}a&=b\\\\c&=d\\end{aligned}")).toBe(
      Number.POSITIVE_INFINITY,
    );
    expect(estimateOptionTextWeight("\\begin{cases}1,&x>0\\\\0,&x\\le 0\\end{cases}")).toBe(
      Number.POSITIVE_INFINITY,
    );
    expect(estimateOptionTextWeight("a \\\\ b")).toBe(Number.POSITIVE_INFINITY);

    expect(estimateOptionFallbackMinTwoColPx([])).toBe(Number.POSITIVE_INFINITY);
    expect(estimateOptionFallbackMinTwoColPx(["only one"])).toBe(Number.POSITIVE_INFINITY);
    expect(estimateOptionFallbackMinTwoColPx(["$f'(x)=0$", "$g'(x)=1$"])).toBe(448);
    expect(estimateOptionFallbackMinTwoColPx(["x".repeat(20), "y".repeat(10)])).toBe(640);
    expect(estimateOptionFallbackMinTwoColPx(["x".repeat(30), "y".repeat(10)])).toBe(768);
    expect(estimateOptionFallbackMinTwoColPx(["x".repeat(38), "y".repeat(10)])).toBe(896);
    expect(estimateOptionFallbackMinTwoColPx(["x".repeat(42), "y".repeat(10)])).toBe(
      Number.POSITIVE_INFINITY,
    );

    // fontScale option scales base px cleanly and ignores invalid scales.
    expect(estimateOptionFallbackMinTwoColPx(["$f'(x)=0$", "$g'(x)=1$"], { fontScale: 1 })).toBe(
      448,
    );
    expect(estimateOptionFallbackMinTwoColPx(["$f'(x)=0$", "$g'(x)=1$"], { fontScale: 1.12 })).toBe(
      502,
    );
    expect(
      estimateOptionFallbackMinTwoColPx(["x".repeat(20), "y".repeat(10)], { fontScale: 1.12 }),
    ).toBe(717);
    expect(
      estimateOptionFallbackMinTwoColPx(["x".repeat(30), "y".repeat(10)], { fontScale: 1.12 }),
    ).toBe(861);
    expect(
      estimateOptionFallbackMinTwoColPx(["x".repeat(38), "y".repeat(10)], { fontScale: 1.12 }),
    ).toBe(1004);
    expect(estimateOptionFallbackMinTwoColPx(["$f'(x)=0$", "$g'(x)=1$"], { fontScale: 0.9 })).toBe(
      404,
    );
    for (const invalid of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(
        estimateOptionFallbackMinTwoColPx(["$f'(x)=0$", "$g'(x)=1$"], { fontScale: invalid }),
      ).toBe(448);
    }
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
