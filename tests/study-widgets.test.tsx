import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { StudiaProvider } from "../src/index";
import { AttemptBarcode, InlineTimerControl } from "../src/study";

describe("InlineTimerControl & AttemptBarcode SSR", () => {
  it("renders paused/running/reset states and custom slots in InlineTimerControl", () => {
    const startHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <InlineTimerControl elapsedSec={0} paused onTogglePause={() => {}} onReset={() => {}} />
      </StudiaProvider>
    ));
    expect(startHtml).toContain("data-study-timer");
    expect(startHtml).toContain("00:00");
    expect(startHtml).toContain("开始");
    expect(startHtml).not.toContain("清零");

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
    expect(runningHtml).toContain("暂停");
    expect(runningHtml).toContain("清零");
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
          ]}
        />
      </StudiaProvider>
    ));
    expect(html).toContain("data-attempt-barcode");
    expect(html).toContain("bg-st-destructive");
    expect(html).toContain("bg-st-success");
    expect(html).toContain("12-01 · Again · 00:45");
    expect(html).toContain("12-04 · Good · 02:00 · 距上次 3 天");
  });
});
