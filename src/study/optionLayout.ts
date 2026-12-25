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

interface ResolvedMeasureSelectors {
  itemSelector: string;
  contentSelector: string;
  markerSelector: string;
  trailingSelector: string;
  requireContentChildren: boolean;
}

interface PreparedOptionListMeasurement {
  contentEls: HTMLElement[];
  optionChromePx: number;
  gridGap: number;
}

type PrepareMeasurementResult =
  | { kind: "immediate"; value: number | null }
  | { kind: "prepared"; measurement: PreparedOptionListMeasurement };

interface OptionListMeasureJob {
  cancelled: boolean;
  retried: boolean;
  resolveTarget: () => HTMLElement | null;
  measureOptions: OptionListMeasureOptions | undefined;
  onResult: (measured: number) => void;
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
let fontsReady =
  typeof document === "undefined" || !document.fonts?.ready || document.fonts.status === "loaded";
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

const pendingMeasureJobs = new Set<OptionListMeasureJob>();
let measureFlushScheduled = false;
let scheduledMeasureRafId = 0;

function scheduleMeasureFlush(): void {
  if (measureFlushScheduled || pendingMeasureJobs.size === 0) return;
  measureFlushScheduled = true;
  if (typeof requestAnimationFrame === "function") {
    scheduledMeasureRafId = requestAnimationFrame(() => {
      scheduledMeasureRafId = 0;
      flushMeasureBatch();
    });
  } else {
    queueMicrotask(() => {
      flushMeasureBatch();
    });
  }
}

function enqueueOptionListMeasure(job: OptionListMeasureJob): void {
  if (job.cancelled) return;
  pendingMeasureJobs.add(job);
  scheduleMeasureFlush();
}

function cancelOptionListMeasure(job: OptionListMeasureJob): void {
  job.cancelled = true;
  pendingMeasureJobs.delete(job);
  if (pendingMeasureJobs.size === 0 && scheduledMeasureRafId !== 0) {
    if (typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(scheduledMeasureRafId);
    }
    scheduledMeasureRafId = 0;
    measureFlushScheduled = false;
  }
}

function flushMeasureBatch(): void {
  measureFlushScheduled = false;
  scheduledMeasureRafId = 0;
  if (pendingMeasureJobs.size === 0) return;

  const jobs = Array.from(pendingMeasureJobs);
  pendingMeasureJobs.clear();

  const canRetry = typeof requestAnimationFrame === "function";
  const preparedJobs: Array<{
    job: OptionListMeasureJob;
    measurement: PreparedOptionListMeasurement;
  }> = [];
  const resolvedResults: Array<{ job: OptionListMeasureJob; width: number }> = [];
  const retryJobs: OptionListMeasureJob[] = [];

  // Phase 1: Read chrome styles and metrics across all queued lists before any style writes.
  for (const job of jobs) {
    if (job.cancelled) continue;
    const target = job.resolveTarget();
    if (!target) {
      if (canRetry && !job.retried) {
        retryJobs.push(job);
      }
      continue;
    }
    const prepared = prepareOptionListMeasurement(target, job.measureOptions);
    if (prepared.kind === "immediate") {
      if (prepared.value === null) {
        if (canRetry && !job.retried) {
          retryJobs.push(job);
        }
      } else {
        resolvedResults.push({ job, width: prepared.value });
      }
    } else {
      preparedJobs.push({ job, measurement: prepared.measurement });
    }
  }

  // Phases 2-4: Write all probe styles, read all content widths (1 reflow), then restore all styles.
  if (preparedJobs.length > 0) {
    const saved: SavedInlineStyles[] = [];
    try {
      for (const entry of preparedJobs) {
        applyProbeInlineStyles(entry.measurement.contentEls, saved);
      }
      for (const entry of preparedJobs) {
        const width = readMeasuredOptionListWidth(entry.measurement);
        if (width === null) {
          if (canRetry && !entry.job.retried) {
            retryJobs.push(entry.job);
          }
        } else {
          resolvedResults.push({ job: entry.job, width });
        }
      }
    } finally {
      restoreProbeInlineStyles(saved);
    }
  }

  for (const { job, width } of resolvedResults) {
    if (!job.cancelled) {
      job.onResult(width);
    }
  }

  for (const job of retryJobs) {
    if (!job.cancelled && !job.retried) {
      job.retried = true;
      enqueueOptionListMeasure(job);
    }
  }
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

function resolveMeasureSelectors(options: OptionListMeasureOptions = {}): ResolvedMeasureSelectors {
  return {
    itemSelector: options.itemSelector ?? ".st-option-item",
    contentSelector: options.contentSelector ?? ".st-option-content",
    markerSelector: options.markerSelector ?? ".st-option-marker",
    trailingSelector: options.trailingSelector ?? ".st-option-trailing",
    requireContentChildren: options.requireContentChildren ?? false,
  };
}

function isElementLike(node: Node | null | undefined): node is Element {
  return (
    node !== null &&
    node !== undefined &&
    typeof (node as Element).matches === "function" &&
    typeof (node as Element).closest === "function"
  );
}

function getClosestElement(node: Node | null | undefined): Element | null {
  if (!node) return null;
  if (isElementLike(node)) return node;
  const parent = node.parentElement ?? node.parentNode;
  return isElementLike(parent) ? parent : null;
}

function isInsideChrome(el: Element, selectors: ResolvedMeasureSelectors): boolean {
  return (
    el.closest(selectors.markerSelector) !== null || el.closest(selectors.trailingSelector) !== null
  );
}

function nodeTouchesOptionItemOrContent(node: Node, selectors: ResolvedMeasureSelectors): boolean {
  if (!isElementLike(node)) return false;
  if (node.matches(selectors.markerSelector) || node.matches(selectors.trailingSelector)) {
    return false;
  }
  if (node.matches(selectors.itemSelector) || node.matches(selectors.contentSelector)) {
    return true;
  }
  if (typeof node.querySelector === "function") {
    return (
      node.querySelector(selectors.itemSelector) !== null ||
      node.querySelector(selectors.contentSelector) !== null
    );
  }
  return false;
}

function isRelevantOptionMutation(
  record: MutationRecord,
  selectors: ResolvedMeasureSelectors,
): boolean {
  const targetEl = getClosestElement(record.target);
  if (!targetEl) return false;
  if (isInsideChrome(targetEl, selectors)) return false;
  if (targetEl.closest(selectors.contentSelector) !== null) return true;
  if (record.type !== "childList") return false;
  for (const node of record.addedNodes) {
    if (nodeTouchesOptionItemOrContent(node, selectors)) return true;
  }
  for (const node of record.removedNodes) {
    if (nodeTouchesOptionItemOrContent(node, selectors)) return true;
  }
  return false;
}

/** Phase 1: Validate option elements and read chrome styles/metrics before any style writes. */
function prepareOptionListMeasurement(
  listEl: HTMLElement,
  options: OptionListMeasureOptions = {},
): PrepareMeasurementResult {
  const {
    itemSelector,
    contentSelector,
    markerSelector,
    trailingSelector,
    requireContentChildren,
  } = resolveMeasureSelectors(options);

  const buttons = Array.from(listEl.querySelectorAll<HTMLElement>(itemSelector));
  if (buttons.length < 2) {
    return { kind: "immediate", value: Number.POSITIVE_INFINITY };
  }

  const contentEls: HTMLElement[] = [];
  for (const button of buttons) {
    const contentEl = button.querySelector<HTMLElement>(contentSelector);
    if (!contentEl || (requireContentChildren && contentEl.childNodes.length === 0)) {
      return { kind: "immediate", value: null };
    }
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

  return {
    kind: "prepared",
    measurement: {
      contentEls,
      optionChromePx,
      gridGap,
    },
  };
}

/** Phase 2: Save existing inline styles and apply intrinsic-width probe styles. */
function applyProbeInlineStyles(
  contentEls: readonly HTMLElement[],
  saved: SavedInlineStyles[],
): void {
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
}

/** Phase 3: Measure intrinsic content widths after probe styles have been applied. */
function readMeasuredOptionListWidth(prepared: PreparedOptionListMeasurement): number | null {
  let maxContentPx = 0;
  for (const el of prepared.contentEls) {
    const w = el.getBoundingClientRect().width;
    if (w > maxContentPx) maxContentPx = w;
  }
  if (maxContentPx <= 0) return null;
  return Math.ceil(2 * (maxContentPx + prepared.optionChromePx + 12) + prepared.gridGap);
}

/** Phase 4: Restore saved inline styles. */
function restoreProbeInlineStyles(saved: readonly SavedInlineStyles[]): void {
  for (const item of saved) {
    item.el.style.flex = item.flex;
    item.el.style.width = item.width;
    item.el.style.maxWidth = item.maxWidth;
    item.el.style.whiteSpace = item.whiteSpace;
    item.el.style.overflow = item.overflow;
  }
}

/**
 * Measures the minimum container width (px) needed to render option items in 2 columns
 * without wrapping or horizontal overflow.
 */
export function measureOptionListMinTwoColWidth(
  listEl: HTMLElement,
  options: OptionListMeasureOptions = {},
): number | null {
  const prepared = prepareOptionListMeasurement(listEl, options);
  if (prepared.kind === "immediate") return prepared.value;

  const saved: SavedInlineStyles[] = [];
  try {
    applyProbeInlineStyles(prepared.measurement.contentEls, saved);
    return readMeasuredOptionListWidth(prepared.measurement);
  } finally {
    restoreProbeInlineStyles(saved);
  }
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

  let activeMutationObserver: MutationObserver | undefined;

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
        const selectors = resolveMeasureSelectors(options.measureOptions);
        mutationObserver = new MutationObserver((records) => {
          if (records.some((record) => isRelevantOptionMutation(record, selectors))) {
            setContentVersion((v) => v + 1);
          }
        });
        activeMutationObserver = mutationObserver;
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
        if (activeMutationObserver === mutationObserver) {
          activeMutationObserver = undefined;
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
        if (cached !== undefined) {
          if (keyChanged) {
            activeMutationObserver?.takeRecords?.();
          }
          return;
        }
      }
      if (!hasWidth || !el) return;

      const job: OptionListMeasureJob = {
        cancelled: false,
        retried: false,
        resolveTarget: () => (options.resolveListElement ? options.resolveListElement(el) : el),
        measureOptions: options.measureOptions,
        onResult: (measured) => {
          setMeasuredState((prev) =>
            prev && prev.key === cacheKey && prev.width === measured
              ? prev
              : { key: cacheKey, width: measured },
          );
          if (cacheKey && isOptionLayoutFontsReady()) {
            setCachedOptionMinTwoColWidth(cacheKey, measured);
            options.writeExternalCache?.(cacheKey, measured);
          }
        },
      };

      enqueueOptionListMeasure(job);

      return () => {
        cancelOptionListMeasure(job);
      };
    },
  );

  return { containerWidth, minTwoColWidth, columns };
}
