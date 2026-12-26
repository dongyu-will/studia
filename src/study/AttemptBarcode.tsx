import { createMemo, For, Show } from "solid-js";
import {
  createSharedTooltip,
  nonButtonTooltipProps,
  SharedTooltip,
  SharedTooltipTrigger,
} from "../components/Tooltip/Tooltip";
import { formatElapsedClock } from "./InlineTimerControl";

export type AttemptBarcodeTone = "success" | "warning" | "danger" | "accent" | "neutral";

export interface AttemptBarcodeEntry {
  id: string;
  dateKey: string;
  tone: AttemptBarcodeTone;
  durationSec?: number | null;
  statusLabel?: string;
  tooltip?: string;
}

export interface AttemptBarcodeLabels {
  ariaLabel?: string;
  untimedLabel?: string;
  sameDayLabel?: string;
  gapDaysLabel?: (days: number) => string;
  renderTooltip?: (context: {
    entry: AttemptBarcodeEntry;
    dateLabel: string;
    durationLabel: string;
    gapDays: number | null;
    index: number;
  }) => string;
}

export interface AttemptBarcodeProps {
  entries: readonly AttemptBarcodeEntry[];
  maxEntries?: number;
  minTimedPx?: number;
  maxTimedPx?: number;
  untimedPx?: number;
  minScaleSec?: number;
  labels?: AttemptBarcodeLabels;
  class?: string;
}

const DEFAULT_MAX_ENTRIES = 30;
const DEFAULT_MIN_TIMED_PX = 10;
const DEFAULT_MAX_TIMED_PX = 36;
const DEFAULT_UNTIMED_PX = 14;
const DEFAULT_MIN_SCALE_SEC = 180;
const MS_PER_DAY = 86_400_000;

const TONE_CLASS: Record<AttemptBarcodeTone, string> = {
  success: "bg-st-success",
  warning: "bg-st-warning",
  danger: "bg-st-destructive",
  accent: "bg-st-accent",
  neutral: "bg-st-subtle-foreground",
};

const TONE_BORDER_CLASS: Record<AttemptBarcodeTone, string> = {
  success: "border-st-success",
  warning: "border-st-warning",
  danger: "border-st-destructive",
  accent: "border-st-accent",
  neutral: "border-st-subtle-foreground",
};

export function formatBarcodeDate(dateKey: string): string {
  return dateKey.length >= 10 && dateKey[4] === "-" ? dateKey.slice(5) : dateKey;
}

export function parseDateKeyDays(dateKey: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!year || !month || !day) return null;
  return Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

export function intervalTickCount(gapDays: number | null, maxTicks: number): number {
  if (!maxTicks || gapDays === null || gapDays <= 0) return 0;
  return Math.min(maxTicks, gapDays);
}

export function AttemptBarcode(props: AttemptBarcodeProps) {
  const tooltip = createSharedTooltip();

  const model = createMemo(() => {
    const maxEntries = props.maxEntries ?? DEFAULT_MAX_ENTRIES;
    const minTimedPx = props.minTimedPx ?? DEFAULT_MIN_TIMED_PX;
    const maxTimedPx = props.maxTimedPx ?? DEFAULT_MAX_TIMED_PX;
    const untimedPx = props.untimedPx ?? DEFAULT_UNTIMED_PX;
    const minScaleSec = props.minScaleSec ?? DEFAULT_MIN_SCALE_SEC;

    const recent = props.entries.slice(-maxEntries);
    let maxSec = minScaleSec;
    for (const entry of recent) {
      if (entry.durationSec && entry.durationSec > maxSec) {
        maxSec = entry.durationSec;
      }
    }

    const maxGapTicks =
      recent.length <= 1
        ? 0
        : Math.max(0, Math.min(10, Math.floor((68 - recent.length * 2) / (recent.length - 1))));

    let prevDays: number | null = null;
    const items = recent.map((entry, index) => {
      const days = parseDateKeyDays(entry.dateKey);
      const rawGap = days !== null && prevDays !== null ? Math.max(0, days - prevDays) : null;
      prevDays = days;

      const timed = Boolean(entry.durationSec && entry.durationSec > 0);
      const ratio = timed ? Math.min(1, entry.durationSec! / maxSec) : 0;
      const heightPx = timed
        ? Math.round(minTimedPx + (maxTimedPx - minTimedPx) * ratio)
        : untimedPx;

      const dateLabel = formatBarcodeDate(entry.dateKey);
      const durationLabel = timed
        ? formatElapsedClock(entry.durationSec!)
        : (props.labels?.untimedLabel ?? "未计时");
      const gapSuffix =
        index > 0 && rawGap !== null
          ? rawGap === 0
            ? ` · ${props.labels?.sameDayLabel ?? "同日"}`
            : ` · ${props.labels?.gapDaysLabel?.(rawGap) ?? `距上次 ${rawGap} 天`}`
          : "";

      const defaultTooltip = entry.statusLabel
        ? `${dateLabel} · ${entry.statusLabel} · ${durationLabel}${gapSuffix}`
        : `${dateLabel} · ${durationLabel}${gapSuffix}`;

      const computedTooltip =
        entry.tooltip ??
        props.labels?.renderTooltip?.({
          entry,
          dateLabel,
          durationLabel,
          gapDays: index > 0 ? rawGap : null,
          index,
        }) ??
        defaultTooltip;

      return {
        id: entry.id,
        tone: entry.tone,
        toneClass: TONE_CLASS[entry.tone],
        borderToneClass: TONE_BORDER_CLASS[entry.tone],
        timed,
        heightPx,
        gapTicks: intervalTickCount(rawGap, maxGapTicks),
        tooltip: computedTooltip,
      };
    });

    return { items, isSingle: recent.length === 1 };
  });

  return (
    <div
      data-attempt-barcode=""
      class={[
        "mt-3 flex justify-center border-t border-dashed border-st-separator pt-3",
        props.class ?? "",
      ]}
    >
      <SharedTooltip controller={tooltip} side="top" />
      <div
        role="group"
        aria-label={props.labels?.ariaLabel ?? "练习时长与掌握条形码"}
        lang={props.labels?.ariaLabel === undefined ? "zh-CN" : undefined}
        class="inline-flex h-9 max-w-full select-none items-start gap-[3px] overflow-hidden"
      >
        <div class="flex h-full shrink-0 items-stretch gap-[2px]" aria-hidden="true">
          <span class="w-0.5 rounded-xs bg-st-border" />
          <span class="w-px rounded-xs bg-st-separator" />
        </div>

        <Show when={model().isSingle}>
          <span aria-hidden="true" class="h-4 w-[1.5px] shrink-0 rounded-xs bg-st-separator" />
          <span aria-hidden="true" class="h-4 w-[1.5px] shrink-0 rounded-xs bg-st-separator" />
        </Show>

        <For each={model().items}>
          {(item) => (
            <>
              <Show when={item.gapTicks > 0}>
                <For each={Array.from({ length: item.gapTicks })}>
                  {() => (
                    <span
                      aria-hidden="true"
                      class="h-4 w-[1.5px] shrink-0 rounded-xs bg-st-separator"
                    />
                  )}
                </For>
              </Show>
              <SharedTooltipTrigger
                controller={tooltip}
                label={item.tooltip}
                render={(tp) => (
                  <span
                    {...nonButtonTooltipProps(tp)}
                    aria-label={item.tooltip}
                    class="group relative inline-flex h-full shrink-0 items-start before:absolute before:-inset-x-0.5 before:inset-y-0 focus-visible:outline-2 focus-visible:outline-st-focus"
                  >
                    <span
                      data-tone={item.tone}
                      data-timed={item.timed ? "true" : "false"}
                      style={{ height: `${item.heightPx}px` }}
                      class={[
                        "st-attempt-barcode-bar w-1 rounded-xs",
                        item.timed
                          ? item.toneClass
                          : ["border-[1.5px] border-dashed bg-transparent", item.borderToneClass],
                      ]}
                    />
                  </span>
                )}
              />
            </>
          )}
        </For>

        <Show when={model().isSingle}>
          <span aria-hidden="true" class="h-4 w-[1.5px] shrink-0 rounded-xs bg-st-separator" />
          <span aria-hidden="true" class="h-4 w-[1.5px] shrink-0 rounded-xs bg-st-separator" />
        </Show>

        <div class="flex h-full shrink-0 items-stretch gap-[2px]" aria-hidden="true">
          <span class="w-px rounded-xs bg-st-separator" />
          <span class="w-0.5 rounded-xs bg-st-border" />
        </div>
      </div>
    </div>
  );
}
