import { createRoot } from "solid-js";
import { describe, expect, it } from "vitest";
import {
  clearOptionLayoutCache,
  createAdaptiveOptionColumns,
  createOptionEliminateGesture,
  setCachedOptionMinTwoColWidth,
} from "../src/study";

describe("createOptionEliminateGesture", () => {
  it("handles mouse/touch long-press, move cancel, click suppression, right-click, and restore-on-click", () => {
    let clock = 1000;
    let nextTimerId = 1;
    const timers = new Map<number, { fn: () => void; due: number }>();
    const listeners = new Map<string, Set<() => void>>();
    const windowTarget = {
      addEventListener: (type: string, fn: EventListenerOrEventListenerObject) => {
        const set = listeners.get(type) ?? new Set<() => void>();
        set.add(fn as () => void);
        listeners.set(type, set);
      },
      removeEventListener: (type: string, fn: EventListenerOrEventListenerObject) => {
        listeners.get(type)?.delete(fn as () => void);
      },
    };
    const dispatchRelease = (type: string) => {
      const handlers = [...(listeners.get(type) ?? [])];
      listeners.delete(type);
      for (const h of handlers) h();
    };
    const advance = (ms: number) => {
      clock += ms;
      for (const [id, entry] of Array.from(timers.entries())) {
        if (entry.due <= clock) {
          timers.delete(id);
          entry.fn();
        }
      }
    };

    let canElim = true;
    const eliminated = new Set<string>();
    const toggles: string[] = [];
    let vibrateCount = 0;

    const gesture = createOptionEliminateGesture({
      canEliminate: () => canElim,
      isEliminated: (id) => eliminated.has(id),
      onToggle: (id) => {
        toggles.push(id);
        if (eliminated.has(id)) eliminated.delete(id);
        else eliminated.add(id);
      },
      now: () => clock,
      setTimer: (fn, ms) => {
        const id = nextTimerId++;
        timers.set(id, { fn, due: clock + ms });
        return id as unknown as ReturnType<typeof setTimeout>;
      },
      clearTimer: (id) => {
        timers.delete(id as unknown as number);
      },
      onVibrate: () => {
        vibrateCount += 1;
      },
      windowTarget,
    });

    const aHandlers = gesture.getItemProps("A");
    const bHandlers = gesture.getItemProps("B");

    // Touch long-press eliminates A, vibrates, suppresses trailing click and contextmenu.
    aHandlers.onPointerDown({
      pointerId: 1,
      pointerType: "touch",
      button: 0,
      isPrimary: true,
      clientX: 10,
      clientY: 10,
    });
    advance(400);
    expect(toggles).toEqual(["A"]);
    expect(vibrateCount).toBe(1);
    let ctxPrevented = false;
    aHandlers.onContextMenu({ preventDefault: () => (ctxPrevented = true) });
    expect(ctxPrevented).toBe(true);
    expect(toggles).toEqual(["A"]);

    let clickPrevented = false;
    aHandlers.onClick({ preventDefault: () => (clickPrevented = true) });
    expect(clickPrevented).toBe(true);
    expect(toggles).toEqual(["A"]);

    // Move beyond tolerance cancels pending long-press.
    bHandlers.onPointerDown({
      pointerId: 2,
      pointerType: "mouse",
      button: 0,
      isPrimary: true,
      clientX: 20,
      clientY: 20,
    });
    bHandlers.onPointerMove({
      pointerId: 2,
      pointerType: "mouse",
      button: 0,
      isPrimary: true,
      clientX: 40,
      clientY: 20,
    });
    advance(500);
    expect(toggles).toEqual(["A"]);

    // Right-click with mouse toggles B after touch guard expires.
    advance(1100);
    let rightClickPrevented = false;
    bHandlers.onContextMenu({
      pointerType: "mouse",
      preventDefault: () => (rightClickPrevented = true),
    });
    expect(rightClickPrevented).toBe(true);
    expect(toggles).toEqual(["A", "B"]);

    // Clicking an eliminated option restores it and prevents selection.
    let restorePrevented = false;
    aHandlers.onClick({ preventDefault: () => (restorePrevented = true) });
    expect(restorePrevented).toBe(true);
    expect(eliminated.has("A")).toBe(false);

    // Long-press release cleanup clears suppression after window timer.
    aHandlers.onPointerDown({
      pointerId: 3,
      pointerType: "mouse",
      button: 0,
      isPrimary: true,
      clientX: 10,
      clientY: 10,
    });
    advance(400);
    dispatchRelease("pointerup");
    advance(450);
    // Once suppression timer cleared, click restores normally.
    let afterExpiryPrevented = false;
    aHandlers.onClick({ preventDefault: () => (afterExpiryPrevented = true) });
    expect(afterExpiryPrevented).toBe(true);
    expect(eliminated.has("A")).toBe(false);

    // Disabled state ignores interactions.
    canElim = false;
    const countBefore = toggles.length;
    aHandlers.onPointerDown({
      pointerId: 4,
      pointerType: "mouse",
      button: 0,
      isPrimary: true,
      clientX: 0,
      clientY: 0,
    });
    advance(500);
    aHandlers.onContextMenu({ pointerType: "mouse", preventDefault: () => {} });
    expect(toggles.length).toBe(countBefore);

    gesture.cancel();
  });
});

describe("createAdaptiveOptionColumns", () => {
  it("resolves columns from memory cache, external cache fallback, and resets when disabled", () => {
    clearOptionLayoutCache();
    setCachedOptionMinTwoColWidth("mem-key", 500);

    const fakeEl = {
      getBoundingClientRect: () => ({ width: 600 }),
    } as unknown as HTMLElement;

    createRoot((dispose) => {
      const mem = createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => fakeEl,
        cacheKey: () => "mem-key",
        readExternalCache: (key) => (key === "ext-key" ? 700 : undefined),
      });
      expect(mem.minTwoColWidth()).toBe(500);
      expect(mem.columns()).toBe(1);

      const ext = createAdaptiveOptionColumns({
        enabled: () => true,
        container: () => fakeEl,
        cacheKey: () => "ext-key",
        readExternalCache: (key) => (key === "ext-key" ? 700 : undefined),
      });
      expect(ext.minTwoColWidth()).toBe(700);
      expect(ext.columns()).toBe(1);

      const off = createAdaptiveOptionColumns({
        enabled: () => false,
        container: () => fakeEl,
        cacheKey: () => "mem-key",
      });
      expect(off.containerWidth()).toBe(0);
      expect(off.minTwoColWidth()).toBe(null);
      expect(off.columns()).toBe(1);

      dispose();
    });

    clearOptionLayoutCache();
  });
});
