import { render } from "@solidjs/web";
import { createSignal, createStore, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ScratchpadSurface,
  type ScratchpadStroke,
  type ScratchpadSurfaceApi,
} from "../src/components/Scratchpad";

class MockPath2D {
  static instances: MockPath2D[] = [];
  readonly ops: Array<{ op: string; args: number[] }> = [];

  constructor() {
    MockPath2D.instances.push(this);
  }

  moveTo(x: number, y: number) {
    this.ops.push({ op: "moveTo", args: [x, y] });
  }

  lineTo(x: number, y: number) {
    this.ops.push({ op: "lineTo", args: [x, y] });
  }

  quadraticCurveTo(cpx: number, cpy: number, x: number, y: number) {
    this.ops.push({ op: "quadraticCurveTo", args: [cpx, cpy, x, y] });
  }
}

interface RecordedCanvasContext {
  strokePaths: Array<Path2D | undefined>;
  directTraceOps: number;
  clearRectCalls: number;
}

function installCanvasMock(): {
  byLayer: Map<string, RecordedCanvasContext>;
  restore: () => void;
} {
  const byLayer = new Map<string, RecordedCanvasContext>();
  const ctxMap = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();

  const spy = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (
    this: HTMLCanvasElement,
    contextId: string,
  ) {
    if (contextId !== "2d") return null;
    const existing = ctxMap.get(this);
    if (existing) return existing;

    const layer = this.getAttribute("data-scratchpad-layer") ?? "unknown";
    const record: RecordedCanvasContext = {
      strokePaths: [],
      directTraceOps: 0,
      clearRectCalls: 0,
    };
    byLayer.set(layer, record);

    const fakeCtx = {
      fillStyle: "",
      strokeStyle: "",
      lineCap: "round",
      lineJoin: "round",
      lineWidth: 1,
      globalCompositeOperation: "source-over",
      save() {},
      restore() {},
      setTransform() {},
      translate() {},
      scale() {},
      clearRect() {
        record.clearRectCalls += 1;
      },
      beginPath() {},
      moveTo() {
        record.directTraceOps += 1;
      },
      lineTo() {
        record.directTraceOps += 1;
      },
      quadraticCurveTo() {
        record.directTraceOps += 1;
      },
      arc() {},
      rect() {},
      roundRect() {},
      clip() {},
      closePath() {},
      setLineDash() {},
      fill() {},
      stroke(path?: Path2D) {
        record.strokePaths.push(path);
      },
    } as unknown as CanvasRenderingContext2D;

    ctxMap.set(this, fakeCtx);
    return fakeCtx;
  } as unknown as typeof HTMLCanvasElement.prototype.getContext);

  return {
    byLayer,
    restore: () => spy.mockRestore(),
  };
}

function makeStrokeWithReadSpy(
  id: string,
  xOffset: number,
): {
  stroke: ScratchpadStroke;
  getMidPointReads: () => number;
} {
  let midPointReads = 0;
  const midPoint = {
    get x() {
      midPointReads += 1;
      return xOffset + 40;
    },
    y: 40,
  };
  const stroke: ScratchpadStroke = {
    id,
    colorId: "ink",
    size: 3,
    points: [
      { x: xOffset, y: 20 },
      { x: xOffset + 20, y: 30 },
      midPoint,
      { x: xOffset + 60, y: 50 },
    ],
  };
  return {
    stroke,
    getMidPointReads: () => midPointReads,
  };
}

describe("ScratchpadSurface stroke geometry caching (client)", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    MockPath2D.instances = [];
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function mount(node: () => unknown) {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(() => node() as never, host);
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    return host;
  }

  it("reuses cached bounds and Path2D geometry across pan and zoom frames when immutableStrokes is false", () => {
    vi.stubGlobal("Path2D", MockPath2D);
    const canvasMock = installCanvasMock();
    cleanups.push(canvasMock.restore);

    const s1 = makeStrokeWithReadSpy("s1", 20);
    const s2 = makeStrokeWithReadSpy("s2", 120);
    const strokes: ScratchpadStroke[] = [s1.stroke, s2.stroke];
    let api: ScratchpadSurfaceApi | undefined;

    mount(() => (
      <ScratchpadSurface
        strokes={strokes}
        immutableStrokes={false}
        tool="pen"
        colorId="ink"
        strokeSize={3}
        apiRef={(next) => {
          api = next;
        }}
      />
    ));
    flush();

    expect(api).toBeDefined();
    const base = canvasMock.byLayer.get("base");
    expect(base).toBeDefined();
    expect(MockPath2D.instances).toHaveLength(2);
    expect(base!.directTraceOps).toBe(0);
    expect(base!.strokePaths.length).toBeGreaterThanOrEqual(2);
    const [initialPath1, initialPath2] = MockPath2D.instances;
    expect(initialPath1).toBeInstanceOf(MockPath2D);
    expect(initialPath2).toBeInstanceOf(MockPath2D);
    base!.strokePaths.length = 0;

    const readsAfterInitial = s1.getMidPointReads() + s2.getMidPointReads();
    expect(readsAfterInitial).toBeGreaterThan(0);

    // Perform multiple pan and zoom frames
    for (let i = 0; i < 6; i += 1) {
      api!.panBy(12, 8);
      flush();
    }
    api!.zoomStep(1);
    flush();
    api!.zoomStep(-1);
    flush();

    // No new Path2D instances should be built and no bounds/path point scans should occur
    expect(MockPath2D.instances).toHaveLength(2);
    expect(s1.getMidPointReads() + s2.getMidPointReads()).toBe(readsAfterInitial);
    expect(base!.directTraceOps).toBe(0);

    // Every pan/zoom frame should have stroked the exact same cached Path2D objects
    const panZoomFrames = 6 + 2;
    expect(base!.strokePaths).toHaveLength(panZoomFrames * 2);
    for (let f = 0; f < panZoomFrames; f += 1) {
      expect(base!.strokePaths[f * 2]).toBe(initialPath1);
      expect(base!.strokePaths[f * 2 + 1]).toBe(initialPath2);
    }
  });

  it("invalidates transient geometry cache when strokes are edited or replaced", () => {
    vi.stubGlobal("Path2D", MockPath2D);
    const canvasMock = installCanvasMock();
    cleanups.push(canvasMock.restore);

    const stroke: ScratchpadStroke = {
      id: "s1",
      colorId: "ink",
      size: 3,
      points: [
        { x: 10, y: 10 },
        { x: 50, y: 20 },
        { x: 90, y: 30 },
      ],
    };
    const [strokes, setStrokes] = createSignal<ScratchpadStroke[]>([stroke]);
    let api: ScratchpadSurfaceApi | undefined;

    mount(() => (
      <ScratchpadSurface
        strokes={strokes()}
        immutableStrokes={false}
        tool="pen"
        colorId="ink"
        strokeSize={3}
        apiRef={(next) => {
          api = next;
        }}
      />
    ));
    flush();

    const base = canvasMock.byLayer.get("base")!;
    expect(MockPath2D.instances).toHaveLength(1);
    const firstPath = base.strokePaths.at(-1) as unknown as MockPath2D;
    expect(firstPath.ops[0]).toEqual({ op: "moveTo", args: [10, 10] });
    base.strokePaths.length = 0;

    // Mutate the same stroke object in place and replace the array reference
    stroke.points[0].x = 40;
    stroke.points[0].y = 45;
    setStrokes([stroke]);
    flush();

    expect(MockPath2D.instances).toHaveLength(2);
    expect(base.strokePaths).toHaveLength(1);
    const secondPath = base.strokePaths[0] as unknown as MockPath2D;
    expect(secondPath).not.toBe(firstPath);
    expect(secondPath.ops[0]).toEqual({ op: "moveTo", args: [40, 45] });

    // Panning after the edit should reuse the new cached path
    api!.panBy(10, 0);
    flush();
    expect(MockPath2D.instances).toHaveLength(2);
    expect(base.strokePaths[1]).toBe(secondPath);
  });

  it("invalidates transient geometry cache on in-place Solid store point mutations (lasso translation)", () => {
    vi.stubGlobal("Path2D", MockPath2D);
    const canvasMock = installCanvasMock();
    cleanups.push(canvasMock.restore);

    const [store, setStore] = createStore<{ strokes: ScratchpadStroke[] }>({
      strokes: [
        {
          id: "s1",
          colorId: "ink",
          size: 3,
          points: [
            { x: 20, y: 30 },
            { x: 60, y: 40 },
            { x: 100, y: 50 },
          ],
        },
      ],
    });
    let api: ScratchpadSurfaceApi | undefined;

    mount(() => (
      <ScratchpadSurface
        strokes={store.strokes}
        immutableStrokes={false}
        tool="pen"
        colorId="ink"
        strokeSize={3}
        apiRef={(next) => {
          api = next;
        }}
      />
    ));
    flush();

    const base = canvasMock.byLayer.get("base")!;
    expect(MockPath2D.instances).toHaveLength(1);
    const initialPath = base.strokePaths.at(-1) as unknown as MockPath2D;
    expect(initialPath.ops[0]).toEqual({ op: "moveTo", args: [20, 30] });
    base.strokePaths.length = 0;

    // Pan reuses cached path
    api!.panBy(15, 5);
    flush();
    expect(MockPath2D.instances).toHaveLength(1);
    expect(base.strokePaths).toEqual([initialPath]);

    // In-place point mutation (as in lasso translation) must invalidate cache and rebuild Path2D
    setStore((draft) => {
      for (const pt of draft.strokes[0].points) {
        pt.x += 50;
        pt.y += 25;
      }
    });
    flush();

    expect(MockPath2D.instances).toHaveLength(2);
    expect(base.strokePaths).toHaveLength(2);
    const translatedPath = base.strokePaths[1] as unknown as MockPath2D;
    expect(translatedPath).not.toBe(initialPath);
    expect(translatedPath.ops[0]).toEqual({ op: "moveTo", args: [70, 55] });

    // Subsequent pan reuses the translated path
    api!.panBy(-10, 0);
    flush();
    expect(MockPath2D.instances).toHaveLength(2);
    expect(base.strokePaths[2]).toBe(translatedPath);
  });

  it("invalidates Path2D and bounds when mutating non-first points or pushing points on a Solid store", () => {
    vi.stubGlobal("Path2D", MockPath2D);
    const canvasMock = installCanvasMock();
    cleanups.push(canvasMock.restore);

    const [store, setStore] = createStore<{ strokes: ScratchpadStroke[] }>({
      strokes: [
        {
          id: "s1",
          colorId: "ink",
          size: 3,
          points: [
            { x: 20, y: 30 },
            { x: 60, y: 40 },
          ],
        },
      ],
    });
    let api: ScratchpadSurfaceApi | undefined;

    mount(() => (
      <ScratchpadSurface
        strokes={store.strokes}
        immutableStrokes={false}
        tool="pen"
        colorId="ink"
        strokeSize={3}
        apiRef={(next) => {
          api = next;
        }}
      />
    ));
    flush();

    const base = canvasMock.byLayer.get("base")!;
    expect(MockPath2D.instances).toHaveLength(1);
    const initialPath = base.strokePaths.at(-1) as unknown as MockPath2D;
    expect(initialPath.ops).toEqual([
      { op: "moveTo", args: [20, 30] },
      { op: "lineTo", args: [60, 40] },
    ]);
    base.strokePaths.length = 0;

    // Mutate only a non-first point in place
    setStore((draft) => {
      draft.strokes[0].points[1].x += 30;
    });
    flush();

    expect(MockPath2D.instances).toHaveLength(2);
    expect(base.strokePaths).toHaveLength(1);
    const editedPath = base.strokePaths[0] as unknown as MockPath2D;
    expect(editedPath).not.toBe(initialPath);
    expect(editedPath.ops).toEqual([
      { op: "moveTo", args: [20, 30] },
      { op: "lineTo", args: [90, 40] },
    ]);

    // Push a new point far to the right (x = 700) to expand stroke bounds beyond the initial viewport width (460)
    setStore((draft) => {
      draft.strokes[0].points.push({ x: 700, y: 40 });
    });
    flush();

    expect(MockPath2D.instances).toHaveLength(3);
    expect(base.strokePaths).toHaveLength(2);
    const extendedPath = base.strokePaths[1] as unknown as MockPath2D;
    expect(extendedPath).not.toBe(editedPath);
    expect(extendedPath.ops.at(-1)).toEqual({ op: "lineTo", args: [700, 40] });

    // Pan viewport to x = [500, 960]; stale bounds (maxX = 90) would cull this stroke,
    // whereas rebuilt bounds (maxX = 700) keep it visible and reuse extendedPath.
    api!.panBy(-500, 0);
    flush();
    expect(MockPath2D.instances).toHaveLength(3);
    expect(base.strokePaths).toHaveLength(3);
    expect(base.strokePaths[2]).toBe(extendedPath);

    // Subsequent zoom also reuses the rebuilt cache
    api!.zoomStep(1);
    flush();
    expect(MockPath2D.instances).toHaveLength(3);
    expect(base.strokePaths).toHaveLength(4);
    expect(base.strokePaths[3]).toBe(extendedPath);
  });

  it("falls back cleanly to traceStrokePath when Path2D is unavailable", () => {
    vi.stubGlobal("Path2D", undefined);
    const canvasMock = installCanvasMock();
    cleanups.push(canvasMock.restore);

    const strokes: ScratchpadStroke[] = [
      {
        id: "s1",
        colorId: "ink",
        size: 3,
        points: [
          { x: 10, y: 10 },
          { x: 40, y: 20 },
          { x: 80, y: 30 },
        ],
      },
    ];
    let api: ScratchpadSurfaceApi | undefined;

    mount(() => (
      <ScratchpadSurface
        strokes={strokes}
        immutableStrokes={false}
        tool="pen"
        colorId="ink"
        strokeSize={3}
        apiRef={(next) => {
          api = next;
        }}
      />
    ));
    flush();

    const base = canvasMock.byLayer.get("base")!;
    expect(base.strokePaths.length).toBeGreaterThanOrEqual(1);
    expect(base.strokePaths.every((p) => p === undefined)).toBe(true);
    expect(base.directTraceOps).toBeGreaterThan(0);

    base.strokePaths.length = 0;
    const opsAfterInitial = base.directTraceOps;
    api!.panBy(20, 10);
    flush();
    expect(base.strokePaths).toEqual([undefined]);
    expect(base.directTraceOps).toBeGreaterThan(opsAfterInitial);
  });

  it("prevents touch defaults, palm selection, selectstart outside selectable regions, and clears stray DOM selection", () => {
    const canvasMock = installCanvasMock();
    cleanups.push(canvasMock.restore);

    const committed: ScratchpadStroke[] = [];
    const host = mount(() => (
      <ScratchpadSurface
        strokes={[]}
        tool="pen"
        colorId="ink"
        strokeSize={3}
        penOnly
        onCommitStroke={(stroke) => committed.push(stroke)}
      >
        <div data-scratchpad-selectable>
          <span class="selectable-copy">Selectable review text</span>
        </div>
        <textarea class="inline-editor" />
      </ScratchpadSurface>
    ));
    flush();

    const surface = host.querySelector<HTMLDivElement>(".st-scratchpad-surface")!;
    const live = host.querySelector<HTMLCanvasElement>('[data-scratchpad-layer="live"]')!;
    const selectableText = host.querySelector<HTMLSpanElement>(".selectable-copy")!.firstChild!;
    const editor = host.querySelector<HTMLTextAreaElement>(".inline-editor")!;

    // 1. Non-passive touchstart / touchmove on live canvas must call preventDefault().
    const touchStart = new Event("touchstart", { bubbles: true, cancelable: true });
    live.dispatchEvent(touchStart);
    expect(touchStart.defaultPrevented).toBe(true);

    const touchMove = new Event("touchmove", { bubbles: true, cancelable: true });
    live.dispatchEvent(touchMove);
    expect(touchMove.defaultPrevented).toBe(true);

    // 2. Palm-rejected touch pointerdown calls preventDefault() and does not commit a stroke.
    const palmDown = new PointerEvent("pointerdown", {
      pointerId: 11,
      pointerType: "touch",
      button: 0,
      buttons: 1,
      width: 48,
      height: 48,
      clientX: 40,
      clientY: 40,
      bubbles: true,
      cancelable: true,
    });
    live.dispatchEvent(palmDown);
    expect(palmDown.defaultPrevented).toBe(true);
    live.dispatchEvent(
      new PointerEvent("pointerup", {
        pointerId: 11,
        pointerType: "touch",
        button: 0,
        buttons: 0,
        clientX: 40,
        clientY: 40,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(committed).toHaveLength(0);

    // 3. selectstart on the surface is prevented, but allowed inside [data-scratchpad-selectable] (even on Text node) and textarea.
    const surfaceSelectStart = new Event("selectstart", { bubbles: true, cancelable: true });
    surface.dispatchEvent(surfaceSelectStart);
    expect(surfaceSelectStart.defaultPrevented).toBe(true);

    const selectableSelectStart = new Event("selectstart", { bubbles: true, cancelable: true });
    selectableText.dispatchEvent(selectableSelectStart);
    expect(selectableSelectStart.defaultPrevented).toBe(false);

    const editorSelectStart = new Event("selectstart", { bubbles: true, cancelable: true });
    editor.dispatchEvent(editorSelectStart);
    expect(editorSelectStart.defaultPrevented).toBe(false);

    // 4. Pen pointerdown clears stray DOM selection, while preserving selection in an active external textarea.
    const externalSpan = document.createElement("span");
    externalSpan.textContent = "External chrome text";
    const externalEditor = document.createElement("textarea");
    externalEditor.value = "Draft text";
    document.body.append(externalSpan, externalEditor);
    cleanups.push(() => {
      externalSpan.remove();
      externalEditor.remove();
    });

    const selectExternalText = () => {
      const range = document.createRange();
      range.selectNodeContents(externalSpan);
      const sel = window.getSelection()!;
      sel.removeAllRanges();
      sel.addRange(range);
      return sel;
    };

    const penDown = () =>
      live.dispatchEvent(
        new PointerEvent("pointerdown", {
          pointerId: 21,
          pointerType: "pen",
          button: 0,
          buttons: 1,
          clientX: 60,
          clientY: 60,
          pressure: 0.5,
          bubbles: true,
          cancelable: true,
        }),
      );
    const penUp = () =>
      live.dispatchEvent(
        new PointerEvent("pointerup", {
          pointerId: 21,
          pointerType: "pen",
          button: 0,
          buttons: 0,
          clientX: 80,
          clientY: 80,
          pressure: 0,
          bubbles: true,
          cancelable: true,
        }),
      );

    const sel = selectExternalText();
    expect(sel.isCollapsed).toBe(false);
    penDown();
    penUp();
    expect(sel.rangeCount === 0 || sel.isCollapsed).toBe(true);

    const removeAllRangesSpy = vi.spyOn(sel, "removeAllRanges");
    selectExternalText();
    removeAllRangesSpy.mockClear();
    externalEditor.focus();
    expect(document.activeElement).toBe(externalEditor);
    penDown();
    penUp();
    expect(removeAllRangesSpy).not.toHaveBeenCalled();
    externalEditor.blur();
    sel.removeAllRanges();
  });
});
