import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BillingCenterDialog,
  computeBillingDebtShortfall,
  computeVibePayNetBalance,
  createBeijingOffPeakClock,
  createBillingWatchStorage,
  evaluateVibePayArrival,
  formatModelCostHint,
  formatModelRateDetail,
  formatOffpeakDiscountLabel,
  getOffpeakRate,
  isBeijingOffPeakAt,
  isInsufficientCreditsReplenished,
  isSafeAlipayPaymentUrl,
  nextBeijingOffPeakTransitionAt,
  type BillingCenterAdapter,
} from "../src/billing";
import { StudiaProvider } from "../src/provider";

function tick(ms = 0) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

afterEach(() => {
  document.body.innerHTML = "";
  sessionStorage.clear();
  vi.restoreAllMocks();
});

describe("studia-ui/billing/core", () => {
  it("computes debt shortfall, net balance, arrival states, and replenishment accurately", () => {
    expect(computeBillingDebtShortfall({ rawVibePayBalance: 10, pendingDeductions: 35 })).toBe(25);
    expect(computeBillingDebtShortfall({ rawVibePayBalance: 50, pendingDeductions: 35 })).toBe(0);
    expect(computeVibePayNetBalance({ rawVibePayBalance: 10, pendingDeductions: 35 })).toBe(-25);

    expect(
      evaluateVibePayArrival(
        { balance: 40, rawVibePayBalance: 40, pendingDeductions: 0, failedDeductions: 0 },
        10,
      ),
    ).toBe("credited");
    expect(
      evaluateVibePayArrival(
        { balance: 0, rawVibePayBalance: 0, pendingDeductions: 0, failedDeductions: 0 },
        -20,
      ),
    ).toBe("debt_settled_zero_balance");
    expect(
      evaluateVibePayArrival(
        { balance: 0, rawVibePayBalance: 10, pendingDeductions: 30, failedDeductions: 30 },
        -30,
      ),
    ).toBe("insufficient_for_debt");
    expect(
      evaluateVibePayArrival({ balance: 40, rawVibePayBalance: 40, vibePayUnavailable: true }, 10),
    ).toBe("waiting");
    expect(
      isInsufficientCreditsReplenished({
        account: { balance: 20, rawVibePayBalance: 20, failedDeductions: 0 },
        balanceAtError: 5,
        currentModelRefCredits: 10,
      }),
    ).toBe(true);
  });

  it("handles Beijing off-peak windows, clock transitions, and fractional pricing", () => {
    // Monday 2026-01-05 10:00 CST = 02:00 UTC (peak)
    const monPeak = Date.UTC(2026, 0, 5, 2, 0, 0);
    // Monday 2026-01-05 13:00 CST = 05:00 UTC (lunch off-peak)
    const monLunch = Date.UTC(2026, 0, 5, 5, 0, 0);
    // Saturday 2026-01-03 10:00 CST = 02:00 UTC (weekend off-peak)
    const satMorning = Date.UTC(2026, 0, 3, 2, 0, 0);

    expect(isBeijingOffPeakAt(monPeak)).toBe(false);
    expect(isBeijingOffPeakAt(monLunch)).toBe(true);
    expect(isBeijingOffPeakAt(satMorning)).toBe(true);
    expect(nextBeijingOffPeakTransitionAt(monPeak)).toBe(Date.UTC(2026, 0, 5, 4, 0, 0));

    let fakeNow = monPeak;
    const timers: (() => void)[] = [];
    const clock = createBeijingOffPeakClock({
      now: () => fakeNow,
      setTimer: (fn) => {
        timers.push(fn);
        return timers.length as unknown as ReturnType<typeof setTimeout>;
      },
      clearTimer: () => {
        timers.length = 0;
      },
      addResumeListener: () => () => {},
    });
    expect(clock.isOffPeak()).toBe(false);
    fakeNow = monLunch;
    timers.pop()?.();
    flush();
    expect(clock.isOffPeak()).toBe(true);
    clock.dispose();

    const model = {
      inputCreditsPer1M: 1000,
      outputCreditsPer1M: 4000,
      minChargeCredits: 1,
      offpeakDiscountBps: 5000,
    };
    expect(formatOffpeakDiscountLabel(5000)).toBe("5 折");
    expect(getOffpeakRate(model)).toEqual({
      ...model,
      inputCreditsPer1M: 500,
      outputCreditsPer1M: 2000,
    });
    expect(formatModelCostHint(model, undefined, monPeak)).toBe("约 6.8 积分/次");
    expect(formatModelCostHint(model, undefined, monLunch)).toBe("闲时约 3.4 积分/次");
    expect(formatModelRateDetail(model)).toContain("闲时 5 折");
  });

  it("persists watch state (including legacy baselineRaw), requestIds, and validates payment URLs", () => {
    const store = createBillingWatchStorage("test-app");
    const future = Date.now() + 60_000;
    store.writeWatch("u1", -12, future);
    expect(store.readWatch("u1")).toEqual({ baselineNet: -12, expiresAt: future });

    sessionStorage.setItem(
      "test-app:vibe-pay:watch:u2",
      JSON.stringify({ baselineRaw: 30, expiresAt: future }),
    );
    expect(store.readWatch("u2")).toEqual({ baselineNet: 30, expiresAt: future });
    store.clearWatch("u1");
    expect(store.readWatch("u1")).toBeNull();

    store.writePurchaseRequestId("u1", "sku-a", "req-123");
    expect(store.readPurchaseRequestId("u1", "sku-a")).toBe("req-123");
    store.clearPurchaseRequestId("u1", "sku-a");
    expect(store.readPurchaseRequestId("u1", "sku-a")).toBe("");

    expect(isSafeAlipayPaymentUrl("https://qr.alipay.com/abc")).toBe(true);
    expect(isSafeAlipayPaymentUrl("alipays://platformapi/startapp")).toBe(true);
    expect(isSafeAlipayPaymentUrl("javascript:alert(1)")).toBe(false);
  });
});

describe("studia-ui/billing BillingCenterDialog", () => {
  it("renders offline preview state and switches to ledger tab in server mode", async () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const [connected, setConnected] = createSignal(false);
    const fetchLedger = vi.fn(async () => ({
      items: [
        {
          id: 1,
          modelAlias: "gpt-test",
          inputTokens: 1200,
          outputTokens: 600,
          cachedInputTokens: 300,
          creditsCharged: 5,
          createdAt: "2026-01-05T02:00:00Z",
        },
      ],
      grants: [
        {
          id: 10,
          amount: 50,
          reason: "新用户赠送",
          createdAt: "2026-01-04T02:00:00Z",
        },
      ],
      more: false,
    }));

    const adapter: BillingCenterAdapter = {
      getOwner: () => "u-1",
      getOverview: () => ({
        account: { balance: 120, bonusBalance: 50, rawVibePayBalance: 70, totalConsumed: 30 },
        selfServeRechargeEnabled: true,
      }),
      isOverviewLoading: () => false,
      getOverviewError: () => "",
      getPacks: () => ({
        canPurchase: true,
        options: [{ skuId: "pack-1", displayName: "基础包", credits: 600, price: "6" }],
      }),
      getReturnedFromPayment: () => false,
      clearReturnedFromPayment: () => {},
      getModels: () => [
        {
          id: "gpt-test",
          label: "标准模型",
          available: true,
          inputCreditsPer1M: 1000,
          outputCreditsPer1M: 4000,
          minChargeCredits: 1,
          offpeakDiscountBps: 5000,
        },
      ],
      refreshOverview: async () => adapter.getOverview(),
      refreshPacks: async () => adapter.getPacks(),
      fetchLedger,
      createPurchase: async () => ({
        purchaseURL: "https://qr.alipay.com/pay",
        purchaseQRCode: "https://qr.alipay.com/img.png",
        expiresAt: new Date(Date.now() + 600_000).toISOString(),
      }),
    };

    const dispose = render(
      () => (
        <StudiaProvider platform="mobile" accent="teal">
          <BillingCenterDialog
            open
            onOpenChange={() => {}}
            mobile
            storagePrefix="test-billing"
            serverConnected={connected()}
            previewBalance={120}
            offlinePurchaseTitle="联调后开启在线充值"
            adapter={adapter}
          />
        </StudiaProvider>
      ),
      host,
    );

    try {
      await tick(20);
      flush();
      expect(document.body.textContent).toContain("联调后开启在线充值");

      setConnected(true);
      await tick(20);
      flush();
      expect(document.body.textContent).toContain("基础包");
      expect(document.body.textContent).toContain("标准模型");

      const ledgerTab = Array.from(document.body.querySelectorAll("button")).find((el) =>
        el.textContent?.includes("消耗明细"),
      );
      ledgerTab?.click();
      await tick(30);
      flush();
      expect(fetchLedger).toHaveBeenCalledTimes(1);
      expect(document.body.textContent).toContain("新用户赠送");
      expect(document.body.textContent).toContain("标准模型");
    } finally {
      dispose();
    }
  });
});
