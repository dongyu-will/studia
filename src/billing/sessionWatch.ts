import { createSessionStorage } from "@ui-sdk/core";
import type { AiModelPricingLike } from "./pricing";
import type { BillingAccountRecoverySnapshot } from "./recovery";

export type BillingCenterTab = "purchase" | "ledger";

export interface BillingAccountSnapshot extends BillingAccountRecoverySnapshot {
  bonusBalance?: number;
  totalConsumed?: number;
}

export interface BillingOverviewData {
  account: BillingAccountSnapshot;
  selfServeRechargeEnabled: boolean;
}

export interface BillingUsageLedgerEntry {
  id: number;
  modelAlias: string;
  capability?: string;
  project?: string;
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens?: number;
  creditsCharged: number;
  createdAt: string | number;
}

export interface BillingBonusGrantEntry {
  id: number;
  amount: number;
  reason?: string;
  createdAt: string | number;
}

export interface BillingLedgerPage {
  items: BillingUsageLedgerEntry[];
  grants?: BillingBonusGrantEntry[];
  more?: boolean;
}

export interface BillingPackOption {
  skuId: string;
  displayName: string;
  credits: number;
  price: string | number;
}

export interface BillingPacksData {
  canPurchase: boolean;
  options: BillingPackOption[];
}

export interface BillingPurchaseLinkData {
  purchaseURL: string;
  purchaseQRCode: string;
  expiresAt: string;
}

export interface BillingModelItem extends AiModelPricingLike {
  id: string;
  label: string;
  desc?: string;
  available: boolean;
  supportsVision?: boolean;
  cacheDiscountBps?: number;
}

export interface BillingCenterAdapter {
  getOwner: () => string;
  getOverview: () => BillingOverviewData | null;
  isOverviewLoading: () => boolean;
  getOverviewError: () => string;
  getPacks: () => BillingPacksData | null;
  hasFreshPacks?: (owner: string) => boolean;
  getReturnedFromPayment: () => boolean;
  clearReturnedFromPayment: () => void;
  getModels: () => readonly BillingModelItem[];
  refreshOverview: (options: {
    force?: boolean;
    live?: boolean;
    signal?: AbortSignal;
    ownerOverride?: string;
  }) => Promise<BillingOverviewData | null>;
  refreshPacks: (options: {
    force?: boolean;
    signal?: AbortSignal;
    ownerOverride?: string;
  }) => Promise<BillingPacksData | null>;
  fetchLedger: (
    options: { before?: number; limit?: number },
    signal?: AbortSignal,
    ownerOverride?: string,
  ) => Promise<BillingLedgerPage | null>;
  createPurchase: (
    input: { requestId: string; skuId: string },
    signal?: AbortSignal,
    ownerOverride?: string,
  ) => Promise<BillingPurchaseLinkData | null>;
  isConflictError?: (err: unknown) => boolean;
  refreshModels?: () => Promise<unknown> | void;
  onNotify?: (message: string, type: "info" | "success" | "warning" | "error") => void;
  confirmPreviewPurchase?: (option: BillingPackOption, afterBalance: number) => Promise<boolean>;
}

export interface BillingWatchState {
  baselineNet: number;
  expiresAt: number;
}

export function createBillingWatchStorage(keyPrefix: string) {
  const cleanPrefix = keyPrefix.trim().replace(/:+$/, "") || "studia";
  const watchStore = (owner: string) =>
    createSessionStorage(`${cleanPrefix}:vibe-pay:watch:${owner}`);
  const purchaseStore = (owner: string, skuId: string) =>
    createSessionStorage(`${cleanPrefix}:vibe-pay:purchase:${owner}:${skuId}`);

  return {
    readWatch(owner: string, now: number = Date.now()): BillingWatchState | null {
      if (!owner) return null;
      try {
        const raw = watchStore(owner).get();
        if (!raw) return null;
        const parsed = JSON.parse(raw) as unknown;
        if (!parsed || typeof parsed !== "object" || !("expiresAt" in parsed)) return null;
        const expiresAt = (parsed as { expiresAt?: unknown }).expiresAt;
        if (typeof expiresAt !== "number" || !Number.isFinite(expiresAt) || now >= expiresAt) {
          return null;
        }
        const baseline =
          "baselineNet" in parsed
            ? (parsed as { baselineNet?: unknown }).baselineNet
            : "baselineRaw" in parsed
              ? (parsed as { baselineRaw?: unknown }).baselineRaw
              : undefined;
        if (typeof baseline === "number" && Number.isFinite(baseline)) {
          return { baselineNet: baseline, expiresAt };
        }
      } catch {
        // Ignore storage quota / privacy / malformed JSON errors.
      }
      return null;
    },
    writeWatch(owner: string, baselineNet: number, expiresAt: number): void {
      if (!owner) return;
      try {
        watchStore(owner).set(JSON.stringify({ baselineNet, expiresAt }));
      } catch {
        // Ignore storage restrictions.
      }
    },
    clearWatch(owner: string): void {
      if (!owner) return;
      try {
        watchStore(owner).remove();
      } catch {
        // Ignore storage restrictions.
      }
    },
    readPurchaseRequestId(owner: string, skuId: string): string {
      if (!owner || !skuId) return "";
      try {
        return purchaseStore(owner, skuId).get() ?? "";
      } catch {
        return "";
      }
    },
    writePurchaseRequestId(owner: string, skuId: string, requestId: string): void {
      if (!owner || !skuId || !requestId) return;
      try {
        purchaseStore(owner, skuId).set(requestId);
      } catch {
        // Ignore storage restrictions.
      }
    },
    clearPurchaseRequestId(owner: string, skuId: string): void {
      if (!owner || !skuId) return;
      try {
        purchaseStore(owner, skuId).remove();
      } catch {
        // Ignore storage restrictions.
      }
    },
  };
}

export function isSafeAlipayPaymentUrl(raw: string | undefined): raw is string {
  return Boolean(raw && /^(?:alipays|https):\/\//i.test(raw.trim()));
}

export function formatBillingDateTime(value: string | number): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const CNY_FORMAT = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
});

export function formatCny(amount: number | string): string {
  return CNY_FORMAT.format(Number(amount));
}

export function formatBillingClockTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}
