import { describe, expect, it } from "vitest";
import {
  analyzeStrokeGeometry,
  buildStrokesPreviewSvgData,
  chooseDualRecognitionResult,
  decodePpocrCtc,
  extractInkFeatures,
  formatMathForPlacement,
  formatRecognizedLine,
  getPureMathLineKind,
  parsePpocrDict,
  rasterizeStrokesForPpocr,
  remapQueuedCursorTarget,
  shouldUseDisplayMath,
  spliceInlineRecognition,
  splitInkIntoLines,
  splitPastedMathLines,
  tidyMathTokens,
  togglePureMathDisplay,
  tokensToLatex,
  wrapInlineMathInZhText,
} from "../src/components/Handwriting/core";
import type { ScratchpadStroke } from "../src/components/Scratchpad/types";

function makeStroke(id: string, pts: Array<[number, number]>): ScratchpadStroke {
  return {
    id,
    tool: "pen",
    colorId: "ink",
    size: 2,
    points: pts.map(([x, y]) => ({ x, y })),
  };
}

describe("studia-ui/handwriting/core", () => {
  it("extracts 8 normalized channels, enforces finiteness, and caps maxPoints", () => {
    const empty = extractInkFeatures([]);
    expect(empty.pointCount).toBe(0);
    expect(empty.data.length).toBe(0);

    const feat = extractInkFeatures(
      [
        [
          [10, 20],
          [50, 20],
          [80, 60],
        ],
      ],
      6,
    );
    expect(feat.pointCount).toBeLessThanOrEqual(6);
    expect(feat.data.length).toBe(feat.pointCount * 8);
    for (const v of feat.data) {
      expect(Number.isFinite(v)).toBe(true);
    }

    expect(() => extractInkFeatures([[[Number.NaN, 10]]])).toThrow(/finite/i);
  });

  it("splits multi-line ink bands while keeping fractions together and generates SVG preview", () => {
    const topNum = makeStroke("n", [
      [20, 10],
      [20, 26],
    ]);
    const bar = makeStroke("b", [
      [8, 34],
      [48, 34],
    ]);
    const topDen = makeStroke("d", [
      [20, 42],
      [20, 58],
    ]);
    const lowerLine = makeStroke("l", [
      [10, 140],
      [60, 142],
    ]);
    const bands = splitInkIntoLines([topNum, bar, topDen, lowerLine]);
    expect(bands).toHaveLength(2);
    expect(bands[0].map((s) => s.id)).toEqual(["n", "b", "d"]);
    expect(bands[1].map((s) => s.id)).toEqual(["l"]);

    const dot = makeStroke("dot", [[5, 8]]);
    const preview = buildStrokesPreviewSvgData([dot, lowerLine]);
    expect(preview).not.toBeNull();
    expect(preview?.paths).toHaveLength(2);
  });

  it("tidies math function tokens and formats recognized lines", () => {
    const tidied = tidyMathTokens(["s", "i", "n", "x", "+", "l", "i", "m"]);
    expect(tokensToLatex(tidied)).toBe("\\sin x+\\lim");
    expect(formatRecognizedLine("x+1", "latex-only")).toBe("$x+1$");
    expect(formatRecognizedLine("$$x+1$$", "latex-only")).toBe("$$x+1$$");
    expect(formatRecognizedLine("设 x=1", "mixed-markdown")).toBe("设 x=1");
  });

  it("parses PP-OCRv5 dict, rasterizes strokes to CHW tensor, and decodes CTC probabilities/logits", () => {
    const dict = parsePpocrDict("\u3000\n中\n文\n");
    expect(dict[0]).toBe("blank");
    expect(dict[1]).toBe("\u3000");
    expect(dict[2]).toBe("中");
    expect(dict[dict.length - 1]).toBe(" ");

    const img = rasterizeStrokesForPpocr([
      [
        [10, 10],
        [40, 30],
      ],
    ]);
    expect(img).not.toBeNull();
    expect(img?.height).toBe(48);
    expect(img?.data.length).toBe(3 * 48 * img!.width);

    // Softmax probability sequence: blank, 中, 中, blank, 文
    const probs = new Float32Array([
      0.9, 0.0, 0.05, 0.05, 0.0, 0.05, 0.0, 0.9, 0.05, 0.0, 0.05, 0.0, 0.85, 0.1, 0.0, 0.9, 0.0,
      0.05, 0.05, 0.0, 0.05, 0.0, 0.05, 0.9, 0.0,
    ]);
    const decodedProb = decodePpocrCtc(probs, 5, 5, dict);
    expect(decodedProb.text).toBe("中文");
    expect(decodedProb.confidence).toBeGreaterThan(0.8);

    // Raw logits sequence: 中, 文
    const logits = new Float32Array([-2, -2, 8, -2, -2, -2, -2, -2, 9, -2]);
    const decodedLogit = decodePpocrCtc(logits, 2, 5, dict);
    expect(decodedLogit.text).toBe("中文");
    expect(decodedLogit.confidence).toBeGreaterThan(0.95);
  });

  it("distinguishes fraction bars from crossed Hanzi strokes and routes dual results", () => {
    const fraction = analyzeStrokeGeometry([
      [
        [20, 10],
        [20, 26],
      ],
      [
        [4, 34],
        [60, 34],
      ],
      [
        [20, 42],
        [20, 60],
      ],
    ]);
    expect(fraction.hasFractionBar).toBe(true);

    const crossed = analyzeStrokeGeometry([
      [
        [4, 34],
        [60, 34],
      ],
      [
        [30, 8],
        [30, 62],
      ],
      [
        [15, 16],
        [45, 16],
      ],
    ]);
    expect(crossed.hasFractionBar).toBe(false);

    const zhChoice = chooseDualRecognitionResult({
      inputMode: "auto",
      geometry: crossed,
      math: { raw: "a+b", formatted: "$a+b$", confidence: 0.9 },
      zh: { text: "由洛必达法则得 x=1", confidence: 0.88 },
    });
    expect(zhChoice?.kind).toBe("zh");
    expect(zhChoice?.content).toBe("由洛必达法则得 $x=1$");
    expect(zhChoice?.alternate).toEqual({ content: "$a+b$", kind: "math" });

    const lockedMath = chooseDualRecognitionResult({
      inputMode: "math",
      geometry: crossed,
      math: { raw: "x^2", formatted: "$x^2$", confidence: 0.7 },
      zh: { text: "平方", confidence: 0.99 },
    });
    expect(lockedMath?.kind).toBe("math");
  });

  it("handles display math detection, toggling, inline wrapping, splicing, and paste splitting", () => {
    expect(shouldUseDisplayMath("\\int_a^b f(x)dx")).toBe(true);
    expect(shouldUseDisplayMath("x+1")).toBe(false);
    expect(getPureMathLineKind("$x+1$")).toBe("inline");
    expect(getPureMathLineKind("$$x+1$$")).toBe("display");
    expect(togglePureMathDisplay("$x+1$")).toBe("$$x+1$$");
    expect(togglePureMathDisplay("$$x+1$$")).toBe("$x+1$");
    expect(formatMathForPlacement("$$x+1$$", "inline")).toBe("$x+1$");
    expect(formatMathForPlacement("$\\frac{1}{2}$", "standalone")).toBe("$$\\frac{1}{2}$$");
    expect(wrapInlineMathInZhText("对 a<x<b 有 f(x)>f(b)。")).toBe("对 $a<x<b$ 有 $f(x)>f(b)$。");

    const spliced = spliceInlineRecognition("设则", 1, 1, "$x=1$");
    expect(spliced.content).toBe("设 $x=1$ 则");

    const pasted = splitPastedMathLines(
      "设函数如下：\n$$\n\\int_0^1 x\\,dx\n$$\n\\begin{cases}\nx>0\\\\\nx\\le 0\n\\end{cases}\n故选 B。",
    );
    expect(pasted).toEqual([
      "设函数如下：",
      "$$\\int_0^1 x\\,dx$$",
      "\\begin{cases}\nx>0\\\\\nx\\le 0\n\\end{cases}",
      "故选 B。",
    ]);
  });

  it("remaps concurrent queued cursor targets without overwriting previous results", () => {
    const base = "abXYZcd";
    const next = "ab FIRST cd";
    const spliceStart = 2;
    const spliceEnd = 5;
    const nextCaret = 8;
    const delta = next.length - base.length;

    // Identical selection collapses to nextCaret
    expect(
      remapQueuedCursorTarget({
        target: { start: 2, end: 5, expectedText: base },
        spliceStart,
        spliceEnd,
        nextCaret,
        delta,
        previousBase: base,
        nextBase: next,
        wasBlankLine: false,
      }),
    ).toEqual({ action: "update", start: 8, end: 8, expectedText: next });

    // Strictly before stays put
    expect(
      remapQueuedCursorTarget({
        target: { start: 0, end: 1, expectedText: base },
        spliceStart,
        spliceEnd,
        nextCaret,
        delta,
        previousBase: base,
        nextBase: next,
        wasBlankLine: false,
      }),
    ).toEqual({ action: "update", start: 0, end: 1, expectedText: next });

    // Strictly after shifts by delta
    expect(
      remapQueuedCursorTarget({
        target: { start: 6, end: 7, expectedText: base },
        spliceStart,
        spliceEnd,
        nextCaret,
        delta,
        previousBase: base,
        nextBase: next,
        wasBlankLine: false,
      }),
    ).toEqual({ action: "update", start: 10, end: 11, expectedText: next });

    // Partial overlap with expectedText guard skips to trigger conflict fallback
    expect(
      remapQueuedCursorTarget({
        target: { start: 1, end: 4, expectedText: base },
        spliceStart,
        spliceEnd,
        nextCaret,
        delta,
        previousBase: base,
        nextBase: next,
        wasBlankLine: false,
      }),
    ).toEqual({ action: "skip" });

    // Blank line collapses to nextCaret
    expect(
      remapQueuedCursorTarget({
        target: { start: 0, end: 0, expectedText: "   " },
        spliceStart: 0,
        spliceEnd: 3,
        nextCaret: 5,
        delta: 2,
        previousBase: "   ",
        nextBase: "$x=1$",
        wasBlankLine: true,
      }),
    ).toEqual({ action: "update", start: 5, end: 5, expectedText: "$x=1$" });
  });
});
