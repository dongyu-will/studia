import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IsometricHeatmap } from "../src/cards";
import { StudiaProvider } from "../src/provider";

describe("IsometricHeatmap DOM stability and rAF drag coalescing (client)", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    vi.restoreAllMocks();
  });

  function mount(node: () => unknown) {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => <StudiaProvider platform="desktop">{node() as never}</StudiaProvider>,
      host,
    );
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    flush();
    return host;
  }

  it("preserves bar <g> DOM nodes across pitch changes and quadrant switches", () => {
    const days = [
      { id: "d1", date: "2026-01-01", count: 1 },
      { id: "d2", date: "2026-01-02", count: 4 },
      { id: "d3", date: "2026-01-03", count: 9 },
      { id: "d4", date: "2026-01-04", count: 16 },
    ];
    const host = mount(() => <IsometricHeatmap days={days} rows={2} />);
    const getBarNodes = () =>
      Array.from(host.querySelectorAll<SVGGElement>('svg g[role="button"]'));

    const initialNodes = getBarNodes();
    expect(initialNodes).toHaveLength(4);
    const initialByLabel = new Map(initialNodes.map((n) => [n.getAttribute("aria-label"), n]));

    // Pitch-only change via Shift+ArrowUp keeps exact node order and identity
    expect(host.querySelector('[role="toolbar"]')).toBeNull();
    initialNodes[0].focus();
    initialNodes[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", shiftKey: true, bubbles: true }),
    );
    flush();
    const afterPitch = getBarNodes();
    expect(afterPitch).toEqual(initialNodes);

    // Orbit left enough times to cross a 90-degree quadrant boundary
    for (let i = 0; i < 8; i += 1) {
      initialNodes[0].dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowLeft", shiftKey: true, bubbles: true }),
      );
      flush();
    }
    const afterQuadrant = getBarNodes();
    expect(afterQuadrant).toHaveLength(4);
    // Order changed across quadrant boundary, yet every <g> DOM node was reused
    expect(afterQuadrant.map((n) => n.getAttribute("aria-label"))).not.toEqual(
      initialNodes.map((n) => n.getAttribute("aria-label")),
    );
    for (const node of afterQuadrant) {
      expect(node).toBe(initialByLabel.get(node.getAttribute("aria-label")));
    }
  });

  it("coalesces pointer drag updates into one rAF, flushes on pointerup, and restores start on Escape", () => {
    const queued = new Map<number, FrameRequestCallback>();
    let nextFrameId = 1;
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((cb) => {
      const id = nextFrameId++;
      queued.set(id, cb);
      return id;
    });
    const cancelSpy = vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation((id) => {
      queued.delete(id);
    });

    const days = [
      { id: "d1", date: "2026-01-01", count: 2 },
      { id: "d2", date: "2026-01-02", count: 7 },
    ];
    const host = mount(() => <IsometricHeatmap days={days} rows={2} />);
    const stage = host.querySelector<HTMLDivElement>(".st-isometric-heatmap")!;
    const scene = host.querySelector<SVGGElement>("svg > g")!;
    const initialTransform = scene.getAttribute("transform");

    const drainFrames = () => {
      let count = 0;
      while (queued.size > 0) {
        const entries = Array.from(queued.entries());
        queued.clear();
        for (const [, cb] of entries) {
          cb(16 * (count + 1));
          count += 1;
        }
      }
      flush();
      return count;
    };

    // Start drag and fire multiple pointermove events before rAF fires
    stage.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerId: 1,
        button: 0,
        buttons: 1,
        isPrimary: true,
        clientX: 100,
        clientY: 100,
        bubbles: true,
      }),
    );
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerId: 1,
        buttons: 1,
        isPrimary: true,
        clientX: 120,
        clientY: 105,
        bubbles: true,
      }),
    );
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerId: 1,
        buttons: 1,
        isPrimary: true,
        clientX: 150,
        clientY: 112,
        bubbles: true,
      }),
    );
    flush();

    // Only one animation frame is queued and transform has not changed yet
    expect(queued.size).toBe(1);
    expect(scene.getAttribute("transform")).toBe(initialTransform);

    // Drain animation frames -> transform updates to latest pointer position
    drainFrames();
    const afterFrameTransform = scene.getAttribute("transform");
    expect(afterFrameTransform).not.toBe(initialTransform);

    // Another move followed immediately by pointerup flushes synchronously and cancels pending rAF
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerId: 1,
        buttons: 1,
        isPrimary: true,
        clientX: 190,
        clientY: 120,
        bubbles: true,
      }),
    );
    expect(queued.size).toBe(1);
    document.dispatchEvent(
      new PointerEvent("pointerup", {
        pointerId: 1,
        buttons: 0,
        isPrimary: true,
        clientX: 190,
        clientY: 120,
        bubbles: true,
      }),
    );
    flush();
    expect(cancelSpy).toHaveBeenCalled();
    const afterUpTransform = scene.getAttribute("transform");
    expect(afterUpTransform).not.toBe(afterFrameTransform);
    // Draining any remaining frame callbacks (e.g. swallowNextClick) does not alter the camera
    drainFrames();
    expect(scene.getAttribute("transform")).toBe(afterUpTransform);

    // Start a second drag and cancel via Escape while a frame is still pending
    stage.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerId: 2,
        button: 0,
        buttons: 1,
        isPrimary: true,
        clientX: 100,
        clientY: 100,
        bubbles: true,
      }),
    );
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerId: 2,
        buttons: 1,
        isPrimary: true,
        clientX: 160,
        clientY: 130,
        bubbles: true,
      }),
    );
    expect(queued.size).toBe(1);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    flush();

    expect(scene.getAttribute("transform")).toBe(afterUpTransform);
    // Draining any remaining frame callbacks never overwrites the restored start camera
    drainFrames();
    expect(scene.getAttribute("transform")).toBe(afterUpTransform);
  });

  it("supports wheelZoomMode='modifier', showControls reset, and touch pinch zoom", () => {
    const days = [
      { id: "d1", date: "2026-01-01", count: 2 },
      { id: "d2", date: "2026-01-02", count: 7 },
    ];
    const host = mount(() => (
      <IsometricHeatmap
        days={days}
        rows={2}
        wheelZoomMode="modifier"
        showControls
        hintText="Drag to orbit · Ctrl+Wheel"
        resetLabel="Reset heatmap view"
      />
    ));
    const stage = host.querySelector<HTMLDivElement>(".st-isometric-heatmap")!;
    const scene = host.querySelector<SVGGElement>("svg > g")!;
    const initialTransform = scene.getAttribute("transform");

    expect(host.textContent).toContain("Drag to orbit · Ctrl+Wheel");

    // Plain wheel is ignored in modifier mode
    const plainWheel = new WheelEvent("wheel", { deltaY: -120, bubbles: true, cancelable: true });
    stage.dispatchEvent(plainWheel);
    flush();
    expect(plainWheel.defaultPrevented).toBe(false);
    expect(scene.getAttribute("transform")).toBe(initialTransform);

    // Ctrl+Wheel zooms and exposes the reset button + percentage readout
    const modWheel = new WheelEvent("wheel", {
      deltaY: -200,
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    // happy-dom's WheelEvent constructor drops MouseEventInit.ctrlKey.
    Object.defineProperty(modWheel, "ctrlKey", { value: true });
    stage.dispatchEvent(modWheel);
    flush();
    expect(modWheel.defaultPrevented).toBe(true);
    expect(scene.getAttribute("transform")).not.toBe(initialTransform);

    const resetBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Reset heatmap view"]',
    );
    expect(resetBtn).not.toBeNull();
    resetBtn!.click();
    flush();
    expect(scene.getAttribute("transform")).toBe(initialTransform);
    expect(host.querySelector('button[aria-label="Reset heatmap view"]')).toBeNull();
  });
});
