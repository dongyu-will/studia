import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  computePaperBackgroundStyle,
  computeScratchpadExportBounds,
  computeStrokesBounds,
  createTouchGestureController,
  defaultResolveScratchpadColor,
  findHitStrokes,
  findStrokesInLasso,
  hasInkStrokes,
  isLikelyPalmContact,
  isStylusEraserPointer,
  PEN_PALM_COOLDOWN_MS,
  pointInBounds,
  pointInPolygon,
  ScratchpadSurface,
  shouldRejectPalmTouch,
  shouldSnapFreehandStrokeToLine,
  shouldSuppressCanvasContextMenu,
  snapLineEndpoint,
  stepZoomScale,
  type ScratchpadStroke,
} from "../src/components/Scratchpad";

describe("Scratchpad core & surface", () => {
  it("detects stylus hardware eraser, palm rejection, and multi-touch undo/redo", () => {
    expect(isStylusEraserPointer({ pointerType: "pen", button: 5, buttons: 0 })).toBe(true);
    expect(isStylusEraserPointer({ pointerType: "pen", button: 0, buttons: 32 })).toBe(true);
    expect(isStylusEraserPointer({ pointerType: "touch", button: 2, buttons: 2 })).toBe(false);
    expect(shouldSuppressCanvasContextMenu({}, "pen", 1000, 1500)).toBe(true);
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
    expect(html).toContain("st-paper-dot");
    expect(html).toContain("Write here");
  });
});
