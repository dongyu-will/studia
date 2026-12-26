import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createPomodoroTimer,
  PomodoroCard,
  PomodoroHeaderControl,
  PomodoroSidebarBar,
  type PomodoroController,
  type PomodoroPhaseCompleteEvent,
} from "../src/cards/index";
import { StudiaProvider } from "../src/index";

describe("createPomodoroTimer client reactivity", () => {
  it("tracks wall-clock progress, pause/resume, phase completion, and sound toggle", () => {
    let clockMs = 10_000;
    const completed: PomodoroPhaseCompleteEvent[] = [];
    const chimes: string[] = [];

    const timer = createPomodoroTimer({
      presets: [
        { id: "short", label: "5s", focusMinutes: 0, breakMinutes: 0, focusSec: 5, breakSec: 3 },
        { id: "classic", label: "25/5", focusMinutes: 25, breakMinutes: 5 },
      ],
      initialPresetId: "short",
      tickMs: 1000,
      now: () => clockMs,
      playSound: (phase) => chimes.push(phase),
      onPhaseComplete: (ev) => completed.push(ev),
    });

    try {
      expect(timer.phase()).toBe("focus");
      expect(timer.status()).toBe("idle");
      expect(timer.remainingSec()).toBe(5);
      expect(timer.progress()).toBe(0);

      timer.start();
      flush();
      expect(timer.status()).toBe("running");

      clockMs += 2000;
      timer.sync();
      flush();
      expect(timer.remainingSec()).toBe(3);
      expect(timer.progress()).toBeCloseTo(0.4, 5);

      timer.pause();
      flush();
      expect(timer.status()).toBe("paused");

      // Wall clock advances while paused; remaining time stays frozen.
      clockMs += 5000;
      timer.sync();
      flush();
      expect(timer.remainingSec()).toBe(3);

      // Resume and finish focus phase.
      timer.start();
      flush();
      clockMs += 3100;
      timer.sync();
      flush();

      expect(timer.completedCount()).toBe(1);
      expect(timer.phase()).toBe("break");
      expect(timer.status()).toBe("idle");
      expect(timer.remainingSec()).toBe(3);
      expect(chimes).toEqual(["focus"]);
      expect(completed).toEqual([
        { completedPhase: "focus", nextPhase: "break", completedCount: 1 },
      ]);

      // Mute sound and complete break phase without chime.
      timer.setSoundEnabled(false);
      timer.start();
      flush();
      clockMs += 3500;
      timer.sync();
      flush();

      expect(timer.phase()).toBe("focus");
      expect(timer.completedCount()).toBe(1);
      expect(chimes).toEqual(["focus"]);

      // Switching preset resets duration cleanly.
      timer.selectPreset("classic");
      flush();
      expect(timer.remainingSec()).toBe(1500);
      expect(timer.status()).toBe("idle");

      // Custom duration sets activePresetId to "custom" and updates both phases.
      timer.setCustomDuration(30, 8);
      flush();
      expect(timer.activePresetId()).toBe("custom");
      expect(timer.activePreset().label).toBe("30/8");
      expect(timer.remainingSec()).toBe(1800);
      timer.setPhase("break");
      flush();
      expect(timer.remainingSec()).toBe(480);
    } finally {
      timer.dispose();
    }
  });

  it("auto-starts break phase when autoStartBreak is enabled", () => {
    let clockMs = 0;
    const timer = createPomodoroTimer({
      presets: [
        { id: "short", label: "5s", focusMinutes: 0, breakMinutes: 0, focusSec: 5, breakSec: 3 },
      ],
      initialPresetId: "short",
      tickMs: 1000,
      now: () => clockMs,
      playSound: () => {},
    });

    try {
      timer.setAutoStartBreak(true);
      flush();
      expect(timer.autoStartBreak()).toBe(true);

      timer.start();
      flush();
      clockMs += 5100;
      timer.sync();
      flush();

      expect(timer.phase()).toBe("break");
      expect(timer.status()).toBe("running");
      expect(timer.remainingSec()).toBe(3);

      // Synchronous chained transitions (without flush in between) read up-to-date state.
      timer.setPhase("focus");
      timer.selectPreset("short");
      timer.start();
      flush();
      expect(timer.phase()).toBe("focus");
      expect(timer.status()).toBe("running");
      expect(timer.remainingSec()).toBe(5);
    } finally {
      timer.dispose();
    }
  });

  it("updates PomodoroSidebarBar and PomodoroHeaderControl reset visibility across states", () => {
    const timer = createPomodoroTimer({ tickMs: 1000, playSound: () => {} });
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider>
          <div data-testid="bar">
            <PomodoroSidebarBar controller={timer} />
          </div>
          <div data-testid="header">
            <PomodoroHeaderControl controller={timer} />
          </div>
        </StudiaProvider>
      ),
      host,
    );

    try {
      const bar = host.querySelector('[data-testid="bar"]')!;
      const header = host.querySelector('[data-testid="header"]')!;

      // Running hides the reset button in both expanded bar and header control.
      timer.start();
      flush();
      expect(bar.innerHTML).toContain('role="timer"');
      expect(bar.innerHTML).not.toContain('aria-label="重置番茄钟"');
      expect(header.innerHTML).toContain('role="timer"');
      expect(header.innerHTML).not.toContain('aria-label="重置番茄钟"');

      // Paused shows reset button in both controls.
      timer.pause();
      flush();
      expect(bar.innerHTML).toContain('aria-label="重置番茄钟"');
      expect(header.innerHTML).toContain('aria-label="重置番茄钟"');
    } finally {
      dispose();
      timer.dispose();
      host.remove();
    }
  });
});

describe("PomodoroCard internal controller lifecycle (client)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("disposes the internal timer when switching to an external controller and re-initializes if switched back", () => {
    const activeIntervals = new Set<unknown>();
    const activeVisibilityListeners = new Set<EventListenerOrEventListenerObject>();

    const origSetInterval = globalThis.setInterval;
    const origClearInterval = globalThis.clearInterval;
    const origDocAdd = document.addEventListener.bind(document);
    const origDocRemove = document.removeEventListener.bind(document);

    vi.spyOn(globalThis, "setInterval").mockImplementation(((
      fn: TimerHandler,
      ms?: number,
      ...args: unknown[]
    ) => {
      const id = origSetInterval(fn, ms, ...args);
      activeIntervals.add(id);
      return id;
    }) as typeof setInterval);

    vi.spyOn(globalThis, "clearInterval").mockImplementation(((
      id: ReturnType<typeof setInterval> | undefined,
    ) => {
      if (id !== undefined) {
        activeIntervals.delete(id);
      }
      return origClearInterval(id);
    }) as typeof clearInterval);

    vi.spyOn(document, "addEventListener").mockImplementation(
      (
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
      ) => {
        if (type === "visibilitychange") {
          activeVisibilityListeners.add(listener);
        }
        return origDocAdd(type, listener, options);
      },
    );

    vi.spyOn(document, "removeEventListener").mockImplementation(
      (
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
      ) => {
        if (type === "visibilitychange") {
          activeVisibilityListeners.delete(listener);
        }
        return origDocRemove(type, listener, options);
      },
    );

    const [externalCtrl, setExternalCtrl] = createSignal<PomodoroController | undefined>(undefined);
    const host = document.createElement("div");
    document.body.appendChild(host);

    const dispose = render(
      () => (
        <StudiaProvider>
          <PomodoroCard controller={externalCtrl()} />
        </StudiaProvider>
      ),
      host,
    );

    const external = createPomodoroTimer({ tickMs: 1000, playSound: () => {} });
    try {
      flush();
      const card = host.querySelector<HTMLElement>('[data-slot="pomodoro-card"]')!;
      const startBtn = card.querySelector<HTMLButtonElement>("button")!;
      expect(card.getAttribute("data-status")).toBe("idle");
      const baseVisibilityCount = activeVisibilityListeners.size;

      // Start the lazily created internal timer.
      startBtn.click();
      flush();
      expect(card.getAttribute("data-status")).toBe("running");
      expect(activeIntervals.size).toBe(1);
      expect(activeVisibilityListeners.size).toBe(baseVisibilityCount + 1);

      // Switch to an external controller: the internal timer must be disposed immediately.
      setExternalCtrl(external);
      flush();
      expect(activeIntervals.size).toBe(0);
      expect(activeVisibilityListeners.size).toBe(baseVisibilityCount);
      expect(card.getAttribute("data-status")).toBe("idle");

      // Switch back to undefined: a fresh internal timer should initialize and run cleanly.
      setExternalCtrl(undefined);
      flush();
      expect(card.getAttribute("data-status")).toBe("idle");
      const freshStartBtn = card.querySelector<HTMLButtonElement>("button")!;
      freshStartBtn.click();
      flush();
      expect(card.getAttribute("data-status")).toBe("running");
      expect(activeIntervals.size).toBe(1);
      expect(activeVisibilityListeners.size).toBe(baseVisibilityCount + 1);

      // Unmount disposes the fresh internal timer.
      dispose();
      flush();
      expect(activeIntervals.size).toBe(0);
      expect(activeVisibilityListeners.size).toBeLessThanOrEqual(baseVisibilityCount);
    } finally {
      external.dispose();
      host.remove();
    }
  });
});
