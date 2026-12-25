import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityHeatmapCard, TrendCard } from "../src/cards";
import { InlineEditableText, StudiaProvider, TruncatedTextTooltip } from "../src/index";

const cleanups: Array<() => void> = [];

function mount(ui: () => ReturnType<typeof StudiaProvider>) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const dispose = render(() => <StudiaProvider>{ui()}</StudiaProvider>, host);
  cleanups.push(() => {
    dispose();
    host.remove();
  });
  return host;
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
});

describe("shared primitive keyboard & ARIA hardening", () => {
  it("TruncatedTextTooltip sets tabindex=0 only when overflowing, opens on focus, and dismisses on Escape", async () => {
    let overflowWidth = 240;
    const resizeCallbacks: Array<() => void> = [];
    const OriginalResizeObserver = globalThis.ResizeObserver;

    class MockResizeObserver {
      private cb: () => void;
      constructor(cb: () => void) {
        this.cb = cb;
      }
      observe() {
        resizeCallbacks.push(this.cb);
      }
      disconnect() {}
    }

    vi.stubGlobal("ResizeObserver", MockResizeObserver as unknown as typeof ResizeObserver);

    try {
      const [label, setLabel] = createSignal("Very long truncated heading text");
      const host = mount(() => (
        <div>
          <TruncatedTextTooltip as="h1" label={label()} class="truncate" />
          <TruncatedTextTooltip as="span" label="Short" class="truncate" />
        </div>
      ));

      const heading = host.querySelector<HTMLElement>("h1")!;
      const shortSpan = host.querySelector<HTMLElement>("span")!;

      Object.defineProperty(heading, "clientWidth", { configurable: true, get: () => 120 });
      Object.defineProperty(heading, "scrollWidth", {
        configurable: true,
        get: () => overflowWidth,
      });
      Object.defineProperty(shortSpan, "clientWidth", { configurable: true, get: () => 120 });
      Object.defineProperty(shortSpan, "scrollWidth", { configurable: true, get: () => 60 });

      for (const cb of resizeCallbacks) cb();
      flush();

      expect(heading.getAttribute("tabindex")).toBe("0");
      expect(shortSpan.getAttribute("tabindex")).toBeNull();

      // Focusing truncated trigger via keyboard opens the tooltip; Escape dismisses it without moving focus.
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
      heading.focus();
      heading.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
      flush();
      await Promise.resolve();

      const tooltip = document.querySelector<HTMLElement>('[role="tooltip"]');
      expect(tooltip).not.toBeNull();
      expect(tooltip?.textContent).toContain("Very long truncated heading text");
      expect(tooltip?.getAttribute("data-open")).toBe("");

      heading.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      flush();
      await Promise.resolve();
      expect(tooltip?.getAttribute("data-open")).toBeNull();
      expect(document.activeElement).toBe(heading);

      // When text no longer overflows, tabindex="0" is removed.
      overflowWidth = 100;
      setLabel("Fits");
      for (const cb of resizeCallbacks) cb();
      flush();
      expect(heading.getAttribute("tabindex")).toBeNull();
    } finally {
      vi.stubGlobal("ResizeObserver", OriginalResizeObserver);
    }
  });

  it("TruncatedTextTooltip mounts child components only once and re-measures on child DOM mutations", async () => {
    let mountCount = 0;
    let overflowWidth = 240;

    function ChildLabel(props: { text: string }) {
      mountCount += 1;
      return <span data-child-label="">{props.text}</span>;
    }

    const [label, setLabel] = createSignal("Initial very long truncated label");
    const [childText, setChildText] = createSignal("Initial very long truncated label");

    const host = mount(() => (
      <TruncatedTextTooltip as="div" label={label()} class="truncate">
        <ChildLabel text={childText()} />
      </TruncatedTextTooltip>
    ));
    flush();

    expect(mountCount).toBe(1);

    const trigger = host.querySelector<HTMLElement>("div.truncate")!;
    Object.defineProperty(trigger, "clientWidth", { configurable: true, get: () => 120 });
    Object.defineProperty(trigger, "scrollWidth", {
      configurable: true,
      get: () => overflowWidth,
    });

    // Updating label triggers the effect without remounting ChildLabel.
    setLabel("Updated very long truncated label");
    flush();
    expect(mountCount).toBe(1);
    expect(trigger.getAttribute("tabindex")).toBe("0");

    // Mutating child DOM text triggers MutationObserver to re-measure overflow without remounting.
    overflowWidth = 80;
    setChildText("Short");
    flush();
    await Promise.resolve();
    flush();
    expect(mountCount).toBe(1);
    expect(trigger.getAttribute("tabindex")).toBeNull();
  });

  it("InlineEditableText exposes role=button in default mode and starts editing on Enter, Space, and F2", () => {
    const onCommit = vi.fn();
    const host = mount(() => (
      <div>
        <InlineEditableText id="ed-default" value="Calculus" onCommit={onCommit} />
        <InlineEditableText
          id="ed-manual"
          trigger="manual"
          value="Manual Label"
          onCommit={onCommit}
        />
      </div>
    ));
    flush();

    const defaultDisplay = host.querySelector<HTMLElement>('[role="button"]')!;
    expect(defaultDisplay).not.toBeNull();
    expect(defaultDisplay.getAttribute("aria-label")).toBe("Calculus");
    expect(defaultDisplay.getAttribute("tabindex")).toBe("0");

    // Manual trigger has no button role or tabindex and ignores Enter/Space/F2.
    const manualSpan = Array.from(host.querySelectorAll("span")).find(
      (el) => el.textContent === "Manual Label",
    )!;
    expect(manualSpan.getAttribute("role")).toBeNull();
    expect(manualSpan.getAttribute("tabindex")).toBeNull();
    manualSpan.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(host.querySelector("input")).toBeNull();

    // Activate edit mode via Enter, Space, and F2, cancelling with Escape between each.
    for (const key of ["Enter", " ", "F2"] as const) {
      const display = host.querySelector<HTMLElement>('[role="button"]')!;
      display.focus();
      const ev = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      display.dispatchEvent(ev);
      flush();

      expect(ev.defaultPrevented).toBe(true);
      const input = host.querySelector<HTMLInputElement>("input");
      expect(input).not.toBeNull();
      expect(document.activeElement).toBe(input);

      input!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      flush();
      expect(host.querySelector("input")).toBeNull();
    }
  });

  it("ActivityHeatmapCard nests every gridcell inside a row under grid and preserves arrow-key roving focus", () => {
    const host = mount(() => (
      <ActivityHeatmapCard
        title="Study activity"
        rows={2}
        days={[
          { date: "12-01", count: 1 },
          { date: "12-02", count: 4 },
          { date: "12-03", count: 8 },
          { date: "12-04", count: 12 },
        ]}
      />
    ));
    flush();

    const grid = host.querySelector<HTMLElement>('[role="grid"]')!;
    expect(grid).not.toBeNull();

    const rows = Array.from(grid.querySelectorAll<HTMLElement>('[role="row"]'));
    expect(rows).toHaveLength(2);

    const cells = Array.from(grid.querySelectorAll<HTMLButtonElement>('[role="gridcell"]'));
    expect(cells).toHaveLength(4);
    for (const cell of cells) {
      expect(cell.parentElement?.getAttribute("role")).toBe("row");
      expect(cell.parentElement?.parentElement).toBe(grid);
    }

    // Roving focus across columns and rows.
    const cell00 = cells[0]!;
    cell00.focus();
    expect(document.activeElement).toBe(cell00);

    cell00.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(document.activeElement).toBe(cells[1]);

    cells[1]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(document.activeElement).toBe(cells[3]);
  });

  it("TrendCard supports keyboard point inspection for line and bar charts without nested-interactive conflicts", () => {
    const onCardClick = vi.fn();
    const onSectionKeyDown = vi.fn();
    const points = [
      { label: "12-18", value: 10 },
      { label: "12-19", value: 22 },
      { label: "12-20", value: 35 },
    ];

    const host = mount(() => (
      <div>
        <TrendCard
          kind="bar"
          title="Bar Trend"
          value={35}
          points={points}
          onCardClick={onCardClick}
          onKeyDown={onSectionKeyDown}
          cardClickAriaLabel="Open bar settings"
          formatPointValue={(pt) => `${pt.label}: ${pt.value} Qs`}
        />
        <TrendCard
          kind="line"
          title="Line Trend"
          value={35}
          points={points}
          formatPointValue={(pt) => `${pt.label}: ${pt.value}%`}
        />
      </div>
    ));
    flush();

    const cards = Array.from(host.querySelectorAll<HTMLElement>('[data-slot="trend-card"]'));
    const barCard = cards[0]!;
    const lineCard = cards[1]!;

    // Interactive TrendCard uses a dedicated header button instead of role="button" on section.
    expect(barCard.getAttribute("role")).toBeNull();
    expect(barCard.getAttribute("tabindex")).toBeNull();
    const triggerBtn = barCard.querySelector<HTMLButtonElement>("button.st-card-click-trigger")!;
    expect(triggerBtn).not.toBeNull();
    expect(triggerBtn.getAttribute("aria-label")).toBe("Open bar settings");

    const barViewport = barCard.querySelector<HTMLElement>('[data-slot="trend-chart-viewport"]')!;
    expect(barViewport.getAttribute("tabindex")).toBe("0");
    expect(barViewport.closest('[role="button"]')).toBeNull();

    const barLive = barViewport.querySelector<HTMLElement>('[aria-live="polite"]')!;
    const bars = Array.from(barViewport.querySelectorAll<SVGRectElement>(".st-trend-bar"));
    expect(bars).toHaveLength(3);

    // Focus selects last point; ArrowLeft, Home, End, ArrowRight move active bar and update live summary.
    barViewport.focus();
    barViewport.dispatchEvent(new FocusEvent("focus"));
    flush();
    expect(bars[2]?.getAttribute("data-active")).toBe("true");
    expect(barLive.textContent).toBe("12-20: 35 Qs");

    barViewport.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(bars[1]?.getAttribute("data-active")).toBe("true");
    expect(barLive.textContent).toBe("12-19: 22 Qs");

    barViewport.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    flush();
    expect(bars[0]?.getAttribute("data-active")).toBe("true");
    expect(barLive.textContent).toBe("12-18: 10 Qs");

    barViewport.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    flush();
    expect(bars[2]?.getAttribute("data-active")).toBe("true");
    expect(barLive.textContent).toBe("12-20: 35 Qs");

    // Keyboard chart navigation never triggers onCardClick.
    expect(onCardClick).not.toHaveBeenCalled();

    // Caller onKeyDown is forwarded directly to <section> without spurious card activation.
    barCard.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(onSectionKeyDown).toHaveBeenCalledTimes(1);
    expect(onCardClick).not.toHaveBeenCalled();

    // Clicking the title trigger activates onCardClick once.
    triggerBtn.click();
    expect(onCardClick).toHaveBeenCalledTimes(1);

    // Line chart supports the same keyboard navigation and moves the active dot.
    const lineViewport = lineCard.querySelector<HTMLElement>('[data-slot="trend-chart-viewport"]')!;
    const lineLive = lineViewport.querySelector<HTMLElement>('[aria-live="polite"]')!;
    lineViewport.focus();
    lineViewport.dispatchEvent(new FocusEvent("focus"));
    flush();
    const dot = lineViewport.querySelector<SVGCircleElement>(".st-trend-dot")!;
    const endCx = dot.getAttribute("cx");
    expect(lineLive.textContent).toBe("12-20: 35%");

    lineViewport.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    flush();
    expect(lineLive.textContent).toBe("12-18: 10%");
    expect(dot.getAttribute("cx")).not.toBe(endCx);

    lineViewport.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(lineLive.textContent).toBe("12-19: 22%");
  });
});
