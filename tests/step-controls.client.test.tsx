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

  it("BentoGridCanvas: omits floating move steppers while keeping preset size buttons and keyboard move/size", () => {
    type WidgetId = "note";
    const widgets: Record<WidgetId, BentoWidgetSpec<WidgetId>> = {
      note: {
        id: "note",
        label: "Note",
        allowMultiple: true,
        defaultSize: "compact",
        sizes: ["compact", "wide", "tall", "large"],
      },
    };
    const [items, setItems] = createSignal<BentoGridItem<WidgetId>[]>([
      { instanceId: "n1", widgetId: "note", col: 0, row: 0, size: "compact" },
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

    // Floating move steppers are omitted; multi-size card still exposes preset buttons in a semantic group.
    expect(host.querySelector(".st-step-pair")).toBeNull();
    expect(host.querySelector('[role="toolbar"]')).toBeNull();
    expect(host.querySelector("[data-edit-move]")).toBeNull();

    const sizeGroup = host.querySelector("[data-edit-size]");
    expect(sizeGroup).not.toBeNull();
    expect(sizeGroup?.getAttribute("role")).toBe("group");

    const wideBtn = host.querySelector<HTMLButtonElement>('button[data-size-option="wide"]');
    const largeBtn = host.querySelector<HTMLButtonElement>('button[data-size-option="large"]');

    expect(wideBtn).not.toBeNull();
    expect(largeBtn).not.toBeNull();

    // Keyboard ArrowRight nudges right
    const card = host.querySelector<HTMLDivElement>(".st-bento-cell");
    expect(card).not.toBeNull();
    card!.focus();
    card!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 1, row: 0, size: "compact" });

    // Click preset wide and large
    wideBtn!.click();
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 1, row: 0, size: "wide" });

    largeBtn!.click();
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 1, row: 0, size: "large" });

    // Keyboard Shift+ArrowLeft cycles large -> tall, Shift+ArrowRight cycles tall -> large, ArrowLeft nudges left
    card!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", shiftKey: true, bubbles: true }),
    );
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 1, row: 0, size: "tall" });

    card!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", shiftKey: true, bubbles: true }),
    );
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 1, row: 0, size: "large" });

    card!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(untrack(items)[0]).toMatchObject({ col: 0, row: 0, size: "large" });

    const liveRegion = host.querySelector('[role="status"][aria-live="polite"]');
    expect(liveRegion?.textContent).toContain("Note");
  });

  it("SplitPane: omits floating stepper buttons and resets to resetLayout on Enter", async () => {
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

    expect(host.querySelector(".st-step-pair")).toBeNull();
    expect(host.querySelector('[role="toolbar"]')).toBeNull();

    // Pressing Enter on the focused handle resets to resetLayout
    const handle = host.querySelector<HTMLDivElement>('[data-slot="resizable-handle"]');
    expect(handle).not.toBeNull();
    expect(handle?.getAttribute("role")).toBe("separator");
    handle!.focus();
    handle!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();

    expect(controller.getLayout()[0]).toBeCloseTo(40, 0);
    expect(controller.getLayout()[1]).toBeCloseTo(60, 0);
    expect(onReset).toHaveBeenCalledTimes(1);

    const liveRegion = host.querySelector('[role="status"][aria-live="polite"]');
    expect(liveRegion?.textContent).toContain("40% / 60%");
  });

  it("IsometricHeatmap: orbits, pans, zooms, and resets via keyboard without a redundant toolbar", () => {
    const days = [
      { id: "d1", date: "2026-01-01", count: 3 },
      { id: "d2", date: "2026-01-02", count: 5 },
      { id: "d3", date: "2026-01-03", count: 2 },
      { id: "d4", date: "2026-01-04", count: 4 },
    ];

    const host = mount(() => <IsometricHeatmap days={days} rows={2} />);
    expect(host.querySelector('[role="toolbar"]')).toBeNull();

    const group = host.querySelector<SVGGElement>("svg > g");
    expect(group).not.toBeNull();
    const initialTransform = group!.getAttribute("transform");

    // Keyboard: Shift+Arrow orbits, Alt+Arrow pans, + zooms, 0 resets, plain Arrow navigates day cells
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

    cells[0].dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));
    flush();
    const afterZoom = group!.getAttribute("transform");
    expect(afterZoom).not.toBe(afterKeyPan);

    // Reset view restores initial camera
    cells[0].dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true }));
    flush();
    expect(group!.getAttribute("transform")).toBe(initialTransform);

    // Plain ArrowDown on cell[0] moves focus to another cell without changing camera
    cells[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(group!.getAttribute("transform")).toBe(initialTransform);
    expect(document.activeElement).not.toBe(cells[0]);
  });
});
