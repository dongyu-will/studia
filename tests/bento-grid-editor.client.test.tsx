import { render } from "@solidjs/web";
import { createEffect, createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BentoGridCanvas,
  BentoPlacedCard,
  createBentoGridEditor,
  type BentoGridEditorController,
  type BentoGridItem,
  type BentoWidgetSpec,
} from "../src/cards";
import { StudiaProvider } from "../src/provider";

type WidgetId = "stats" | "timer" | "notes";

const widgets: Record<WidgetId, BentoWidgetSpec<WidgetId>> = {
  stats: {
    id: "stats",
    label: "Stats",
    defaultSize: "large",
    sizes: ["wide", "tall", "large"],
    defaultConfig: { showPercent: true },
  },
  timer: {
    id: "timer",
    label: "Timer",
    defaultSize: "compact",
  },
  notes: {
    id: "notes",
    label: "Notes",
    allowMultiple: true,
    defaultSize: "wide",
    sizes: ["compact", "wide", "tall", "large"],
  },
};

function makeDomRect(width: number, height: number, left = 0, top = 0): DOMRect {
  return {
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect;
}

describe("BentoGridEditor drag caching, cell/span guards, and indexed lookups (client)", () => {
  const cleanups: Array<() => void> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    // Let @ui-sdk/core bindDrag's post-drag swallowNextClick macrotask clear between tests.
    await new Promise((resolve) => setTimeout(resolve, 0));
    vi.restoreAllMocks();
  });

  function setupRafQueue() {
    const queued = new Map<number, FrameRequestCallback>();
    let nextId = 1;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      const id = nextId++;
      queued.set(id, cb);
      return id;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
      queued.delete(id);
    });
    return {
      drain() {
        while (queued.size > 0) {
          const entries = Array.from(queued.entries());
          queued.clear();
          for (const [, cb] of entries) {
            cb(16);
          }
        }
        flush();
      },
    };
  }

  function mountEditorCanvas(
    initialItems: BentoGridItem<WidgetId>[],
    opts?: { maxRows?: number; minEditRows?: number },
  ) {
    const [items, setItems] = createSignal<BentoGridItem<WidgetId>[]>(initialItems);
    const commits: BentoGridItem<WidgetId>[][] = [];
    let editorRef!: BentoGridEditorController<WidgetId>;

    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(() => {
      const editor = createBentoGridEditor<WidgetId>({
        items,
        onCommit(next) {
          commits.push(next);
          setItems(next);
        },
        widgets,
        cols: 4,
        maxRows: opts?.maxRows ?? 8,
        minEditRows: opts?.minEditRows ?? 4,
        gapPx: 0,
        initialEditMode: true,
      });
      editorRef = editor;
      return (
        <StudiaProvider platform="desktop">
          <BentoGridCanvas
            editor={editor}
            renderWidget={(item) => <span data-widget={item.instanceId}>{item.instanceId}</span>}
          />
        </StudiaProvider>
      );
    }, host);

    cleanups.push(() => {
      dispose();
      host.remove();
    });
    flush();

    const canvas = host.querySelector<HTMLDivElement>(".st-bento-grid")!;
    return { host, canvas, editor: editorRef, items, setItems, commits };
  }

  function dispatchPointer(
    target: EventTarget,
    type: string,
    clientX: number,
    clientY: number,
    extra: Partial<PointerEventInit> = {},
  ) {
    target.dispatchEvent(
      new PointerEvent(type, {
        pointerId: 1,
        pointerType: "mouse",
        button: 0,
        buttons: type === "pointerup" ? 0 : 1,
        isPrimary: true,
        clientX,
        clientY,
        bubbles: true,
        cancelable: true,
        ...extra,
      }),
    );
  }

  it("caches canvas rect and skips preview updates for same-cell moves, then updates on cell transitions", () => {
    const raf = setupRafQueue();
    const { host, canvas, editor, commits } = mountEditorCanvas([
      {
        instanceId: "timer",
        widgetId: "timer",
        col: 0,
        row: 0,
        size: "compact",
        config: { preset: 25 },
      },
      { instanceId: "notes", widgetId: "notes", col: 2, row: 0, size: "wide" },
    ]);

    // 4 cols x 4 rows => 250px per col, 150px per row
    const rectSpy = vi
      .spyOn(canvas, "getBoundingClientRect")
      .mockReturnValue(makeDomRect(1000, 600));

    const previewRefs: Array<BentoGridItem<WidgetId>[] | null> = [];
    const disposeTracker = render(() => {
      createEffect(
        () => editor.previewItems(),
        (val) => {
          previewRefs.push(val);
        },
      );
      return null;
    }, document.createElement("div"));
    cleanups.push(disposeTracker);
    flush();
    previewRefs.length = 0;

    const timerBody = host.querySelectorAll<HTMLDivElement>("[data-widget-body]")[0];
    dispatchPointer(timerBody, "pointerdown", 50, 50);

    // Move past drag threshold but remain inside col 0, row 0
    for (let x = 60; x <= 200; x += 10) {
      dispatchPointer(document, "pointermove", x, 50);
      raf.drain();
    }
    expect(rectSpy).toHaveBeenCalledTimes(1);
    expect(editor.pointerPos()).toBeNull();
    expect(previewRefs).toHaveLength(1);
    expect(editor.ghostRect()).toEqual({ col: 0, row: 0, size: "compact", valid: true });

    // Cross into col 1, row 0 and wiggle inside col 1
    for (let x = 260; x <= 450; x += 20) {
      dispatchPointer(document, "pointermove", x, 50);
      raf.drain();
    }
    expect(rectSpy).toHaveBeenCalledTimes(1);
    expect(previewRefs).toHaveLength(2);
    expect(editor.ghostRect()).toEqual({ col: 1, row: 0, size: "compact", valid: true });

    dispatchPointer(document, "pointerup", 450, 50);
    flush();

    expect(commits).toHaveLength(1);
    const movedTimer = commits[0].find((i) => i.instanceId === "timer");
    expect(movedTimer).toMatchObject({ col: 1, row: 0, config: { preset: 25 } });
  });

  it("switches discrete presets via buttons, disables blocked presets, shifts inward at edges, and hides controls for single-size widgets", () => {
    const { host, commits, items } = mountEditorCanvas([
      { instanceId: "timer", widgetId: "timer", col: 2, row: 0, size: "compact" },
      { instanceId: "notes", widgetId: "notes", col: 3, row: 0, size: "compact" },
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, size: "large" },
    ]);

    const cards = host.querySelectorAll<HTMLDivElement>(".st-bento-cell");
    const statsCard = cards[0];
    const timerCard = cards[1];
    const notesCard = cards[2];

    // Single-size timer omits the size preset switcher.
    expect(timerCard.querySelector("[data-edit-size]")).toBeNull();

    // Notes at col 3 is blocked by timer at col 2, so wide and large are disabled while tall is allowed.
    const notesWide = notesCard.querySelector<HTMLButtonElement>(
      '[data-edit-size] button[data-size-option="wide"]',
    )!;
    const notesTall = notesCard.querySelector<HTMLButtonElement>(
      '[data-edit-size] button[data-size-option="tall"]',
    )!;
    const notesLarge = notesCard.querySelector<HTMLButtonElement>(
      '[data-edit-size] button[data-size-option="large"]',
    )!;
    expect(notesWide.disabled).toBe(true);
    expect(notesLarge.disabled).toBe(true);
    expect(notesTall.disabled).toBe(false);

    // Switch notes to tall.
    notesTall.click();
    flush();
    expect(items().find((i) => i.instanceId === "notes")).toMatchObject({
      col: 3,
      row: 0,
      size: "tall",
    });
    expect(commits).toHaveLength(1);

    // Remove timer blocking col 2, then switch notes from tall -> wide (must shift inward from col 3 -> col 2).
    timerCard.querySelector<HTMLButtonElement>("[data-edit-remove]")!.click();
    flush();
    expect(notesWide.disabled).toBe(false);
    notesWide.click();
    flush();
    expect(items().find((i) => i.instanceId === "notes")).toMatchObject({
      col: 2,
      row: 0,
      size: "wide",
    });

    // Stats card shows active state on its current preset button.
    expect(
      statsCard
        .querySelector('[data-edit-size] button[data-size-option="large"]')
        ?.getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("updates pointerPos and floating badge continuously in add mode while guarding placement by cell", () => {
    const raf = setupRafQueue();
    const { host, canvas, editor, commits } = mountEditorCanvas([
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, size: "large" },
    ]);

    const rectSpy = vi
      .spyOn(canvas, "getBoundingClientRect")
      .mockReturnValue(makeDomRect(1000, 600, 100, 100));

    const previewRefs: Array<BentoGridItem<WidgetId>[] | null> = [];
    const disposeTracker = render(() => {
      createEffect(
        () => editor.previewItems(),
        (val) => {
          previewRefs.push(val);
        },
      );
      return null;
    }, document.createElement("div"));
    cleanups.push(disposeTracker);
    flush();
    previewRefs.length = 0;

    // Start dock add outside the canvas
    const startEvent = new PointerEvent("pointerdown", {
      pointerId: 1,
      pointerType: "mouse",
      button: 0,
      buttons: 1,
      isPrimary: true,
      clientX: 20,
      clientY: 20,
      bubbles: true,
      cancelable: true,
    });
    editor.startDockAdd(startEvent, "timer");
    flush();

    expect(editor.pointerPos()).toEqual({ x: 20, y: 20 });
    expect(host.querySelector(".st-floating")).not.toBeNull();

    // Move while outside canvas
    dispatchPointer(document, "pointermove", 40, 40);
    raf.drain();
    dispatchPointer(document, "pointermove", 60, 60);
    raf.drain();
    expect(editor.pointerPos()).toEqual({ x: 60, y: 60 });
    expect(editor.ghostRect()).toBeNull();
    expect(previewRefs).toHaveLength(0);

    // Move inside canvas at col 2, row 0 (rect left=100, top=100, col width=250 -> x in [600, 850))
    dispatchPointer(document, "pointermove", 650, 150);
    raf.drain();
    dispatchPointer(document, "pointermove", 700, 160);
    raf.drain();

    expect(rectSpy).toHaveBeenCalledTimes(1);
    expect(editor.pointerPos()).toEqual({ x: 700, y: 160 });
    expect(previewRefs).toHaveLength(1);
    expect(editor.ghostRect()).toEqual({ col: 2, row: 0, size: "compact", valid: true });

    const floating = host.querySelector<HTMLDivElement>(".st-floating")!;
    expect(floating.style.left).toBe("712px");
    expect(floating.style.top).toBe("172px");

    dispatchPointer(document, "pointerup", 700, 160);
    flush();
    expect(commits).toHaveLength(1);
    expect(commits[0].find((i) => i.widgetId === "timer")).toMatchObject({ col: 2, row: 0 });
  });

  it("invalidates cached rect when canvasRows grows during drag or when window scrolls/resizes", () => {
    const raf = setupRafQueue();
    const { host, canvas, editor } = mountEditorCanvas(
      [
        { instanceId: "timer", widgetId: "timer", col: 0, row: 0, size: "compact" },
        { instanceId: "notes", widgetId: "notes", col: 0, row: 2, size: "wide" },
      ],
      { maxRows: 8, minEditRows: 3 },
    );

    const rectSpy = vi
      .spyOn(canvas, "getBoundingClientRect")
      .mockImplementation(() => makeDomRect(1000, editor.canvasRows() * 150));

    // Initial rows: max(minEditRows=3, bottom=3 + 1) = 4
    expect(editor.canvasRows()).toBe(4);

    const timerBody = host.querySelectorAll<HTMLDivElement>("[data-widget-body]")[0];
    dispatchPointer(timerBody, "pointerdown", 50, 50);
    expect(rectSpy).toHaveBeenCalledTimes(1);

    // Move timer to row 3 (y=500 -> row 3), which increases canvasRows to 5 (bottom=4 + 1)
    dispatchPointer(document, "pointermove", 50, 500);
    raf.drain();
    expect(editor.canvasRows()).toBe(5);
    expect(rectSpy).toHaveBeenCalledTimes(1);

    // Next move detects canvasRows changed (4 -> 5) and re-measures canvas rect
    dispatchPointer(document, "pointermove", 50, 620);
    raf.drain();
    expect(rectSpy).toHaveBeenCalledTimes(2);
    expect(editor.ghostRect()).toMatchObject({ col: 0, row: 4, valid: true });

    // Mid-drag scroll invalidates cached rect
    window.dispatchEvent(new Event("scroll"));
    dispatchPointer(document, "pointermove", 300, 620);
    raf.drain();
    expect(rectSpy).toHaveBeenCalledTimes(3);

    // Mid-drag resize invalidates cached rect
    window.dispatchEvent(new Event("resize"));
    dispatchPointer(document, "pointermove", 550, 620);
    raf.drain();
    expect(rectSpy).toHaveBeenCalledTimes(4);

    dispatchPointer(document, "pointerup", 550, 620);
    flush();

    // After interaction ends, scroll/resize listeners are detached and do not cause errors
    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("resize"));
    expect(rectSpy).toHaveBeenCalledTimes(4);
  });

  it("supports BentoPlacedCard fallback lookup when originalItemsById is omitted", () => {
    const initial: BentoGridItem<WidgetId>[] = [
      { instanceId: "stats", widgetId: "stats", col: 0, row: 0, size: "large" },
      { instanceId: "timer", widgetId: "timer", col: 2, row: 0, size: "compact" },
    ];
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(() => {
      const editor = createBentoGridEditor<WidgetId>({
        items: () => initial,
        onCommit: () => {},
        widgets,
        initialEditMode: true,
      });
      return (
        <StudiaProvider platform="desktop">
          <BentoPlacedCard
            item={initial[1]}
            label="Timer"
            editor={editor}
            originalItems={initial}
            onRemove={() => {}}
            renderWidget={(item) => <span>{item.instanceId}</span>}
          />
        </StudiaProvider>
      );
    }, host);
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    flush();
    expect(host.textContent).toContain("timer");
  });

  it("cancels pending focusSelectedCard frames on repeat calls and owner disposal", () => {
    const queued = new Map<number, FrameRequestCallback>();
    const cancelled: number[] = [];
    let nextId = 1;

    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      const id = nextId++;
      queued.set(id, cb);
      return id;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
      cancelled.push(id);
      queued.delete(id);
    });

    const initial: BentoGridItem<WidgetId>[] = [
      { instanceId: "timer", widgetId: "timer", col: 0, row: 0, size: "compact" },
    ];
    let editorRef!: BentoGridEditorController<WidgetId>;
    const host = document.createElement("div");
    document.body.appendChild(host);

    const dispose = render(() => {
      const editor = createBentoGridEditor<WidgetId>({
        items: () => initial,
        onCommit: () => {},
        widgets,
        initialEditMode: true,
      });
      editorRef = editor;
      return (
        <StudiaProvider platform="desktop">
          <BentoGridCanvas
            editor={editor}
            renderWidget={(item) => <span data-widget={item.instanceId}>{item.instanceId}</span>}
          />
        </StudiaProvider>
      );
    }, host);
    let disposed = false;
    cleanups.push(() => {
      if (!disposed) {
        dispose();
      }
      host.remove();
    });
    flush();

    editorRef.setSelectedInstanceId("timer");
    flush();

    const selectedEl = host.querySelector<HTMLElement>('[data-selected="true"]')!;
    const focusSpy = vi.spyOn(selectedEl, "focus");

    // Repeated calls cancel the previously queued frame.
    editorRef.focusSelectedCard();
    editorRef.focusSelectedCard();
    expect(cancelled).toEqual([1]);
    expect(queued.size).toBe(1);
    expect(queued.has(2)).toBe(true);

    // Disposing the owner cancels the pending frame before it can run.
    dispose();
    disposed = true;
    flush();
    expect(cancelled).toEqual([1, 2]);
    expect(queued.size).toBe(0);
    expect(focusSpy).not.toHaveBeenCalled();
  });
});
