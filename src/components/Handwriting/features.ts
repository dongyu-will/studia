import type { ScratchpadStroke } from "../Scratchpad/types";
import type {
  HandwritingOutputMode,
  PointTuple,
  StrokeTuples,
  StrokesPreviewSvgData,
} from "./types";

export const DEFAULT_MAX_INK_POINTS = 1600;
const RESAMPLE_STEP = 0.05;

const FUNCTION_NAMES = [
  "arcsin",
  "arccos",
  "arctan",
  "sinh",
  "cosh",
  "tanh",
  "lim",
  "sin",
  "cos",
  "tan",
  "cot",
  "sec",
  "csc",
  "log",
  "exp",
  "max",
  "min",
  "det",
  "sup",
  "inf",
  "ln",
] as const;

function percentile(values: readonly number[], q: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const index = (sorted.length - 1) * q;
  const lo = Math.floor(index);
  const hi = Math.ceil(index);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (index - lo);
}

function resampleStroke(xy: readonly PointTuple[]): PointTuple[] {
  const positions: PointTuple[] = [xy[0]];
  const distances: number[] = [0];
  let length = 0;
  for (let i = 1; i < xy.length; i += 1) {
    const delta = Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]);
    length += delta;
    if (delta > 0) {
      positions.push(xy[i]);
      distances.push(length);
    }
  }
  if (length < RESAMPLE_STEP) return [xy[0]];

  const targets: number[] = [];
  for (let i = 0; i * RESAMPLE_STEP < length; i += 1) {
    targets.push(i * RESAMPLE_STEP);
  }
  targets.push(length);

  let segment = 1;
  return targets.map((target) => {
    while (segment < distances.length - 1 && distances[segment] < target) {
      segment += 1;
    }
    const denom = distances[segment] - distances[segment - 1];
    const ratio = denom > 0 ? (target - distances[segment - 1]) / denom : 0;
    return [
      positions[segment - 1][0] + ratio * (positions[segment][0] - positions[segment - 1][0]),
      positions[segment - 1][1] + ratio * (positions[segment][1] - positions[segment - 1][1]),
    ] as const;
  });
}

/**
 * Extracts normalized 8-channel relative stroke features matching `ink2latex` (MIT `demo/features.js`).
 */
export function extractInkFeatures(
  strokes: StrokeTuples,
  maxPoints: number = DEFAULT_MAX_INK_POINTS,
): { data: Float32Array; pointCount: number } {
  const nonEmpty = strokes.filter((s) => s.length > 0);
  if (nonEmpty.length === 0) {
    return { data: new Float32Array(0), pointCount: 0 };
  }
  let minX = Infinity;
  let minY = Infinity;
  const xs: number[] = [];
  const ys: number[] = [];
  for (const stroke of nonEmpty) {
    for (const pt of stroke) {
      const x = pt[0];
      const y = pt[1];
      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        throw new Error("Ink coordinates must be finite");
      }
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      xs.push(x);
      ys.push(y);
    }
  }

  const height = percentile(ys, 0.95) - percentile(ys, 0.05);
  const width = percentile(xs, 0.95) - percentile(xs, 0.05);
  const scale = Math.max(height >= 1e-6 ? height : width, 1e-6);

  let rows: number[][] = [];
  for (const stroke of nonEmpty) {
    const scaled = stroke.map(([x, y]) => [(x - minX) / scale, (y - minY) / scale] as const);
    const xy = resampleStroke(scaled);
    let sumX = 0;
    let sumY = 0;
    for (const [x, y] of xy) {
      sumX += x;
      sumY += y;
    }
    const centerX = sumX / xy.length;
    const centerY = sumY / xy.length;
    for (let i = 0; i < xy.length; i += 1) {
      const [x, y] = xy[i];
      const next = xy[i + 1] ?? xy[i];
      rows.push([
        Math.fround(x),
        Math.fround(y),
        Math.fround(next[0] - x),
        Math.fround(next[1] - y),
        Math.fround(i === 0 ? 1 : 0),
        Math.fround(i === xy.length - 1 ? 1 : 0),
        Math.fround(centerX - x),
        Math.fround(centerY - y),
      ]);
    }
  }

  const safeCap = Math.max(1, Math.floor(maxPoints));
  if (rows.length > safeCap) {
    const original = rows;
    if (safeCap === 1) {
      rows = [original[0]];
    } else {
      rows = Array.from(
        { length: safeCap },
        (_, i) => original[Math.floor((i * (original.length - 1)) / (safeCap - 1) + 0.5)],
      );
    }
  }

  const data = new Float32Array(rows.length * 8);
  for (let i = 0; i < rows.length; i += 1) {
    data.set(rows[i], i * 8);
  }
  return { data, pointCount: rows.length };
}

export function strokesToPointTuples(strokes: readonly ScratchpadStroke[]): [number, number][][] {
  const out: [number, number][][] = [];
  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    out.push(stroke.points.map((pt) => [pt.x, pt.y]));
  }
  return out;
}

/**
 * Splits multi-line ink strokes into top-to-bottom bands while keeping fractions/subscripts together.
 */
export function splitInkIntoLines(strokes: readonly ScratchpadStroke[]): ScratchpadStroke[][] {
  const items: Array<{
    stroke: ScratchpadStroke;
    order: number;
    minY: number;
    maxY: number;
    height: number;
    midY: number;
  }> = [];

  for (let i = 0; i < strokes.length; i += 1) {
    const stroke = strokes[i];
    if (stroke.points.length === 0) continue;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const pt of stroke.points) {
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
    }
    if (!Number.isFinite(minY)) continue;
    items.push({
      stroke,
      order: i,
      minY,
      maxY,
      height: Math.max(1, maxY - minY),
      midY: (minY + maxY) * 0.5,
    });
  }

  if (items.length === 0) return [];
  if (items.length === 1) return [[items[0].stroke]];

  const sortedHeights = items.map((item) => item.height).sort((a, b) => a - b);
  const midIdx = Math.floor(sortedHeights.length / 2);
  const medH =
    sortedHeights.length % 2 === 1
      ? sortedHeights[midIdx]
      : (sortedHeights[midIdx - 1] + sortedHeights[midIdx]) * 0.5;
  const mergeGap = Math.max(28, medH * 0.65);

  items.sort((a, b) => a.midY - b.midY || a.order - b.order);

  const bands: Array<{
    minY: number;
    maxY: number;
    entries: typeof items;
  }> = [];

  for (const item of items) {
    const current = bands[bands.length - 1];
    const overlapsOrClose =
      current !== undefined &&
      item.minY <= current.maxY + mergeGap &&
      item.maxY >= current.minY - mergeGap;
    if (!current || !overlapsOrClose) {
      bands.push({
        minY: item.minY,
        maxY: item.maxY,
        entries: [item],
      });
    } else {
      current.entries.push(item);
      if (item.minY < current.minY) current.minY = item.minY;
      if (item.maxY > current.maxY) current.maxY = item.maxY;
    }
  }

  bands.sort((a, b) => a.minY - b.minY);
  return bands.map((band) => {
    band.entries.sort((a, b) => a.order - b.order);
    return band.entries.map((entry) => entry.stroke);
  });
}

export function tidyMathTokens(tokens: readonly string[]): string[] {
  const out: string[] = [];
  const isLetter = (k: number) => k >= 0 && k < tokens.length && /^[A-Za-z]$/.test(tokens[k]);
  for (let i = 0; i < tokens.length;) {
    const matched = FUNCTION_NAMES.find(
      (name) =>
        !isLetter(i - 1) &&
        i + name.length <= tokens.length &&
        name.split("").every((ch, j) => tokens[i + j] === ch),
    );
    if (matched) {
      out.push(`\\${matched}`);
      i += matched.length;
    } else {
      out.push(tokens[i]);
      i += 1;
    }
  }
  return out;
}

export function tokensToLatex(tokens: readonly string[]): string {
  let out = "";
  for (const token of tokens) {
    if (/\\[A-Za-z]+$/.test(out) && /^[A-Za-z]/.test(token)) {
      out += " ";
    }
    out += token;
  }
  return out;
}

export function formatRecognizedLine(raw: string, outputMode: HandwritingOutputMode): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (outputMode === "mixed-markdown") {
    return trimmed;
  }
  if (
    (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length >= 4) ||
    (trimmed.startsWith("$") && trimmed.endsWith("$") && trimmed.length >= 2)
  ) {
    return trimmed;
  }
  return `$${trimmed}$`;
}

export function buildStrokesPreviewSvgData(
  strokes: readonly ScratchpadStroke[],
): StrokesPreviewSvgData | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const paths: string[] = [];

  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    const coords: string[] = [];
    for (let i = 0; i < stroke.points.length; i += 1) {
      const pt = stroke.points[i];
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
      const rx = Math.round(pt.x * 10) / 10;
      const ry = Math.round(pt.y * 10) / 10;
      coords.push(i === 0 ? `M${rx} ${ry}` : `L${rx} ${ry}`);
    }
    if (stroke.points.length === 1) {
      const pt = stroke.points[0];
      const rx = Math.round((pt.x + 0.1) * 10) / 10;
      const ry = Math.round(pt.y * 10) / 10;
      coords.push(`L${rx} ${ry}`);
    }
    paths.push(coords.join(" "));
  }

  if (paths.length === 0 || !Number.isFinite(minX)) return null;
  const pad = 8;
  const x = Math.round((minX - pad) * 10) / 10;
  const y = Math.round((minY - pad) * 10) / 10;
  const width = Math.max(16, Math.round((maxX - minX + pad * 2) * 10) / 10);
  const height = Math.max(16, Math.round((maxY - minY + pad * 2) * 10) / 10);
  return {
    viewBox: `${x} ${y} ${width} ${height}`,
    paths,
  };
}
