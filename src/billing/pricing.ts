import { createSignal } from "solid-js";

const REFERENCE_INPUT_TOKENS = 2000;
const REFERENCE_OUTPUT_TOKENS = 1200;
const HIGH_COST_OUTPUT_CREDITS_PER_1M_THRESHOLD = 20_000;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const BEIJING_OFFSET_MS = 8 * HOUR_MS;

const FULL_PRICE_DISCOUNT_BPS = 10_000;
const MIN_OFFPEAK_DISCOUNT_BPS = 1_000;

export interface OffPeakClockDeps {
  now?: () => number;
  setTimer?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimer?: (id: ReturnType<typeof setTimeout>) => void;
  addResumeListener?: (fn: () => void) => () => void;
}

export type AiReferenceEffort = "none" | "low" | "medium" | "high";

export interface AiModelPricingLike {
  inputCreditsPer1M?: number;
  outputCreditsPer1M?: number;
  minChargeCredits?: number;
  offpeakDiscountBps?: number;
  defaultReasoningEffort?: AiReferenceEffort;
}

export function normalizeOffpeakDiscountBps(bps: number | undefined): number {
  if (typeof bps !== "number" || !Number.isFinite(bps)) return FULL_PRICE_DISCOUNT_BPS;
  const intBps = Math.trunc(bps);
  if (intBps < MIN_OFFPEAK_DISCOUNT_BPS || intBps >= FULL_PRICE_DISCOUNT_BPS) {
    return FULL_PRICE_DISCOUNT_BPS;
  }
  return intBps;
}

export function hasOffpeakDiscount(
  rate: Pick<AiModelPricingLike, "offpeakDiscountBps"> | undefined,
): boolean {
  return normalizeOffpeakDiscountBps(rate?.offpeakDiscountBps) < FULL_PRICE_DISCOUNT_BPS;
}

/**
 * Mirrors backend billing.IsOffPeakAt: Beijing (UTC+8) weekday 09:00-12:00 and 14:00-18:00 are peak.
 */
export function isBeijingOffPeakAt(now: number = Date.now()): boolean {
  const shifted = new Date(now + BEIJING_OFFSET_MS);
  const wd = shifted.getUTCDay();
  if (wd === 0 || wd === 6) return true;
  const h = shifted.getUTCHours();
  const isPeak = (h >= 9 && h < 12) || (h >= 14 && h < 18);
  return !isPeak;
}

export function nextBeijingOffPeakTransitionAt(now: number = Date.now()): number {
  const shifted = new Date(now + BEIJING_OFFSET_MS);
  const dayStartUtc =
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) -
    BEIJING_OFFSET_MS;
  const wd = shifted.getUTCDay();
  const msIntoDay = now - dayStartUtc;
  if (wd >= 1 && wd <= 5) {
    if (msIntoDay < 9 * HOUR_MS) return dayStartUtc + 9 * HOUR_MS;
    if (msIntoDay < 12 * HOUR_MS) return dayStartUtc + 12 * HOUR_MS;
    if (msIntoDay < 14 * HOUR_MS) return dayStartUtc + 14 * HOUR_MS;
    if (msIntoDay < 18 * HOUR_MS) return dayStartUtc + 18 * HOUR_MS;
    return dayStartUtc + (wd === 5 ? 3 : 1) * DAY_MS + 9 * HOUR_MS;
  }
  const daysUntilMonday = wd === 6 ? 2 : 1;
  return dayStartUtc + daysUntilMonday * DAY_MS + 9 * HOUR_MS;
}

export function createBeijingOffPeakClock(deps: OffPeakClockDeps = {}): {
  isOffPeak: () => boolean;
  sync: () => boolean;
  dispose: () => void;
} {
  const getNow = deps.now ?? (() => Date.now());
  const setTimer =
    deps.setTimer ??
    (typeof window !== "undefined"
      ? (fn: () => void, ms: number) => setTimeout(fn, ms)
      : undefined);
  const clearTimer =
    deps.clearTimer ??
    (typeof window !== "undefined"
      ? (id: ReturnType<typeof setTimeout>) => clearTimeout(id)
      : undefined);

  const [isOffPeak, setIsOffPeak] = createSignal<boolean>(isBeijingOffPeakAt(getNow()));
  let disposed = false;
  let timerId: ReturnType<typeof setTimeout> | null = null;

  const clearScheduled = () => {
    if (timerId !== null && clearTimer) {
      clearTimer(timerId);
    }
    timerId = null;
  };

  const scheduleNext = (retryTarget?: number) => {
    clearScheduled();
    if (disposed || !setTimer) return;
    const current = getNow();
    const retryingEarly = retryTarget !== undefined && current < retryTarget;
    const target = retryingEarly ? retryTarget : nextBeijingOffPeakTransitionAt(current);
    const delay = retryingEarly ? Math.max(25, target - current) : Math.max(1, target - current);
    timerId = setTimer(() => {
      timerId = null;
      if (disposed) return;
      const firedAt = getNow();
      setIsOffPeak(isBeijingOffPeakAt(firedAt));
      scheduleNext(firedAt < target ? target : undefined);
    }, delay);
    (timerId as unknown as { unref?: () => void } | null)?.unref?.();
  };

  const sync = (): boolean => {
    const next = isBeijingOffPeakAt(getNow());
    setIsOffPeak(next);
    if (!disposed) {
      scheduleNext();
    }
    return next;
  };

  let removeResumeListener: (() => void) | undefined;
  if (deps.addResumeListener) {
    removeResumeListener = deps.addResumeListener(() => {
      if (!disposed) sync();
    });
  } else if (typeof window !== "undefined") {
    const onResume = () => {
      if (!disposed) sync();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") onResume();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pageshow", onResume);
    window.addEventListener("focus", onResume);
    removeResumeListener = () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pageshow", onResume);
      window.removeEventListener("focus", onResume);
    };
  }

  scheduleNext();

  return {
    isOffPeak,
    sync,
    dispose: () => {
      disposed = true;
      clearScheduled();
      removeResumeListener?.();
      removeResumeListener = undefined;
    },
  };
}

let sharedOffPeakClock: ReturnType<typeof createBeijingOffPeakClock> | null = null;

function getSharedOffPeakClock(): ReturnType<typeof createBeijingOffPeakClock> {
  if (!sharedOffPeakClock) {
    sharedOffPeakClock = createBeijingOffPeakClock();
  }
  return sharedOffPeakClock;
}

export function isBeijingOffPeakNow(): boolean {
  if (typeof window === "undefined") {
    return isBeijingOffPeakAt(Date.now());
  }
  return getSharedOffPeakClock().isOffPeak();
}

export function syncBeijingOffPeakClock(): boolean {
  if (typeof window === "undefined") {
    return isBeijingOffPeakAt(Date.now());
  }
  return getSharedOffPeakClock().sync();
}

function scaleRateBps(base: number, bps: number): number {
  const cleanBase = Math.max(0, Math.trunc(base));
  if (cleanBase <= 0) return 0;
  return Math.max(1, Math.floor((cleanBase * bps + 5000) / 10_000));
}

export function getOffpeakRate<T extends AiModelPricingLike>(rate: T): T {
  const bps = normalizeOffpeakDiscountBps(rate.offpeakDiscountBps);
  if (bps >= FULL_PRICE_DISCOUNT_BPS) return rate;
  return {
    ...rate,
    inputCreditsPer1M:
      typeof rate.inputCreditsPer1M === "number"
        ? scaleRateBps(rate.inputCreditsPer1M, bps)
        : rate.inputCreditsPer1M,
    outputCreditsPer1M:
      typeof rate.outputCreditsPer1M === "number"
        ? scaleRateBps(rate.outputCreditsPer1M, bps)
        : rate.outputCreditsPer1M,
  };
}

export function effectiveRateAt<T extends AiModelPricingLike>(
  rate: T,
  now?: number,
): { rate: T; offpeakApplied: boolean } {
  if (!hasOffpeakDiscount(rate)) {
    return { rate, offpeakApplied: false };
  }
  const offPeak = now === undefined ? isBeijingOffPeakNow() : isBeijingOffPeakAt(now);
  if (offPeak) {
    return { rate: getOffpeakRate(rate), offpeakApplied: true };
  }
  return { rate, offpeakApplied: false };
}

export function formatCacheDiscountLabel(bps = 1000): string {
  return bps === FULL_PRICE_DISCOUNT_BPS ? "全价" : `${bps / 1000} 折`;
}

export function formatOffpeakDiscountLabel(bps: number | undefined): string {
  const norm = normalizeOffpeakDiscountBps(bps);
  if (norm >= FULL_PRICE_DISCOUNT_BPS) return "";
  const fold = norm / 1000;
  const text = Number.isInteger(fold) ? String(fold) : String(Number(fold.toFixed(1)));
  return `${text} 折`;
}

export function formatModelMenuDescription(
  desc: string | undefined,
  rate: Pick<AiModelPricingLike, "inputCreditsPer1M" | "outputCreditsPer1M" | "offpeakDiscountBps">,
): string {
  const base = desc?.trim() ?? "";
  const hasPaidRate =
    Math.max(0, Math.trunc(rate.inputCreditsPer1M ?? 0)) > 0 ||
    Math.max(0, Math.trunc(rate.outputCreditsPer1M ?? 0)) > 0;
  const offpeak = hasPaidRate ? formatOffpeakDiscountLabel(rate.offpeakDiscountBps) : "";
  if (!offpeak || base.includes("闲时")) return base;
  return base ? `${base} · 闲时 ${offpeak}` : `闲时 ${offpeak}`;
}

export function formatOffpeakMinChargeClause(
  models: readonly Pick<
    AiModelPricingLike,
    "inputCreditsPer1M" | "outputCreditsPer1M" | "minChargeCredits" | "offpeakDiscountBps"
  >[],
): string {
  const mins = new Set<number>();
  for (const m of models) {
    if (!hasOffpeakDiscount(m)) continue;
    const inRate = Math.max(0, Math.trunc(m.inputCreditsPer1M ?? 0));
    const outRate = Math.max(0, Math.trunc(m.outputCreditsPer1M ?? 0));
    if (inRate <= 0 && outRate <= 0) continue;
    const minCharge = Math.max(0, Math.trunc(m.minChargeCredits ?? 0));
    mins.add(minCharge > 1 ? minCharge : 0);
  }
  if (mins.size === 0) return "";
  if (mins.size === 1) {
    const [only] = mins;
    return only! > 1 ? `，单次最低 ${only} 积分` : "";
  }
  return "，仍按各模型起扣规则计费";
}

function referenceOutputTokensForEffort(
  effort: AiReferenceEffort | undefined,
  outputCreditsPer1M: number | undefined,
): number {
  if (!effort) return REFERENCE_OUTPUT_TOKENS;
  const isHighCost = (outputCreditsPer1M ?? 0) >= HIGH_COST_OUTPUT_CREDITS_PER_1M_THRESHOLD;
  if (isHighCost) {
    switch (effort) {
      case "high":
        return 12288;
      case "medium":
        return 8192;
      case "low":
        return 4096;
      case "none":
        return 2048;
    }
  }
  switch (effort) {
    case "high":
      return 6144;
    case "medium":
      return 4096;
    case "low":
    case "none":
      return REFERENCE_OUTPUT_TOKENS;
  }
}

export function hasModelPricing(
  model: AiModelPricingLike | undefined,
): model is AiModelPricingLike & {
  inputCreditsPer1M: number;
  outputCreditsPer1M: number;
  minChargeCredits: number;
} {
  return (
    typeof model?.inputCreditsPer1M === "number" &&
    typeof model?.outputCreditsPer1M === "number" &&
    typeof model?.minChargeCredits === "number"
  );
}

function averageCredits(
  inputTokens: number,
  outputTokens: number,
  rate: AiModelPricingLike,
): number {
  const inRate = Math.max(0, Math.trunc(rate.inputCreditsPer1M ?? 0));
  const outRate = Math.max(0, Math.trunc(rate.outputCreditsPer1M ?? 0));
  const minCharge = Math.max(0, Math.trunc(rate.minChargeCredits ?? 0));
  if (inRate <= 0 && outRate <= 0 && minCharge <= 0) return 0;

  const inTok = Math.max(0, Math.trunc(inputTokens));
  const outTok = Math.max(0, Math.trunc(outputTokens));
  if (inTok === 0 && outTok === 0) return 0;

  const raw = inTok * inRate + outTok * outRate;
  if (raw === 0) return minCharge;
  // Billing carries fractions across calls when the configured minimum is one.
  return Math.max(minCharge > 1 ? minCharge : 0, raw / 1_000_000);
}

export function estimateCredits(
  inputTokens: number,
  outputTokens: number,
  rate: AiModelPricingLike,
): number {
  return Math.ceil(averageCredits(inputTokens, outputTokens, rate));
}

function referenceUsage(rate: AiModelPricingLike, effort?: AiReferenceEffort) {
  const effectiveEffort = effort ?? rate.defaultReasoningEffort;
  const outTokens = referenceOutputTokensForEffort(effectiveEffort, rate.outputCreditsPer1M);
  return [REFERENCE_INPUT_TOKENS, outTokens, rate] as const;
}

export function estimateReferenceCredits(
  rate: AiModelPricingLike,
  effort?: AiReferenceEffort,
  now?: number,
): number {
  const { rate: effRate } = effectiveRateAt(rate, now);
  // Balance checks still need a conservative whole-credit estimate.
  return estimateCredits(...referenceUsage(effRate, effort));
}

const costNumber = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 1, useGrouping: false });

function formatReferenceCost(rate: AiModelPricingLike, effort?: AiReferenceEffort): string {
  const cost = averageCredits(...referenceUsage(rate, effort));
  if (cost <= 0) return "免费";
  return cost < 0.1 ? "不足 0.1" : `约 ${costNumber.format(cost)}`;
}

export function formatModelCostHint(
  rate: AiModelPricingLike | undefined,
  effort?: AiReferenceEffort,
  now?: number,
): string {
  if (!hasModelPricing(rate)) return "";
  const { rate: effRate, offpeakApplied } = effectiveRateAt(rate, now);
  const est = formatReferenceCost(effRate, effort);
  if (est === "免费") return est;
  return `${offpeakApplied ? "闲时" : ""}${est} 积分/次`;
}

export function formatAdminModelCostPreview(
  rate: AiModelPricingLike | undefined,
  effort?: AiReferenceEffort,
): string {
  if (!hasModelPricing(rate)) return "";
  const peak = formatReferenceCost(rate, effort);
  if (peak === "免费") return peak;
  if (hasOffpeakDiscount(rate)) {
    const off = formatReferenceCost(getOffpeakRate(rate), effort);
    if (off !== peak) return `峰${peak} / 谷${off} 积分/次`;
  }
  return `${peak} 积分/次`;
}

export function formatModelRateDetail(rate: AiModelPricingLike | undefined): string {
  if (!hasModelPricing(rate)) return "";
  if (rate.inputCreditsPer1M <= 0 && rate.outputCreditsPer1M <= 0 && rate.minChargeCredits <= 0) {
    return "免费";
  }
  const base = `输入 ${rate.inputCreditsPer1M} / 输出 ${rate.outputCreditsPer1M} 积分/1M`;
  const withOffpeak = hasOffpeakDiscount(rate)
    ? (() => {
        const off = getOffpeakRate(rate);
        return `${base} · 闲时 ${formatOffpeakDiscountLabel(rate.offpeakDiscountBps)}（${off.inputCreditsPer1M}/${off.outputCreditsPer1M}）`;
      })()
    : base;
  return rate.minChargeCredits > 1
    ? `${withOffpeak} · 起扣 ${rate.minChargeCredits} 积分`
    : withOffpeak;
}
