import { createVirtualizer, type VirtualItem } from "@ui-sdk/core";
import type { JSX } from "@solidjs/web";
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onCleanup,
  onSettled,
  untrack,
} from "solid-js";

export type VirtualListAlign = NonNullable<
  Parameters<ReturnType<typeof createVirtualizer>["scrollToIndex"]>[1]
>["align"];

export interface VirtualListController {
  scrollToIndex: (index: number, align?: VirtualListAlign) => void;
  scrollToKey: (key: string, align?: VirtualListAlign) => void;
  refresh: () => void;
  getElement: () => HTMLDivElement | undefined;
}

export interface VirtualListScrollState {
  scrolled: boolean;
  scrollbarWidth: number;
  element: HTMLDivElement | undefined;
}

export interface VirtualListProps<T> {
  items: readonly T[];
  getKey: (item: T, index: number) => string;
  renderItem: (item: T, index: () => number) => JSX.Element;
  resetKey?: string | number;
  estimate?: (index: number) => number;
  overscan?: number;
  scrollMargin?: number;
  bottomPadding?: number;
  keepKeys?: () => readonly string[];
  class?: string;
  style?: JSX.CSSProperties;
  innerClass?: string;
  innerStyle?: JSX.CSSProperties;
  itemClass?: string;
  ariaLabel?: string;
  scrollTopThreshold?: number;
  visibleAnchorThreshold?: number;
  visibleAnchorOffset?: number;
  onScrollerEl?: (el: HTMLDivElement | undefined) => void;
  onVisibleItemChange?: (item: T, index: number, scrollTop: number) => void;
  onScrollStateChange?: (state: VirtualListScrollState) => void;
  onControllerReady?: (controller: VirtualListController) => void;
}

export function areVirtualKeysEqual(prev: readonly string[], next: readonly string[]): boolean {
  return prev.length === next.length && prev.every((key, i) => key === next[i]);
}

function VirtualListRow<T>(props: {
  getItem: () => T | undefined;
  meta: () => VirtualItem | undefined;
  virtualizer: ReturnType<typeof createVirtualizer>;
  itemClass?: string;
  renderItem: (item: T, index: () => number) => JSX.Element;
}) {
  const [rowEl, setRowEl] = createSignal<HTMLDivElement | undefined>(undefined, {
    ownedWrite: true,
  });
  const rowItem = createMemo(() => props.getItem());
  const rowIdx = createMemo(() => props.meta()?.index ?? -1);
  const rowStart = createMemo(() => props.meta()?.start ?? 0);

  createEffect(
    () => ({ idx: rowIdx(), el: rowEl() }),
    ({ idx, el }) => {
      if (!el || idx < 0) return;
      return props.virtualizer.measure(idx, el);
    },
  );

  return (
    <div
      ref={setRowEl}
      data-virtual-index={props.meta()?.index}
      style={{
        position: "absolute",
        top: "0",
        left: "0",
        right: "0",
        transform: `translateY(${rowStart()}px)`,
      }}
      class={props.itemClass}
    >
      {rowItem() !== undefined ? props.renderItem(rowItem()!, () => Math.max(0, rowIdx())) : null}
    </div>
  );
}

export function VirtualList<T>(props: VirtualListProps<T>) {
  const [scrollerEl, setScrollerEl] = createSignal<HTMLDivElement | undefined>(undefined, {
    ownedWrite: true,
  });
  const [virtualTick, setVirtualTick] = createSignal(0);

  let plainItems: readonly T[] = [];
  let plainItemKeys: string[] = [];
  let plainKeyToIndex = new Map<string, number>();
  let plainKeepKeys: readonly string[] = [];
  let plainScrollMargin = 16;
  let plainOverscan = 4;
  let plainScrollerEl: HTMLDivElement | undefined;
  let lastReportedKey = "";
  let cachedScrollbarWidth = 0;
  let lastScrollState: VirtualListScrollState | undefined;
  let pendingTick: "queued" | "disposed" | undefined;
  let refreshingInMemo = false;

  const virtualizer = createVirtualizer({
    count: () => plainItems.length,
    estimate: (index) => props.estimate?.(index) ?? 260,
    get scrollMargin() {
      return plainScrollMargin;
    },
    key: (idx) => plainItemKeys[idx] ?? String(idx),
    get overscan() {
      return plainOverscan;
    },
    keep: () => {
      if (plainKeepKeys.length === 0) return [];
      const indices: number[] = [];
      for (const keepKey of plainKeepKeys) {
        const idx = plainKeyToIndex.get(keepKey);
        if (idx !== undefined) indices.push(idx);
      }
      return indices;
    },
  });

  const measureScrollbarWidth = (el: HTMLDivElement | undefined) => {
    cachedScrollbarWidth = el ? Math.max(0, el.offsetWidth - el.clientWidth) : 0;
  };

  const emitScrollState = (el: HTMLDivElement | undefined, remeasure = false) => {
    if (!props.onScrollStateChange) return;
    if (remeasure) {
      measureScrollbarWidth(el);
    }
    const threshold = props.scrollTopThreshold ?? 4;
    const scrolled = Boolean(el && el.scrollTop > threshold);
    const scrollbarWidth = el ? cachedScrollbarWidth : 0;
    if (
      lastScrollState &&
      lastScrollState.scrolled === scrolled &&
      lastScrollState.scrollbarWidth === scrollbarWidth &&
      lastScrollState.element === el
    ) {
      return;
    }
    lastScrollState = { scrolled, scrollbarWidth, element: el };
    props.onScrollStateChange(lastScrollState);
  };

  onCleanup(() => {
    pendingTick = "disposed";
  });

  const flushTick = () => {
    if (pendingTick === "disposed") return;
    pendingTick = undefined;
    setVirtualTick((t) => t + 1);
    untrack(() => emitScrollState(plainScrollerEl));
  };

  const scheduleTick = () => {
    if (refreshingInMemo || pendingTick !== undefined) return;
    // Measurement adjusts scrollTop synchronously. Publish row offsets before
    // the same paint, even when ResizeObserver runs after animation callbacks.
    pendingTick = "queued";
    queueMicrotask(flushTick);
  };

  const controller: VirtualListController = {
    scrollToIndex: (index, align) => {
      virtualizer.scrollToIndex(index, align ? { align } : undefined);
    },
    scrollToKey: (key, align) => {
      const idx = plainKeyToIndex.get(key);
      if (idx !== undefined) {
        virtualizer.scrollToIndex(idx, align ? { align } : undefined);
      }
    },
    refresh: () => {
      virtualizer.refresh();
      scheduleTick();
    },
    getElement: () => plainScrollerEl,
  };

  createEffect(
    () => props.onControllerReady,
    (onReady) => {
      onReady?.(controller);
    },
  );

  const indexedItems = createMemo(() => {
    const list = props.items;
    const keys: string[] = [];
    const keyToIndex = new Map<string, number>();
    const itemByKey = new Map<string, T>();
    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      const key = props.getKey(item, i);
      keys.push(key);
      if (!keyToIndex.has(key)) {
        keyToIndex.set(key, i);
      }
      itemByKey.set(key, item);
    }
    return { list, keys, keyToIndex, itemByKey };
  });

  const structuralSync = createMemo(() => {
    const indexed = indexedItems();
    void props.resetKey;
    const margin = props.scrollMargin ?? 16;
    const overscan = props.overscan ?? 4;
    void scrollerEl();
    const keep = props.keepKeys ? props.keepKeys() : [];
    void props.estimate;

    plainItems = indexed.list;
    plainItemKeys = indexed.keys;
    plainKeyToIndex = indexed.keyToIndex;
    plainScrollMargin = margin;
    plainOverscan = overscan;
    plainKeepKeys = keep;

    refreshingInMemo = true;
    try {
      virtualizer.refresh();
    } finally {
      refreshingInMemo = false;
    }

    return { indexed };
  });

  const vSnapshot = createMemo(() => {
    const { indexed } = structuralSync();
    void virtualTick();

    return {
      items: virtualizer.items(),
      size: virtualizer.size(),
      list: indexed.list,
      keys: indexed.keys,
    };
  });

  createEffect(
    () => scrollerEl(),
    (el) => {
      plainScrollerEl = el;
      props.onScrollerEl?.(el);
      if (!el) {
        emitScrollState(undefined);
        return;
      }
      const disconnect = virtualizer.connect(el);
      const unsub = virtualizer.subscribe(scheduleTick);
      const handleScroll = () => {
        emitScrollState(el);
        const visibleThreshold = props.visibleAnchorThreshold ?? 80;
        if (
          !props.onVisibleItemChange ||
          el.scrollTop <= visibleThreshold ||
          plainItems.length === 0
        ) {
          return;
        }
        const anchorY = el.scrollTop + plainScrollMargin + (props.visibleAnchorOffset ?? 24);
        const itemsNow = virtualizer.items();
        const firstVisible = itemsNow.find((it) => it.start + it.size > anchorY) ?? itemsNow[0];
        if (!firstVisible) return;
        const item = plainItems[firstVisible.index];
        if (!item) return;
        const itemKey = plainItemKeys[firstVisible.index] ?? String(firstVisible.index);
        const reportKey = `${props.resetKey ?? ""}::${itemKey}`;
        if (reportKey === lastReportedKey) return;
        lastReportedKey = reportKey;
        props.onVisibleItemChange(item, firstVisible.index, el.scrollTop);
      };
      el.addEventListener("scroll", handleScroll, { passive: true });
      const ro =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(() => emitScrollState(el, true))
          : null;
      ro?.observe(el);
      scheduleTick();
      emitScrollState(el, true);
      return () => {
        el.removeEventListener("scroll", handleScroll);
        ro?.disconnect();
        unsub();
        disconnect();
        emitScrollState(undefined, true);
      };
    },
  );

  createEffect(
    () => ({ key: props.resetKey, el: scrollerEl() }),
    (next, prev) => {
      if (prev && prev.key !== next.key && next.el) {
        next.el.scrollTop = 0;
        lastReportedKey = "";
        scheduleTick();
      }
      emitScrollState(next.el);
    },
  );

  createEffect(
    () => vSnapshot().size,
    () => {
      if (typeof requestAnimationFrame === "undefined") {
        emitScrollState(plainScrollerEl, true);
        return;
      }
      const id = requestAnimationFrame(() => emitScrollState(plainScrollerEl, true));
      return () => cancelAnimationFrame(id);
    },
  );

  onSettled(() => () => {
    emitScrollState(undefined, true);
  });

  const vItemByKey = createMemo(() => {
    const map = new Map<string, VirtualItem>();
    for (const item of vSnapshot().items) {
      map.set(item.key, item);
    }
    return map;
  });

  const renderedKeys = createMemo(
    () => {
      const { items, list, keys } = vSnapshot();
      const result: string[] = [];
      for (const item of items) {
        const value = list[item.index];
        const key = keys[item.index];
        if (value !== undefined && key !== undefined) {
          result.push(key);
        }
      }
      return result;
    },
    { equals: areVirtualKeysEqual },
  );

  const normalizedAriaLabel = () => {
    const trimmed = props.ariaLabel?.trim();
    return trimmed ? trimmed : undefined;
  };

  return (
    <div
      ref={setScrollerEl}
      data-virtual-list=""
      role={normalizedAriaLabel() ? "region" : undefined}
      aria-label={normalizedAriaLabel()}
      style={props.style}
      class={
        props.class ??
        "st-scrollbar-thin st-scrollbar-gutter-stable relative min-h-0 flex-1 overflow-y-auto"
      }
    >
      <div class={props.innerClass} style={props.innerStyle}>
        <div
          style={{
            position: "relative",
            height: `${vSnapshot().size + (props.bottomPadding ?? 20)}px`,
          }}
        >
          <For each={renderedKeys()}>
            {(key) => (
              <VirtualListRow
                getItem={() => indexedItems().itemByKey.get(key)}
                meta={() => vItemByKey().get(key)}
                virtualizer={virtualizer}
                itemClass={props.itemClass}
                renderItem={props.renderItem}
              />
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
