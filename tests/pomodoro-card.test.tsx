import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  createPomodoroTimer,
  formatPomodoroClock,
  POMODORO_SIZES,
  PomodoroCard,
  PomodoroHeaderControl,
  PomodoroMiniRing,
  PomodoroSidebarBar,
} from "../src/cards/index";
import { StudiaProvider } from "../src/index";

describe("formatPomodoroClock", () => {
  it("formats seconds cleanly including >= 60 minutes and guards invalid inputs", () => {
    expect(formatPomodoroClock(0)).toBe("00:00");
    expect(formatPomodoroClock(65)).toBe("01:05");
    expect(formatPomodoroClock(1500)).toBe("25:00");
    expect(formatPomodoroClock(5400)).toBe("90:00");
    expect(formatPomodoroClock(-12)).toBe("00:00");
    expect(formatPomodoroClock(Number.NaN)).toBe("00:00");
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
      expect(html).toContain('data-size="compact"');
      expect(html).toContain('data-mode="compact"');
      expect(html).toContain('role="timer"');
      expect(html).toContain(
        'class="st-sr-only" role="status" aria-live="polite" aria-atomic="true"',
      );
      expect(html).toContain("25:00");
      expect(html).toContain("25/5");
      expect(html).not.toContain('aria-label="提示音"');

      const fullHtml = renderToString(() => (
        <StudiaProvider platform={platform}>
          <PomodoroCard showSoundToggle showSkipButton />
        </StudiaProvider>
      ));
      expect(fullHtml).toContain('aria-label="提示音"');
      expect(fullHtml).toContain('aria-pressed="true"');
      expect(fullHtml).toContain('aria-label="切换阶段"');

      const plainHtml = renderToString(() => (
        <StudiaProvider platform={platform}>
          <PomodoroCard surface="plain" />
        </StudiaProvider>
      ));
      expect(plainHtml).toContain('data-surface="plain"');
      expect(plainHtml).not.toContain("st-surface ");

      expect(POMODORO_SIZES).toEqual(["compact"]);
      const sizedHtml = renderToString(() => (
        <StudiaProvider platform={platform}>
          <PomodoroCard size="compact" />
        </StudiaProvider>
      ));
      expect(sizedHtml).toContain('data-size="compact"');
      expect(sizedHtml).toContain('data-mode="compact"');
    }
  });

  it("renders PomodoroMiniRing, PomodoroSidebarBar, and PomodoroHeaderControl across states", () => {
    const idleTimer = createPomodoroTimer({ tickMs: 1000, playSound: () => {} });
    try {
      const hiddenBar = renderToString(() => (
        <StudiaProvider>
          <PomodoroSidebarBar controller={idleTimer} />
        </StudiaProvider>
      ));
      expect(hiddenBar).not.toContain('role="timer"');

      const hiddenHeader = renderToString(() => (
        <StudiaProvider>
          <PomodoroHeaderControl controller={idleTimer} />
        </StudiaProvider>
      ));
      expect(hiddenHeader).not.toContain('role="timer"');

      const forcedHrefBar = renderToString(() => (
        <StudiaProvider>
          <PomodoroSidebarBar controller={idleTimer} visible href="#/focus" />
        </StudiaProvider>
      ));
      expect(forcedHrefBar).toContain('href="#/focus"');
      expect(forcedHrefBar).toContain('role="timer"');
      expect(forcedHrefBar).toContain('aria-label="重置番茄钟"');

      const buttonBar = renderToString(() => (
        <StudiaProvider>
          <PomodoroSidebarBar controller={idleTimer} visible onOpen={() => {}} />
        </StudiaProvider>
      ));
      expect(buttonBar).toContain("<button");
      expect(buttonBar).not.toContain("<a ");

      const collapsedBar = renderToString(() => (
        <StudiaProvider>
          <PomodoroSidebarBar controller={idleTimer} visible collapsed />
        </StudiaProvider>
      ));
      expect(collapsedBar).not.toContain('role="timer"');
      expect(collapsedBar).toContain("st-nav-item");

      const ringHtml = renderToString(() => (
        <StudiaProvider>
          <PomodoroMiniRing progress={0.5} running isBreak />
        </StudiaProvider>
      ));
      expect(ringHtml).toContain("text-st-success");
    } finally {
      idleTimer.dispose();
    }
  });
});
