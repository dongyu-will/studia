export type DocumentScanPreset = "original" | "clean-white" | "sharp-bw";

export interface WhiteoutPoint {
  x: number;
  y: number;
}

export interface WhiteoutStroke {
  points: WhiteoutPoint[];
  radiusRatio: number;
}

export interface DocumentEnhanceOptions {
  preset: DocumentScanPreset;
  strength: number;
  removeColorInk: boolean;
}

const DEFAULT_MAX_EDGE_PX = 1600;

function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

export function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  if (typeof Image === "undefined" || typeof URL === "undefined") {
    return Promise.reject(
      new Error("loadImageFromBlob requires a browser environment with Image and URL support"),
    );
  }
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to decode image"));
    };
    img.src = objectUrl;
  });
}

export function computeScaledImageDimensions(
  srcW: number,
  srcH: number,
  maxEdge: number,
): { width: number; height: number } {
  const safeW = Math.max(1, srcW);
  const safeH = Math.max(1, srcH);
  const longest = Math.max(safeW, safeH);
  const scale = longest > maxEdge ? maxEdge / longest : 1;
  return {
    width: Math.max(1, Math.round(safeW * scale)),
    height: Math.max(1, Math.round(safeH * scale)),
  };
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function isColoredInkPixel(r: number, g: number, b: number): boolean {
  const max = r > g ? (r > b ? r : b) : g > b ? g : b;
  const min = r < g ? (r < b ? r : b) : g < b ? g : b;
  const chroma = max - min;
  if (chroma < 18 || max === 0) return false;
  const sat = chroma / max;

  // Red / pink / orange pen
  if (r - g >= 24 && r - b >= 24 && sat >= 0.24) return true;
  // Blue / purple pen (excludes green/cyan ink or diagrams)
  if (b - r >= 20 && b >= g - 10 && sat >= 0.2) return true;
  return false;
}

/**
 * Enhances photographed paper document images using an O(W*H) summed-area table
 * for local illumination normalization, optional red/blue pen ink removal,
 * and document tone mapping ('clean-white' or 'sharp-bw').
 */
export function enhanceDocumentPixels(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  options: DocumentEnhanceOptions,
): Uint8ClampedArray {
  if (width <= 0 || height <= 0 || rgba.length < width * height * 4) {
    return new Uint8ClampedArray(rgba);
  }

  const totalPixels = width * height;
  if (options.preset === "original" && !options.removeColorInk) {
    return new Uint8ClampedArray(rgba.subarray(0, totalPixels * 4));
  }

  const out = new Uint8ClampedArray(totalPixels * 4);
  const lum = new Float32Array(totalPixels);
  const stride = width + 1;
  const sat = new Float64Array(stride * (height + 1));

  for (let y = 0; y < height; y += 1) {
    let rowSum = 0;
    const rowBase = y * width;
    const satCurRow = (y + 1) * stride;
    const satPrevRow = y * stride;

    for (let x = 0; x < width; x += 1) {
      const idx = rowBase + x;
      const p = idx * 4;
      const l = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
      lum[idx] = l;
      rowSum += l;
      sat[satCurRow + x + 1] = sat[satPrevRow + x + 1] + rowSum;
    }
  }

  const radius = clamp(Math.round(Math.min(width, height) / 18), 12, 64);
  const strength = clamp(Number.isFinite(options.strength) ? options.strength : 50, 0, 100);
  const t = (strength - 50) / 50;

  const whiteCutoff = 0.93 - t * 0.06;
  const blackCutoff = 0.36 + t * 0.1;
  const cleanSpan = Math.max(0.05, whiteCutoff - blackCutoff);

  const bwThreshold = 0.84 - t * 0.08;
  const bwBand = 0.06;
  const bwLow = bwThreshold - bwBand;
  const bwSpan = bwBand * 2;

  for (let y = 0; y < height; y += 1) {
    const y0 = y - radius > 0 ? y - radius : 0;
    const y1 = y + radius < height - 1 ? y + radius : height - 1;
    const sy0 = y0 * stride;
    const sy1 = (y1 + 1) * stride;
    const rowCountY = y1 - y0 + 1;
    const rowBase = y * width;

    for (let x = 0; x < width; x += 1) {
      const x0 = x - radius > 0 ? x - radius : 0;
      const x1 = x + radius < width - 1 ? x + radius : width - 1;
      const sx1 = x1 + 1;
      const area = (x1 - x0 + 1) * rowCountY;
      const localSum = sat[sy1 + sx1] - sat[sy0 + sx1] - sat[sy1 + x0] + sat[sy0 + x0];
      const localMean = localSum / area;

      const idx = rowBase + x;
      const p = idx * 4;
      const r = rgba[p];
      const g = rgba[p + 1];
      const b = rgba[p + 2];
      const a = rgba[p + 3];

      const colored = options.removeColorInk && isColoredInkPixel(r, g, b);

      if (options.preset === "original") {
        if (colored) {
          const neutral = Math.min(255, Math.round(localMean * 1.03));
          out[p] = neutral;
          out[p + 1] = neutral;
          out[p + 2] = neutral;
        } else {
          out[p] = r;
          out[p + 1] = g;
          out[p + 2] = b;
        }
        out[p + 3] = a;
        continue;
      }

      const effectiveLum = colored ? Math.max(localMean, 250) : lum[idx];
      // Floor local reference brightness at 108 so large dark printed solids stay dark instead of washing to white
      const denom = localMean > 108 ? localMean : 108;
      const ratio = effectiveLum / denom;

      let gray = 255;
      if (options.preset === "clean-white") {
        const u = clamp((ratio - blackCutoff) / cleanSpan, 0, 1);
        gray = Math.round(Math.pow(u, 0.85) * 255);
      } else {
        const u = clamp((ratio - bwLow) / bwSpan, 0, 1);
        gray = Math.round(u * u * (3 - 2 * u) * 255);
      }

      out[p] = gray;
      out[p + 1] = gray;
      out[p + 2] = gray;
      out[p + 3] = a;
    }
  }

  return out;
}

export function drawWhiteoutStrokes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  strokes: readonly WhiteoutStroke[],
): void {
  if (strokes.length === 0 || width <= 0 || height <= 0) return;
  const minEdge = Math.min(width, height);
  ctx.save();
  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#ffffff";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    const lineWidth = Math.max(2, stroke.radiusRatio * 2 * minEdge);
    ctx.lineWidth = lineWidth;
    if (stroke.points.length === 1) {
      const pt = stroke.points[0];
      ctx.beginPath();
      ctx.arc(pt.x * width, pt.y * height, lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x * width, stroke.points[0].y * height);
    for (let i = 1; i < stroke.points.length; i += 1) {
      const pt = stroke.points[i];
      ctx.lineTo(pt.x * width, pt.y * height);
    }
    ctx.stroke();
  }

  ctx.restore();
}

export async function loadBlobToCanvas(
  blob: Blob,
  maxEdge = DEFAULT_MAX_EDGE_PX,
): Promise<HTMLCanvasElement> {
  if (typeof document === "undefined") {
    throw new Error("loadBlobToCanvas requires a browser environment with document support");
  }
  const img = await loadImageFromBlob(blob);
  const { width: targetW, height: targetH } = computeScaledImageDimensions(
    img.naturalWidth || img.width || 1,
    img.naturalHeight || img.height || 1,
    maxEdge,
  );

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable");
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas;
}

export function renderProcessedCanvas(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  options: DocumentEnhanceOptions,
  strokes: readonly WhiteoutStroke[],
): void {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  if (width <= 0 || height <= 0) return;

  if (targetCanvas.width !== width) targetCanvas.width = width;
  if (targetCanvas.height !== height) targetCanvas.height = height;

  const srcCtx = sourceCanvas.getContext("2d", { willReadFrequently: true });
  const dstCtx = targetCanvas.getContext("2d");
  if (!srcCtx || !dstCtx) return;

  if (options.preset === "original" && !options.removeColorInk) {
    dstCtx.drawImage(sourceCanvas, 0, 0);
  } else {
    const srcData = srcCtx.getImageData(0, 0, width, height);
    const enhanced = enhanceDocumentPixels(srcData.data, width, height, options);
    const nextImgData = dstCtx.createImageData(width, height);
    nextImgData.data.set(enhanced);
    dstCtx.putImageData(nextImgData, 0, 0);
  }

  drawWhiteoutStrokes(dstCtx, width, height, strokes);
}

export async function exportProcessedCanvasBlob(
  sourceCanvas: HTMLCanvasElement,
  options: DocumentEnhanceOptions,
  strokes: readonly WhiteoutStroke[],
): Promise<Blob> {
  if (typeof document === "undefined") {
    throw new Error(
      "exportProcessedCanvasBlob requires a browser environment with document support",
    );
  }
  const outCanvas = document.createElement("canvas");
  outCanvas.width = sourceCanvas.width;
  outCanvas.height = sourceCanvas.height;
  renderProcessedCanvas(sourceCanvas, outCanvas, options, strokes);

  const webpBlob = await canvasToBlob(outCanvas, "image/webp", 0.9);
  if (webpBlob && webpBlob.type === "image/webp") {
    return webpBlob;
  }
  const pngBlob = await canvasToBlob(outCanvas, "image/png", 1);
  if (pngBlob) {
    return pngBlob;
  }
  throw new Error("Failed to export processed image");
}
