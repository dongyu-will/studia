export interface BillingAccountRecoverySnapshot {
  balance: number;
  rawVibePayBalance: number;
  pendingDeductions?: number;
  failedDeductions?: number;
  vibePayUnavailable?: boolean;
}

export type VibePayArrivalStatus =
  | "credited"
  | "debt_settled_zero_balance"
  | "insufficient_for_debt"
  | "waiting";

export function computeBillingDebtShortfall(
  account:
    | Pick<BillingAccountRecoverySnapshot, "rawVibePayBalance" | "pendingDeductions">
    | undefined,
): number {
  if (!account) return 0;
  const pending = Math.max(0, Math.trunc(account.pendingDeductions ?? 0));
  const raw = Math.max(0, Math.trunc(account.rawVibePayBalance ?? 0));
  return Math.max(0, pending - raw);
}

export function computeVibePayNetBalance(
  account:
    | Pick<BillingAccountRecoverySnapshot, "rawVibePayBalance" | "pendingDeductions">
    | undefined,
): number {
  if (!account) return 0;
  const raw = Math.trunc(account.rawVibePayBalance ?? 0);
  const pending = Math.max(0, Math.trunc(account.pendingDeductions ?? 0));
  return raw - pending;
}

export function evaluateVibePayArrival(
  account: BillingAccountRecoverySnapshot | undefined,
  baselineNet: number | null,
): VibePayArrivalStatus {
  if (!account || account.vibePayUnavailable || baselineNet === null) {
    return "waiting";
  }
  if (computeVibePayNetBalance(account) <= baselineNet) {
    return "waiting";
  }
  const failed = Math.max(0, Math.trunc(account.failedDeductions ?? 0));
  const pending = Math.max(0, Math.trunc(account.pendingDeductions ?? 0));
  if (failed === 0 && account.balance > 0) {
    return "credited";
  }
  if (failed === 0 && account.balance <= 0 && pending === 0) {
    return "debt_settled_zero_balance";
  }
  return "insufficient_for_debt";
}

export function isInsufficientCreditsReplenished(input: {
  account: BillingAccountRecoverySnapshot | undefined;
  balanceAtError?: number;
  modelIdAtError?: string;
  currentModelId?: string;
  currentModelRefCredits?: number;
}): boolean {
  const { account, balanceAtError, modelIdAtError, currentModelId, currentModelRefCredits } = input;
  if (!account || account.vibePayUnavailable) return false;
  if ((account.failedDeductions ?? 0) > 0) return false;
  if (account.balance <= 0) return false;

  const required = Math.max(0, Math.trunc(currentModelRefCredits ?? 0));
  if (required > 0 && account.balance < required) {
    return false;
  }

  const switchedModel = Boolean(
    modelIdAtError && currentModelId && modelIdAtError !== currentModelId,
  );
  if (balanceAtError !== undefined && Number.isFinite(balanceAtError)) {
    if (account.balance > balanceAtError) {
      return true;
    }
    return switchedModel && required > 0 && account.balance >= required;
  }

  return required > 0 ? account.balance >= required : false;
}
