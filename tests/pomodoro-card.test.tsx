import { renderToString } from "@solidjs/web";
import { flush } from "solid-js";
import { describe, expect, it } from "vitest";
import {
  createPomodoroTimer,
  formatPomodoroClock,
  PomodoroCard,
  type PomodoroPhaseCompleteEvent,
} from "../src/cards/index";
import { StudiaProvider } from "../src/index";

describe("createPomodoroTimer & formatPomodoroClock", () => {
  it("formats seconds cleanly including >= 60 minutes and guards invalid inputs", () => {
    expect(formatPomodoroClock(0)).toBe("00:00");
    expect(formatPomodoroClock(65)).toBe("01:05");
    expect(formatPomodoroClock(1500)).toBe("25:00");
    expect(formatPomodoroClock(5400)).toBe("90:00");
    expect(formatPomodoroClock(-12)).toBe("00:00");
    expect(formatPomodoroClock(Number.NaN)).toBe("00:00");
  });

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
    } finally {
      timer.dispose();
    }
  });
});

describe("PomodoroCard SSR rendering", () => {
  it("renders minimal compact surface by default and opts in to auxiliary controls", () => {
    for (const platform of ["desktop", "mobile"] as const) {
      const html = renderToString(() => (
        <StudiaProvider platform={platform}>
          <PomodoroCard />
        </StudiaProvider>
      ));
      expect(html).toContain('data-slot="pomodoro-card"');
      expect(html).toContain('data-surface="card"');
      expect(html).toContain('role="timer"');
      expect(html).toContain("25:00");
      expect(html).toContain("25/5");
      expect(html).not.toContain("st-pomodoro-preset");
      expect(html).not.toContain('aria-label="关闭提示音"');

      const fullHtml = renderToString(() => (
        <StudiaProvider platform={platform}>
          <PomodoroCard showPresets showSoundToggle showSkipButton />
        </StudiaProvider>
      ));
      expect(fullHtml).toContain("st-pomodoro-preset");
      expect(fullHtml).toContain('aria-label="关闭提示音"');
      expect(fullHtml).toContain('aria-label="切换阶段"');

      const plainHtml = renderToString(() => (
        <StudiaProvider platform={platform}>
          <PomodoroCard surface="plain" />
        </StudiaProvider>
      ));
      expect(plainHtml).toContain('data-surface="plain"');
      expect(plainHtml).not.toContain("st-surface ");
    }
  });
});
