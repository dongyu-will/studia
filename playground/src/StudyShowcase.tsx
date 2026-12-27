import { createEffect, createSignal, onSettled } from "solid-js";
import { Switch } from "studia-ui";
import { PauseIcon, PlayIcon, RotateCcwIcon, TimerIcon } from "studia-ui/icons";
import "studia-ui/study.css";
import { AttemptBarcode, InlineTimerControl, type AttemptBarcodeEntry } from "studia-ui/study";
import { t } from "./language";

const SAMPLE_ATTEMPTS: readonly AttemptBarcodeEntry[] = [
  { id: "a1", dateKey: "2026-12-01", tone: "danger", durationSec: 38, statusLabel: "Again" },
  { id: "a2", dateKey: "2026-12-02", tone: "warning", durationSec: 94, statusLabel: "Hard" },
  { id: "a3", dateKey: "2026-12-02", tone: "warning", durationSec: null, statusLabel: "Hard" },
  { id: "a4", dateKey: "2026-12-05", tone: "success", durationSec: 132, statusLabel: "Good" },
  { id: "a5", dateKey: "2026-12-09", tone: "success", durationSec: 76, statusLabel: "Good" },
  { id: "a6", dateKey: "2026-12-14", tone: "accent", durationSec: 45, statusLabel: "Reviewed" },
];

export function StudyTimerBarcodeExample() {
  const [elapsedSec, setElapsedSec] = createSignal(42);
  const [paused, setPaused] = createSignal(true);
  const [compact, setCompact] = createSignal(false);

  let timerId: ReturnType<typeof setInterval> | undefined;
  function stopTimer() {
    if (timerId !== undefined) {
      clearInterval(timerId);
      timerId = undefined;
    }
  }

  createEffect(
    () => !paused(),
    (running) => {
      stopTimer();
      if (!running) return;
      timerId = setInterval(() => setElapsedSec((s) => s + 1), 1000);
      return stopTimer;
    },
  );

  onSettled(() => stopTimer);

  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-st-separator bg-st-surface p-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <InlineTimerControl
            elapsedSec={elapsedSec()}
            paused={paused()}
            compact={compact()}
            icon={
              <TimerIcon
                variant="duotone"
                active={!paused()}
                class="size-3.5 text-st-accent-text"
              />
            }
            playIcon={<PlayIcon variant="duotone" class="size-3 shrink-0" />}
            pauseIcon={<PauseIcon variant="duotone" class="size-3 shrink-0" />}
            resetIcon={<RotateCcwIcon variant="duotone" class="size-3 shrink-0" />}
            onTogglePause={() => setPaused((p) => !p)}
            onReset={() => {
              setPaused(true);
              setElapsedSec(0);
            }}
            labels={{
              pause: t("Pause", "暂停"),
              start: t("Start", "开始"),
              resume: t("Resume", "继续"),
              reset: t("Reset", "清零"),
            }}
          />
          <span class="text-xs text-st-muted">
            {paused() ? t("Timer paused", "计时已暂停") : t("Recording session", "计时进行中")}
          </span>
        </div>

        <Switch checked={compact()} onCheckedChange={setCompact}>
          <span class="text-xs text-st-muted">{t("Compact", "紧凑")}</span>
        </Switch>
      </div>

      <div class="rounded-xl border border-st-separator bg-st-surface p-3.5">
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="font-medium text-st-foreground">
            {t(
              "AttemptBarcode — timed & spaced attempt strip",
              "AttemptBarcode — 作答时长与间隔条形码",
            )}
          </span>
          <span class="text-st-subtle-foreground">
            {t("Hover or focus bars for details", "悬停或聚焦条形查看详情")}
          </span>
        </div>
        <AttemptBarcode
          entries={SAMPLE_ATTEMPTS}
          labels={{
            ariaLabel: t("Practice duration and mastery barcode", "练习时长与掌握条形码"),
            untimedLabel: t("Untimed", "未计时"),
            sameDayLabel: t("Same day", "同日"),
            gapDaysLabel: (days) => t(`${days}d gap`, `距上次 ${days} 天`),
          }}
        />
      </div>
    </div>
  );
}
