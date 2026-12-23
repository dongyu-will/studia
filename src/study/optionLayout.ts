import { createEffect, createMemo, createSignal, type Accessor } from "solid-js";

export type OptionColumnsMode = 1 | 2 | "auto";

export interface OptionListMeasureOptions {
  itemSelector?: string;
  contentSelector?: string;
  markerSelector?: string;
  trailingSelector?: string;
  requireContentChildren?: boolean;
}

export interface OptionFallbackEstimateOptions {
  /** Font/content scale multiplier (e.g., `1.12` for large reading mode). Defaults to `1`. */
  fontScale?: number;
}

interface SavedInlineStyles {
  el: HTMLElement;
  flex: string;
  width: string;
  maxWidth: string;
  whiteSpace: string;
  overflow: string;
}

const MAX_OPTION_LAYOUT_CACHE = 800;
const MAX_COMPACT_MATRIX_ROWS = 4;
const MAX_COMPACT_MATRIX_COLS = 4;
const measuredMinTwoColCache = new Map<string, number>();

const CJK_CHAR_RE = /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/;
const COMPACT_MATRIX_RE = /\\begin\{([pbvBV]?matrix|smallmatrix)\}([\s\S]*?)\\end\{\1\}/g;
const MATRIX_ROW_SPLIT_RE = /\\\\(?:\s*\[[^\]]*\])?/;
const MULTILINE_LATEX_RE =
  /\\begin\{(?:[pbvBV]?matrix|smallmatrix|d?cases|aligned?|array|gathered?|split)\}|\\\\/;
const LATEX_NOISE_RE =
  /\\(?:left|right|displaystyle|textstyle|scriptstyle|scriptscriptstyle|limits|nolimits|[bB]ig+[lr]?|mathrm|mathbf|mathit|mathcal|mathbb|mathfrak|mathsf|mathtt|text(?:bf|it|rm)?|operatorname|rm|bf|it|hat|widehat|bar|overline|underline|tilde|widetilde|vec|dot|ddot|phantom)\b/g;
const LATEX_CMD_RE = /\\[a-zA-Z]+/g;

const [optionLayoutFontsVersion, setOptionLayoutFontsVersion] = createSignal(0);
let fontsReady = typeof document === "undefined" || document.fonts?.status === "loaded";
let fontTrackerAttached = false;

type WidthListener = (width: number) => void;
const containerWidthListeners = new WeakMap<Element, WidthListener>();
let sharedContainerResizeObserver: ResizeObserver | undefined;
let sharedContainerResizeObserverCtor: typeof ResizeObserver | undefined;

function getSharedContainerResizeObserver(): ResizeObserver | undefined {
  if (typeof ResizeObserver === "undefined") return undefined;
  if (!sharedContainerResizeObserver || sharedContainerResizeObserverCtor !== ResizeObserver) {
    sharedContainerResizeObserverCtor = ResizeObserver;
    sharedContainerResizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const listener = containerWidthListeners.get(entry.target);
        listener?.(entry.contentRect.width);
      }
    });
  }
  return sharedContainerResizeObserver;
}

export { optionLayoutFontsVersion };

/** Reads a cached minimum two-column width threshold and refreshes LRU recency. */
export function getCachedOptionMinTwoColWidth(key: string): number | undefined {
  const cached = measuredMinTwoColCache.get(key);
  if (cached === undefined) return undefined;
  measuredMinTwoColCache.delete(key);
  measuredMinTwoColCache.set(key, cached);
  return cached;
}

/** Stores a minimum two-column width threshold in a bounded LRU cache. */
export function setCachedOptionMinTwoColWidth(key: string, width: number): void {
  if (Number.isNaN(width) || width === Number.NEGATIVE_INFINITY) return;
  if (measuredMinTwoColCache.has(key)) {
    measuredMinTwoColCache.delete(key);
  } else if (measuredMinTwoColCache.size >= MAX_OPTION_LAYOUT_CACHE) {
    const oldestKey = measuredMinTwoColCache.keys().next().value;
    if (oldestKey !== undefined) {
      measuredMinTwoColCache.delete(oldestKey);
    }
  }
  measuredMinTwoColCache.set(key, width);
}

/** Clears cached option layout thresholds. */
export function clearOptionLayoutCache(): void {
  measuredMinTwoColCache.clear();
}

function estimateInlineTextWeight(text: string): number {
  const cleaned = text
    .replace(/[$}{}]/g, "")
    .replace(LATEX_NOISE_RE, "")
    .replace(LATEX_CMD_RE, "xx");
  let weight = 0;
  for (const ch of cleaned) {
    if (/\s/.test(ch)) continue;
    weight += CJK_CHAR_RE.test(ch) ? 1.8 : 1;
  }
  return weight;
}

function estimateCompactMatrixWeight(env: string, body: string): number {
  if (body.includes("\\begin{")) {
    return Number.POSITIVE_INFINITY;
  }
  const rows = body.trim().split(MATRIX_ROW_SPLIT_RE);
  if (rows.length > 0 && rows[rows.length - 1].trim() === "") {
    rows.pop();
  }
  if (rows.length === 0 || rows.length > MAX_COMPACT_MATRIX_ROWS) {
    return Number.POSITIVE_INFINITY;
  }
  const colWeights: number[] = [];
  for (const row of rows) {
    const cells = row.split("&");
    if (cells.length > MAX_COMPACT_MATRIX_COLS) {
      return Number.POSITIVE_INFINITY;
    }
    for (let colIdx = 0; colIdx < cells.length; colIdx += 1) {
      const cell = cells[colIdx];
      if (MULTILINE_LATEX_RE.test(cell)) {
        return Number.POSITIVE_INFINITY;
      }
      const w = Math.max(1, estimateInlineTextWeight(cell));
      colWeights[colIdx] = Math.max(colWeights[colIdx] ?? 0, w);
    }
  }
  const isSmall = env === "smallmatrix";
  const delimiterWeight = env === "matrix" ? 1 : isSmall ? 1.5 : 2.5;
  const colGapWeight = isSmall ? 1.2 : 2.2;
  const scale = isSmall ? 0.75 : 1;
  let colSum = 0;
  for (const w of colWeights) colSum += w;
  const inner = colSum + Math.max(0, colWeights.length - 1) * colGapWeight;
  return delimiterWeight + inner * scale;
}

/** Estimates domain-agnostic text/LaTeX display weight for an option label. */
export function estimateOptionTextWeight(label: string): number {
  let matrixWeight = 0;
  const remaining = label.replace(COMPACT_MATRIX_RE, (_match, env: string, body: string) => {
    if (!Number.isFinite(matrixWeight)) return "";
    matrixWeight += estimateCompactMatrixWeight(env, body);
    return " ";
  });
  if (!Number.isFinite(matrixWeight)) {
    return Number.POSITIVE_INFINITY;
  }
  if (remaining.includes("\n") || MULTILINE_LATEX_RE.test(remaining)) {
    return Number.POSITIVE_INFINITY;
  }
  return matrixWeight + estimateInlineTextWeight(remaining);
}

/**
 * Estimates a conservative fallback minimum container width (px) for two-column rendering
 * from raw option labels, or `Infinity` when single-column layout should be used.
 */
export function estimateOptionFallbackMinTwoColPx(
  labels: readonly string[],
  options?: OptionFallbackEstimateOptions,
): number {
  if (labels.length < 2) return Number.POSITIVE_INFINITY;
  let maxWeight = 0;
  for (const label of labels) {
    maxWeight = Math.max(maxWeight, estimateOptionTextWeight(label));
    if (maxWeight > 40) return Number.POSITIVE_INFINITY;
  }
  const basePx = maxWeight <= 16 ? 448 : maxWeight <= 26 ? 640 : maxWeight <= 34 ? 768 : 896;
  const rawScale = options?.fontScale;
  const fontScale =
    typeof rawScale === "number" && Number.isFinite(rawScale) && rawScale > 0 ? rawScale : 1;
  return fontScale === 1 ? basePx : Math.ceil(basePx * fontScale);
}

/** Tracks web font readiness once so auto column measurement re-runs after fonts settle. */
export function ensureOptionLayoutFontsTracked(): void {
  if (fontTrackerAttached || typeof document === "undefined" || !document.fonts?.ready) return;
  fontTrackerAttached = true;
  if (document.fonts.status === "loaded") {
    fontsReady = true;
    return;
  }
  void document.fonts.ready.then(() => {
    fontsReady = true;
    clearOptionLayoutCache();
    setOptionLayoutFontsVersion((v) => v + 1);
  });
}

export function isOptionLayoutFontsReady(): boolean {
  return fontsReady;
}

/** Resolves 1 or 2 columns from the measured container width and minimum two-column threshold. */
export function resolveAdaptiveOptionColumns(
  containerWidth: number,
  minTwoColWidth: number | null,
): 1 | 2 {
  if (
    containerWidth > 0 &&
    minTwoColWidth !== null &&
    Number.isFinite(minTwoColWidth) &&
    containerWidth >= minTwoColWidth
  ) {
    return 2;
  }
  return 1;
}

/**
 * Measures the minimum container width (px) needed to render option items in 2 columns
 * without wrapping or horizontal overflow.
 */
export function measureOptionListMinTwoColWidth(
  listEl: HTMLElement,
  options: OptionListMeasureOptions = {},
): number | null {
  const itemSelector = options.itemSelector ?? ".st-option-item";
  const contentSelector = options.contentSelector ?? ".st-option-content";
  const markerSelector = options.markerSelector ?? ".st-option-marker";
  const trailingSelector = options.trailingSelector ?? ".st-option-trailing";
  const requireContentChildren = options.requireContentChildren ?? false;

  const buttons = Array.from(listEl.querySelectorAll<HTMLElement>(itemSelector));
  if (buttons.length < 2) return Number.POSITIVE_INFINITY;

  const contentEls: HTMLElement[] = [];
  for (const button of buttons) {
    const contentEl = button.querySelector<HTMLElement>(contentSelector);
    if (!contentEl || (requireContentChildren && contentEl.childNodes.length === 0)) return null;
    contentEls.push(contentEl);
  }

  const firstBtn = buttons[0];
  const btnStyle = getComputedStyle(firstBtn);
  const paddingX =
    (parseFloat(btnStyle.paddingLeft) || 0) + (parseFloat(btnStyle.paddingRight) || 0);
  const borderX =
    (parseFloat(btnStyle.borderLeftWidth) || 0) + (parseFloat(btnStyle.borderRightWidth) || 0);
  const flexGap = parseFloat(btnStyle.columnGap || btnStyle.gap) || 12;
  const markerWidth =
    firstBtn.querySelector<HTMLElement>(markerSelector)?.getBoundingClientRect().width ?? 26;

  let trailingWidth = 0;
  for (const button of buttons) {
    const trailingEl = button.querySelector<HTMLElement>(trailingSelector);
    if (trailingEl) {
      trailingWidth = Math.max(trailingWidth, trailingEl.getBoundingClientRect().width);
    }
  }
  const trailingChrome = trailingWidth > 0 ? trailingWidth + flexGap : 0;
  const optionChromePx = paddingX + borderX + markerWidth + flexGap + trailingChrome;

  const listStyle = getComputedStyle(listEl);
  const gridGap = parseFloat(listStyle.columnGap || listStyle.gap) || 10;

  const saved: SavedInlineStyles[] = [];
  let maxContentPx = 0;
  try {
    for (const el of contentEls) {
      saved.push({
        el,
        flex: el.style.flex,
        width: el.style.width,
        maxWidth: el.style.maxWidth,
        whiteSpace: el.style.whiteSpace,
        overflow: el.style.overflow,
      });
      el.style.flex = "0 0 auto";
      el.style.width = "max-content";
      el.style.maxWidth = "none";
      el.style.whiteSpace = "nowrap";
      el.style.overflow = "visible";
    }
    for (const el of contentEls) {
      const w = el.getBoundingClientRect().width;
      if (w > maxContentPx) maxContentPx = w;
    }
  } finally {
    for (const item of saved) {
      item.el.style.flex = item.flex;
      item.el.style.width = item.width;
      item.el.style.maxWidth = item.maxWidth;
      item.el.style.whiteSpace = item.whiteSpace;
      item.el.style.overflow = item.overflow;
    }
  }

  if (maxContentPx <= 0) return null;
  return Math.ceil(2 * (maxContentPx + optionChromePx + 12) + gridGap);
}

export interface AdaptiveOptionColumnsOptions {
  enabled: Accessor<boolean>;
  container: Accessor<HTMLElement | undefined>;
  cacheKey?: Accessor<string | undefined>;
  resolveListElement?: (container: HTMLElement) => HTMLElement | null;
  measureOptions?: OptionListMeasureOptions;
  observeMutations?: boolean;
  readExternalCache?: (key: string) => number | undefined;
  writeExternalCache?: (key: string, width: number) => void;
}

export interface AdaptiveOptionColumnsResult {
  containerWidth: Accessor<number>;
  minTwoColWidth: Accessor<number | null>;
  columns: Accessor<1 | 2>;
}

/**
 * Observes container width, optional DOM mutations, and web font readiness to compute
 * whether an option list can safely render in 2 columns without wrapping or overflow.
 */
export function createAdaptiveOptionColumns(
  options: AdaptiveOptionColumnsOptions,
): AdaptiveOptionColumnsResult {
  const [containerWidth, setContainerWidth] = createSignal(0);
  const [measuredState, setMeasuredState] = createSignal<{
    key: string | undefined;
    width: number;
  } | null>(null);
  const [contentVersion, setContentVersion] = createSignal(0);

  const minTwoColWidth = createMemo<number | null>(() => {
    if (!options.enabled()) return null;
    const key = options.cacheKey?.();
    const measured = measuredState();
    if (measured && measured.key === key) return measured.width;
    if (key) {
      const memCached = getCachedOptionMinTwoColWidth(key);
      if (memCached !== undefined) return memCached;
      const extCached = options.readExternalCache?.(key);
      if (extCached !== undefined) return extCached;
    }
    return null;
  });

  const columns = createMemo<1 | 2>(() =>
    options.enabled() ? resolveAdaptiveOptionColumns(containerWidth(), minTwoColWidth()) : 1,
  );

  createEffect(
    () => ({ auto: options.enabled(), el: options.container() }),
    ({ auto, el }) => {
      if (!auto || !el) {
        setContainerWidth((prev) => (prev === 0 ? prev : 0));
        return;
      }
      ensureOptionLayoutFontsTracked();
      const syncWidth = (rawWidth: number) => {
        const next = Math.round(rawWidth);
        setContainerWidth((prev) => (prev === next ? prev : next));
      };

      const ro = getSharedContainerResizeObserver();
      if (ro) {
        containerWidthListeners.set(el, syncWidth);
        ro.observe(el);
      } else {
        syncWidth(el.getBoundingClientRect().width);
      }

      let mutationObserver: MutationObserver | undefined;
      if (options.observeMutations && typeof MutationObserver !== "undefined") {
        mutationObserver = new MutationObserver(() => {
          setContentVersion((v) => v + 1);
        });
        mutationObserver.observe(el, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      }

      return () => {
        if (ro) {
          containerWidthListeners.delete(el);
          ro.unobserve(el);
        }
        mutationObserver?.disconnect();
      };
    },
  );

  let prevCacheKey: string | undefined;
  let prevContentGen = -1;
  let prevFontGen = -1;

  createEffect(
    () => ({
      auto: options.enabled(),
      el: options.container(),
      cacheKey: options.cacheKey?.(),
      hasWidth: containerWidth() > 0,
      fontGen: optionLayoutFontsVersion(),
      contentGen: contentVersion(),
    }),
    ({ auto, el, cacheKey, hasWidth, fontGen, contentGen }) => {
      if (!auto) {
        prevCacheKey = undefined;
        prevContentGen = -1;
        prevFontGen = -1;
        setMeasuredState((prev) => (prev === null ? prev : null));
        return;
      }

      const keyChanged = cacheKey !== prevCacheKey;
      const domOrFontChanged =
        !keyChanged && (contentGen !== prevContentGen || fontGen !== prevFontGen);
      prevCacheKey = cacheKey;
      prevContentGen = contentGen;
      prevFontGen = fontGen;

      if (cacheKey && !domOrFontChanged && isOptionLayoutFontsReady()) {
        let cached = getCachedOptionMinTwoColWidth(cacheKey);
        if (cached === undefined) {
          const extCached = options.readExternalCache?.(cacheKey);
          if (extCached !== undefined) {
            setCachedOptionMinTwoColWidth(cacheKey, extCached);
            cached = extCached;
          }
        }
        if (cached !== undefined) return;
      }
      if (!hasWidth || !el) return;

      let cancelled = false;
      let rafId = 0;
      let retryRafId = 0;

      const applyMeasured = () => {
        if (cancelled) return false;
        const target = options.resolveListElement ? options.resolveListElement(el) : el;
        if (!target) return false;
        const measured = measureOptionListMinTwoColWidth(target, options.measureOptions);
        if (measured === null) return false;
        setMeasuredState((prev) =>
          prev && prev.key === cacheKey && prev.width === measured
            ? prev
            : { key: cacheKey, width: measured },
        );
        if (cacheKey && isOptionLayoutFontsReady()) {
          setCachedOptionMinTwoColWidth(cacheKey, measured);
          options.writeExternalCache?.(cacheKey, measured);
        }
        return true;
      };

      if (typeof requestAnimationFrame === "function") {
        rafId = requestAnimationFrame(() => {
          if (cancelled || applyMeasured()) return;
          retryRafId = requestAnimationFrame(() => {
            applyMeasured();
          });
        });
      } else {
        queueMicrotask(() => {
          applyMeasured();
        });
      }

      return () => {
        cancelled = true;
        if (rafId) cancelAnimationFrame(rafId);
        if (retryRafId) cancelAnimationFrame(retryRafId);
      };
    },
  );

  return { containerWidth, minTwoColWidth, columns };
}
