import { render } from "@solidjs/web";
import { createRoot, createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StudiaProvider } from "../src/provider";
import {
  OptionItem,
  OptionList,
  clearOptionLayoutCache,
  createAdaptiveOptionColumns,
  setCachedOptionMinTwoColWidth,
} from "../src/study";

interface InstrumentedEnv {
  events: string[];
  getForcedReflows: () => number;
  getStyleWrites: () => number;
  resetCounters: () => void;
  rafQueue: Map<number, FrameRequestCallback>;
  cancelledRafIds: number[];
  flushRaf: () => number;
  observers: FakeMutationObserverInstance[];
}

interface FakeMutationObserverInstance {
  target: Node | null;
  pending: MutationRecord[];
  takeRecordsCalls: number;
  disconnected: boolean;
  queue: (record: Partial<MutationRecord> & { type: MutationRecordType; target: Node }) => void;
  deliver: () => void;
  takeRecords: () => MutationRecord[];
}

interface MockStyleRecord {
  flex: string;
  width: string;
  maxWidth: string;
  whiteSpace: string;
  overflow: string;
}

interface MockElement {
  nodeType: number;
  parentElement: MockElement | null;
  parentNode: MockElement | null;
  childNodes: Node[];
  matches: (selector: string) => boolean;
  closest: (selector: string) => MockElement | null;
  querySelector: (selector: string) => MockElement | null;
  querySelectorAll: (selector: string) => MockElement[];
  getBoundingClientRect: () => { width: number };
  style: MockStyleRecord;
  __computed?: Record<string, string>;
}

interface MockOptionListFixture {
  listEl: HTMLElement;
  items: HTMLElement[];
  contents: HTMLElement[];
  markers: HTMLElement[];
  trailings: HTMLElement[];
  setContentWidth: (width: number) => void;
  setThrowOnContentRead: (shouldThrow: boolean) => void;
  getContentInlineStyles: () => MockStyleRecord[];
}

describe("createAdaptiveOptionColumns batching and mutation filtering (client)", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    clearOptionLayoutCache();
  });

  function mountRoot<T>(fn: () => T): { value: T; dispose: () => void } {
    let value!: T;
    const dispose = createRoot((d) => {
      value = fn();
      return d;
    });
    cleanups.push(dispose);
    return { value, dispose };
  }

  function createInstrumentedEnv(): InstrumentedEnv {
    const events: string[] = [];
    let layoutDirty = false;
    let forcedReflows = 0;
    let styleWrites = 0;
    let nextRafId = 1;
    const rafQueue = new Map<number, FrameRequestCallback>();
    const cancelledRafIds: number[] = [];
    const observers: FakeMutationObserverInstance[] = [];

    const recordRead = (label: string) => {
      if (layoutDirty) {
        forcedReflows += 1;
        layoutDirty = false;
      }
      events.push(label);
    };

    const recordWrite = (label: string) => {
      layoutDirty = true;
      styleWrites += 1;
      events.push(label);
    };

    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      const id = nextRafId++;
      rafQueue.set(id, cb);
      return id;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => {
      cancelledRafIds.push(id);
      rafQueue.delete(id);
    });
    vi.stubGlobal("getComputedStyle", (el: { __computed?: Record<string, string> }) => {
      recordRead("read-style");
      return (
        el.__computed ?? {
          paddingLeft: "12px",
          paddingRight: "12px",
          borderLeftWidth: "1px",
          borderRightWidth: "1px",
          columnGap: "12px",
          gap: "12px",
        }
      );
    });
    vi.stubGlobal("ResizeObserver", undefined);

    class FakeMutationObserver {
      private callback: MutationCallback;
      target: Node | null = null;
      pending: MutationRecord[] = [];
      takeRecordsCalls = 0;
      disconnected = false;

      constructor(callback: MutationCallback) {
        this.callback = callback;
        observers.push(this);
      }

      observe(target: Node) {
        this.target = target;
      }

      disconnect() {
        this.disconnected = true;
        this.pending = [];
      }

      takeRecords(): MutationRecord[] {
        this.takeRecordsCalls += 1;
        const records = this.pending;
        this.pending = [];
        return records;
      }

      queue(record: Partial<MutationRecord> & { type: MutationRecordType; target: Node }) {
        if (!this.disconnected) {
          this.pending.push({
            addedNodes: [] as unknown as NodeList,
            removedNodes: [] as unknown as NodeList,
            attributeName: null,
            attributeNamespace: null,
            nextSibling: null,
            oldValue: null,
            previousSibling: null,
            ...record,
          });
        }
      }

      deliver() {
        if (this.disconnected || this.pending.length === 0) return;
        const records = this.pending;
        this.pending = [];
        this.callback(records, this as unknown as MutationObserver);
      }
    }

    vi.stubGlobal("MutationObserver", FakeMutationObserver);

    (
      globalThis as unknown as {
        __studiaTestHooks?: {
          recordRead: (label: string) => void;
          recordWrite: (label: string) => void;
        };
      }
    ).__studiaTestHooks = { recordRead, recordWrite };

    return {
      events,
      getForcedReflows: () => forcedReflows,
      getStyleWrites: () => styleWrites,
      resetCounters: () => {
        events.length = 0;
        layoutDirty = false;
        forcedReflows = 0;
        styleWrites = 0;
      },
      rafQueue,
      cancelledRafIds,
      flushRaf: () => {
        const batch = Array.from(rafQueue.entries());
        rafQueue.clear();
        for (const [, cb] of batch) {
          cb(16);
        }
        flush();
        return batch.length;
      },
      observers,
    };
  }

  function createMockElement(classList: string[], parent: MockElement | null = null): MockElement {
    const el: MockElement = {
      nodeType: 1,
      parentElement: parent,
      parentNode: parent,
      childNodes: [],
      matches: (selector: string) =>
        selector
          .split(",")
          .map((part) => part.trim())
          .some((part) => part.startsWith(".") && classList.includes(part.slice(1))),
      closest: (selector: string): MockElement | null => {
        let cur: MockElement | null = el;
        while (cur) {
          if (cur.matches(selector)) return cur;
          cur = cur.parentElement;
        }
        return null;
      },
      querySelector: () => null,
      querySelectorAll: () => [],
      getBoundingClientRect: () => ({ width: 0 }),
      style: {
        flex: "",
        width: "",
        maxWidth: "",
        whiteSpace: "",
        overflow: "",
      },
    };
    return el;
  }

  function createMockOptionList(
    id: string,
    options: { containerWidth?: number; contentWidth?: number; itemCount?: number } = {},
  ): MockOptionListFixture {
    const hooks = (
      globalThis as unknown as {
        __studiaTestHooks: {
          recordRead: (label: string) => void;
          recordWrite: (label: string) => void;
        };
      }
    ).__studiaTestHooks;

    const containerWidth = options.containerWidth ?? 600;
    let contentWidth = options.contentWidth ?? 120;
    let throwOnContentRead = false;
    const itemCount = options.itemCount ?? 4;

    const listEl = createMockElement(["st-option-list"]);
    listEl.__computed = { columnGap: "10px", gap: "10px" };
    listEl.getBoundingClientRect = () => ({ width: containerWidth });

    const items: MockElement[] = [];
    const contents: MockElement[] = [];
    const markers: MockElement[] = [];
    const trailings: MockElement[] = [];
    const rawStyles: MockStyleRecord[] = [];

    for (let i = 0; i < itemCount; i += 1) {
      const item = createMockElement(["st-option-item"], listEl);
      item.__computed = {
        paddingLeft: "12px",
        paddingRight: "12px",
        borderLeftWidth: "1px",
        borderRightWidth: "1px",
        columnGap: "12px",
        gap: "12px",
      };

      const marker = createMockElement(["st-option-marker"], item);
      marker.getBoundingClientRect = () => {
        hooks.recordRead(`read-chrome:${id}`);
        return { width: 24 };
      };

      const trailing = createMockElement(["st-option-trailing"], item);
      trailing.getBoundingClientRect = () => {
        hooks.recordRead(`read-chrome:${id}`);
        return { width: 20 };
      };

      const rawStyle: MockStyleRecord = {
        flex: "1 1 auto",
        width: "",
        maxWidth: "100%",
        whiteSpace: "",
        overflow: "hidden",
      };
      rawStyles.push(rawStyle);

      const content = createMockElement(["st-option-content"], item);
      content.style = new Proxy(rawStyle, {
        set(target, prop: keyof MockStyleRecord, value: string) {
          const isRestore =
            (prop === "flex" && value === "1 1 auto") ||
            (prop === "width" && value === "") ||
            (prop === "maxWidth" && value === "100%") ||
            (prop === "whiteSpace" && value === "") ||
            (prop === "overflow" && value === "hidden");
          hooks.recordWrite(isRestore ? `restore-style:${id}` : `write-style:${id}`);
          target[prop] = value;
          return true;
        },
      });
      content.getBoundingClientRect = () => {
        if (throwOnContentRead) {
          throw new Error(`read failure on ${id}`);
        }
        hooks.recordRead(`read-content:${id}`);
        return { width: contentWidth };
      };

      item.querySelector = (selector: string) => {
        if (selector === ".st-option-content") return content;
        if (selector === ".st-option-marker") return marker;
        if (selector === ".st-option-trailing") return trailing;
        return null;
      };

      items.push(item);
      contents.push(content);
      markers.push(marker);
      trailings.push(trailing);
    }

    listEl.querySelectorAll = (selector: string) => (selector === ".st-option-item" ? items : []);

    return {
      listEl: listEl as unknown as HTMLElement,
      items: items as unknown as HTMLElement[],
      contents: contents as unknown as HTMLElement[],
      markers: markers as unknown as HTMLElement[],
      trailings: trailings as unknown as HTMLElement[],
      setContentWidth: (width: number) => {
        contentWidth = width;
      },
      setThrowOnContentRead: (shouldThrow: boolean) => {
        throwOnContentRead = shouldThrow;
      },
      getContentInlineStyles: () => rawStyles.map((s) => ({ ...s })),
    };
  }

  it("batches read-write-read-restore phases across multiple instances into a single rAF and 1 forced reflow", () => {
    const env = createInstrumentedEnv();
    const listA = createMockOptionList("A", { containerWidth: 600, contentWidth: 100 });
    const listB = createMockOptionList("B", { containerWidth: 600, contentWidth: 140 });
    const listC = createMockOptionList("C", { containerWidth: 600, contentWidth: 180 });

    const {
      value: { a, b, c },
    } = mountRoot(() => ({
      a: createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => listA.listEl,
        cacheKey: () => "batch-a",
      }),
      b: createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => listB.listEl,
        cacheKey: () => "batch-b",
      }),
      c: createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => listC.listEl,
        cacheKey: () => "batch-c",
      }),
    }));

    flush();
    expect(env.rafQueue.size).toBe(1);

    const ran = env.flushRaf();
    expect(ran).toBe(1);
    expect(env.getForcedReflows()).toBe(1);

    // Verify strict 4-phase ordering: all chrome/style reads -> all writes -> all content reads -> all restores.
    const phases = env.events.map((ev) => ev.split(":")[0]);
    const firstWrite = phases.indexOf("write-style");
    const lastWrite = phases.lastIndexOf("write-style");
    const firstContentRead = phases.indexOf("read-content");
    const lastContentRead = phases.lastIndexOf("read-content");
    const firstRestore = phases.indexOf("restore-style");

    expect(firstWrite).toBeGreaterThan(0);
    expect(firstContentRead).toBe(lastWrite + 1);
    expect(firstRestore).toBe(lastContentRead + 1);
    expect(
      phases.slice(0, firstWrite).every((p) => p === "read-style" || p === "read-chrome"),
    ).toBe(true);
    expect(phases.slice(firstWrite, lastWrite + 1).every((p) => p === "write-style")).toBe(true);
    expect(
      phases.slice(firstContentRead, lastContentRead + 1).every((p) => p === "read-content"),
    ).toBe(true);
    expect(phases.slice(firstRestore).every((p) => p === "restore-style")).toBe(true);

    // Expected threshold: ceil(2 * (contentWidth + (24+2+24+12+32) + 12) + 10)
    expect(a.minTwoColWidth()).toBe(Math.ceil(2 * (100 + 94 + 12) + 10));
    expect(b.minTwoColWidth()).toBe(Math.ceil(2 * (140 + 94 + 12) + 10));
    expect(c.minTwoColWidth()).toBe(Math.ceil(2 * (180 + 94 + 12) + 10));
    expect(a.columns()).toBe(2);
    expect(b.columns()).toBe(2);
    expect(c.columns()).toBe(2);

    for (const fixture of [listA, listB, listC]) {
      for (const s of fixture.getContentInlineStyles()) {
        expect(s).toEqual({
          flex: "1 1 auto",
          width: "",
          maxWidth: "100%",
          whiteSpace: "",
          overflow: "hidden",
        });
      }
    }
  });

  it("restores all inline styles in finally even if a list throws during batched measurement", () => {
    const env = createInstrumentedEnv();
    const listA = createMockOptionList("A", { contentWidth: 100 });
    const listB = createMockOptionList("B", { contentWidth: 120 });
    listB.setThrowOnContentRead(true);

    mountRoot(() => {
      createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => listA.listEl,
        cacheKey: () => "err-a",
      });
      createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => listB.listEl,
        cacheKey: () => "err-b",
      });
    });

    flush();
    expect(() => env.flushRaf()).toThrow("read failure on B");

    for (const fixture of [listA, listB]) {
      for (const s of fixture.getContentInlineStyles()) {
        expect(s).toEqual({
          flex: "1 1 auto",
          width: "",
          maxWidth: "100%",
          whiteSpace: "",
          overflow: "hidden",
        });
      }
    }
  });

  it("retries null measurements once on the next frame and stops after one retry", () => {
    const env = createInstrumentedEnv();
    const listReadyOnRetry = createMockOptionList("retry-ok", { contentWidth: 0 });
    const listAlwaysNull = createMockOptionList("retry-null", { contentWidth: 0 });

    const {
      value: { ok, stuck },
    } = mountRoot(() => ({
      ok: createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => listReadyOnRetry.listEl,
        cacheKey: () => "retry-ok",
      }),
      stuck: createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => listAlwaysNull.listEl,
        cacheKey: () => "retry-null",
      }),
    }));

    flush();
    expect(env.rafQueue.size).toBe(1);
    env.flushRaf();

    expect(ok.minTwoColWidth()).toBe(null);
    expect(stuck.minTwoColWidth()).toBe(null);
    expect(env.rafQueue.size).toBe(1);

    listReadyOnRetry.setContentWidth(110);
    env.flushRaf();

    expect(ok.minTwoColWidth()).toBe(Math.ceil(2 * (110 + 94 + 12) + 10));
    expect(stuck.minTwoColWidth()).toBe(null);
    expect(env.rafQueue.size).toBe(0);
  });

  it("removes cancelled jobs on cleanup and cancels shared rAF when queue empties", () => {
    const env = createInstrumentedEnv();
    const listA = createMockOptionList("cancel-a", { contentWidth: 100 });
    const listB = createMockOptionList("cancel-b", { contentWidth: 120 });

    const rootA = mountRoot(() =>
      createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => listA.listEl,
        cacheKey: () => "cancel-a",
      }),
    );
    const rootB = mountRoot(() =>
      createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => listB.listEl,
        cacheKey: () => "cancel-b",
      }),
    );

    flush();
    expect(env.rafQueue.size).toBe(1);

    rootA.dispose();
    expect(env.rafQueue.size).toBe(1);
    env.flushRaf();
    expect(env.events.some((ev) => ev.endsWith(":cancel-a"))).toBe(false);
    expect(rootB.value.minTwoColWidth()).toBe(Math.ceil(2 * (120 + 94 + 12) + 10));
    rootB.dispose();

    env.resetCounters();
    const rootC = mountRoot(() =>
      createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => listA.listEl,
        cacheKey: () => "cancel-c",
      }),
    );
    flush();
    expect(env.rafQueue.size).toBe(1);
    rootC.dispose();
    expect(env.rafQueue.size).toBe(0);
    expect(env.cancelledRafIds.length).toBe(1);
  });

  it("drains MutationObserver records on warm cacheKey transitions without re-measuring", () => {
    const env = createInstrumentedEnv();
    const list = createMockOptionList("warm", { containerWidth: 600, contentWidth: 100 });
    setCachedOptionMinTwoColWidth("q1", 400);
    setCachedOptionMinTwoColWidth("q2", 460);

    const writeExternalCache = vi.fn();
    const [key, setKey] = createSignal("q1");

    const { value: adaptive } = mountRoot(() =>
      createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => list.listEl,
        cacheKey: key,
        observeMutations: true,
        writeExternalCache,
      }),
    );

    flush();
    expect(adaptive.minTwoColWidth()).toBe(400);
    expect(env.rafQueue.size).toBe(0);
    expect(env.observers.length).toBe(1);
    const observer = env.observers[0];

    observer.queue({
      type: "childList",
      target: list.contents[0],
      addedNodes: [createMockElement(["math-span"])] as unknown as NodeList,
    });

    setKey("q2");
    flush();

    expect(adaptive.minTwoColWidth()).toBe(460);
    expect(observer.takeRecordsCalls).toBeGreaterThanOrEqual(1);
    observer.deliver();
    flush();

    expect(env.rafQueue.size).toBe(0);
    expect(env.getForcedReflows()).toBe(0);
    expect(writeExternalCache).not.toHaveBeenCalled();
  });

  it("ignores .st-option-marker and .st-option-trailing mutations while re-measuring content and item changes", () => {
    const env = createInstrumentedEnv();
    const list = createMockOptionList("mut", { containerWidth: 600, contentWidth: 100 });
    setCachedOptionMinTwoColWidth("mut-key", 420);

    const writeExternalCache = vi.fn();

    mountRoot(() =>
      createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => list.listEl,
        cacheKey: () => "mut-key",
        observeMutations: true,
        writeExternalCache,
      }),
    );

    flush();
    expect(env.rafQueue.size).toBe(0);
    const observer = env.observers[0];

    // 1. Mutating .st-option-marker (icon swap on reveal) -> ignored.
    observer.queue({
      type: "childList",
      target: list.markers[0],
      addedNodes: [createMockElement(["icon-svg"])] as unknown as NodeList,
    });

    // 2. Mutating text inside .st-option-trailing (status label change) -> ignored.
    observer.queue({
      type: "characterData",
      target: { nodeType: 3, parentElement: list.trailings[0] } as unknown as Node,
    });

    // 3. Mounting/unmounting .st-option-trailing directly on .st-option-item (elimination badge) -> ignored.
    observer.queue({
      type: "childList",
      target: list.items[0],
      addedNodes: [list.trailings[0]] as unknown as NodeList,
    });
    observer.queue({
      type: "childList",
      target: list.items[1],
      removedNodes: [list.trailings[1]] as unknown as NodeList,
    });

    observer.deliver();
    flush();

    expect(env.rafQueue.size).toBe(0);
    expect(env.getForcedReflows()).toBe(0);
    expect(writeExternalCache).not.toHaveBeenCalled();

    // 4. Async mutation inside .st-option-content (e.g., deferred math rendering) -> re-measures.
    list.setContentWidth(150);
    observer.queue({
      type: "childList",
      target: list.contents[0],
      addedNodes: [createMockElement(["katex"])] as unknown as NodeList,
    });
    observer.deliver();
    flush();

    expect(env.rafQueue.size).toBe(1);
    env.flushRaf();
    expect(writeExternalCache).toHaveBeenCalledTimes(1);
    expect(writeExternalCache).toHaveBeenLastCalledWith(
      "mut-key",
      Math.ceil(2 * (150 + 94 + 12) + 10),
    );

    // 5. Dynamic .st-option-item addition on list container -> re-measures.
    list.setContentWidth(160);
    const newItem = createMockElement(["st-option-item"]);
    observer.queue({
      type: "childList",
      target: list.listEl,
      addedNodes: [newItem] as unknown as NodeList,
    });
    observer.deliver();
    flush();

    expect(env.rafQueue.size).toBe(1);
    env.flushRaf();
    expect(writeExternalCache).toHaveBeenCalledTimes(2);
    expect(writeExternalCache).toHaveBeenLastCalledWith(
      "mut-key",
      Math.ceil(2 * (160 + 94 + 12) + 10),
    );
  });

  it("re-measures unkeyed OptionList when revealed toggles so wider status labels can demote columns", () => {
    const rafQueue = new Map<number, FrameRequestCallback>();
    let nextRafId = 1;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      const id = nextRafId++;
      rafQueue.set(id, cb);
      return id;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => {
      rafQueue.delete(id);
    });
    vi.stubGlobal("ResizeObserver", undefined);

    const flushRaf = () => {
      const batch = Array.from(rafQueue.entries());
      rafQueue.clear();
      for (const [, cb] of batch) cb(16);
    };

    const host = document.createElement("div");
    document.body.appendChild(host);

    const origGetRect = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.classList.contains("st-option-list")) {
        return { width: 420 } as DOMRect;
      }
      if (this.classList.contains("st-option-marker")) {
        return { width: 24 } as DOMRect;
      }
      if (this.classList.contains("st-option-trailing")) {
        // Wider trailing status label when revealed vs compact shortcut badge before reveal.
        const hasStatus = this.querySelector(".st-option-status-text") !== null;
        return { width: hasStatus ? 90 : 18 } as DOMRect;
      }
      if (this.classList.contains("st-option-content")) {
        return { width: 100 } as DOMRect;
      }
      return origGetRect.call(this);
    });

    const [revealed, setRevealed] = createSignal(false);
    const dispose = render(
      () => (
        <StudiaProvider>
          <OptionList columns="auto" value={["a"]} correctValues={["a"]} revealed={revealed()}>
            <OptionItem value="a" label="A" shortcut="1">
              Alpha
            </OptionItem>
            <OptionItem value="b" label="B" shortcut="2">
              Beta
            </OptionItem>
          </OptionList>
        </StudiaProvider>
      ),
      host,
    );

    try {
      flush();
      const mountedList = host.querySelector<HTMLElement>(".st-option-list")!;
      expect(rafQueue.size).toBe(1);
      flushRaf();
      flush();
      // Before reveal: fits in 2 columns at 420px width.
      expect(mountedList.dataset.columns).toBe("2");

      // Toggle revealed on unkeyed list: must schedule re-measurement and demote to 1 column.
      setRevealed(true);
      flush();
      expect(rafQueue.size).toBe(1);
      flushRaf();
      flush();
      expect(mountedList.dataset.columns).toBe("1");
    } finally {
      dispose();
      host.remove();
    }
  });

  it("limits N = 100 cold option lists to 1 forced reflow and performs 0 reflows and 0 cache writes on warm reveals and eliminations", () => {
    const N = 100;
    const env = createInstrumentedEnv();
    const fixtures = Array.from({ length: N }, (_, i) =>
      createMockOptionList(`list-${i}`, { containerWidth: 640, contentWidth: 90 + (i % 40) }),
    );
    const keySignals = fixtures.map((_, i) => createSignal(`q-${i}`));
    const writeExternalCache = vi.fn();

    mountRoot(() => {
      for (let i = 0; i < N; i += 1) {
        const [cacheKey] = keySignals[i];
        createAdaptiveOptionColumns({
          enabled: () => true,
          container: () => fixtures[i].listEl,
          cacheKey,
          observeMutations: true,
          writeExternalCache,
        });
      }
    });

    flush();
    expect(env.rafQueue.size).toBe(1);

    const ran = env.flushRaf();
    expect(ran).toBe(1);
    expect(env.getForcedReflows()).toBe(1);
    expect(writeExternalCache).toHaveBeenCalledTimes(N);

    // Pre-warm revealed cache keys as well, then simulate warm reveal + elimination mutations across all N lists.
    for (let i = 0; i < N; i += 1) {
      setCachedOptionMinTwoColWidth(`q-${i}\0revealed`, 520);
    }

    env.resetCounters();
    writeExternalCache.mockClear();

    // 1. Warm reveal transitions (cacheKey changes to "\0revealed" + marker/trailing mutations).
    for (let i = 0; i < N; i += 1) {
      const [, setCacheKey] = keySignals[i];
      const obs = env.observers[i];
      obs.queue({
        type: "childList",
        target: fixtures[i].markers[0],
        addedNodes: [createMockElement(["icon-svg"])] as unknown as NodeList,
      });
      obs.queue({
        type: "childList",
        target: fixtures[i].items[0],
        addedNodes: [fixtures[i].trailings[0]] as unknown as NodeList,
      });
      setCacheKey(`q-${i}\0revealed`);
    }
    flush();
    for (const obs of env.observers) {
      obs.deliver();
    }
    flush();

    expect(env.rafQueue.size).toBe(0);
    expect(env.getForcedReflows()).toBe(0);
    expect(writeExternalCache).not.toHaveBeenCalled();

    // 2. Elimination badge mutations (mounting/unmounting .st-option-trailing on .st-option-item).
    for (let i = 0; i < N; i += 1) {
      const obs = env.observers[i];
      obs.queue({
        type: "childList",
        target: fixtures[i].items[1],
        addedNodes: [fixtures[i].trailings[1]] as unknown as NodeList,
      });
      obs.queue({
        type: "childList",
        target: fixtures[i].items[2],
        removedNodes: [fixtures[i].trailings[2]] as unknown as NodeList,
      });
      obs.deliver();
    }
    flush();

    expect(env.rafQueue.size).toBe(0);
    expect(env.getForcedReflows()).toBe(0);
    expect(writeExternalCache).not.toHaveBeenCalled();
  });
});
