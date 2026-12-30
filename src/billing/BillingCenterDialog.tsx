import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/solid/collapsible";
import { createEffect, createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "../components/Dialog/Dialog";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "../components/SegmentedControl/SegmentedControl";
import { EmptyState } from "../components/Shell/EmptyState";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import { ChevronDownIcon, CoinsIcon, RefreshIcon, SettingsIcon } from "../icons";
import { MobileSheet } from "../mobile/MobileSheet";
import { useOptionalStudia } from "../provider";
import { BillingPurchaseSection } from "./BillingPurchaseSection";
import {
  computeBillingDebtShortfall,
  formatBillingDateTime,
  formatCacheDiscountLabel,
  formatModelCostHint,
  formatOffpeakDiscountLabel,
  formatOffpeakMinChargeClause,
  getOffpeakRate,
  hasModelPricing,
  hasOffpeakDiscount,
  isBeijingOffPeakNow,
  syncBeijingOffPeakClock,
  type BillingBonusGrantEntry,
  type BillingCenterAdapter,
  type BillingCenterTab,
  type BillingModelItem,
  type BillingPackOption,
  type BillingUsageLedgerEntry,
} from "./core";

const TAB_ITEMS: readonly { value: BillingCenterTab; label: string }[] = [
  { value: "purchase", label: "购买积分" },
  { value: "ledger", label: "消耗明细" },
];

export interface BillingCenterDialogProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  initialTab?: BillingCenterTab;
  mobile?: boolean;
  storagePrefix: string;
  serverConnected?: boolean;
  previewBalance?: number | null;
  previewBalanceLabel?: string;
  previewBalanceNotice?: string;
  offlinePurchaseTitle?: string;
  offlinePurchaseDescription?: string;
  offlineLedgerDescription?: string;
  aiSettingsLabel?: string;
  previewPacks?: readonly BillingPackOption[];
  formatDateTime?: (value: string | number) => string;
  formatClockTime?: (iso: string) => string;
  adapter: BillingCenterAdapter;
  onOpenAiSettings?: () => void;
}

export function BillingCenterDialog(props: BillingCenterDialogProps) {
  const studia = useOptionalStudia();
  const isMobile = () => props.mobile ?? studia?.platform() === "mobile";
  const isServerConnected = () => props.serverConnected ?? true;
  const formatDate = (value: string | number) =>
    (props.formatDateTime ?? formatBillingDateTime)(value);

  const [activeTab, setActiveTab] = createSignal<BillingCenterTab>("purchase");
  const [purchaseRefreshTick, setPurchaseRefreshTick] = createSignal(0);
  const [pricingDetailsOpen, setPricingDetailsOpen] = createSignal(false);

  const [ledgerItems, setLedgerItems] = createSignal<BillingUsageLedgerEntry[]>([]);
  const [bonusGrants, setBonusGrants] = createSignal<BillingBonusGrantEntry[]>([]);
  const [ledgerMore, setLedgerMore] = createSignal(false);
  const [ledgerLoading, setLedgerLoading] = createSignal(false);
  const [ledgerError, setLedgerError] = createSignal("");

  let currentTab: BillingCenterTab = "purchase";
  let currentLedgerBefore = 0;
  let ledgerLoaded = false;

  let overviewController: AbortController | null = null;
  let ledgerController: AbortController | null = null;

  function abortAll() {
    overviewController?.abort();
    ledgerController?.abort();
    overviewController = null;
    ledgerController = null;
  }

  onCleanup(abortAll);

  async function loadOverview(ownerOverride?: string, connected = isServerConnected()) {
    if (!connected) return;
    overviewController?.abort();
    const ctrl = new AbortController();
    overviewController = ctrl;
    try {
      await props.adapter.refreshOverview({
        force: true,
        live: true,
        signal: ctrl.signal,
        ownerOverride,
      });
    } catch {
      // Error state is managed by the host adapter.
    } finally {
      if (overviewController === ctrl) {
        overviewController = null;
      }
    }
  }

  async function loadLedger(
    reset: boolean,
    ownerOverride?: string,
    connected = isServerConnected(),
  ) {
    if (!connected) {
      ledgerLoaded = true;
      setLedgerItems([]);
      setBonusGrants([]);
      setLedgerMore(false);
      return;
    }
    ledgerController?.abort();
    const ctrl = new AbortController();
    ledgerController = ctrl;
    const before = reset ? 0 : currentLedgerBefore;
    if (reset) {
      currentLedgerBefore = 0;
      setLedgerItems([]);
      setBonusGrants([]);
      setLedgerMore(false);
    }
    setLedgerLoading(true);
    setLedgerError("");
    try {
      const page = await props.adapter.fetchLedger(
        { before, limit: 20 },
        ctrl.signal,
        ownerOverride,
      );
      if (ctrl.signal.aborted || !page) return;
      ledgerLoaded = true;
      const incoming = page.items ?? [];
      if (reset) {
        setLedgerItems(incoming);
        setBonusGrants(page.grants ?? []);
      } else {
        setLedgerItems((prev) => {
          const seen = new Set(prev.map((e) => e.id));
          const merged = [...prev];
          for (const item of incoming) {
            if (!seen.has(item.id)) merged.push(item);
          }
          return merged;
        });
      }
      if (incoming.length > 0) {
        currentLedgerBefore = incoming[incoming.length - 1]!.id;
      }
      setLedgerMore(Boolean(page.more));
    } catch (err) {
      if (ctrl.signal.aborted) return;
      setLedgerError(err instanceof Error ? err.message : "读取消耗明细失败，请稍后重试。");
    } finally {
      if (ledgerController === ctrl) {
        ledgerController = null;
        setLedgerLoading(false);
      }
    }
  }

  function handleTabChange(nextTab: BillingCenterTab, ownerOverride?: string) {
    currentTab = nextTab;
    setActiveTab(nextTab);
    if (nextTab === "ledger" && !ledgerLoaded) {
      void loadLedger(true, ownerOverride);
    }
  }

  function handleRefresh() {
    syncBeijingOffPeakClock();
    ledgerLoaded = false;
    void loadOverview();
    if (currentTab === "ledger") {
      void loadLedger(true);
    } else {
      setPurchaseRefreshTick((n) => n + 1);
    }
  }

  function handleCredited() {
    ledgerLoaded = false;
    if (currentTab === "ledger") {
      void loadLedger(true);
    }
  }

  createEffect(
    () => ({
      open: props.open,
      initialTab: props.initialTab,
      owner: props.adapter.getOwner(),
      connected: isServerConnected(),
    }),
    ({ open, initialTab, owner, connected }, prev) => {
      if (open && !prev?.open) {
        syncBeijingOffPeakClock();
      }
      if (open && (!prev?.open || prev?.owner !== owner || prev?.connected !== connected)) {
        const target = initialTab ?? "purchase";
        currentTab = target;
        ledgerLoaded = false;
        setActiveTab(target);
        if (connected && owner) {
          void loadOverview(owner, connected);
          void props.adapter.refreshModels?.();
        }
        if (target === "ledger") {
          void loadLedger(true, owner, connected);
        }
      } else if (open && initialTab && initialTab !== prev?.initialTab) {
        handleTabChange(initialTab, owner);
      }
      if (!open && prev?.open) {
        abortAll();
        props.adapter.clearReturnedFromPayment();
      }
    },
  );

  const currentOwner = createMemo(() => props.adapter.getOwner());
  const overview = () => props.adapter.getOverview();
  const acc = () => overview()?.account;
  const balance = () => acc()?.balance ?? 0;
  const bonusBalance = () => acc()?.bonusBalance ?? 0;
  const pendingDeductions = () => acc()?.pendingDeductions ?? 0;
  const failedDeductions = () => acc()?.failedDeductions ?? 0;
  const debtShortfall = () => computeBillingDebtShortfall(acc());
  const lowBalance = () =>
    isServerConnected() &&
    Boolean(overview()) &&
    (failedDeductions() > 0 || (balance() <= 0 && (acc()?.totalConsumed ?? 0) > 0));

  const heroBalanceText = () => {
    if (!isServerConnected()) {
      return props.previewBalance !== null && props.previewBalance !== undefined
        ? props.previewBalance.toLocaleString("zh-CN")
        : "—";
    }
    if (overview()) return balance().toLocaleString("zh-CN");
    return props.adapter.isOverviewLoading() ? "…" : "—";
  };

  const pricedModels = createMemo<BillingModelItem[]>(() =>
    props.adapter.getModels().filter((m) => m.available && hasModelPricing(m)),
  );
  const hasTextOnlyModel = createMemo(() => pricedModels().some((m) => m.supportsVision === false));
  const hasActiveOffpeakDiscount = (m: BillingModelItem) =>
    hasOffpeakDiscount(m) && ((m.inputCreditsPer1M ?? 0) > 0 || (m.outputCreditsPer1M ?? 0) > 0);
  const hasAnyOffpeakModel = createMemo(() =>
    pricedModels().some((m) => hasActiveOffpeakDiscount(m)),
  );
  const offpeakMinChargeClause = createMemo(() => formatOffpeakMinChargeClause(pricedModels()));
  const modelLabelMap = createMemo(
    () => new Map(props.adapter.getModels().map((m) => [m.id, m.label])),
  );

  const aiSettingsLabel = () => props.aiSettingsLabel ?? "配置 API Key";

  function jumpToAiSettings() {
    props.onOpenChange(false);
    props.onOpenAiSettings?.();
  }

  function renderBody() {
    return (
      <div class="flex min-h-0 min-w-0 flex-1 flex-col gap-3.5">
        <div class="flex shrink-0 flex-col gap-3.5">
          <Show when={isServerConnected() && props.adapter.getOverviewError()}>
            <div
              role="alert"
              class="flex items-center justify-between gap-2 rounded-xl bg-st-destructive-bg px-3 py-2 text-xs text-st-destructive-text"
            >
              <span class="min-w-0 flex-1">{props.adapter.getOverviewError()}</span>
              <Button type="button" variant="ghost" size="xs" onClick={handleRefresh}>
                重试
              </Button>
            </div>
          </Show>

          <div
            class={[
              "relative isolate overflow-hidden rounded-2xl p-4 sm:px-5",
              lowBalance()
                ? "bg-st-warning-bg/70"
                : "bg-linear-to-br from-st-accent-bg via-st-accent-bg/65 to-st-surface-subtle",
            ]}
          >
            <Show when={!lowBalance()}>
              <div
                aria-hidden="true"
                class="pointer-events-none absolute -top-24 -right-12 -z-10 size-72 rounded-full border-[24px] border-st-accent/5 p-5"
              >
                <div class="size-full rounded-full border-[24px] border-st-accent/5" />
              </div>
            </Show>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <div>
                    <div class="text-xs font-medium text-st-muted">
                      {isServerConnected()
                        ? "可用积分"
                        : (props.previewBalanceLabel ?? "本地体验余额")}
                    </div>
                    <div class="mt-1.5 flex items-baseline">
                      <span
                        class={[
                          "tabular-nums text-[34px] leading-none font-semibold tracking-[-0.035em]",
                          lowBalance() ? "text-st-warning" : "text-st-foreground",
                        ]}
                      >
                        {heroBalanceText()}
                      </span>
                    </div>
                  </div>
                  <Show when={isServerConnected() && acc()?.totalConsumed !== undefined}>
                    <div class="border-l border-st-separator pl-6">
                      <div class="text-xs font-medium text-st-muted">累计消耗</div>
                      <div class="mt-1.5 tabular-nums text-[34px] leading-none font-semibold tracking-[-0.035em] text-st-foreground">
                        {(acc()?.totalConsumed ?? 0).toLocaleString("zh-CN")}
                      </div>
                    </div>
                  </Show>
                </div>
                <Show when={!isServerConnected() && props.previewBalanceNotice}>
                  <p class="mt-1.5 mb-0 text-xs text-st-muted">{props.previewBalanceNotice}</p>
                </Show>
                <Show
                  when={isServerConnected() && bonusBalance() > 0 && bonusBalance() < balance()}
                >
                  <p class="mt-1 mb-0 tabular-nums text-xs text-st-muted">
                    赠送及补偿积分 {bonusBalance().toLocaleString("zh-CN")} 优先抵扣
                  </p>
                </Show>
                <Show when={isServerConnected() && failedDeductions() > 0}>
                  <p class="mt-1 mb-0 tabular-nums text-xs text-st-warning">
                    {debtShortfall() > 0
                      ? `账户有 ${debtShortfall()} 积分待补足，充值后自动恢复使用`
                      : "账户积分正在自动结算，稍后自动恢复使用"}
                  </p>
                </Show>
                <Show
                  when={isServerConnected() && failedDeductions() === 0 && pendingDeductions() > 0}
                >
                  <p class="mt-1 mb-0 tabular-nums text-xs text-st-muted">
                    {debtShortfall() > 0
                      ? `有 ${pendingDeductions()} 积分待扣减，还需补足 ${debtShortfall()} 积分`
                      : `有 ${pendingDeductions()} 积分正在结算扣减中`}
                  </p>
                </Show>
                <Show when={isServerConnected() && acc()?.vibePayUnavailable}>
                  <p class="mt-1 mb-0 text-xs text-st-warning">
                    暂时无法读取支付宝额度，请稍后刷新
                  </p>
                </Show>
              </div>

              <Show when={props.onOpenAiSettings}>
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  class="shrink-0"
                  onClick={jumpToAiSettings}
                >
                  <SettingsIcon variant="duotone" class="size-3.5 shrink-0" />
                  <span>{aiSettingsLabel()}</span>
                </Button>
              </Show>
            </div>
          </div>

          <SegmentedControl
            aria-label="积分中心分页"
            value={activeTab()}
            onValueChange={(next) => {
              if (next === "purchase" || next === "ledger") {
                handleTabChange(next);
              }
            }}
            fullWidth
          >
            <For each={TAB_ITEMS}>
              {(item) => (
                <SegmentedControlItem value={item.value}>{item.label}</SegmentedControlItem>
              )}
            </For>
          </SegmentedControl>
        </div>

        <Show when={activeTab() === "purchase"}>
          <div class="min-h-0 overflow-y-auto overscroll-contain">
            <Show
              when={isServerConnected()}
              fallback={
                <EmptyState
                  compact
                  icon={<CoinsIcon variant="duotone" class="size-5" />}
                  title={props.offlinePurchaseTitle ?? "联调后开启在线充值"}
                  description={
                    props.offlinePurchaseDescription ??
                    "复用大观共享支付宝 Vibe Pay 钱包（一次充值，两站通用）。当前可先配置自带 API Key。"
                  }
                  actions={
                    props.onOpenAiSettings ? (
                      <Button type="button" variant="primary" size="sm" onClick={jumpToAiSettings}>
                        {aiSettingsLabel()}
                      </Button>
                    ) : undefined
                  }
                />
              }
            >
              <div class="flex min-w-0 flex-col gap-3">
                <BillingPurchaseSection
                  adapter={props.adapter}
                  storagePrefix={props.storagePrefix}
                  mobile={isMobile()}
                  open={props.open}
                  owner={currentOwner()}
                  enabled={Boolean(overview()?.selfServeRechargeEnabled)}
                  overviewReady={Boolean(overview())}
                  returned={props.adapter.getReturnedFromPayment()}
                  refreshTick={purchaseRefreshTick()}
                  previewPacks={props.previewPacks}
                  formatClockTime={props.formatClockTime}
                  onCredited={handleCredited}
                />
                <Show when={pricedModels().length > 0}>
                  <div class="flex flex-col gap-2 border-t border-st-separator/70 pt-3">
                    <div class="flex items-baseline justify-between gap-2">
                      <span class="text-xs font-medium text-st-foreground">模型计费参考</span>
                      <span class="text-xs text-st-subtle-foreground">
                        按各模型默认思考档位单轮估算
                      </span>
                    </div>
                    <div class="flex flex-col gap-1.5">
                      <For each={pricedModels()}>
                        {(model) => (
                          <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-[10px] bg-st-surface-subtle/75 px-3 py-2">
                            <div class="min-w-0 flex-1">
                              <div class="flex min-w-0 flex-wrap items-center gap-1.5">
                                <span class="truncate text-xs font-medium text-st-foreground">
                                  {model.label}
                                </span>
                                <Show when={hasTextOnlyModel()}>
                                  <span class="shrink-0 rounded-full bg-st-surface/85 px-1.5 py-0.5 text-xs text-st-subtle-foreground">
                                    {model.supportsVision === false ? "纯文本" : "支持读图"}
                                  </span>
                                </Show>
                                <Show when={hasActiveOffpeakDiscount(model)}>
                                  <span
                                    class={[
                                      "shrink-0 rounded-full px-1.5 py-0.5 text-xs",
                                      isBeijingOffPeakNow()
                                        ? "bg-st-success-bg font-medium text-st-success"
                                        : "bg-st-surface/85 text-st-subtle-foreground",
                                    ]}
                                  >
                                    {isBeijingOffPeakNow()
                                      ? `当前闲时 ${formatOffpeakDiscountLabel(model.offpeakDiscountBps)}`
                                      : `闲时 ${formatOffpeakDiscountLabel(model.offpeakDiscountBps)}`}
                                  </span>
                                </Show>
                              </div>
                              <Show when={model.desc}>
                                <p class="mt-0.5 mb-0 truncate text-xs text-st-subtle-foreground">
                                  {model.desc}
                                </p>
                              </Show>
                            </div>
                            <div class="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums text-xs">
                              <span class="font-medium text-st-foreground">
                                {formatModelCostHint(model)}
                              </span>
                              <Show when={(model.minChargeCredits ?? 0) > 1}>
                                <span class="text-st-subtle-foreground">
                                  起扣 {model.minChargeCredits} 积分
                                </span>
                              </Show>
                            </div>
                          </div>
                        )}
                      </For>
                    </div>
                    <Collapsible
                      open={pricingDetailsOpen()}
                      onOpenChange={setPricingDetailsOpen}
                      class="pt-1"
                    >
                      <CollapsibleTrigger class="st-plain-button flex! min-h-8 w-full cursor-pointer items-center! justify-center! gap-1 text-xs font-medium text-st-muted [@media(hover:hover)]:hover:text-st-foreground">
                        <span>
                          {hasAnyOffpeakModel() ? "查看费率明细与闲时说明" : "查看费率明细"}
                        </span>
                        <ChevronDownIcon
                          variant="duotone"
                          class={[
                            "size-3.5 shrink-0 motion-safe:transition-transform motion-safe:duration-150",
                            pricingDetailsOpen() ? "rotate-180" : "",
                          ]}
                        />
                      </CollapsibleTrigger>
                      <CollapsiblePanel class="flex flex-col gap-2 pt-2">
                        <div class="flex flex-col gap-1 rounded-[10px] bg-st-surface-subtle/60 px-3 py-2 tabular-nums text-xs text-st-muted">
                          <p class="m-0 pb-1 text-st-subtle-foreground">
                            按整积分扣除，多扣的零头会自动留存，下次任意 AI 请求优先抵扣。
                          </p>
                          <For each={pricedModels()}>
                            {(model) => (
                              <div class="flex flex-wrap items-center justify-between gap-2">
                                <span class="text-st-foreground">{model.label}</span>
                                <span>
                                  输入 {model.inputCreditsPer1M} / 输出 {model.outputCreditsPer1M}
                                  （每百万 Token） · 缓存{" "}
                                  {formatCacheDiscountLabel(model.cacheDiscountBps)}
                                  <Show when={hasActiveOffpeakDiscount(model)}>
                                    <span>
                                      {" "}
                                      · 闲时 {getOffpeakRate(model).inputCreditsPer1M} /{" "}
                                      {getOffpeakRate(model).outputCreditsPer1M}
                                    </span>
                                  </Show>
                                </span>
                              </div>
                            )}
                          </For>
                        </div>
                        <p class="m-0 text-xs leading-relaxed text-st-muted">
                          按实际消耗的输入、输出及缓存命中 Token
                          计费，提高思考程度会增加推导耗时与积分消耗
                          <Show when={hasAnyOffpeakModel()}>
                            ；带「闲时」标签的模型在工作日
                            09:00–12:00、14:00–18:00（北京时间）按标准费率计费，其余时段与周末自动享闲时折扣（按请求发起时刻锁定
                            {offpeakMinChargeClause()}）
                          </Show>
                          ；使用自带 API Key 不扣积分。
                        </p>
                      </CollapsiblePanel>
                    </Collapsible>
                  </div>
                </Show>
              </div>
            </Show>
          </div>
        </Show>

        <Show when={activeTab() === "ledger"}>
          <div class="min-h-0 overflow-y-auto overscroll-contain">
            <div class="flex min-w-0 flex-col gap-2.5">
              <Show when={ledgerError()}>
                <div
                  role="alert"
                  class="flex items-center justify-between gap-2 rounded-xl bg-st-destructive-bg px-3 py-2 text-xs text-st-destructive-text"
                >
                  <span>{ledgerError()}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    disabled={ledgerLoading()}
                    onClick={() => void loadLedger(true)}
                    class={
                      isMobile()
                        ? "min-h-11 shrink-0 px-2 text-xs text-st-destructive-text"
                        : "h-6 shrink-0 px-2 text-xs text-st-destructive-text"
                    }
                  >
                    <RefreshIcon variant="duotone" class="size-3 shrink-0" />
                    <span>重试</span>
                  </Button>
                </div>
              </Show>

              <Show
                when={ledgerItems().length > 0 || bonusGrants().length > 0}
                fallback={
                  <Show when={!ledgerError()}>
                    <EmptyState
                      compact
                      icon={
                        ledgerLoading() ? (
                          <RefreshIcon variant="duotone" loading class="size-5" />
                        ) : (
                          <CoinsIcon variant="duotone" class="size-5" />
                        )
                      }
                      title={ledgerLoading() ? "正在读取消耗明细…" : "暂无消耗记录"}
                      description={
                        !isServerConnected() && !ledgerLoading()
                          ? props.offlineLedgerDescription
                          : undefined
                      }
                    />
                  </Show>
                }
              >
                <Show when={bonusGrants().length > 0}>
                  <ul
                    aria-label="补偿与赠送"
                    class="m-0 list-none divide-y divide-st-separator rounded-xl bg-st-surface-subtle/65 px-3 sm:px-4"
                  >
                    <For each={bonusGrants()}>
                      {(grant) => (
                        <li class="flex items-center gap-3 py-2.5 tabular-nums">
                          <CoinsIcon variant="duotone" class="size-4 shrink-0 text-st-success" />
                          <div class="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
                            <span class="wrap-anywhere text-xs font-medium text-st-foreground">
                              {grant.reason || "站内积分补偿"}
                            </span>
                            <span class="text-xs text-st-muted">{formatDate(grant.createdAt)}</span>
                          </div>
                          <span class="shrink-0 text-xs font-semibold text-st-success">
                            +{grant.amount.toLocaleString("zh-CN")}
                          </span>
                        </li>
                      )}
                    </For>
                  </ul>
                </Show>
                <Show when={ledgerItems().length > 0}>
                  <table
                    aria-label="AI 消耗明细"
                    class="w-full table-fixed text-right tabular-nums text-xs"
                  >
                    <thead class="sticky top-0 z-10 bg-st-surface/95 text-xs text-st-muted backdrop-blur-md">
                      <tr>
                        <th
                          scope="col"
                          class="hidden w-[30%] py-2 pl-4 text-left font-medium sm:table-cell"
                        >
                          时间
                        </th>
                        <th scope="col" class="py-2 text-left font-medium">
                          模型
                        </th>
                        <th scope="col" class="w-[24%] pr-1 font-medium sm:w-[22%] sm:pr-4">
                          扣除积分
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <For each={ledgerItems()}>
                        {(entry) => {
                          const tokenDetail = () => {
                            const base = `输入 ${entry.inputTokens.toLocaleString("zh-CN")} · 输出 ${entry.outputTokens.toLocaleString("zh-CN")} Token`;
                            return (entry.cachedInputTokens ?? 0) > 0
                              ? `${base}（含缓存 ${(entry.cachedInputTokens ?? 0).toLocaleString("zh-CN")}）`
                              : base;
                          };
                          return (
                            <tr class="border-t border-st-separator text-st-muted [@media(hover:hover)]:hover:bg-st-surface-subtle/50">
                              <td class="hidden py-3 pl-4 text-left text-xs sm:table-cell">
                                {formatDate(entry.createdAt)}
                              </td>
                              <th scope="row" class="py-2 text-left font-medium text-st-foreground">
                                <span class="flex flex-wrap items-baseline gap-x-2 wrap-anywhere">
                                  {modelLabelMap().get(entry.modelAlias) ??
                                    (entry.modelAlias || "官方 AI")}
                                  <span class="text-xs font-normal text-st-muted sm:hidden">
                                    {formatDate(entry.createdAt)}
                                  </span>
                                </span>
                                <span class="block text-xs font-normal text-st-muted sm:hidden">
                                  {tokenDetail()}
                                </span>
                              </th>
                              <td class="pr-1 font-semibold text-st-foreground sm:pr-4">
                                <HintTooltip
                                  label={tokenDetail()}
                                  side="left"
                                  render={(tp) => (
                                    <span
                                      {...tp}
                                      class="cursor-default underline decoration-dotted decoration-st-subtle-foreground/55 underline-offset-2"
                                    >
                                      −{entry.creditsCharged.toLocaleString("zh-CN")}
                                    </span>
                                  )}
                                />
                              </td>
                            </tr>
                          );
                        }}
                      </For>
                    </tbody>
                  </table>
                </Show>
              </Show>

              <Show when={ledgerMore()}>
                <div class="flex justify-center pt-1">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={ledgerLoading()}
                    onClick={() => void loadLedger(false)}
                  >
                    {ledgerLoading() ? "加载中…" : "加载更多记录"}
                  </Button>
                </div>
              </Show>
            </div>
          </div>
        </Show>
      </div>
    );
  }

  return (
    <Show
      when={isMobile()}
      fallback={
        <Dialog open={props.open} onOpenChange={(next) => props.onOpenChange(next)}>
          <DialogBackdrop />
          <DialogContent class="flex h-[min(600px,calc(var(--shell-height,100dvh)*0.84))] w-[640px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden bg-st-surface p-0">
            <div class="flex items-center justify-between gap-3 border-b border-st-separator px-5 py-3">
              <div class="flex min-w-0 items-center gap-2.5">
                <span
                  class="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-st-surface-subtle text-st-accent-text"
                  aria-hidden="true"
                >
                  <CoinsIcon variant="luminous" class="size-5 shrink-0" />
                </span>
                <DialogTitle class="text-[15px] font-semibold tracking-[-0.015em] text-st-foreground">
                  积分与账单
                </DialogTitle>
              </div>
              <Show when={isServerConnected()}>
                <HintTooltip
                  label="刷新"
                  side="bottom"
                  disabled={props.adapter.isOverviewLoading()}
                  onPress={handleRefresh}
                  render={(tp) => (
                    <Button
                      {...tp}
                      type="button"
                      variant="ghost"
                      size="sm"
                      iconOnly
                      aria-label="刷新账单与余额"
                      disabled={props.adapter.isOverviewLoading()}
                      class="size-8 text-st-muted [@media(hover:hover)]:hover:text-st-foreground"
                    >
                      <RefreshIcon
                        variant="duotone"
                        loading={props.adapter.isOverviewLoading()}
                        class="size-4 shrink-0"
                      />
                    </Button>
                  )}
                />
              </Show>
            </div>

            <div class="flex min-h-0 flex-1 flex-col px-5 py-4">{renderBody()}</div>
          </DialogContent>
        </Dialog>
      }
    >
      <MobileSheet
        bodyClass="flex flex-col overflow-hidden!"
        open={props.open}
        onOpenChange={(next) => props.onOpenChange(next)}
        expandable
        title="积分与账单"
        ariaLabel="积分与账单"
        titleAction={
          <Show when={isServerConnected()}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              class="-my-2 -mr-3 min-h-11 text-st-accent-text!"
              disabled={props.adapter.isOverviewLoading()}
              onClick={handleRefresh}
            >
              刷新
            </Button>
          </Show>
        }
      >
        {renderBody()}
      </MobileSheet>
    </Show>
  );
}
