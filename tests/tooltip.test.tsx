import { createRoot } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createDelegatedTooltip,
  type SharedTooltipPayload,
} from "../src/components/Tooltip/Tooltip";

function makeFakeEl(opts?: { connected?: boolean; focusVisible?: boolean }) {
  return {
    isConnected: opts?.connected ?? true,
    matches: (selector: string) =>
      selector === ":focus-visible" ? Boolean(opts?.focusVisible) : false,
  } as unknown as HTMLElement;
}

function attachFakeController(delegated: ReturnType<typeof createDelegatedTooltip>) {
  let open = false;
  const openCalls: Array<{ anchor?: unknown; payload?: SharedTooltipPayload }> = [];
  let closeCalls = 0;

  const attachSymbol = Symbol.for("ui-sdk.controller.attach");
  const attach = (delegated.controller as unknown as Record<symbol, (api: unknown) => void>)[
    attachSymbol
  ];
  attach({
    isOpen: () => open,
    open: async (opts?: { anchor?: unknown; payload?: SharedTooltipPayload }) => {
      open = true;
      openCalls.push({ anchor: opts?.anchor, payload: opts?.payload });
      return { reason: "imperative", source: "programmatic" };
    },
    close: () => {
      open = false;
      closeCalls += 1;
      return true;
    },
  });

  return {
    isOpen: () => open,
    openCalls,
    getCloseCalls: () => closeCalls,
  };
}

describe("createDelegatedTooltip", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("opens on pointer hover after openDelay and keeps open while pointer hovers tooltip content", () => {
    const delegated = createDelegatedTooltip({ openDelay: 450, closeDelay: 120 });
    const fake = attachFakeController(delegated);
    const el = makeFakeEl();

    delegated.openFromPointer(el, { label: "Chapter 1" }, { pointerType: "mouse" });
    vi.advanceTimersByTime(449);
    expect(fake.openCalls).toHaveLength(0);

    vi.advanceTimersByTime(1);
    expect(fake.openCalls).toHaveLength(1);
    expect(fake.openCalls[0]).toEqual({ anchor: el, payload: { label: "Chapter 1" } });

    // Leaving trigger starts closeDelay, entering tooltip content cancels close.
    delegated.scheduleClose("mouse");
    vi.advanceTimersByTime(80);
    delegated.tooltipProps.onContentPointerEnter?.({ pointerType: "mouse" } as PointerEvent);
    vi.advanceTimersByTime(200);
    expect(fake.isOpen()).toBe(true);
    expect(fake.getCloseCalls()).toBe(0);

    // Leaving tooltip content schedules close and closes after closeDelay.
    delegated.tooltipProps.onContentPointerLeave?.({ pointerType: "mouse" } as PointerEvent);
    vi.advanceTimersByTime(119);
    expect(fake.isOpen()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(fake.isOpen()).toBe(false);
    expect(fake.getCloseCalls()).toBe(1);
  });

  it("ignores touch pointer events for open, scheduleClose, and content hover handlers", () => {
    const delegated = createDelegatedTooltip({ openDelay: 200, closeDelay: 100 });
    const fake = attachFakeController(delegated);
    const el = makeFakeEl();

    delegated.openFromPointer(el, { label: "Touch item" }, { pointerType: "touch" });
    vi.advanceTimersByTime(500);
    expect(fake.openCalls).toHaveLength(0);

    // Open with mouse, then verify touch scheduleClose / content enter/leave are ignored.
    delegated.openFromPointer(el, { label: "Mouse item" }, { pointerType: "mouse" });
    vi.advanceTimersByTime(200);
    expect(fake.isOpen()).toBe(true);

    delegated.scheduleClose("touch");
    vi.advanceTimersByTime(500);
    expect(fake.isOpen()).toBe(true);

    delegated.tooltipProps.onContentPointerEnter?.({ pointerType: "touch" } as PointerEvent);
    delegated.scheduleClose("mouse");
    vi.advanceTimersByTime(100);
    expect(fake.isOpen()).toBe(false);
  });

  it("opens immediately only on keyboard focus and clears on non-keyboard click/tap focus", () => {
    const delegated = createDelegatedTooltip({
      openDelay: 450,
      closeDelay: 120,
      isKeyboardFocus: (el) => el.matches(":focus-visible"),
    });
    const fake = attachFakeController(delegated);
    const mouseEl = makeFakeEl({ focusVisible: false });
    const keyEl = makeFakeEl({ focusVisible: true });

    // Mouse/touch focus must NOT pin a focus tooltip.
    delegated.openFromFocus(mouseEl, { label: "Clicked" });
    expect(fake.openCalls).toHaveLength(0);
    expect(fake.getCloseCalls()).toBe(1);

    // Keyboard focus opens immediately and survives pointer leave.
    delegated.openFromFocus(keyEl, { label: "Focused" });
    expect(fake.openCalls).toHaveLength(1);
    expect(fake.openCalls[0]).toEqual({ anchor: keyEl, payload: { label: "Focused" } });
    delegated.scheduleClose("mouse");
    vi.advanceTimersByTime(500);
    expect(fake.isOpen()).toBe(true);

    // Subsequent non-keyboard focus clears the prior focus tooltip.
    delegated.openFromFocus(mouseEl, { label: "Clicked again" });
    expect(fake.isOpen()).toBe(false);
  });

  it("resets internal state on onOpenChange(false) so subsequent hover opens cleanly", () => {
    const delegated = createDelegatedTooltip({ openDelay: 200, closeDelay: 100 });
    const fake = attachFakeController(delegated);
    const el = makeFakeEl({ focusVisible: true });

    delegated.openFromFocus(el, { label: "Item" });
    expect(fake.openCalls).toHaveLength(1);

    // Simulate Escape closing the tooltip through @ui-sdk/solid Tooltip onOpenChange.
    delegated.controller.close();
    delegated.tooltipProps.onOpenChange?.(false, {
      reason: "escape-key",
      event: undefined,
      cancel: () => {},
    } as Parameters<NonNullable<typeof delegated.tooltipProps.onOpenChange>>[1]);

    // Pointer hover on the same element must now be allowed to re-open (not stuck in source="focus").
    delegated.openFromPointer(el, { label: "Item" }, { pointerType: "mouse" });
    vi.advanceTimersByTime(200);
    expect(fake.openCalls).toHaveLength(2);
  });

  it("cancels pending timers and closes controller on clear() and owner dispose()", () => {
    let fake!: ReturnType<typeof attachFakeController>;
    let delegated!: ReturnType<typeof createDelegatedTooltip>;
    const el = makeFakeEl();

    const dispose = createRoot((d) => {
      delegated = createDelegatedTooltip({ openDelay: 300, closeDelay: 100 });
      fake = attachFakeController(delegated);
      delegated.openFromPointer(el, { label: "Pending" }, { pointerType: "mouse" });
      return d;
    });

    // clear() cancels pending open timer before firing.
    delegated.clear();
    vi.advanceTimersByTime(400);
    expect(fake.openCalls).toHaveLength(0);
    expect(fake.getCloseCalls()).toBe(1);

    // Re-schedule then dispose root.
    delegated.openFromPointer(el, { label: "Pending 2" }, { pointerType: "mouse" });
    dispose();
    vi.advanceTimersByTime(400);
    expect(fake.openCalls).toHaveLength(0);
    expect(fake.getCloseCalls()).toBe(2);
  });
});
