import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { StudiaProvider } from "../src/index";
import { AttemptBarcode, InlineTimerControl } from "../src/study";

describe("InlineTimerControl & AttemptBarcode SSR", () => {
  it("renders paused/running/reset states and custom slots in InlineTimerControl", () => {
    const buttonTexts = (html: string) =>
      [...html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1]);

    const startHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <InlineTimerControl elapsedSec={0} paused onTogglePause={() => {}} onReset={() => {}} />
      </StudiaProvider>
    ));
    expect(startHtml).toContain("data-study-timer");
    expect(startHtml).toContain("00:00");
    expect(startHtml).toContain('data-icon-only="true"');
    expect(startHtml).toContain('aria-label="开始计时"');
    expect(startHtml).not.toContain('aria-label="重置本次计时"');
    expect(startHtml).toContain('role="tooltip"');
    expect(buttonTexts(startHtml).join(" ")).not.toMatch(/开始|暂停|清零/);

    const pausedWithElapsedHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <InlineTimerControl elapsedSec={42} paused onTogglePause={() => {}} onReset={() => {}} />
      </StudiaProvider>
    ));
    expect(pausedWithElapsedHtml).toContain("00:42");
    expect(pausedWithElapsedHtml).toContain('aria-label="继续计时"');
    expect(pausedWithElapsedHtml).toContain('aria-label="重置本次计时"');
    expect(buttonTexts(pausedWithElapsedHtml).join(" ")).not.toMatch(/继续|暂停|清零/);

    const runningHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <InlineTimerControl
          elapsedSec={125}
          paused={false}
          compact
          onTogglePause={() => {}}
          onReset={() => {}}
        />
      </StudiaProvider>
    ));
    expect(runningHtml).toContain("02:05");
    expect(runningHtml).toContain('aria-label="暂停计时"');
    expect(runningHtml).toContain('aria-label="重置本次计时"');
    expect(buttonTexts(runningHtml).join(" ")).not.toMatch(/暂停|清零/);
    expect(runningHtml).toContain("<span>暂停</span>");
    expect(runningHtml).toContain("<span>清零</span>");

    const customIconsHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <InlineTimerControl
          elapsedSec={10}
          paused
          playIcon={<span data-custom-play="" />}
          pauseIcon={<span data-custom-pause="" />}
          resetIcon={<span data-custom-reset="" />}
          onTogglePause={() => {}}
          onReset={() => {}}
        />
      </StudiaProvider>
    ));
    expect(customIconsHtml).toContain("data-custom-play");
    expect(customIconsHtml).not.toContain("data-custom-pause");
    expect(customIconsHtml).toContain("data-custom-reset");
  });

  it("renders AttemptBarcode with interval ticks, tones, and guard bars", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <AttemptBarcode
          entries={[
            {
              id: "a1",
              dateKey: "2026-12-01",
              tone: "danger",
              durationSec: 45,
              statusLabel: "Again",
            },
            {
              id: "a2",
              dateKey: "2026-12-04",
              tone: "success",
              durationSec: 120,
              statusLabel: "Good",
            },
            {
              id: "a3",
              dateKey: "2026-12-05",
              tone: "accent",
              statusLabel: "Untimed",
            },
            {
              id: "a4",
              dateKey: "2026-12-06",
              tone: "warning",
              durationSec: 90,
              statusLabel: "Hard",
            },
            {
              id: "a5",
              dateKey: "2026-12-07",
              tone: "neutral",
              durationSec: 60,
              statusLabel: "Skipped",
            },
          ]}
        />
      </StudiaProvider>
    ));
    expect(html).toContain("data-attempt-barcode");
    expect(html).toContain("st-attempt-barcode-bar w-1");
    expect(html).not.toContain("w-[3px]");
    expect(html).toContain('data-tone="danger"');
    expect(html).toContain('data-tone="success"');
    expect(html).toContain('data-tone="accent"');
    expect(html).toContain('data-tone="warning"');
    expect(html).toContain('data-tone="neutral"');
    expect(html).toContain("bg-st-destructive");
    expect(html).toContain("bg-st-success");
    expect(html).toContain("bg-st-warning");
    expect(html).toContain("bg-st-subtle-foreground");
    expect(html).toContain("border-dashed");
    expect(html).toContain("border-st-accent");
    expect(html).not.toContain("opacity-45");
    expect(html).toContain("12-01 · Again · 00:45");
    expect(html).toContain("12-04 · Good · 02:00 · 距上次 3 天");
  });
});
