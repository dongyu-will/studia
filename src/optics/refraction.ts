export interface LiquidGlassSampleParams {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  bezelWidth: number;
  ior?: number;
  thickness?: number;
}

export interface LiquidGlassSample {
  dx: number;
  dy: number;
  specAlpha: number;
  distIn: number;
}

export interface LiquidGlassMapResult {
  width: number;
  height: number;
  scale: number;
  dispUrl: string;
  specUrl: string;
}

export interface BrowserCapabilityInput {
  hasWindow: boolean;
  supportsUrlBackdrop: boolean;
  userAgent: string;
  reducedMotion: boolean;
  reducedTransparency: boolean;
}

const DEFAULT_IOR = 1.5;
const DEFAULT_THICKNESS = 14;
const MAX_CACHE_ENTRIES = 32;

const mapCache = new Map<string, LiquidGlassMapResult>();

function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

export function quantizeGlassDimension(value: number): number {
  return Math.max(8, Math.round(value / 8) * 8);
}

/**
 * Computes physical Snell's-law refraction displacement and directional Fresnel specular
 * intensity for a single pixel inside a rounded-rectangle convex meniscus lens.
 */
export function computeLiquidGlassSample(params: LiquidGlassSampleParams): LiquidGlassSample {
  const { width, height } = params;
  if (width <= 0 || height <= 0) {
    return { dx: 0, dy: 0, specAlpha: 0, distIn: 0 };
  }

  const ior = params.ior ?? DEFAULT_IOR;
  const thickness = params.thickness ?? DEFAULT_THICKNESS;
  const hw = width * 0.5;
  const hh = height * 0.5;
  const r = clamp(params.radius, 0, Math.min(hw, hh));
  const bezel = clamp(params.bezelWidth, 1, Math.min(hw, hh));

  const px = params.x + 0.5 - hw;
  const py = params.y + 0.5 - hh;
  const bx = hw - r;
  const by = hh - r;

  const qx = Math.abs(px) - bx;
  const qy = Math.abs(py) - by;

  const outDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  const distIn = Math.max(0, -outDist);

  // Outside or on flat inner plateau: zero refraction
  if (outDist > 0 || distIn >= bezel) {
    return { dx: 0, dy: 0, specAlpha: 0, distIn };
  }

  // Outward unit normal of nearest rounded-rectangle boundary
  let nx = 0;
  let ny = 0;
  const sx = px >= 0 ? 1 : -1;
  const sy = py >= 0 ? 1 : -1;

  if (qx > 0 && qy > 0) {
    const vx = sx * qx;
    const vy = sy * qy;
    const len = Math.hypot(vx, vy);
    if (len > 1e-6) {
      nx = vx / len;
      ny = vy / len;
    } else {
      nx = sx * Math.SQRT1_2;
      ny = sy * Math.SQRT1_2;
    }
  } else if (qx > qy) {
    nx = sx;
    ny = 0;
  } else {
    nx = 0;
    ny = sy;
  }

  // Convex squircle meniscus height profile h(t) = (1 - (1 - t)^4)^(1/4)
  const t = clamp(distIn / bezel, 0.015, 1);
  const u = 1 - t;
  const u3 = u * u * u;
  const u4 = u3 * u;
  const oneMinusU4 = Math.max(1e-4, 1 - u4);
  const h = Math.pow(oneMinusU4, 0.25);
  const dhDt = u3 / Math.pow(oneMinusU4, 0.75);

  const theta1 = Math.atan2(dhDt * thickness, bezel);
  const sinTheta2 = clamp(Math.sin(theta1) / ior, -1, 1);
  const theta2 = Math.asin(sinTheta2);
  const baseDepth = thickness * 0.35;
  const dispMag = (baseDepth + h * thickness) * Math.tan(Math.max(0, theta1 - theta2));

  // Inward lateral refraction vector (-nx, -ny)
  const dx = -nx * dispMag;
  const dy = -ny * dispMag;

  // Directional Fresnel specular highlight peaking along top-left & subtle bottom-right rim
  const rimBand = Math.exp(-Math.pow((t - 0.14) / 0.22, 2));
  const lightDot = clamp((-nx * 0.65 - ny * 0.76) * 0.5 + 0.5, 0, 1);
  const bounceDot = clamp((nx * 0.55 + ny * 0.83) * 0.5 + 0.5, 0, 1);
  const specAlpha = clamp(
    rimBand * (0.14 + 0.56 * Math.pow(lightDot, 2.2) + 0.16 * Math.pow(bounceDot, 3)),
    0,
    1,
  );

  return { dx, dy, specAlpha, distIn };
}

/**
 * Determines whether progressive SVG `backdrop-filter: url(#...)` refraction can run cleanly.
 * Currently only Chromium-based browsers render SVG displacement maps inside `backdrop-filter`
 * reliably; Safari/Firefox degrade seamlessly to the pure CSS glass baseline.
 */
export function evaluateOpticsSupport(env: BrowserCapabilityInput): boolean {
  if (!env.hasWindow) return false;
  if (env.reducedMotion || env.reducedTransparency) return false;
  if (!env.supportsUrlBackdrop) return false;

  const ua = env.userAgent;
  return /Chrome\/|Chromium\/|Edg\//.test(ua) && !/OPR\//.test(ua);
}

export function detectSvgBackdropSupport(): boolean {
  if (typeof window === "undefined" || typeof CSS === "undefined") {
    return false;
  }
  const supportsUrlBackdrop =
    typeof CSS.supports === "function" &&
    (CSS.supports("backdrop-filter", "url(#st-probe)") ||
      CSS.supports("-webkit-backdrop-filter", "url(#st-probe)"));
  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reducedTransparency =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-transparency: reduce)").matches;

  return evaluateOpticsSupport({
    hasWindow: true,
    supportsUrlBackdrop,
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
    reducedMotion,
    reducedTransparency,
  });
}

/**
 * Generates (and LRU-caches) PNG displacement and specular highlight maps for an element's
 * current dimensions, corner radius, bezel width, and theme.
 */
export function buildLiquidGlassMaps(options: {
  width: number;
  height: number;
  radius: number;
  bezelWidth: number;
  strength?: number;
  theme?: "light" | "dark";
  specular?: number;
  ior?: number;
  thickness?: number;
}): LiquidGlassMapResult | null {
  if (typeof document === "undefined") return null;

  const w = quantizeGlassDimension(options.width);
  const h = quantizeGlassDimension(options.height);
  const rawR = Math.max(0, Math.round(options.radius));
  const rawBezel = Math.max(2, Math.round(options.bezelWidth));
  const strength = options.strength ?? 1;
  const theme = options.theme ?? "light";
  const specScale = options.specular ?? (theme === "dark" ? 0.52 : 0.78);
  const ior = options.ior ?? DEFAULT_IOR;
  const thickness = options.thickness ?? DEFAULT_THICKNESS;

  const key = `${w}x${h}:${rawR}:${rawBezel}:${strength.toFixed(2)}:${theme}:${specScale}:${ior}:${thickness}`;
  const cached = mapCache.get(key);
  if (cached) {
    mapCache.delete(key);
    mapCache.set(key, cached);
    return cached;
  }

  const dispCanvas = document.createElement("canvas");
  dispCanvas.width = w;
  dispCanvas.height = h;
  const dispCtx = dispCanvas.getContext("2d");

  const specCanvas = document.createElement("canvas");
  specCanvas.width = w;
  specCanvas.height = h;
  const specCtx = specCanvas.getContext("2d");

  if (!dispCtx || !specCtx) return null;

  const dispImg = dispCtx.createImageData(w, h);
  const specImg = specCtx.createImageData(w, h);
  const dispData = dispImg.data;
  const specData = specImg.data;

  // Pre-fill displacement map with neutral (128, 128, 128, 255); specData starts transparent.
  dispData[0] = 128;
  dispData[1] = 128;
  dispData[2] = 128;
  dispData[3] = 255;
  const disp32 = new Uint32Array(dispData.buffer, dispData.byteOffset, w * h);
  disp32.fill(disp32[0]);

  const hw = w * 0.5;
  const hh = h * 0.5;
  const r = clamp(rawR, 0, Math.min(hw, hh));
  const bezel = clamp(rawBezel, 1, Math.min(hw, hh));
  const bx = hw - r;
  const by = hh - r;
  const invBezel = 1 / bezel;
  const baseDepth = thickness * 0.35;
  const invIor = 1 / ior;

  const topBezelEnd = Math.min(h, Math.ceil(bezel));
  const bottomBezelStart = Math.max(topBezelEnd, Math.floor(h - bezel));
  const topCornerEnd = Math.min(h, Math.ceil(r));
  const bottomCornerStart = Math.max(topCornerEnd, Math.floor(h - r));
  const midTopStart = Math.max(topBezelEnd, topCornerEnd);
  const midBottomEnd = Math.min(bottomBezelStart, bottomCornerStart);

  const leftBezelEnd = Math.min(w, Math.ceil(bezel));
  const rightBezelStart = Math.max(leftBezelEnd, Math.floor(w - bezel));
  const leftCornerEnd = Math.min(w, Math.ceil(r));
  const rightCornerStart = Math.max(leftCornerEnd, Math.floor(w - r));

  const fullRowCount = topBezelEnd + (h - bottomBezelStart);
  const cornerRowCount = midTopStart - topBezelEnd + (bottomBezelStart - midBottomEnd);
  const middleRowCount = midBottomEnd - midTopStart;
  const cornerColCount = leftCornerEnd + (w - rightCornerStart);
  const bezelColCount = leftBezelEnd + (w - rightBezelStart);
  const maxActive = Math.min(
    w * h,
    fullRowCount * w + cornerRowCount * cornerColCount + middleRowCount * bezelColCount,
  );

  const activeOffsets = new Uint32Array(maxActive);
  const activeDx = new Float32Array(maxActive);
  const activeDy = new Float32Array(maxActive);
  let activeCount = 0;
  let maxDisp = 0;

  const sampleSpan = (y: number, xStart: number, xEnd: number) => {
    const py = y + 0.5 - hh;
    const sy = py >= 0 ? 1 : -1;
    const qy = (py >= 0 ? py : -py) - by;
    const rowOffset = y * w;

    for (let x = xStart; x < xEnd; x += 1) {
      const px = x + 0.5 - hw;
      const sx = px >= 0 ? 1 : -1;
      const qx = (px >= 0 ? px : -px) - bx;

      let outDist: number;
      let nx: number;
      let ny: number;

      if (qx > 0 && qy > 0) {
        const len = Math.sqrt(qx * qx + qy * qy);
        outDist = len - r;
        if (outDist > 0 || -outDist >= bezel) continue;
        if (len > 1e-6) {
          nx = (sx * qx) / len;
          ny = (sy * qy) / len;
        } else {
          nx = sx * Math.SQRT1_2;
          ny = sy * Math.SQRT1_2;
        }
      } else if (qx > qy) {
        outDist = qx - r;
        if (outDist > 0 || -outDist >= bezel) continue;
        nx = sx;
        ny = 0;
      } else {
        outDist = qy - r;
        if (outDist > 0 || -outDist >= bezel) continue;
        nx = 0;
        ny = sy;
      }

      const distIn = -outDist;
      const t = clamp(distIn * invBezel, 0.015, 1);
      const u = 1 - t;
      const u3 = u * u * u;
      const oneMinusU4 = Math.max(1e-4, 1 - u3 * u);
      const sqrtOneMinusU4 = Math.sqrt(oneMinusU4);
      const hVal = Math.sqrt(sqrtOneMinusU4);
      const dhDt = u3 / (sqrtOneMinusU4 * hVal);

      const theta1 = Math.atan2(dhDt * thickness, bezel);
      const sinTheta2 = clamp(Math.sin(theta1) * invIor, -1, 1);
      const theta2 = Math.asin(sinTheta2);
      const dispMag = (baseDepth + hVal * thickness) * Math.tan(Math.max(0, theta1 - theta2));

      const dx = -nx * dispMag;
      const dy = -ny * dispMag;
      const p = (rowOffset + x) * 4;

      activeOffsets[activeCount] = p;
      activeDx[activeCount] = dx;
      activeDy[activeCount] = dy;
      activeCount += 1;
      if (dispMag > maxDisp) maxDisp = dispMag;

      const rimTerm = (t - 0.14) / 0.22;
      const rimBand = Math.exp(-(rimTerm * rimTerm));
      const lightDot = clamp((-nx * 0.65 - ny * 0.76) * 0.5 + 0.5, 0, 1);
      const bounceDot = clamp((nx * 0.55 + ny * 0.83) * 0.5 + 0.5, 0, 1);
      const bounce3 = bounceDot * bounceDot * bounceDot;
      const specAlpha = clamp(
        rimBand * (0.14 + 0.56 * Math.pow(lightDot, 2.2) + 0.16 * bounce3),
        0,
        1,
      );

      specData[p] = 255;
      specData[p + 1] = 255;
      specData[p + 2] = 255;
      specData[p + 3] = Math.round(clamp(specAlpha * specScale, 0, 1) * 255);
    }
  };

  for (let y = 0; y < topBezelEnd; y += 1) {
    sampleSpan(y, 0, w);
  }
  for (let y = topBezelEnd; y < midTopStart; y += 1) {
    sampleSpan(y, 0, leftCornerEnd);
    sampleSpan(y, rightCornerStart, w);
  }
  for (let y = midTopStart; y < midBottomEnd; y += 1) {
    sampleSpan(y, 0, leftBezelEnd);
    sampleSpan(y, rightBezelStart, w);
  }
  for (let y = midBottomEnd; y < bottomBezelStart; y += 1) {
    sampleSpan(y, 0, leftCornerEnd);
    sampleSpan(y, rightCornerStart, w);
  }
  for (let y = bottomBezelStart; y < h; y += 1) {
    sampleSpan(y, 0, w);
  }

  const safeMaxDisp = Math.max(0.001, maxDisp);
  const invSafeMaxDisp = 1 / safeMaxDisp;

  for (let i = 0; i < activeCount; i += 1) {
    const p = activeOffsets[i];
    const normX = clamp(activeDx[i] * invSafeMaxDisp, -1, 1);
    const normY = clamp(activeDy[i] * invSafeMaxDisp, -1, 1);
    dispData[p] = Math.round(128 + normX * 127);
    dispData[p + 1] = Math.round(128 + normY * 127);
  }

  dispCtx.putImageData(dispImg, 0, 0);
  specCtx.putImageData(specImg, 0, 0);

  const result: LiquidGlassMapResult = {
    width: w,
    height: h,
    // In SVG feDisplacementMap, channel range [0, 1] maps around 0.5 -> max shift is 0.5 * scale.
    scale: Math.round(safeMaxDisp * 2 * strength * 100) / 100,
    dispUrl: dispCanvas.toDataURL("image/png"),
    specUrl: specCanvas.toDataURL("image/png"),
  };

  if (mapCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = mapCache.keys().next().value;
    if (oldestKey !== undefined) {
      mapCache.delete(oldestKey);
    }
  }
  mapCache.set(key, result);
  return result;
}
