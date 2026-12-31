import { DEFAULT_AUTH_BASE_PATH, parseAuthUser, type ParsedAuthUser } from "./user.js";

export type AuthErrorCode =
  | "INVALID_CODE"
  | "UNAVAILABLE"
  | "UNAUTHORIZED"
  | "SUSPENDED"
  | "NETWORK"
  | "ABORTED";

export interface WeChatQrSessionData {
  sessionId: string;
  pollToken: string;
  qrUrl: string;
  expiresIn: number;
  pollIntervalMs: number;
  devMock?: boolean;
  devScene?: string;
}

export interface CachedWeChatQrSession {
  qr: WeChatQrSessionData;
  expiresAt: number;
}

export type WeChatQrCreateResult =
  | { ok: true; qr: WeChatQrSessionData; expiresAt: number; reused: boolean }
  | { ok: false; code: AuthErrorCode; error: string };

export type WeChatQrPollResult =
  | { ok: true; status: "pending" | "expired" | "consumed" }
  | { ok: true; status: "authenticated" }
  | { ok: false; code: AuthErrorCode; error: string };

export type WeChatCodeVerifyResult<TUser = unknown> =
  | { ok: true; user?: TUser }
  | { ok: false; code: AuthErrorCode; error: string };

export interface WeChatAuthDialogAdapter {
  beginAttempt?: () => number;
  isCurrentAttempt?: (seq: number) => boolean;
  getCachedQrSession?: (now?: () => number) => CachedWeChatQrSession | null;
  clearCachedQrSession?: (sessionId?: string) => void;
  startQrLogin: (options?: {
    signal?: AbortSignal;
    forceRefresh?: boolean;
  }) => Promise<WeChatQrCreateResult>;
  pollQrLogin: (
    sessionId: string,
    pollToken: string,
    options?: { signal?: AbortSignal; attemptSeq?: number },
  ) => Promise<WeChatQrPollResult>;
  verifyLoginCode: (
    rawCode: string,
    options?: { signal?: AbortSignal },
  ) => Promise<WeChatCodeVerifyResult>;
  simulateLocalScan?: (scene: string, signal: AbortSignal) => Promise<boolean>;
  canOfflineLocalLogin?: (code: AuthErrorCode) => boolean;
  loginAsOfflineLocalUser?: () => void;
  buildOAuthStartUrl?: (returnTo: string) => string;
}

export interface WeChatAuthHttpAdapterOptions<TUser> {
  basePath?: string;
  oauthEndpoint?: string;
  fetch?: typeof globalThis.fetch;
  now?: () => number;
  minReuseRemainingMs?: number;
  parseUser?: (raw: unknown) => TUser | null;
  onAuthenticated?: (user: TUser) => void;
  canOfflineLocalLogin?: (code: AuthErrorCode) => boolean;
  loginAsOfflineLocalUser?: () => void;
  suspendedMessage?: string;
  csrfErrorMessage?: string;
}

export const DEFAULT_QR_REUSE_MIN_REMAINING_MS = 25_000;
export const DEFAULT_ACCOUNT_SUSPENDED_MESSAGE = "账号已被封禁，请联系管理员处理";
export const DEFAULT_CSRF_ERROR_MESSAGE = "请求来源未通过安全校验，请检查访问地址或刷新重试";

function readUserAgent(ua?: string): string {
  if (typeof ua === "string") return ua;
  return typeof navigator !== "undefined" ? navigator.userAgent : "";
}

export function isWeChatBrowser(ua?: string): boolean {
  return /micromessenger/i.test(readUserAgent(ua));
}

export function isLocalDevHostname(hostname?: string): boolean {
  const target =
    typeof hostname === "string"
      ? hostname
      : typeof window !== "undefined"
        ? window.location.hostname
        : "";
  return target === "localhost" || target === "127.0.0.1" || target === "[::1]";
}

export function buildWeChatOAuthStartUrl(
  returnTo: string,
  endpoint = "/api/v1/auth/wechat/oauth/start",
): string {
  const trimmed = returnTo.trim();
  let clean = "/";
  if (
    trimmed.length > 0 &&
    trimmed.length <= 1024 &&
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !/[\\\r\n]/.test(trimmed)
  ) {
    try {
      const parsed = new URL(trimmed, "https://daguan.local");
      if (parsed.origin === "https://daguan.local") {
        parsed.searchParams.delete("authError");
        clean = `${parsed.pathname}${parsed.search}${parsed.hash}` || "/";
      }
    } catch {
      clean = "/";
    }
  }
  return `${endpoint}?returnTo=${encodeURIComponent(clean)}`;
}

export function normalizeWeChatLoginCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function validateWeChatLoginCode(
  raw: string,
): { valid: true; code: string } | { valid: false; error: string } {
  const code = normalizeWeChatLoginCode(raw);
  if (code.length < 4 || code.length > 16 || !/^[A-Z0-9]+$/.test(code)) {
    return {
      valid: false,
      error: "请输入 4 至 16 位字母或数字登录码",
    };
  }
  return { valid: true, code };
}

export function createWeChatQrSessionCache(
  minReuseRemainingMs = DEFAULT_QR_REUSE_MIN_REMAINING_MS,
) {
  let cached: CachedWeChatQrSession | null = null;

  return {
    get(now: () => number = Date.now): CachedWeChatQrSession | null {
      if (!cached) return null;
      const remainingMs = cached.expiresAt - now();
      if (remainingMs <= 0) {
        cached = null;
        return null;
      }
      if (remainingMs < minReuseRemainingMs) {
        return null;
      }
      return cached;
    },
    set(qr: WeChatQrSessionData, expiresAt: number): void {
      cached = { qr, expiresAt };
    },
    clear(sessionId?: string): void {
      if (!sessionId || cached?.qr.sessionId === sessionId) {
        cached = null;
      }
    },
  };
}

function readErrorText(payload: unknown): string {
  if (typeof payload === "string") return payload.trim();
  if (!payload || typeof payload !== "object") return "";
  const rec = payload as {
    detail?: unknown;
    error?: unknown;
    message?: unknown;
    title?: unknown;
  };
  if (typeof rec.detail === "string" && rec.detail.trim()) return rec.detail.trim();
  if (typeof rec.message === "string" && rec.message.trim()) return rec.message.trim();
  if (typeof rec.error === "string" && rec.error.trim()) return rec.error.trim();
  if (rec.error && typeof rec.error === "object") {
    const nested = (rec.error as { message?: unknown }).message;
    if (typeof nested === "string" && nested.trim()) return nested.trim();
  }
  if (typeof rec.title === "string" && rec.title.trim()) return rec.title.trim();
  return "";
}

async function readJsonSafely(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function isQrSessionPayload(raw: unknown): raw is WeChatQrSessionData {
  if (!raw || typeof raw !== "object") return false;
  const rec = raw as Record<string, unknown>;
  return (
    typeof rec.sessionId === "string" &&
    typeof rec.pollToken === "string" &&
    typeof rec.qrUrl === "string" &&
    typeof rec.expiresIn === "number" &&
    Number.isFinite(rec.expiresIn) &&
    typeof rec.pollIntervalMs === "number" &&
    Number.isFinite(rec.pollIntervalMs)
  );
}

function mapHttpErrorCode(status: number, fallback: AuthErrorCode): AuthErrorCode {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 404 || status >= 500 || status === 0) return "UNAVAILABLE";
  return fallback;
}

export function createWeChatAuthHttpAdapter<TUser = unknown>(
  options: WeChatAuthHttpAdapterOptions<TUser> = {},
): WeChatAuthDialogAdapter & { clearCache: (sessionId?: string) => void } {
  const basePath = (options.basePath ?? "/api/v1/auth").replace(/\/+$/, "");
  const oauthEndpoint = options.oauthEndpoint ?? `${basePath}/wechat/oauth/start`;
  const suspendedMessage = options.suspendedMessage ?? DEFAULT_ACCOUNT_SUSPENDED_MESSAGE;
  const csrfErrorMessage = options.csrfErrorMessage ?? DEFAULT_CSRF_ERROR_MESSAGE;
  const cache = createWeChatQrSessionCache(options.minReuseRemainingMs);
  let attemptCounter = 0;

  const getFetch = (): typeof globalThis.fetch => options.fetch ?? globalThis.fetch;
  const getNow = (): number => (options.now ?? Date.now)();
  const parseUser = (raw: unknown): TUser | null => {
    if (options.parseUser) return options.parseUser(raw);
    return raw && typeof raw === "object" ? (raw as TUser) : null;
  };

  function forbiddenResult(payload: unknown): {
    ok: false;
    code: AuthErrorCode;
    error: string;
  } {
    const detail = readErrorText(payload).toLowerCase();
    if (detail.includes("suspend")) {
      return { ok: false, code: "SUSPENDED", error: suspendedMessage };
    }
    if (detail.includes("csrf") || detail.includes("origin")) {
      return { ok: false, code: "UNAVAILABLE", error: csrfErrorMessage };
    }
    return {
      ok: false,
      code: "UNAVAILABLE",
      error: "登录请求被拒绝，请刷新页面后重试",
    };
  }

  function beginAttempt(): number {
    attemptCounter += 1;
    return attemptCounter;
  }

  function isCurrentAttempt(seq: number): boolean {
    return seq === attemptCounter;
  }

  return {
    beginAttempt,
    isCurrentAttempt,
    getCachedQrSession: (now = options.now ?? Date.now) => cache.get(now),
    clearCachedQrSession: (sessionId?: string) => cache.clear(sessionId),
    clearCache: (sessionId?: string) => cache.clear(sessionId),
    buildOAuthStartUrl: (returnTo: string) => buildWeChatOAuthStartUrl(returnTo, oauthEndpoint),
    canOfflineLocalLogin: options.canOfflineLocalLogin,
    loginAsOfflineLocalUser: options.loginAsOfflineLocalUser,

    async startQrLogin(reqOptions) {
      if (reqOptions?.forceRefresh) {
        cache.clear();
      } else {
        const cached = cache.get(options.now ?? Date.now);
        if (cached) {
          return { ok: true, qr: cached.qr, expiresAt: cached.expiresAt, reused: true };
        }
      }
      try {
        const response = await getFetch()(`${basePath}/wechat/qr`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" },
          signal: reqOptions?.signal,
        });
        const payload = await readJsonSafely(response);
        if (reqOptions?.signal?.aborted) {
          return { ok: false, code: "ABORTED", error: "" };
        }
        if (response.ok) {
          if (!isQrSessionPayload(payload)) {
            return {
              ok: false,
              code: "UNAVAILABLE",
              error: "认证服务返回格式异常，请稍后重试",
            };
          }
          const expiresAt = getNow() + payload.expiresIn * 1000;
          cache.set(payload, expiresAt);
          return { ok: true, qr: payload, expiresAt, reused: false };
        }
        if (response.status === 403) return forbiddenResult(payload);
        const unavailable =
          response.status === 404 || response.status >= 500 || response.status === 0;
        return {
          ok: false,
          code: mapHttpErrorCode(response.status, "UNAVAILABLE"),
          error: unavailable
            ? "当前未连接到认证服务，或微信扫码暂未开启"
            : readErrorText(payload) || "生成微信二维码失败",
        };
      } catch {
        if (reqOptions?.signal?.aborted) {
          return { ok: false, code: "ABORTED", error: "" };
        }
        return {
          ok: false,
          code: "NETWORK",
          error: "无法连接认证服务，请确认后端已启动或稍后重试",
        };
      }
    },

    async pollQrLogin(sessionId, pollToken, reqOptions) {
      try {
        const response = await getFetch()(`${basePath}/wechat/qr/poll`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" },
          body: JSON.stringify({ sessionId, pollToken }),
          signal: reqOptions?.signal,
        });
        const payload = await readJsonSafely(response);
        if (
          reqOptions?.signal?.aborted ||
          (reqOptions?.attemptSeq !== undefined && !isCurrentAttempt(reqOptions.attemptSeq))
        ) {
          return { ok: false, code: "ABORTED", error: "" };
        }
        if (!response.ok) {
          cache.clear(sessionId);
          if (response.status === 403) return forbiddenResult(payload);
          return {
            ok: false,
            code: mapHttpErrorCode(response.status, "UNAUTHORIZED"),
            error: readErrorText(payload) || "扫码会话校验失败",
          };
        }
        const rec =
          payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
        if (rec.status === "authenticated") {
          const user = parseUser(rec.user);
          if (user !== null) {
            cache.clear(sessionId);
            options.onAuthenticated?.(user);
            return { ok: true, status: "authenticated" };
          }
        }
        if (rec.status === "expired" || rec.status === "consumed") {
          cache.clear(sessionId);
          return { ok: true, status: rec.status };
        }
        return { ok: true, status: "pending" };
      } catch {
        if (reqOptions?.signal?.aborted) {
          return { ok: false, code: "ABORTED", error: "" };
        }
        return {
          ok: false,
          code: "NETWORK",
          error: "网络异常，暂停轮询扫码状态",
        };
      }
    },

    async verifyLoginCode(rawCode, reqOptions) {
      const checked = validateWeChatLoginCode(rawCode);
      if (!checked.valid) {
        return {
          ok: false,
          code: "INVALID_CODE",
          error: checked.error,
        };
      }
      const attemptSeq = beginAttempt();
      try {
        const response = await getFetch()(`${basePath}/wechat/code/verify`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" },
          body: JSON.stringify({ code: checked.code }),
          signal: reqOptions?.signal,
        });
        const payload = await readJsonSafely(response);
        if (reqOptions?.signal?.aborted || !isCurrentAttempt(attemptSeq)) {
          return { ok: false, code: "ABORTED", error: "" };
        }
        if (response.ok) {
          const rec =
            payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
          const user = parseUser(rec.user);
          if (user === null) {
            return { ok: false, code: "UNAVAILABLE", error: "认证服务返回格式异常，请稍后重试" };
          }
          cache.clear();
          options.onAuthenticated?.(user);
          return { ok: true, user };
        }
        if (response.status === 401) {
          return {
            ok: false,
            code: "INVALID_CODE",
            error: "登录码无效或已过期，请在公众号重新获取",
          };
        }
        if (response.status === 403) return forbiddenResult(payload);
        if (response.status === 429) {
          return {
            ok: false,
            code: "UNAVAILABLE",
            error: "验证次数过多，请稍后再试",
          };
        }
        return {
          ok: false,
          code: mapHttpErrorCode(response.status, "UNAVAILABLE"),
          error: readErrorText(payload) || "认证服务暂不可用，请稍后重试",
        };
      } catch {
        if (reqOptions?.signal?.aborted) {
          return { ok: false, code: "ABORTED", error: "" };
        }
        return {
          ok: false,
          code: "NETWORK",
          error: "无法连接认证服务，请检查网络后重试",
        };
      }
    },

    async simulateLocalScan(scene, signal) {
      try {
        const response = await getFetch()(`${basePath}/dev/wechat/local-scan`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" },
          body: JSON.stringify({ scene }),
          signal,
        });
        return response.ok;
      } catch {
        return false;
      }
    },
  };
}

export interface CreateDefaultWeChatAuthAdapterOptions<TUser = ParsedAuthUser> {
  basePath?: string;
  fetch?: typeof globalThis.fetch;
  parseUser?: (raw: unknown) => TUser | null;
  onAuthenticated?: (user: TUser) => void;
  enableDevLocalFallback?: boolean;
  onOfflineLocalLogin?: () => void;
}

export function createDefaultWeChatAuthAdapter<TUser = ParsedAuthUser>(
  options?: CreateDefaultWeChatAuthAdapterOptions<TUser>,
): ReturnType<typeof createWeChatAuthHttpAdapter<TUser>> {
  const parseUser = options?.parseUser ?? ((raw: unknown) => parseAuthUser(raw) as TUser | null);

  return createWeChatAuthHttpAdapter<TUser>({
    basePath: options?.basePath ?? DEFAULT_AUTH_BASE_PATH,
    fetch: options?.fetch,
    parseUser,
    onAuthenticated: options?.onAuthenticated,
    ...(options?.enableDevLocalFallback && options?.onOfflineLocalLogin
      ? {
          canOfflineLocalLogin: (code) =>
            (code === "UNAVAILABLE" || code === "NETWORK") && isLocalDevHostname(),
          loginAsOfflineLocalUser: options.onOfflineLocalLogin,
        }
      : {}),
  });
}
