import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Button } from "../Button/Button";
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "../Dialog/Dialog";
import { SegmentedControl, SegmentedControlItem } from "../SegmentedControl/SegmentedControl";
import { HintTooltip } from "../Tooltip/Tooltip";

export interface CreditsDialogTab<TTabId extends string = string> {
  value: TTabId;
  label: string;
}

export interface CreditsDialogShellProps<TTabId extends string = string> {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  title?: string;
  icon?: JSX.Element;
  onRefresh?: () => void;
  refreshing?: boolean;
  refreshLabel?: string;
  refreshAriaLabel?: string;
  refreshIcon?: JSX.Element;
  tabs?: readonly CreditsDialogTab<TTabId>[];
  activeTab?: TTabId;
  onTabChange?: (tab: TTabId) => void;
  tabsAriaLabel?: string;
  error?: string;
  onRetryError?: () => void;
  retryLabel?: string;
  balanceCard?: JSX.Element;
  class?: string;
  children: JSX.Element;
}

function DefaultRefreshIcon(props: { spinning?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      class={["size-4 shrink-0", props.spinning && "motion-safe:animate-spin"]}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </svg>
  );
}

/** Domain-agnostic credits, top-up packs, and usage ledger dialog shell. */
export function CreditsDialogShell<TTabId extends string = string>(
  props: CreditsDialogShellProps<TTabId>,
) {
  const hasTabs = () =>
    Boolean(props.tabs && props.tabs.length > 0 && props.activeTab !== undefined);

  return (
    <Dialog open={props.open} onOpenChange={(next) => props.onOpenChange(next)}>
      <DialogBackdrop />
      <DialogContent
        class={
          props.class
            ? `flex h-[min(600px,84dvh)] w-[640px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-st-surface p-0 ${props.class}`
            : "flex h-[min(600px,84dvh)] w-[640px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-st-surface p-0"
        }
      >
        <div class="flex shrink-0 items-center justify-between gap-3 border-b border-st-separator px-5 py-3">
          <div class="flex min-w-0 items-center gap-2.5">
            <Show when={props.icon}>
              <span
                class="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-st-surface-subtle text-st-accent-text"
                aria-hidden="true"
              >
                {props.icon}
              </span>
            </Show>
            <DialogTitle class="text-[15px] font-semibold tracking-[-0.015em] text-st-foreground">
              {props.title ?? "积分与账单"}
            </DialogTitle>
          </div>
          <Show when={props.onRefresh}>
            <HintTooltip
              label={props.refreshLabel ?? "刷新"}
              side="bottom"
              disabled={props.refreshing}
              onPress={props.onRefresh}
              render={(tp) => (
                <Button
                  {...tp}
                  variant="ghost"
                  size="sm"
                  iconOnly
                  aria-label={props.refreshAriaLabel ?? "刷新账单与余额"}
                  disabled={props.refreshing}
                  class="size-8 text-st-muted [@media(hover:hover)]:hover:text-st-foreground"
                >
                  <Show
                    when={props.refreshIcon}
                    fallback={<DefaultRefreshIcon spinning={props.refreshing} />}
                  >
                    {props.refreshIcon}
                  </Show>
                </Button>
              )}
            />
          </Show>
        </div>

        <div class="st-scroll-gutter-balanced min-h-0 flex-1 overflow-y-auto overscroll-contain py-4 [--st-scroll-px:1.25rem]">
          <div class="flex min-w-0 flex-col gap-3.5">
            <Show when={props.error}>
              <div
                role="alert"
                class="flex items-center justify-between gap-2 rounded-xl bg-st-destructive-bg px-3 py-2 text-xs text-st-destructive-text"
              >
                <span class="min-w-0 flex-1">{props.error}</span>
                <Show when={props.onRetryError}>
                  <Button variant="ghost" size="xs" onClick={props.onRetryError}>
                    {props.retryLabel ?? "重试"}
                  </Button>
                </Show>
              </div>
            </Show>

            <Show when={props.balanceCard}>{props.balanceCard}</Show>

            <Show when={hasTabs()}>
              <SegmentedControl
                aria-label={props.tabsAriaLabel ?? "积分中心分页"}
                value={props.activeTab}
                onValueChange={(next) => {
                  if (next) props.onTabChange?.(next as TTabId);
                }}
                fullWidth
              >
                <For each={props.tabs}>
                  {(item) => (
                    <SegmentedControlItem value={item.value}>{item.label}</SegmentedControlItem>
                  )}
                </For>
              </SegmentedControl>
            </Show>

            {props.children}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export interface CreditsBalanceCardProps {
  label?: string;
  value: string | number;
  unit?: string;
  tone?: "default" | "warning";
  notices?: JSX.Element;
  action?: JSX.Element;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

/** Hero balance summary card used inside `CreditsDialogShell`. */
export function CreditsBalanceCard(props: CreditsBalanceCardProps) {
  const isWarning = () => props.tone === "warning";
  return (
    <div
      class={[
        "rounded-2xl border p-3.5 sm:p-4",
        isWarning()
          ? "border-st-warning-border bg-st-warning-bg/70"
          : "border-st-separator bg-st-surface-subtle/60",
        props.class,
      ]}
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="text-xs font-medium text-st-muted">{props.label ?? "可用余额"}</div>
          <div class="mt-1 flex flex-wrap items-baseline gap-2">
            <span
              class={[
                "tabular-nums text-[26px] leading-none font-semibold tracking-[-0.025em]",
                isWarning() ? "text-st-warning" : "text-st-foreground",
              ]}
            >
              {props.value}
            </span>
            <Show when={props.unit !== ""}>
              <span class="text-xs font-medium text-st-muted">{props.unit ?? "积分"}</span>
            </Show>
          </div>
          <Show when={props.notices}>{props.notices}</Show>
        </div>
        <Show when={props.action}>{props.action}</Show>
      </div>
    </div>
  );
}

export interface CreditsPackItem {
  id: string;
  name: string;
  subtitle?: string;
  priceLabel: string;
  actionLabel: string;
  busy?: boolean;
  selected?: boolean;
  disabled?: boolean;
}

export interface CreditsPackGridProps {
  items: readonly CreditsPackItem[];
  disabled?: boolean;
  onSelect: (item: CreditsPackItem) => void;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

/** Responsive two-column credit pack purchase grid. */
export function CreditsPackGrid(props: CreditsPackGridProps) {
  return (
    <div class={["grid grid-cols-1 gap-2.5 sm:grid-cols-2", props.class]}>
      <For each={props.items}>
        {(item) => (
          <div
            class={[
              "flex flex-col gap-2.5 rounded-2xl border p-3.5",
              item.selected
                ? "border-st-accent/40 bg-st-accent-bg/35"
                : "border-st-separator bg-st-surface",
            ]}
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="truncate text-xs font-semibold text-st-foreground">{item.name}</div>
                <Show when={item.subtitle}>
                  <div class="mt-0.5 tabular-nums text-xs text-st-muted">{item.subtitle}</div>
                </Show>
              </div>
              <span class="shrink-0 tabular-nums text-sm font-semibold text-st-foreground">
                {item.priceLabel}
              </span>
            </div>
            <Button
              variant={item.selected ? "secondary" : "primary"}
              size="sm"
              fullWidth
              disabled={Boolean(props.disabled || item.disabled || item.busy)}
              onClick={() => props.onSelect(item)}
            >
              {item.actionLabel}
            </Button>
          </div>
        )}
      </For>
    </div>
  );
}

function isSafePaymentUrl(raw: string | undefined): raw is string {
  return Boolean(raw && /^(?:https|alipays):\/\//i.test(raw.trim()));
}

export interface CreditsPaymentPanelProps {
  qrSrc?: string;
  qrAlt?: string;
  expiryLabel?: string;
  actionHref?: string;
  actionLabel?: string;
  openInNewTab?: boolean;
  onActionClick?: () => void;
  extra?: JSX.Element;
  ref?: JSX.Ref<HTMLDivElement>;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

/** Centered payment QR & safe checkout link panel. */
export function CreditsPaymentPanel(props: CreditsPaymentPanelProps) {
  return (
    <div
      ref={props.ref}
      class={[
        "flex flex-col items-center gap-2.5 rounded-2xl border border-st-separator bg-st-surface-subtle/50 p-4 text-center",
        props.class,
      ]}
    >
      <Show when={props.qrSrc}>
        <img
          src={props.qrSrc}
          alt={props.qrAlt ?? "扫码支付"}
          width={176}
          height={176}
          class="size-44 rounded-xl bg-st-on-accent object-contain p-2"
          referrerpolicy="no-referrer"
        />
      </Show>
      <Show when={props.expiryLabel}>
        <p class="tabular-nums text-xs text-st-muted">{props.expiryLabel}</p>
      </Show>
      <Show when={isSafePaymentUrl(props.actionHref) && props.actionLabel}>
        <a
          href={props.actionHref}
          target={props.openInNewTab === false ? undefined : "_blank"}
          rel={props.openInNewTab === false ? undefined : "noopener noreferrer"}
          data-variant="secondary"
          data-size="sm"
          data-shape="default"
          class="st-button st-focus-ring"
          onClick={() => props.onActionClick?.()}
        >
          {props.actionLabel}
        </a>
      </Show>
      <Show when={props.extra}>{props.extra}</Show>
    </div>
  );
}

export interface CreditsLedgerEntry {
  id: string | number;
  title: string;
  timestamp?: string;
  subtitle?: string;
  amountLabel: string;
  amountTone?: "default" | "success" | "warning" | "danger";
}

export interface CreditsLedgerSectionProps {
  title?: string;
  entries: readonly CreditsLedgerEntry[];
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

const LEDGER_TONE_CLASS = {
  default: "text-st-foreground",
  success: "text-st-success",
  warning: "text-st-warning",
  danger: "text-st-destructive-text",
} as const;

/** Divided ledger card for credit grants and usage entries. */
export function CreditsLedgerSection(props: CreditsLedgerSectionProps) {
  return (
    <div class={["flex flex-col gap-1.5", props.class]}>
      <Show when={props.title}>
        <div class="text-xs font-medium text-st-muted">{props.title}</div>
      </Show>
      <div class="flex flex-col divide-y divide-st-separator overflow-hidden rounded-2xl border border-st-separator bg-st-surface">
        <For each={props.entries}>
          {(entry) => (
            <div class="flex items-start justify-between gap-3 px-3.5 py-2.5">
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="truncate text-xs font-medium text-st-foreground">{entry.title}</span>
                  <Show when={entry.timestamp}>
                    <span class="tabular-nums text-xs text-st-subtle-foreground">
                      {entry.timestamp}
                    </span>
                  </Show>
                </div>
                <Show when={entry.subtitle}>
                  <p class="mt-0.5 tabular-nums text-xs text-st-muted">{entry.subtitle}</p>
                </Show>
              </div>
              <div
                class={[
                  "shrink-0 text-right tabular-nums text-xs font-semibold",
                  LEDGER_TONE_CLASS[entry.amountTone ?? "default"],
                ]}
              >
                {entry.amountLabel}
              </div>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
