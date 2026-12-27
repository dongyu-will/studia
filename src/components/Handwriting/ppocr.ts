import type { StrokeTuples } from "./types";

const PPOCR_REC_HEIGHT = 48;
const PPOCR_MIN_WIDTH = 320;
const PPOCR_MAX_WIDTH = 1280;
const STROKE_RADIUS_PX = 1.4;
const PADDING_RATIO_Y = 0.14;
const INK_DARKNESS = 0.94;

/**
 * Matches RapidOCR `CTCLabelDecode.get_character`: index 0 is CTC blank,
 * followed by verbatim dictionary lines (preserving line 0 full-width space),
 * and trailing ASCII space.
 */
export function parsePpocrDict(rawText: string): string[] {
  const lines = rawText.split(/\r?\n/);
  if (lines.length > 0 && lines[lines.length - 1] === "") {
    lines.pop();
  }
  return ["blank", ...lines, " "];
}

function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-9) {
    return Math.hypot(px - ax, py - ay);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function drawCapsule(
  gray: Float32Array,
  width: number,
  height: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  radius: number,
): void {
  const margin = radius + 1;
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - margin));
  const x1 = Math.min(width - 1, Math.ceil(Math.max(ax, bx) + margin));
  const y0 = Math.max(0, Math.floor(Math.min(ay, by) - margin));
  const y1 = Math.min(height - 1, Math.ceil(Math.max(ay, by) + margin));

  for (let y = y0; y <= y1; y += 1) {
    const rowOff = y * width;
    for (let x = x0; x <= x1; x += 1) {
      const dist = pointToSegmentDist(x + 0.5, y + 0.5, ax, ay, bx, by);
      const alpha = Math.max(0, Math.min(1, radius + 0.5 - dist));
      if (alpha <= 0) continue;
      const val = 1 - alpha * INK_DARKNESS;
      if (val < gray[rowOff + x]) {
        gray[rowOff + x] = val;
      }
    }
  }
}

/**
 * Rasterizes vector strokes directly into CHW float32 tensor `[3, 48, W]`
 * normalized to `(pixel - 0.5) / 0.5` with zero-padded trailing columns,
 * matching RapidOCR `resize_norm_img`.
 */
export function rasterizeStrokesForPpocr(
  strokes: StrokeTuples,
): { data: Float32Array; width: number; height: number } | null {
  const nonEmpty = strokes.filter((s) => s.length > 0);
  if (nonEmpty.length === 0) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const stroke of nonEmpty) {
    for (const [x, y] of stroke) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        throw new Error("Ink coordinates must be finite");
      }
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (!Number.isFinite(minX)) return null;

  const rawW = Math.max(1, maxX - minX);
  const rawH = Math.max(1, maxY - minY);
  const padPx = PPOCR_REC_HEIGHT * PADDING_RATIO_Y;
  const innerH = PPOCR_REC_HEIGHT - padPx * 2;
  const scale = Math.min(innerH / rawH, (PPOCR_MAX_WIDTH - padPx * 2) / rawW);
  const contentW = rawW * scale;
  const contentH = rawH * scale;
  const resizedW = Math.max(16, Math.min(PPOCR_MAX_WIDTH, Math.ceil(contentW + padPx * 2)));
  const imgW = Math.max(PPOCR_MIN_WIDTH, resizedW);

  const offsetX = (resizedW - contentW) * 0.5;
  const offsetY = (PPOCR_REC_HEIGHT - contentH) * 0.5;

  const gray = new Float32Array(PPOCR_REC_HEIGHT * resizedW);
  gray.fill(1);

  for (const stroke of nonEmpty) {
    if (stroke.length === 1) {
      const px = (stroke[0][0] - minX) * scale + offsetX;
      const py = (stroke[0][1] - minY) * scale + offsetY;
      drawCapsule(gray, resizedW, PPOCR_REC_HEIGHT, px, py, px, py, STROKE_RADIUS_PX);
      continue;
    }
    for (let i = 1; i < stroke.length; i += 1) {
      const ax = (stroke[i - 1][0] - minX) * scale + offsetX;
      const ay = (stroke[i - 1][1] - minY) * scale + offsetY;
      const bx = (stroke[i][0] - minX) * scale + offsetX;
      const by = (stroke[i][1] - minY) * scale + offsetY;
      drawCapsule(gray, resizedW, PPOCR_REC_HEIGHT, ax, ay, bx, by, STROKE_RADIUS_PX);
    }
  }

  const planeSize = PPOCR_REC_HEIGHT * imgW;
  const data = new Float32Array(3 * planeSize);
  for (let y = 0; y < PPOCR_REC_HEIGHT; y += 1) {
    const srcOff = y * resizedW;
    const dstOff = y * imgW;
    for (let x = 0; x < resizedW; x += 1) {
      const norm = (gray[srcOff + x] - 0.5) / 0.5;
      data[dstOff + x] = norm;
      data[planeSize + dstOff + x] = norm;
      data[planeSize * 2 + dstOff + x] = norm;
    }
  }

  return { data, width: imgW, height: PPOCR_REC_HEIGHT };
}

/**
 * Decodes `[1, T, C]` CTC output tensor (either softmax probabilities or raw logits).
 */
export function decodePpocrCtc(
  outputData: Float32Array,
  timeSteps: number,
  numClasses: number,
  dict: readonly string[],
): { text: string; confidence: number } {
  if (timeSteps <= 0 || numClasses <= 0 || dict.length === 0) {
    return { text: "", confidence: 0 };
  }

  const chars: string[] = [];
  let confSum = 0;
  let prevIdx = -1;

  for (let t = 0; t < timeSteps; t += 1) {
    const base = t * numClasses;
    let bestIdx = 0;
    let bestVal = outputData[base];
    let minVal = bestVal;
    let maxVal = bestVal;
    for (let c = 1; c < numClasses; c += 1) {
      const v = outputData[base + c];
      if (v > bestVal) {
        bestVal = v;
        bestIdx = c;
      }
      if (v < minVal) minVal = v;
      if (v > maxVal) maxVal = v;
    }

    const isRepeated = bestIdx === prevIdx;
    prevIdx = bestIdx;
    if (bestIdx === 0 || isRepeated) continue;

    let prob: number;
    if (minVal >= -0.001 && maxVal <= 1.001) {
      prob = Math.max(0, Math.min(1, bestVal));
    } else {
      let sumExp = 0;
      for (let c = 0; c < numClasses; c += 1) {
        sumExp += Math.exp(outputData[base + c] - bestVal);
      }
      prob = sumExp > 0 ? 1 / sumExp : 0;
    }

    const ch = dict[bestIdx];
    if (ch !== undefined) {
      chars.push(ch);
      confSum += prob;
    }
  }

  if (chars.length === 0) {
    return { text: "", confidence: 0 };
  }
  return {
    text: chars.join("").trim(),
    confidence: Math.round((confSum / chars.length) * 10000) / 10000,
  };
}
