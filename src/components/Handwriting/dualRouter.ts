import { wrapInlineMathInZhText } from "./formatting";
import type {
  DualRecognitionChoice,
  HandwritingCandidateKind,
  HandwritingInputMode,
  StrokeGeometryFeatures,
  StrokeTuples,
} from "./types";

const HANZI_RE = /[\u4e00-\u9fff]/g;
const STRONG_2D_LATEX_RE =
  /\\(?:frac|sqrt|i?int|oint|sum|prod|lim|partial|nabla|begin|infty|sim|approx|neq|le|ge|alpha|beta|gamma|delta|theta|lambda|mu|pi|sigma|omega|phi|psi|xi)\b|[\^_]/;

export function analyzeStrokeGeometry(strokes: StrokeTuples): StrokeGeometryFeatures {
  const boxes: Array<{
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    w: number;
    h: number;
    cy: number;
  }> = [];

  let overallMinX = Infinity;
  let overallMaxX = -Infinity;
  let overallMinY = Infinity;
  let overallMaxY = -Infinity;

  for (const stroke of strokes) {
    if (stroke.length === 0) continue;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, y] of stroke) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    if (!Number.isFinite(minX)) continue;
    if (minX < overallMinX) overallMinX = minX;
    if (maxX > overallMaxX) overallMaxX = maxX;
    if (minY < overallMinY) overallMinY = minY;
    if (maxY > overallMaxY) overallMaxY = maxY;
    boxes.push({
      minX,
      maxX,
      minY,
      maxY,
      w: Math.max(0, maxX - minX),
      h: Math.max(0, maxY - minY),
      cy: (minY + maxY) * 0.5,
    });
  }

  if (boxes.length === 0 || !Number.isFinite(overallMinX)) {
    return { hasFractionBar: false, aspectRatio: 1, strokeCount: 0 };
  }

  const lineW = Math.max(1, overallMaxX - overallMinX);
  const lineH = Math.max(1, overallMaxY - overallMinY);
  let hasFractionBar = false;

  if (boxes.length >= 3) {
    const minBarW = Math.max(24, lineH * 0.45);
    const crossTol = Math.max(2, lineH * 0.06);
    for (let i = 0; i < boxes.length; i += 1) {
      const bar = boxes[i];
      if (bar.w < minBarW || bar.w / Math.max(bar.h, 1) < 4.2) continue;
      let hasAbove = false;
      let hasBelow = false;
      let crossedVertically = false;
      for (let j = 0; j < boxes.length; j += 1) {
        if (i === j) continue;
        const other = boxes[j];
        if (other.maxX < bar.minX || other.minX > bar.maxX) continue;
        if (other.minY < bar.minY - crossTol && other.maxY > bar.maxY + crossTol) {
          crossedVertically = true;
          break;
        }
        if (other.maxY <= bar.minY + crossTol && other.cy < bar.minY) hasAbove = true;
        else if (other.minY >= bar.maxY - crossTol && other.cy > bar.maxY) hasBelow = true;
      }
      if (!crossedVertically && hasAbove && hasBelow) {
        hasFractionBar = true;
        break;
      }
    }
  }

  return {
    hasFractionBar,
    aspectRatio: Math.round((lineW / lineH) * 100) / 100,
    strokeCount: boxes.length,
  };
}

function withAlternate(
  chosen: { content: string; kind: HandwritingCandidateKind; confidence: number },
  alt: { content: string; kind: HandwritingCandidateKind } | null,
): DualRecognitionChoice {
  const cleanChosen = chosen.content.trim();
  const cleanAlt = alt?.content.trim() ?? "";
  if (!alt || !cleanAlt || cleanAlt === cleanChosen) {
    return {
      content: cleanChosen,
      kind: chosen.kind,
      confidence: chosen.confidence,
    };
  }
  return {
    content: cleanChosen,
    kind: chosen.kind,
    confidence: chosen.confidence,
    alternate: { content: cleanAlt, kind: alt.kind },
  };
}

export function chooseDualRecognitionResult(params: {
  inputMode: HandwritingInputMode;
  math?: { raw: string; formatted: string; confidence: number };
  zh?: { text: string; confidence: number };
  geometry: StrokeGeometryFeatures;
}): DualRecognitionChoice | null {
  const mathFormatted = params.math?.formatted.trim() ?? "";
  const mathRaw = params.math?.raw.trim() ?? "";
  const mathConf = params.math?.confidence ?? 0;
  const zhText = params.zh?.text.trim() ?? "";
  const zhConf = params.zh?.confidence ?? 0;

  const hanziCount = (zhText.match(HANZI_RE) ?? []).length;
  const zhFormatted = hanziCount > 0 ? wrapInlineMathInZhText(zhText) : zhText;

  const mathCandidate = mathFormatted
    ? { content: mathFormatted, kind: "math" as const, confidence: mathConf }
    : null;
  const zhCandidate = zhFormatted
    ? { content: zhFormatted, kind: "zh" as const, confidence: zhConf }
    : null;

  if (params.inputMode === "math") {
    return mathCandidate ? withAlternate(mathCandidate, zhCandidate) : null;
  }
  if (params.inputMode === "zh") {
    return zhCandidate ? withAlternate(zhCandidate, mathCandidate) : null;
  }

  if (!mathCandidate && !zhCandidate) return null;
  if (!zhCandidate) return mathCandidate;
  if (!mathCandidate) return zhCandidate;

  const totalNonSpace = zhText.replace(/\s+/g, "").length;
  const hasStrong2DLatex = STRONG_2D_LATEX_RE.test(mathRaw);

  if (hanziCount >= 2 && zhConf >= 0.72 && !params.geometry.hasFractionBar) {
    return withAlternate(zhCandidate, mathCandidate);
  }
  if (
    hanziCount === 1 &&
    totalNonSpace <= 3 &&
    zhConf >= 0.82 &&
    !params.geometry.hasFractionBar &&
    (mathConf < 0.78 || (totalNonSpace > 0 && hanziCount / totalNonSpace >= 0.5))
  ) {
    return withAlternate(zhCandidate, mathCandidate);
  }
  if (params.geometry.hasFractionBar || hasStrong2DLatex) {
    return withAlternate(mathCandidate, zhCandidate);
  }
  if (hanziCount === 0) {
    return withAlternate(mathCandidate, zhCandidate);
  }

  const zhScore = zhConf + 0.08 * Math.min(hanziCount, 3);
  const mathScore = mathConf + (hasStrong2DLatex ? 0.15 : 0);
  if (zhScore > mathScore) {
    return withAlternate(zhCandidate, mathCandidate);
  }
  return withAlternate(mathCandidate, zhCandidate);
}
