import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { StudiaProvider } from "../src/provider";
import { AttemptBarcode, InlineTimerControl } from "../src/study";

describe("study feedback labels", () => {
  it.each(["mobile", "desktop"] as const)(
    "localizes %s timer and barcode labels and keeps zh-CN defaults when omitted",
    (platform) => {
      const defaultHtml = renderToString(() => (
        <StudiaProvider platform={platform}>
          <InlineTimerControl elapsedSec={12} paused onTogglePause={() => {}} onReset={() => {}} />
          <AttemptBarcode
            entries={[{ id: "a1", dateKey: "2026-12-14", tone: "success", durationSec: 45 }]}
          />
        </StudiaProvider>
      ));
      expect(defaultHtml).toContain('aria-label="练习时长与掌握条形码"');
      expect(defaultHtml).toContain('aria-label="继续计时"');
      expect(defaultHtml).toContain('aria-label="重置本次计时"');
      expect(defaultHtml).toContain('lang="zh-CN"');

      const localizedHtml = renderToString(() => (
        <StudiaProvider platform={platform}>
          <InlineTimerControl
            elapsedSec={0}
            paused
            onTogglePause={() => {}}
            onReset={() => {}}
            labels={{ startAriaLabel: "Start timer" }}
          />
          <InlineTimerControl
            elapsedSec={12}
            paused
            onTogglePause={() => {}}
            onReset={() => {}}
            labels={{ resumeAriaLabel: "Resume timer", resetAriaLabel: "Reset timer" }}
          />
          <AttemptBarcode
            entries={[{ id: "a1", dateKey: "2026-12-14", tone: "success", durationSec: 45 }]}
            labels={{ ariaLabel: "Attempt history" }}
          />
        </StudiaProvider>
      ));
      expect(localizedHtml).toContain('aria-label="Attempt history"');
      expect(localizedHtml).toContain('aria-label="Start timer"');
      expect(localizedHtml).toContain('aria-label="Resume timer"');
      expect(localizedHtml).toContain('aria-label="Reset timer"');
      expect(localizedHtml).not.toContain('lang="zh-CN"');
    },
  );
});
