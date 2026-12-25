import { render } from "@solidjs/web";
import { createSignal, flush, untrack } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BentoGridCanvas,
  createBentoGridEditor,
  IsometricHeatmap,
  type BentoGridItem,
  type BentoWidgetSpec,
} from "../src/cards";
import { Dialog } from "../src/components/Dialog/Dialog";
import { DocumentImageCropper } from "../src/components/DocumentCropper";
import { GraphCanvas, type GraphCanvasApi } from "../src/components/GraphCanvas/GraphCanvas";
import {
  ScratchpadSurface,
  type ScratchpadSurfaceApi,
} from "../src/components/Scratchpad/ScratchpadSurface";
import {
  createSplitPaneController,
  SplitPane,
  SplitPaneHandle,
  SplitPanePanel,
} from "../src/components/SplitPane";
import { StudiaProvider } from "../src/provider";

describe("shared step-control primitives across drag widgets (client)", () => {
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

  it("BentoGridCanvas: moves and resizes 1-column cards on desktop via clicks and Shift+Arrow", () => {
    type WidgetId = "note";
    const widgets: Record<WidgetId, BentoWidgetSpec<WidgetId>> = {
      note: {
        id: "note",
        label: "Note",
        allowMultiple: true,
        defaultW: 1,
        defaultH: 1,
        minW: 1,
        minH: 1,
        maxW: 3,
        maxH: 2,
      },
    };
    const [items, setItems] = createSignal<BentoGridItem<WidgetId>[]>([
      { instanceId: "n1", widgetId: "note", col: 0, row: 0, colSpan: 1, rowSpan: 1 },
    ]);

    const host = mount(() => {
      const editor = createBentoGridEditor({
        items,
        onCommit: setItems,
        widgets,
        cols: 3,
        initialEditMode: true,
      });
      return (
        <BentoGridCanvas editor={editor} renderWidget={(item) => <span>{item.instanceId}</span>} />
      );
    });

    // 1-column card exposes single-pointer move and resize buttons without role="presentation"
    const resizeGroup = host.querySelector("[data-edit-resize]");
    expect(resizeGroup).not.toBeNull();
    expect(resizeGroup?.getAttribute("role")).toBeNull();

    const moveRightBtn = host.querySelector<HTMLButtonElement>('button[aria-label="右移 Note"]');
    const growWidthBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="增加 Note 宽度"]',
    );
    const shrinkWidthBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="减小 Note 宽度"]',
    );
    const growHeightBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="增加 Note 高度"]',
    );

    expect(moveRightBtn).not.toBeNull();
    expect(growWidthBtn).not.toBeNull();
    expect(shrinkWidthBtn?.disabled).toBe(true);

    // Click move right
    moveRightBtn!.click();
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 1, row: 0, colSpan: 1, rowSpan: 1 });

    // Click grow width and grow height
    growWidthBtn!.click();
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 1, row: 0, colSpan: 2, rowSpan: 1 });
    expect(shrinkWidthBtn?.disabled).toBe(false);

    growHeightBtn!.click();
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 1, row: 0, colSpan: 2, rowSpan: 2 });

    // Keyboard Shift+ArrowLeft shrinks width, ArrowLeft nudges left
    const card = host.querySelector<HTMLDivElement>(".st-bento-cell");
    expect(card).not.toBeNull();
    card!.focus();
    card!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", shiftKey: true, bubbles: true }),
    );
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 1, row: 0, colSpan: 1, rowSpan: 2 });

    card!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 0, row: 0, colSpan: 1, rowSpan: 2 });

    const liveRegion = host.querySelector('[role="status"][aria-live="polite"]');
    expect(liveRegion?.textContent).toContain("Note");
  });

  it("SplitPane: steps pane layout via buttons and resets to resetLayout on Enter", async () => {
    const controller = createSplitPaneController();
    const onReset = vi.fn();

    const host = mount(() => (
      <SplitPane
        controller={controller}
        defaultLayout={[50, 50]}
        resetLayout={[40, 60]}
        step={5}
        onReset={onReset}
      >
        <SplitPanePanel id="left" minSize={20} maxSize={80}>
          Left
        </SplitPanePanel>
        <SplitPaneHandle aria-label="Resize panes" />
        <SplitPanePanel id="right" minSize={20} maxSize={80}>
          Right
        </SplitPanePanel>
      </SplitPane>
    ));

    await Promise.resolve();
    flush();

    const expandBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Expand left pane"]',
    );
    const shrinkBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Shrink left pane"]',
    );
    const resetBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Reset pane layout"]',
    );
    expect(expandBtn).not.toBeNull();
    expect(shrinkBtn).not.toBeNull();
    expect(resetBtn).not.toBeNull();

    expandBtn!.click();
    flush();
    expect(controller.getLayout()[0]).toBeCloseTo(55, 0);
    expect(controller.getLayout()[1]).toBeCloseTo(45, 0);

    shrinkBtn!.click();
    flush();
    expect(controller.getLayout()[0]).toBeCloseTo(50, 0);

    // Pressing Enter on the focused handle resets to resetLayout
    const handle = host.querySelector<HTMLDivElement>('[data-slot="resizable-handle"]');
    expect(handle).not.toBeNull();
    expect(handle?.getAttribute("role")).toBe("separator");
    expect(handle?.querySelector("button, [role='toolbar']")).toBeNull();
    handle!.focus();
    handle!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();

    expect(controller.getLayout()[0]).toBeCloseTo(40, 0);
    expect(controller.getLayout()[1]).toBeCloseTo(60, 0);
    expect(onReset).toHaveBeenCalledTimes(1);

    const liveRegion = host.querySelector('[role="status"][aria-live="polite"]');
    expect(liveRegion?.textContent).toContain("40% / 60%");
  });

  it("DocumentImageCropper: adjusts crop bounds via single-pointer step buttons without dragging handles", () => {
    const host = mount(() => (
      <Dialog open={false}>
        <DocumentImageCropper
          src="data:image/png;base64,iVBORw0KGgo="
          file={new Blob(["test"])}
          title="Crop test"
          onConfirm={() => {}}
          onSkipOriginal={() => {}}
          onCancel={() => {}}
        />
      </Dialog>
    ));

    // Simulate image loaded with natural dimensions so the cropper initializes crop state
    const img = host.querySelector<HTMLImageElement>("img");
    expect(img).not.toBeNull();
    Object.defineProperty(img!, "naturalWidth", { value: 400, configurable: true });
    Object.defineProperty(img!, "naturalHeight", { value: 300, configurable: true });
    img!.dispatchEvent(new Event("load"));
    flush();

    const decreaseWidthBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Decrease crop width"]',
    );
    const moveRightBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Move crop right"]',
    );
    expect(decreaseWidthBtn).not.toBeNull();
    expect(moveRightBtn).not.toBeNull();

    decreaseWidthBtn!.click();
    flush();
    const liveRegion = host.querySelector('[role="status"][aria-live="polite"]');
    expect(liveRegion?.textContent).toContain("Crop");

    const afterShrink = liveRegion?.textContent ?? "";
    moveRightBtn!.click();
    flush();
    expect(liveRegion?.textContent).not.toBe(afterShrink);
  });

  it("GraphCanvas: exposes role and aria-label on root, pans with arrow keys and single-pointer pad", () => {
    let api: GraphCanvasApi | undefined;

    const host = mount(() => (
      <GraphCanvas
        aria-label="Knowledge graph"
        onApiReady={(a) => {
          api = a;
        }}
      >
        <div data-graph-node="">Node A</div>
      </GraphCanvas>
    ));

    const root = host.querySelector<HTMLDivElement>(
      '[role="region"][aria-label="Knowledge graph"]',
    );
    expect(root).not.toBeNull();
    expect(root?.getAttribute("tabindex")).toBe("0");
    expect(api).toBeDefined();

    const pad = host.querySelector("[data-viewport-control]");
    expect(pad).not.toBeNull();

    // Arrow key pan on focused root
    root!.focus();
    root!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(api!.viewport.get().x).toBeLessThan(0);

    // Single-pointer button pan & zoom & reset
    const panUpBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Pan up"]');
    const zoomInBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Zoom in"]');
    const resetBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Reset view"]');
    expect(panUpBtn).not.toBeNull();
    expect(zoomInBtn).not.toBeNull();
    expect(resetBtn).not.toBeNull();

    panUpBtn!.click();
    flush();
    expect(api!.viewport.get().y).toBeGreaterThan(0);

    zoomInBtn!.click();
    flush();
    expect(api!.viewport.get().zoom).toBeGreaterThan(1);

    resetBtn!.click();
    flush();
    expect(api!.viewport.get()).toEqual({ x: 0, y: 0, zoom: 1 });

    // Optional showZoomControls={false} / showResetControl={false} omit zoom/reset while keeping pan
    const panOnlyHost = mount(() => (
      <GraphCanvas aria-label="Pan-only graph" showZoomControls={false} showResetControl={false}>
        <div data-graph-node="">Node B</div>
      </GraphCanvas>
    ));
    expect(panOnlyHost.querySelector('button[aria-label="Pan up"]')).not.toBeNull();
    expect(panOnlyHost.querySelector('button[aria-label="Zoom in"]')).toBeNull();
    expect(panOnlyHost.querySelector('button[aria-label="Zoom out"]')).toBeNull();
    expect(panOnlyHost.querySelector('button[aria-label="Reset view"]')).toBeNull();
  });

  it("ScratchpadSurface: exposes panBy, supports arrow-key panning on focused container, and renders pan/zoom pad", () => {
    let api: ScratchpadSurfaceApi | undefined;

    const host = mount(() => (
      <ScratchpadSurface
        strokes={[]}
        tool="pen"
        colorId="ink"
        strokeSize={2}
        apiRef={(next) => {
          api = next;
        }}
      />
    ));

    expect(api).toBeDefined();
    api!.panBy(30, -20);
    flush();
    expect(api!.getViewport().x).toBe(30);
    expect(api!.getViewport().y).toBe(-20);

    const container = host.querySelector<HTMLDivElement>(
      '[role="region"][aria-label="Scratchpad canvas"]',
    );
    expect(container).not.toBeNull();
    expect(container?.getAttribute("tabindex")).toBe("0");

    container!.focus();
    container!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(api!.getViewport().x).toBeGreaterThan(30);

    const panDownBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Pan down"]');
    const resetBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Reset viewport"]');
    expect(panDownBtn).not.toBeNull();
    expect(resetBtn).not.toBeNull();

    panDownBtn!.click();
    flush();
    expect(api!.getViewport().y).toBeLessThan(-20);

    resetBtn!.click();
    flush();
    expect(api!.getViewport()).toEqual({ x: 0, y: 0, zoom: 1 });

    // Optional showZoomControls={false} / showResetControl={false} omit zoom/reset while keeping pan
    const panOnlyHost = mount(() => (
      <ScratchpadSurface
        strokes={[]}
        tool="pen"
        colorId="ink"
        strokeSize={2}
        showZoomControls={false}
        showResetControl={false}
      />
    ));
    expect(panOnlyHost.querySelector('button[aria-label="Pan up"]')).not.toBeNull();
    expect(panOnlyHost.querySelector('button[aria-label="Zoom in"]')).toBeNull();
    expect(panOnlyHost.querySelector('button[aria-label="Zoom out"]')).toBeNull();
    expect(panOnlyHost.querySelector('button[aria-label="Reset viewport"]')).toBeNull();
  });

  it("IsometricHeatmap: orbits and pans 3D camera via buttons and Shift/Alt+Arrow without breaking cell navigation", () => {
    const days = [
      { id: "d1", date: "2026-01-01", count: 3 },
      { id: "d2", date: "2026-01-02", count: 5 },
      { id: "d3", date: "2026-01-03", count: 2 },
      { id: "d4", date: "2026-01-04", count: 4 },
    ];

    const host = mount(() => <IsometricHeatmap days={days} rows={2} />);

    const group = host.querySelector<SVGGElement>("svg > g");
    expect(group).not.toBeNull();
    const initialTransform = group!.getAttribute("transform");

    // Orbit via single-pointer button
    const orbitRightBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Orbit right"]');
    expect(orbitRightBtn).not.toBeNull();
    orbitRightBtn!.click();
    flush();
    const afterOrbit = group!.getAttribute("transform");
    expect(afterOrbit).not.toBe(initialTransform);

    // Switch to Pan mode and pan via single-pointer button
    const panModeBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Pan camera mode"]',
    );
    expect(panModeBtn).not.toBeNull();
    panModeBtn!.click();
    flush();

    const panRightBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Pan right"]');
    expect(panRightBtn).not.toBeNull();
    panRightBtn!.click();
    flush();
    const afterPan = group!.getAttribute("transform");
    expect(afterPan).not.toBe(afterOrbit);

    // Reset view restores initial camera
    const resetBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Reset view"]');
    expect(resetBtn).not.toBeNull();
    resetBtn!.click();
    flush();
    expect(group!.getAttribute("transform")).toBe(initialTransform);

    // Keyboard: Shift+Arrow orbits, Alt+Arrow pans, plain Arrow navigates day cells
    const cells = Array.from(host.querySelectorAll<SVGGElement>('svg g[role="button"]'));
    expect(cells.length).toBe(4);
    cells[0].focus();

    cells[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", shiftKey: true, bubbles: true }),
    );
    flush();
    const afterKeyOrbit = group!.getAttribute("transform");
    expect(afterKeyOrbit).not.toBe(initialTransform);

    cells[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true }),
    );
    flush();
    const afterKeyPan = group!.getAttribute("transform");
    expect(afterKeyPan).not.toBe(afterKeyOrbit);

    // Plain ArrowDown on cell[0] moves focus to another cell without changing camera
    cells[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(group!.getAttribute("transform")).toBe(afterKeyPan);
    expect(document.activeElement).not.toBe(cells[0]);
  });
});
