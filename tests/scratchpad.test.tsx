import { renderToString } from "@solidjs/web";
import { describe, expect, it, vi } from "vitest";
import {
  computePaperBackgroundStyle,
  computeScratchpadExportBounds,
  computeScratchpadTightExportBounds,
  computeStrokeBounds,
  computeStrokesBounds,
  createTouchGestureController,
  defaultResolveScratchpadColor,
  distSqSegmentToSegment,
  findHitStrokes,
  findHitStrokesAlongPath,
  findStrokesInLasso,
  hasInkStrokes,
  isLikelyPalmContact,
  isStylusEraserPointer,
  PEN_PALM_COOLDOWN_MS,
  pointInBounds,
  pointInPolygon,
  renderScratchpadCanvasWithBounds,
  ScratchpadSurface,
  shouldRejectPalmTouch,
  shouldSnapFreehandStrokeToLine,
  shouldSuppressCanvasContextMenu,
  snapLineEndpoint,
  stepZoomScale,
  strokeHitsPoint,
  type ScratchpadStroke,
} from "../src/components/Scratchpad";

describe("Scratchpad core & surface", () => {
  it("detects stylus hardware eraser, palm rejection, and multi-touch undo/redo", () => {
    expect(isStylusEraserPointer({ pointerType: "pen", button: 5, buttons: 0 })).toBe(true);
    expect(isStylusEraserPointer({ pointerType: "pen", button: 0, buttons: 32 })).toBe(true);
    expect(isStylusEraserPointer({ pointerType: "touch", button: 2, buttons: 2 })).toBe(false);
    expect(shouldSuppressCanvasContextMenu({}, "pen", 1000, 1500)).toBe(true);
    expect(shouldSuppressCanvasContextMenu({ pointerType: "touch" }, "mouse", 0, 2000)).toBe(true);
    expect(shouldSuppressCanvasContextMenu({}, "touch", 0, 2000)).toBe(true);
    expect(shouldSuppressCanvasContextMenu({ pointerType: "mouse" }, "mouse", 0, 2000)).toBe(false);
    expect(isLikelyPalmContact({ pointerType: "touch", width: 42, height: 18 })).toBe(true);
    expect(
      shouldRejectPalmTouch(
        { pointerType: "touch", width: 12, height: 12 },
        {
          hasActiveNonTouchPointer: false,
          hasTempEraser: false,
          lastPenTimestampMs: 1000,
          nowMs: 1000 + PEN_PALM_COOLDOWN_MS - 1,
        },
      ),
    ).toBe(true);

    let nowMs = 100;
    let cancels = 0;
    let undos = 0;
    let redos = 0;
    const ctrl = createTouchGestureController({
      now: () => nowMs,
      setTimeout: () => 1,
      clearTimeout: () => {},
      onCancelSingleDraw: () => {
        cancels += 1;
      },
      onPromoteToViewport: () => {},
      onUndo: () => {
        undos += 1;
      },
      onRedo: () => {
        redos += 1;
      },
    });

    expect(ctrl.onPointerDown({ pointerId: 1, clientX: 10, clientY: 10 }, { panMode: false })).toBe(
      "single-draw",
    );
    nowMs = 130;
    expect(ctrl.onPointerDown({ pointerId: 2, clientX: 30, clientY: 10 }, { panMode: false })).toBe(
      "hold",
    );
    expect(cancels).toBe(1);
    nowMs = 180;
    expect(ctrl.onPointerUp(1)).toBe("hold");
    expect(ctrl.onPointerUp(2)).toBe("undo");
    expect(undos).toBe(1);

    nowMs = 300;
    ctrl.onPointerDown({ pointerId: 1, clientX: 10, clientY: 10 }, { panMode: false });
    ctrl.onPointerDown({ pointerId: 2, clientX: 30, clientY: 10 }, { panMode: false });
    ctrl.onPointerDown({ pointerId: 3, clientX: 50, clientY: 10 }, { panMode: false });
    ctrl.onPointerUp(1);
    ctrl.onPointerUp(2);
    expect(ctrl.onPointerUp(3)).toBe("redo");
    expect(redos).toBe(1);
  });

  it("handles line snapping, lasso selection, hit-testing, and viewport helpers", () => {
    expect(snapLineEndpoint({ x: 0, y: 0 }, { x: 100, y: 100 }, { mode: "angle" })).toEqual({
      x: 100,
      y: 100,
    });
    const straight = Array.from({ length: 12 }, (_, i) => ({ x: i * 10, y: i % 2 }));
    expect(shouldSnapFreehandStrokeToLine(straight, 1)).toBe(true);

    const strokes: ScratchpadStroke[] = [
      {
        id: "s1",
        colorId: "ink",
        size: 3,
        points: [
          { x: 10, y: 10 },
          { x: 50, y: 10 },
        ],
      },
      {
        id: "s2",
        colorId: "ink",
        size: 3,
        points: [
          { x: 200, y: 200 },
          { x: 220, y: 220 },
        ],
      },
    ];
    expect(hasInkStrokes(strokes)).toBe(true);
    expect(defaultResolveScratchpadColor("ink", "dark")).toBe("#f4f4f6");
    expect(findHitStrokes(strokes, 30, 12, 10).map((s) => s.id)).toEqual(["s1"]);
    const square = [
      { x: 0, y: 0 },
      { x: 80, y: 0 },
      { x: 80, y: 80 },
      { x: 0, y: 80 },
    ];
    expect(pointInPolygon(20, 20, square)).toBe(true);
    expect(findStrokesInLasso(strokes, square).map((s) => s.id)).toEqual(["s1"]);
    const bounds = computeStrokesBounds([strokes[0]]);
    expect(bounds).not.toBeNull();
    if (bounds) {
      expect(pointInBounds(30, 10, bounds, 2)).toBe(true);
    }

    expect(stepZoomScale(1, 1)).toBe(1.25);
    expect(stepZoomScale(1, -1)).toBe(0.75);
    expect(computePaperBackgroundStyle("blank", { x: 0, y: 0, zoom: 1 })).toBeUndefined();
    const exp = computeScratchpadExportBounds(strokes, 400, 360);
    expect(exp.width).toBeGreaterThanOrEqual(400);
    expect(exp.height).toBeGreaterThanOrEqual(360);
  });

  it("computes stroke bounds, exact segment distances, and culled path hits", () => {
    expect(computeStrokeBounds({ id: "empty", colorId: "ink", size: 2, points: [] })).toBeNull();
    const horizontal: ScratchpadStroke = {
      id: "h",
      colorId: "ink",
      size: 4,
      points: [
        { x: 10, y: 50 },
        { x: 90, y: 50 },
      ],
    };
    const dot: ScratchpadStroke = {
      id: "dot",
      colorId: "ink",
      size: 2,
      points: [{ x: 150, y: 50 }],
    };
    const far: ScratchpadStroke = {
      id: "far",
      colorId: "ink",
      size: 2,
      points: [
        { x: 400, y: 400 },
        { x: 450, y: 420 },
      ],
    };
    const eraserStroke: ScratchpadStroke = {
      id: "e",
      tool: "eraser",
      colorId: "ink",
      size: 16,
      points: [
        { x: 0, y: 50 },
        { x: 100, y: 50 },
      ],
    };

    const hBounds = computeStrokeBounds(horizontal);
    expect(hBounds).toEqual({ minX: 10, minY: 50, maxX: 90, maxY: 50 });
    expect(strokeHitsPoint(horizontal, 50, 58, 10, hBounds)).toBe(true);
    expect(strokeHitsPoint(horizontal, 50, 80, 10, hBounds)).toBe(false);

    // Crossing, parallel, collinear overlap, endpoint touch, and zero-length segments
    expect(distSqSegmentToSegment(0, 0, 10, 10, 0, 10, 10, 0)).toBe(0);
    expect(distSqSegmentToSegment(0, 0, 10, 0, 0, 3, 10, 3)).toBe(9);
    expect(distSqSegmentToSegment(0, 0, 10, 0, 5, 0, 15, 0)).toBe(0);
    expect(distSqSegmentToSegment(0, 0, 10, 0, 5, 0, 5, 8)).toBe(0);
    expect(distSqSegmentToSegment(2, 2, 2, 2, 5, 2, 5, 2)).toBe(9);
    expect(distSqSegmentToSegment(0, 0, 0, 0, 0, 0, 10, 0)).toBe(0);

    const boundsMap = new Map<ScratchpadStroke, ReturnType<typeof computeStrokeBounds>>();
    for (const s of [horizontal, dot, far, eraserStroke]) {
      boundsMap.set(s, computeStrokeBounds(s));
    }

    const sweep = [
      { x: 50, y: 10 },
      { x: 50, y: 90 },
      { x: 152, y: 50 },
    ];
    expect(
      findHitStrokesAlongPath([horizontal, dot, far, eraserStroke], sweep, 4, {
        getStrokeBounds: (s) => boundsMap.get(s) ?? null,
      }).map((s) => s.id),
    ).toEqual(["h", "dot"]);

    expect(
      findHitStrokesAlongPath([horizontal, dot, far], sweep, 4, {
        excludeIds: new Set(["h"]),
        getStrokeBounds: (s) => boundsMap.get(s) ?? null,
      }).map((s) => s.id),
    ).toEqual(["dot"]);

    expect(
      findHitStrokesAlongPath([horizontal, dot], [{ x: 150, y: 50 }], 4, {
        getStrokeBounds: (s) => boundsMap.get(s) ?? null,
      }).map((s) => s.id),
    ).toEqual(["dot"]);

    expect(findHitStrokesAlongPath([horizontal], [], 10)).toEqual([]);
  });

  it("renders ScratchpadSurface during SSR with expected canvas layers", () => {
    const html = renderToString(() => (
      <ScratchpadSurface
        strokes={[]}
        tool="pen"
        colorId="ink"
        strokeSize={2.8}
        paper="dot"
        theme="light"
        emptyHint="Write here"
      />
    ));
    expect(html).toContain('data-scratchpad-layer="base"');
    expect(html).toContain('data-scratchpad-layer="live"');
    expect(html).toContain("st-scratchpad-surface");
    expect(html).toContain("st-paper-dot");
    expect(html).toContain("Write here");
  });

  it("gates single-key tool/zoom shortcuts independently from mod+z/mod+shift+z/mod+y", async () => {
    const html = renderToString(() => (
      <ScratchpadSurface
        strokes={[]}
        tool="pen"
        colorId="ink"
        strokeSize={2.8}
        shortcutsEnabled
        singleKeyShortcutsEnabled={false}
      />
    ));
    expect(html).toContain('data-scratchpad-layer="base"');

    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const source = readFileSync(resolve("src/components/Scratchpad/ScratchpadSurface.tsx"), "utf8");
    expect(source).toContain("singleKeyShortcutsEnabled?: boolean");
    expect(source).toMatch(
      /const singleKeyShortcutsEnabled\s*=\s*\(\)\s*=>\s*shortcutsEnabled\(\)\s*&&\s*\(props\.singleKeyShortcutsEnabled\s*\?\?\s*true\)/,
    );
    expect(source).toMatch(/!singleKeyShortcutsEnabled\(\)\s*\|\|\s*event\.code\s*!==\s*"Space"/);
    expect(source).toMatch(/useShortcut\(\s*"mod\+z"[\s\S]*?when:\s*shortcutsEnabled/);
    expect(source).toMatch(/useShortcut\(\s*"mod\+shift\+z"[\s\S]*?when:\s*shortcutsEnabled/);
    expect(source).toMatch(/useShortcut\(\s*"mod\+y"[\s\S]*?when:\s*shortcutsEnabled/);
    for (const key of ["p", "x", "v", "h", "=", "-", "0"]) {
      const re = new RegExp(`useShortcut\\("${key}",[\\s\\S]*?when:\\s*singleKeyShortcutsEnabled`);
      expect(source).toMatch(re);
    }
  });

  it("computes tight export bounds excluding eraser strokes and composites offscreen export options", () => {
    expect(computeScratchpadTightExportBounds([])).toBeNull();
    expect(
      computeScratchpadTightExportBounds([
        {
          id: "e1",
          tool: "eraser",
          colorId: "ink",
          size: 16,
          points: [
            { x: 0, y: 0 },
            { x: 500, y: 500 },
          ],
        },
      ]),
    ).toBeNull();

    const mixedStrokes: ScratchpadStroke[] = [
      {
        id: "p1",
        tool: "pen",
        colorId: "ink",
        size: 2,
        points: [
          { x: 100, y: 120 },
          { x: 180, y: 160 },
        ],
      },
      {
        id: "e-far",
        tool: "eraser",
        colorId: "ink",
        size: 18,
        points: [
          { x: 900, y: 900 },
          { x: 940, y: 940 },
        ],
      },
    ];

    const tight = computeScratchpadTightExportBounds(mixedStrokes);
    expect(tight).toEqual({
      width: 360,
      height: 200,
      offsetX: 40,
      offsetY: -40,
    });

    const customTight = computeScratchpadTightExportBounds(mixedStrokes, {
      minWidth: 200,
      minHeight: 120,
      padRatio: 0.25,
      minPad: 20,
      maxPad: 40,
    });
    expect(customTight).toEqual({
      width: 200,
      height: 120,
      offsetX: -40,
      offsetY: -80,
    });

    const thickStrokeBounds = computeScratchpadTightExportBounds(
      [
        {
          id: "thick",
          tool: "pen",
          colorId: "ink",
          size: 40,
          points: [
            { x: 100, y: 120 },
            { x: 180, y: 160 },
          ],
        },
      ],
      { minWidth: 0, minHeight: 0, padRatio: 0, minPad: 0, maxPad: 0 },
    );
    expect(thickStrokeBounds).toEqual({
      width: 120,
      height: 80,
      offsetX: -80,
      offsetY: -100,
    });

    const contexts: Array<{
      scaleArgs: Array<[number, number]>;
      fillRectArgs: Array<[number, number, number, number]>;
      drawImageCalls: number;
      ops: Array<{ composite: string; lineWidth: number }>;
    }> = [];

    const createdCanvases: Array<{ width: number; height: number }> = [];
    vi.stubGlobal("document", {
      createElement: (tagName: string) => {
        if (tagName.toLowerCase() !== "canvas") {
          return {};
        }
        const record = {
          scaleArgs: [] as Array<[number, number]>,
          fillRectArgs: [] as Array<[number, number, number, number]>,
          drawImageCalls: 0,
          ops: [] as Array<{ composite: string; lineWidth: number }>,
        };
        contexts.push(record);
        const fakeCtx = {
          fillStyle: "",
          strokeStyle: "",
          lineCap: "butt",
          lineJoin: "miter",
          lineWidth: 1,
          globalCompositeOperation: "source-over",
          save: () => {},
          restore: () => {},
          scale: (sx: number, sy: number) => record.scaleArgs.push([sx, sy]),
          translate: () => {},
          setTransform: () => {},
          fillRect: (x: number, y: number, w: number, h: number) =>
            record.fillRectArgs.push([x, y, w, h]),
          beginPath: () => {},
          moveTo: () => {},
          lineTo: () => {},
          quadraticCurveTo: () => {},
          arc: () => {},
          fill: () => {},
          stroke: () => {
            record.ops.push({
              composite: fakeCtx.globalCompositeOperation,
              lineWidth: fakeCtx.lineWidth,
            });
          },
          drawImage: () => {
            record.drawImageCalls += 1;
          },
        };
        const canvas = {
          width: 0,
          height: 0,
          getContext: () => fakeCtx,
        };
        createdCanvases.push(canvas);
        return canvas;
      },
    });

    try {
      const result = renderScratchpadCanvasWithBounds({
        strokes: mixedStrokes,
        width: 800,
        height: 600,
        paper: "grid",
        theme: "dark",
        bounds: tight!,
        backgroundColor: "#ffffff",
        targetMaxEdge: 1280,
        minScale: 1.5,
        maxScale: 2.5,
        strokeWidthScale: 1.35,
        minStrokeWidth: 4,
      });

      expect(result.bounds).toEqual(tight);
      // 1280 / 360 = 3.55 -> clamped to maxScale 2.5 => 360*2.5 = 900, 200*2.5 = 500
      expect(result.canvas.width).toBe(900);
      expect(result.canvas.height).toBe(500);
      expect(createdCanvases).toHaveLength(2);
      expect(createdCanvases[1].width).toBe(900);
      expect(createdCanvases[1].height).toBe(500);

      const outCtx = contexts[0];
      const inkCtx = contexts[1];
      expect(outCtx.scaleArgs).toEqual([[2.5, 2.5]]);
      expect(outCtx.fillRectArgs).toEqual([[0, 0, 360, 200]]);
      expect(outCtx.drawImageCalls).toBe(1);
      expect(outCtx.ops).toEqual([]);
      expect(inkCtx.ops).toEqual([
        { composite: "source-over", lineWidth: 4 },
        { composite: "destination-out", lineWidth: 18 },
      ]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("downscales large canvases by default when targetMaxEdge is set without minScale", () => {
    const makeFakeCtx = () => ({
      save: () => {},
      restore: () => {},
      scale: () => {},
      translate: () => {},
      setTransform: () => {},
      fillRect: () => {},
      beginPath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      quadraticCurveTo: () => {},
      arc: () => {},
      fill: () => {},
      stroke: () => {},
      drawImage: () => {},
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 1,
      lineCap: "round",
      lineJoin: "round",
      globalCompositeOperation: "source-over",
    });

    vi.stubGlobal("document", {
      createElement: () => ({
        width: 0,
        height: 0,
        getContext: makeFakeCtx,
      }),
    });

    try {
      const large = renderScratchpadCanvasWithBounds({
        strokes: [],
        width: 2400,
        height: 1200,
        paper: "blank",
        theme: "light",
        bounds: { offsetX: 0, offsetY: 0, width: 2400, height: 1200 },
        targetMaxEdge: 1280,
        maxScale: 2.5,
      });
      expect(large.canvas.width).toBe(1280);
      expect(large.canvas.height).toBe(640);

      const small = renderScratchpadCanvasWithBounds({
        strokes: [],
        width: 360,
        height: 200,
        paper: "blank",
        theme: "light",
        bounds: { offsetX: 0, offsetY: 0, width: 360, height: 200 },
        targetMaxEdge: 1280,
        maxScale: 2.5,
      });
      expect(small.canvas.width).toBe(900);
      expect(small.canvas.height).toBe(500);

      const clampedMin = renderScratchpadCanvasWithBounds({
        strokes: [],
        width: 2400,
        height: 1200,
        paper: "blank",
        theme: "light",
        bounds: { offsetX: 0, offsetY: 0, width: 2400, height: 1200 },
        targetMaxEdge: 1280,
        minScale: 1,
        maxScale: 2.5,
      });
      expect(clampedMin.canvas.width).toBe(2400);
      expect(clampedMin.canvas.height).toBe(1200);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
