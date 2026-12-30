import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/solid/collapsible";
import { createEffect, createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { DialogActionButton } from "../components/Dialog/DialogParts";
import { EmptyState } from "../components/Shell/EmptyState";
import { ChevronDownIcon, CoinsIcon, RefreshIcon } from "../icons";
import {
  computeBillingDebtShortfall,
  computeVibePayNetBalance,
  createBillingWatchStorage,
  evaluateVibePayArrival,
  formatBillingClockTime,
  isSafeAlipayPaymentUrl,
  type BillingCenterAdapter,
  type BillingPackOption,
  type BillingPurchaseLinkData,
} from "./core";

const yuanFormat = new Intl.NumberFormat("zh-CN", { style: "currency", currency: "CNY" });

function opensAlipayInNewTab(): boolean {
  return typeof window === "undefined" || !window.matchMedia("(pointer: coarse)").matches;
}

function scrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export interface BillingPurchaseSectionProps {
  adapter: BillingCenterAdapter;
  storagePrefix: string;
  mobile: boolean;
  open: boolean;
  owner: string;
  enabled: boolean;
  overviewReady: boolean;
  returned: boolean;
  refreshTick: number;
  previewPacks?: readonly BillingPackOption[];
  formatClockTime?: (iso: string) => string;
  onCredited: () => void;
}

export function BillingPurchaseSection(props: BillingPurchaseSectionProps) {
  const storage = createMemo(() => createBillingWatchStorage(props.storagePrefix));
  const formatClock = (iso: string) => (props.formatClockTime ?? formatBillingClockTime)(iso);

  const [productLoading, setProductLoading] = createSignal(false);
  const [productError, setProductError] = createSignal("");
  const [catalogConfirmed, setCatalogConfirmed] = createSignal(false);

  const [activeSkuId, setActiveSkuId] = createSignal<string | null>(null);
  const [pendingSkuId, setPendingSkuId] = createSignal<string | null>(null);
  const [purchaseError, setPurchaseError] = createSignal("");
  const [purchaseLink, setPurchaseLink] = createSignal<BillingPurchaseLinkData | null>(null);

  const [watching, setWatching] = createSignal(false);
  const [pollError, setPollError] = createSignal("");
  const [arrivedNotice, setArrivedNotice] = createSignal("");
  const [partialDebtNotice, setPartialDebtNotice] = createSignal("");
  const [qrCollapsedOpen, setQrCollapsedOpen] = createSignal(false);

  let qrSectionEl: HTMLDivElement | undefined;
  let productController: AbortController | null = null;
  let purchaseController: AbortController | null = null;
  let baselineNet: number | null = null;
  let watchUntilMs = 0;

  function abortRequests() {
    productController?.abort();
    purchaseController?.abort();
    productController = null;
    purchaseController = null;
  }

  function resetPurchaseState() {
    abortRequests();
    baselineNet = null;
    watchUntilMs = 0;
    setWatching(false);
    setPollError("");
    setArrivedNotice("");
    setPartialDebtNotice("");
    setActiveSkuId(null);
    setPendingSkuId(null);
    setPurchaseError("");
    setPurchaseLink(null);
    setQrCollapsedOpen(false);
    setProductError("");
    setProductLoading(false);
    setCatalogConfirmed(false);
  }

  onCleanup(abortRequests);

  const devPreviewPacks = () => (import.meta.env.DEV ? (props.previewPacks ?? []) : []);
  const preview = () => !props.enabled && devPreviewPacks().length > 0;
  const options = () => (preview() ? devPreviewPacks() : (props.adapter.getPacks()?.options ?? []));

  const canBuy = () => {
    const ov = props.adapter.getOverview();
    return Boolean(
      props.enabled &&
      ov &&
      !ov.account.vibePayUnavailable &&
      !props.adapter.isOverviewLoading() &&
      catalogConfirmed() &&
      !productLoading() &&
      !productError(),
    );
  };

  async function loadProduct(ownerOverride?: string, force = false) {
    const targetOwner = ownerOverride ?? props.owner;
    if (!force && props.adapter.hasFreshPacks?.(targetOwner)) {
      productController?.abort();
      productController = null;
      setProductError("");
      setProductLoading(false);
      setCatalogConfirmed(true);
      return;
    }
    productController?.abort();
    const ctrl = new AbortController();
    productController = ctrl;
    setCatalogConfirmed(false);
    setProductLoading(true);
    setProductError("");
    try {
      const data = await props.adapter.refreshPacks({
        force,
        signal: ctrl.signal,
        ownerOverride,
      });
      if (ctrl.signal.aborted || (ownerOverride && props.owner !== ownerOverride)) return;
      if (data) setCatalogConfirmed(true);
    } catch (err) {
      if (ctrl.signal.aborted || (ownerOverride && props.owner !== ownerOverride)) return;
      setProductError(err instanceof Error ? err.message : "暂时无法获取购买套餐，请稍后重试。");
    } finally {
      if (productController === ctrl) {
        productController = null;
        setProductLoading(false);
      }
    }
  }

  function startWatching(owner: string, expiresAtMs: number) {
    const current = props.adapter.getOverview();
    if (!current || current.account.vibePayUnavailable || !owner || props.owner !== owner) return;
    setArrivedNotice("");
    setPartialDebtNotice("");
    setPollError("");
    const nextBaseline = baselineNet ?? computeVibePayNetBalance(current.account);
    baselineNet = nextBaseline;
    watchUntilMs = Math.max(watchUntilMs, expiresAtMs);
    storage().writeWatch(owner, nextBaseline, watchUntilMs);
    setWatching(true);
  }

  function finishCredited(owner: string, settledZeroBalance = false) {
    if (!owner || props.owner !== owner) return;
    baselineNet = null;
    watchUntilMs = 0;
    storage().clearWatch(owner);
    props.adapter.clearReturnedFromPayment();
    setWatching(false);
    setPollError("");
    setPartialDebtNotice("");
    setPurchaseLink(null);
    setActiveSkuId(null);
    if (settledZeroBalance) {
      setArrivedNotice("充值已到账并补足此前欠扣积分，当前可用余额为 0 积分。");
      props.adapter.onNotify?.("充值已到账并补足此前欠扣积分，当前可用余额为 0 积分", "info");
    } else {
      setArrivedNotice("积分已到账，余额已自动更新。");
      props.adapter.onNotify?.("积分已到账", "success");
    }
    props.onCredited();
  }

  async function startPurchase(option: BillingPackOption) {
    if (import.meta.env.DEV && preview()) {
      const account = props.adapter.getOverview()?.account;
      if (!account) return;
      const confirmed =
        (await props.adapter.confirmPreviewPurchase?.(option, account.balance + option.credits)) ??
        true;
      if (confirmed) props.adapter.onNotify?.("模拟支付完成，实际余额未变", "info");
      return;
    }
    const owner = props.owner;
    if (!owner || pendingSkuId() || !canBuy()) return;
    if (props.adapter.hasFreshPacks && !props.adapter.hasFreshPacks(owner)) {
      setCatalogConfirmed(false);
      void loadProduct(owner, true);
      return;
    }
    setPendingSkuId(option.skuId);
    setActiveSkuId(null);
    setPurchaseLink(null);
    setPurchaseError("");
    setArrivedNotice("");
    setPartialDebtNotice("");
    setQrCollapsedOpen(false);
    let requestId = storage().readPurchaseRequestId(owner, option.skuId);
    if (!requestId) {
      requestId = crypto.randomUUID();
      storage().writePurchaseRequestId(owner, option.skuId, requestId);
    }
    purchaseController?.abort();
    const ctrl = new AbortController();
    purchaseController = ctrl;
    try {
      const link = await props.adapter.createPurchase(
        { requestId, skuId: option.skuId },
        ctrl.signal,
        owner,
      );
      if (ctrl.signal.aborted || !link || props.owner !== owner || !props.open) return;
      storage().clearPurchaseRequestId(owner, option.skuId);
      setActiveSkuId(option.skuId);
      setPurchaseLink(link);
      const expMs = Date.parse(link.expiresAt);
      startWatching(owner, Number.isFinite(expMs) ? expMs : Date.now() + 30 * 60_000);
      if (!opensAlipayInNewTab() && isSafeAlipayPaymentUrl(link.purchaseURL)) {
        window.location.assign(link.purchaseURL);
      } else if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          qrSectionEl?.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
        });
      }
    } catch (err) {
      if (ctrl.signal.aborted || props.owner !== owner) return;
      if (props.adapter.isConflictError?.(err)) {
        setCatalogConfirmed(false);
        storage().clearPurchaseRequestId(owner, option.skuId);
        void loadProduct(owner, true);
      }
      setPurchaseError(err instanceof Error ? err.message : "暂时无法创建购买链接，请稍后重试。");
    } finally {
      if (purchaseController === ctrl) {
        purchaseController = null;
        setPendingSkuId(null);
      }
    }
  }

  createEffect(
    () => ({
      open: props.open,
      enabled: props.enabled,
      owner: props.owner,
      returned: props.returned,
      tick: props.refreshTick,
    }),
    ({ open, enabled, owner, returned, tick }, prev) => {
      if (!open || !enabled || !owner) {
        resetPurchaseState();
        return;
      }
      if (prev?.owner && prev.owner !== owner) {
        resetPurchaseState();
      }
      if (!prev?.open || prev.owner !== owner || !prev.enabled || prev.tick !== tick) {
        const force = Boolean(
          prev?.open && prev.owner === owner && prev.enabled && prev.tick !== tick,
        );
        void loadProduct(owner, force);
      }
      if (returned && (!prev?.open || !prev.returned || prev.owner !== owner)) {
        const saved = storage().readWatch(owner);
        if (saved) {
          baselineNet = saved.baselineNet;
          watchUntilMs = saved.expiresAt;
          setWatching(true);
        }
      }
    },
  );

  // Detect credit arrival when a live overview refresh completes.
  createEffect(
    () => ({ ov: props.adapter.getOverview(), isWatching: watching(), owner: props.owner }),
    ({ ov, isWatching, owner }) => {
      if (!isWatching || !ov || baselineNet === null || props.owner !== owner) return;
      const status = evaluateVibePayArrival(ov.account, baselineNet);
      if (status === "credited" || status === "debt_settled_zero_balance") {
        finishCredited(owner, status === "debt_settled_zero_balance");
      } else if (status === "insufficient_for_debt") {
        const shortfall = computeBillingDebtShortfall(ov.account);
        setPartialDebtNotice(
          shortfall > 0
            ? `已检测到新充值，仍需补足 ${shortfall} 积分后恢复使用。`
            : "已检测到新充值，正在等待自动结算完成。",
        );
      }
    },
  );

  createEffect(
    () => ({ watching: watching(), open: props.open, owner: props.owner }),
    ({ watching: isWatching, open, owner }) => {
      if (!isWatching || !open || !owner) return;
      const ctrl = new AbortController();
      let active = true;
      let checking = false;
      let done = false;
      let timer: ReturnType<typeof setTimeout> | undefined;

      const schedule = (ms: number) => {
        if (active && !done) {
          timer = setTimeout(() => {
            void check();
          }, ms);
        }
      };

      const check = async () => {
        if (!active || checking || done) return;
        if (Date.now() >= watchUntilMs) {
          done = true;
          baselineNet = null;
          watchUntilMs = 0;
          storage().clearWatch(owner);
          setWatching(false);
          return;
        }
        if (document.hidden) {
          schedule(4000);
          return;
        }
        checking = true;
        let delay = 4000;
        try {
          const latest = await props.adapter.refreshOverview({
            force: true,
            live: true,
            signal: ctrl.signal,
            ownerOverride: owner,
          });
          if (!active || props.owner !== owner) return;
          if (!latest || latest.account.vibePayUnavailable) {
            setPollError("自动刷新余额暂时失败，可点击上方「刷新」。");
            delay = 10_000;
            return;
          }
          setPollError("");
          const arrival = evaluateVibePayArrival(latest.account, baselineNet);
          if (arrival === "credited" || arrival === "debt_settled_zero_balance") {
            done = true;
            finishCredited(owner, arrival === "debt_settled_zero_balance");
            return;
          }
          if (arrival === "insufficient_for_debt") {
            const shortfall = computeBillingDebtShortfall(latest.account);
            setPartialDebtNotice(
              shortfall > 0
                ? `已检测到新充值，仍需补足 ${shortfall} 积分后恢复使用。`
                : "已检测到新充值，正在等待自动结算完成。",
            );
          }
        } catch {
          if (active) setPollError("自动刷新余额暂时失败，可点击上方「刷新」。");
          delay = 10_000;
        } finally {
          checking = false;
          schedule(delay);
        }
      };

      const onVisibilityChange = () => {
        if (!document.hidden) {
          if (timer) clearTimeout(timer);
          void check();
        }
      };

      schedule(4000);
      document.addEventListener("visibilitychange", onVisibilityChange);
      return () => {
        active = false;
        ctrl.abort();
        if (timer) clearTimeout(timer);
        document.removeEventListener("visibilitychange", onVisibilityChange);
      };
    },
  );

  const openInNewTab = () => opensAlipayInNewTab();

  const previewBadge = import.meta.env.DEV
    ? () => (
        <Show when={preview()}>
          <span class="ml-2 inline-block rounded-md bg-st-surface-subtle px-1.5 py-0.5 font-normal">
            仅供预览
          </span>
        </Show>
      )
    : () => null;

  return (
    <Show
      when={props.overviewReady}
      fallback={
        <EmptyState
          compact
          icon={<RefreshIcon variant="duotone" loading class="size-5" />}
          title="正在读取购买信息…"
        />
      }
    >
      <Show
        when={props.enabled || preview()}
        fallback={
          <EmptyState
            compact
            icon={<CoinsIcon variant="duotone" class="size-5" />}
            title="支付宝购买暂未开放"
            description="可先配置 API Key，使用自己的接口。"
          />
        }
      >
        <div class="flex min-w-0 flex-col gap-3">
          <Show when={arrivedNotice()}>
            <div
              role="status"
              class="rounded-xl bg-st-success-bg px-3 py-2 text-xs font-medium text-st-success"
            >
              {arrivedNotice()}
            </div>
          </Show>

          <Show when={partialDebtNotice()}>
            <div
              role="status"
              class="rounded-xl bg-st-warning-bg/75 px-3 py-2 text-xs font-medium text-st-warning"
            >
              {partialDebtNotice()}
            </div>
          </Show>

          <Show when={watching()}>
            <p role="status" class="m-0 text-xs text-st-muted">
              支付完成后页面将自动刷新余额。
            </p>
          </Show>

          <Show when={pollError()}>
            <p
              role="alert"
              class="m-0 rounded-xl bg-st-warning-bg px-3 py-2 text-xs text-st-warning"
            >
              {pollError()}
            </p>
          </Show>

          <Show when={productError()}>
            <div
              role="alert"
              class="flex items-center justify-between gap-2 rounded-xl bg-st-destructive-bg px-3 py-2 text-xs text-st-destructive-text"
            >
              <span class="min-w-0 flex-1">{productError()}</span>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => void loadProduct(props.owner, true)}
              >
                重试
              </Button>
            </div>
          </Show>

          <Show when={purchaseError()}>
            <p
              role="alert"
              class="m-0 rounded-xl bg-st-destructive-bg px-3 py-2 text-xs text-st-destructive-text"
            >
              {purchaseError()}
            </p>
          </Show>

          <Show
            when={
              !productError() &&
              (preview() ||
                catalogConfirmed() ||
                (productLoading() && Boolean(props.adapter.getPacks())))
            }
            fallback={
              <Show when={productLoading() && !productError()}>
                <EmptyState
                  compact
                  icon={<RefreshIcon variant="duotone" loading class="size-5" />}
                  title="正在加载购买套餐…"
                />
              </Show>
            }
          >
            <Show
              when={(preview() || props.adapter.getPacks()?.canPurchase) && options().length > 0}
              fallback={
                <EmptyState
                  compact
                  icon={<CoinsIcon variant="duotone" class="size-5" />}
                  title="当前暂无可购套餐"
                  description="可先配置 API Key，使用自己的接口。"
                />
              }
            >
              <table class="w-full table-fixed text-right tabular-nums text-sm">
                <thead class="text-xs text-st-muted">
                  <tr>
                    <th
                      scope="col"
                      class="w-[42%] py-2 pl-2 text-left font-medium sm:w-[34%] sm:pl-4"
                    >
                      套餐
                      {previewBadge()}
                    </th>
                    <th scope="col" class="hidden w-[18%] font-medium sm:table-cell">
                      积分
                    </th>
                    <th scope="col" class="hidden font-medium sm:table-cell">
                      每百积分
                    </th>
                    <th scope="col" class="pr-2 font-medium sm:pr-4">
                      价格
                    </th>
                    <th scope="col" class="w-24 sm:w-28">
                      <span class="sr-only">购买</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <For each={options()}>
                    {(opt) => {
                      const isBusy = () => pendingSkuId() === opt.skuId;
                      const isSelected = () =>
                        activeSkuId() === opt.skuId && Boolean(purchaseLink());
                      return (
                        <tr
                          class={[
                            "border-t border-st-separator",
                            { "bg-st-accent-bg/35": isSelected() },
                          ]}
                        >
                          <th
                            scope="row"
                            class="py-5 pr-1 pl-2 text-left font-medium text-st-foreground sm:pl-4"
                          >
                            <span class="block wrap-anywhere">{opt.displayName}</span>
                            <span class="text-xs font-normal text-st-muted sm:hidden">
                              {opt.credits.toLocaleString("zh-CN")} 积分
                            </span>
                          </th>
                          <td class="hidden font-semibold text-st-foreground sm:table-cell">
                            {opt.credits.toLocaleString("zh-CN")}
                          </td>
                          <td class="hidden text-xs text-st-muted sm:table-cell">
                            {opt.credits > 0
                              ? yuanFormat.format((Number(opt.price) * 100) / opt.credits)
                              : "—"}
                          </td>
                          <td class="pr-2 font-semibold text-st-foreground sm:pr-4">
                            {yuanFormat.format(Number(opt.price))}
                          </td>
                          <td class="text-right">
                            <DialogActionButton
                              mobile={props.mobile}
                              type="button"
                              variant={isSelected() ? "secondary" : "primary"}
                              size="sm"
                              disabled={Boolean(pendingSkuId()) || (!preview() && !canBuy())}
                              onClick={() => void startPurchase(opt)}
                            >
                              {preview()
                                ? "购买"
                                : isBusy()
                                  ? "获取中…"
                                  : isSelected()
                                    ? "重新获取"
                                    : "支付宝购买"}
                            </DialogActionButton>
                          </td>
                        </tr>
                      );
                    }}
                  </For>
                </tbody>
              </table>
            </Show>
          </Show>

          <Show when={purchaseLink()}>
            {(link) => (
              <div
                ref={qrSectionEl}
                class="flex flex-col items-center gap-2.5 rounded-2xl border border-st-separator bg-st-surface-subtle/50 p-4 text-center"
              >
                <Show
                  when={openInNewTab()}
                  fallback={
                    <>
                      <Show when={isSafeAlipayPaymentUrl(link().purchaseURL)}>
                        <a
                          href={link().purchaseURL}
                          data-variant="primary"
                          data-size="sm"
                          data-shape="default"
                          class="st-button st-focus-ring min-h-11 w-full justify-center"
                          onClick={() => {
                            const expMs = Date.parse(link().expiresAt);
                            startWatching(
                              props.owner,
                              Number.isFinite(expMs) ? expMs : Date.now() + 30 * 60_000,
                            );
                          }}
                        >
                          打开支付宝支付
                        </a>
                      </Show>
                      <p class="m-0 tabular-nums text-xs text-st-muted">
                        链接有效至 {formatClock(link().expiresAt)}
                      </p>
                      <Collapsible
                        open={qrCollapsedOpen()}
                        onOpenChange={setQrCollapsedOpen}
                        class="w-full"
                      >
                        <CollapsibleTrigger class="st-plain-button flex! min-h-10 w-full cursor-pointer items-center! justify-center! gap-1 text-xs font-medium text-st-muted">
                          <span>用另一台设备扫码支付</span>
                          <ChevronDownIcon
                            variant="duotone"
                            class={[
                              "size-3.5 shrink-0 motion-safe:transition-transform motion-safe:duration-150",
                              qrCollapsedOpen() ? "rotate-180" : "",
                            ]}
                          />
                        </CollapsibleTrigger>
                        <CollapsiblePanel class="flex flex-col items-center pt-2">
                          <img
                            src={link().purchaseQRCode}
                            alt="用支付宝扫码购买"
                            width={176}
                            height={176}
                            class="size-44 rounded-xl bg-st-on-accent object-contain p-2"
                            referrerpolicy="no-referrer"
                          />
                        </CollapsiblePanel>
                      </Collapsible>
                    </>
                  }
                >
                  <img
                    src={link().purchaseQRCode}
                    alt="用支付宝扫码购买"
                    width={176}
                    height={176}
                    class="size-44 rounded-xl bg-st-on-accent object-contain p-2"
                    referrerpolicy="no-referrer"
                  />
                  <p class="m-0 tabular-nums text-xs text-st-muted">
                    链接有效至 {formatClock(link().expiresAt)}
                  </p>
                  <Show when={isSafeAlipayPaymentUrl(link().purchaseURL)}>
                    <a
                      href={link().purchaseURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-variant="secondary"
                      data-size="sm"
                      data-shape="default"
                      class="st-button st-focus-ring"
                      onClick={() => {
                        const expMs = Date.parse(link().expiresAt);
                        startWatching(
                          props.owner,
                          Number.isFinite(expMs) ? expMs : Date.now() + 30 * 60_000,
                        );
                      }}
                    >
                      打开支付宝
                    </a>
                  </Show>
                </Show>
              </div>
            )}
          </Show>
        </div>
      </Show>
    </Show>
  );
}
