import type { RichToken, RichTokenKind } from "./query";

export type RichHighlightBucket = Exclude<RichTokenKind, "whitespace" | "text">;

const HIGHLIGHT_NAMES: Record<RichHighlightBucket, string> = {
  key: "st-rich-key",
  operator: "st-rich-operator",
  value: "st-rich-value",
  negation: "st-rich-negation",
  invalid: "st-rich-invalid",
};

interface OpaqueValueRange extends AbstractRange {
  getBoundingClientRect?: () => DOMRect;
}

interface InputWithValueRange extends HTMLInputElement {
  createValueRange?: (start: number, end: number) => OpaqueValueRange;
}

interface HighlightLike {
  clear(): void;
  add(range: AbstractRange): void;
}

interface HighlightRegistryLike {
  get(name: string): HighlightLike | undefined;
  set(name: string, highlight: HighlightLike): void;
  delete(name: string): boolean;
}

type HighlightCtor = new (...ranges: AbstractRange[]) => HighlightLike;

function getHighlightApi(): {
  registry: HighlightRegistryLike;
  HighlightCtor: HighlightCtor;
} | null {
  if (typeof CSS === "undefined") return null;
  const cssWithHighlights = CSS as unknown as { highlights?: HighlightRegistryLike };
  const ctor = (globalThis as unknown as { Highlight?: HighlightCtor }).Highlight;
  if (!cssWithHighlights.highlights || typeof ctor !== "function") return null;
  return { registry: cssWithHighlights.highlights, HighlightCtor: ctor };
}

export function supportsNativeInputHighlight(): boolean {
  if (typeof HTMLInputElement === "undefined") return false;
  const proto = HTMLInputElement.prototype as InputWithValueRange;
  return typeof proto.createValueRange === "function" && getHighlightApi() !== null;
}

const instanceBuckets = new Map<RichHighlightBucket, Map<symbol, AbstractRange[]>>();

function syncGlobalHighlightBucket(bucket: RichHighlightBucket): void {
  const api = getHighlightApi();
  if (!api) return;
  const name = HIGHLIGHT_NAMES[bucket];
  const entries = instanceBuckets.get(bucket);
  const allRanges: AbstractRange[] = [];
  if (entries) {
    for (const ranges of entries.values()) {
      for (const r of ranges) allRanges.push(r);
    }
  }
  if (allRanges.length === 0) {
    api.registry.delete(name);
    return;
  }
  const existing = api.registry.get(name);
  if (existing) {
    existing.clear();
    for (const range of allRanges) existing.add(range);
  } else {
    api.registry.set(name, new api.HighlightCtor(...allRanges));
  }
}

export interface NativeHighlightSync {
  update: (input: HTMLInputElement, tokens: readonly RichToken[]) => void;
  clear: () => void;
}

export function createNativeHighlightSync(): NativeHighlightSync {
  const id = Symbol("st-rich-input");

  function clear() {
    for (const bucket of Object.keys(HIGHLIGHT_NAMES) as RichHighlightBucket[]) {
      const map = instanceBuckets.get(bucket);
      if (map && map.delete(id)) {
        syncGlobalHighlightBucket(bucket);
      }
    }
  }

  function update(input: HTMLInputElement, tokens: readonly RichToken[]) {
    const richInput = input as InputWithValueRange;
    if (typeof richInput.createValueRange !== "function" || !getHighlightApi()) {
      clear();
      return;
    }

    const grouped: Record<RichHighlightBucket, AbstractRange[]> = {
      key: [],
      operator: [],
      value: [],
      negation: [],
      invalid: [],
    };

    for (const token of tokens) {
      if (token.kind === "whitespace" || token.kind === "text") continue;
      if (token.end <= token.start) continue;
      try {
        grouped[token.kind].push(richInput.createValueRange(token.start, token.end));
      } catch {
        // Ignore out-of-range calls while DOM value catches up.
      }
    }

    for (const bucket of Object.keys(HIGHLIGHT_NAMES) as RichHighlightBucket[]) {
      let map = instanceBuckets.get(bucket);
      if (!map) {
        map = new Map();
        instanceBuckets.set(bucket, map);
      }
      if (grouped[bucket].length > 0) {
        map.set(id, grouped[bucket]);
      } else {
        map.delete(id);
      }
      syncGlobalHighlightBucket(bucket);
    }
  }

  return { update, clear };
}

interface TextOffsetPosition {
  node: Node;
  offset: number;
}

function resolveTextRangeOffsets(
  root: HTMLElement,
  startOffset: number,
  endOffset: number,
): { start: TextOffsetPosition; end: TextOffsetPosition } | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const targetStart = Math.max(0, startOffset);
  const targetEnd = Math.max(targetStart, endOffset);
  let consumed = 0;
  let startPos: TextOffsetPosition | null = null;
  let endPos: TextOffsetPosition | null = null;
  let lastText: Text | null = null;
  let current = walker.nextNode() as Text | null;

  while (current) {
    lastText = current;
    const len = current.data.length;
    const nextConsumed = consumed + len;
    if (!startPos && targetStart <= nextConsumed) {
      startPos = { node: current, offset: targetStart - consumed };
    }
    if (!endPos && targetEnd <= nextConsumed) {
      endPos = { node: current, offset: targetEnd - consumed };
      break;
    }
    consumed = nextConsumed;
    current = walker.nextNode() as Text | null;
  }

  if (!lastText) return null;
  const fallback: TextOffsetPosition = { node: lastText, offset: lastText.data.length };
  return {
    start: startPos ?? fallback,
    end: endPos ?? fallback,
  };
}

export function measureTokenAnchorRect(
  input: HTMLInputElement | undefined,
  mirrorEl: HTMLElement | undefined,
  anchorStart: number,
  anchorEnd: number,
  fallbackEl: HTMLElement | undefined,
): DOMRect {
  if (input && mirrorEl && mirrorEl.scrollLeft !== input.scrollLeft) {
    mirrorEl.scrollLeft = input.scrollLeft;
  }

  const boxEl = fallbackEl ?? input;
  const baseRect = boxEl ? boxEl.getBoundingClientRect() : new DOMRect(0, 0, 240, 32);
  if (!input) return baseRect;

  const minLeft = baseRect.left;
  const maxLeft = Math.max(minLeft, baseRect.right - 24);

  const clampRect = (measuredLeft: number, measuredWidth: number): DOMRect => {
    const left = Math.min(Math.max(measuredLeft, minLeft), maxLeft);
    const width = Math.max(1, Math.min(measuredWidth || 1, Math.max(1, baseRect.right - left)));
    return new DOMRect(left, baseRect.top, width, baseRect.height);
  };

  const richInput = input as InputWithValueRange;
  if (typeof richInput.createValueRange === "function") {
    try {
      const start = Math.max(0, Math.min(anchorStart, input.value.length));
      const end = Math.max(start, Math.min(anchorEnd, input.value.length));
      const range = richInput.createValueRange(start, end);
      const rect = range.getBoundingClientRect?.();
      if (rect && Number.isFinite(rect.left) && (rect.width > 0 || rect.height > 0)) {
        return clampRect(rect.left, rect.width);
      }
    } catch {
      // Fall through to mirror range measurement.
    }
  }

  if (mirrorEl) {
    const rangeOffsets = resolveTextRangeOffsets(mirrorEl, anchorStart, anchorEnd);
    if (rangeOffsets) {
      try {
        const range = document.createRange();
        range.setStart(rangeOffsets.start.node, rangeOffsets.start.offset);
        range.setEnd(rangeOffsets.end.node, rangeOffsets.end.offset);
        const rect = range.getBoundingClientRect();
        if (rect && Number.isFinite(rect.left) && (rect.width > 0 || rect.height > 0)) {
          return clampRect(rect.left, rect.width);
        }
      } catch {
        // Fall back to input left edge.
      }
    }
    return clampRect(input.getBoundingClientRect().left, 1);
  }

  return baseRect;
}
