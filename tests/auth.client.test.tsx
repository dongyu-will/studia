import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AuthSampleQr,
  buildWeChatOAuthStartUrl,
  createWeChatAuthHttpAdapter,
  createWeChatQrSessionCache,
  isWeChatBrowser,
  validateWeChatLoginCode,
  WeChatAuthDialog,
  WeChatAuthPanel,
  type WeChatAuthDialogAdapter,
} from "../src/auth";
import { StudiaProvider } from "../src/provider";

function tick(ms = 0) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("studia-ui/auth/core", () => {
  it("validates OAuth returnTo safely and strips authError", () => {
    expect(buildWeChatOAuthStartUrl("/papers/123?tab=a&authError=expired#top")).toBe(
      "/api/v1/auth/wechat/oauth/start?returnTo=%2Fpapers%2F123%3Ftab%3Da%23top",
    );
    expect(buildWeChatOAuthStartUrl("//evil.example/steal")).toBe(
      "/api/v1/auth/wechat/oauth/start?returnTo=%2F",
    );
    expect(buildWeChatOAuthStartUrl("/ok\r\nSet-Cookie: bad")).toBe(
      "/api/v1/auth/wechat/oauth/start?returnTo=%2F",
    );
    expect(buildWeChatOAuthStartUrl("https://evil.example")).toBe(
      "/api/v1/auth/wechat/oauth/start?returnTo=%2F",
    );
  });

  it("detects WeChat browser and validates login codes", () => {
    expect(isWeChatBrowser("Mozilla/5.0 MicroMessenger/8.0.50")).toBe(true);
    expect(isWeChatBrowser("Mozilla/5.0 Chrome/130.0.0.0")).toBe(false);
    expect(validateWeChatLoginCode(" ab12cd ")).toEqual({ valid: true, code: "AB12CD" });
    expect(validateWeChatLoginCode("12").valid).toBe(false);
    expect(validateWeChatLoginCode("AB-12").valid).toBe(false);
  });

  it("reuses cached QR sessions above threshold and invalidates cleanly", () => {
    const cache = createWeChatQrSessionCache(25_000);
    const qr = {
      sessionId: "s-1",
      pollToken: "t-1",
      qrUrl: "https://mp.weixin.qq.com/qr?t=1",
      expiresIn: 120,
      pollIntervalMs: 1500,
    };
    let nowMs = 1_000_000;
    cache.set(qr, nowMs + 120_000);

    nowMs += 60_000;
    expect(cache.get(() => nowMs)?.qr.sessionId).toBe("s-1");

    nowMs += 40_000; // 20s left < 25s
    expect(cache.get(() => nowMs)).toBeNull();

    cache.clear("s-1");
    expect(cache.get(() => nowMs)).toBeNull();
  });

  it("distinguishes 403 CSRF vs suspended, handles QR poll and offline 404", async () => {
    const onAuthenticated = vi.fn();
    let mode: "csrf" | "suspended" | "ok" | "not-found" | "poll-ok" = "csrf";

    const adapter = createWeChatAuthHttpAdapter<{ id: string; nickname: string }>({
      onAuthenticated,
      fetch: async (input) => {
        const url = String(input);
        if (url.endsWith("/wechat/code/verify")) {
          if (mode === "csrf") {
            return new Response(JSON.stringify({ detail: "csrf validation failed" }), {
              status: 403,
            });
          }
          if (mode === "suspended") {
            return new Response(JSON.stringify({ detail: "account suspended" }), {
              status: 403,
            });
          }
          return new Response(JSON.stringify({ user: { id: "u-1", nickname: "测试同学" } }), {
            status: 200,
          });
        }
        if (url.endsWith("/wechat/qr")) {
          if (mode === "not-found") {
            return new Response("Not Found", { status: 404 });
          }
          return new Response(
            JSON.stringify({
              sessionId: "sess-1",
              pollToken: "tok-1",
              qrUrl: "https://mp.weixin.qq.com/qr?1",
              expiresIn: 120,
              pollIntervalMs: 1500,
            }),
            { status: 200 },
          );
        }
        if (url.endsWith("/wechat/qr/poll")) {
          return new Response(
            JSON.stringify({
              status: "authenticated",
              user: { id: "u-2", nickname: "扫码同学" },
            }),
            { status: 200 },
          );
        }
        return new Response("{}", { status: 404 });
      },
    });

    const csrfRes = await adapter.verifyLoginCode("ABC123");
    expect(csrfRes.ok).toBe(false);
    if (!csrfRes.ok) {
      expect(csrfRes.code).toBe("UNAVAILABLE");
      expect(csrfRes.error).toContain("安全校验");
    }

    mode = "suspended";
    const suspendedRes = await adapter.verifyLoginCode("ABC123");
    expect(suspendedRes.ok).toBe(false);
    if (!suspendedRes.ok) {
      expect(suspendedRes.code).toBe("SUSPENDED");
    }

    mode = "ok";
    const okRes = await adapter.verifyLoginCode("ABC123");
    expect(okRes.ok).toBe(true);
    expect(onAuthenticated).toHaveBeenCalledWith({ id: "u-1", nickname: "测试同学" });

    mode = "not-found";
    const offlineQr = await adapter.startQrLogin();
    expect(offlineQr.ok).toBe(false);
    if (!offlineQr.ok) {
      expect(offlineQr.code).toBe("UNAVAILABLE");
    }

    mode = "poll-ok";
    const pollRes = await adapter.pollQrLogin("sess-1", "tok-1");
    expect(pollRes).toEqual({ ok: true, status: "authenticated" });
    expect(onAuthenticated).toHaveBeenCalledWith({ id: "u-2", nickname: "扫码同学" });
  });
});

describe("studia-ui/auth components", () => {
  it("renders AuthSampleQr and switches WeChatAuthPanel between QR and code modes", async () => {
    const loginOffline = vi.fn();
    let aborted = false;
    const adapter: WeChatAuthDialogAdapter = {
      startQrLogin: async (opts) => {
        opts?.signal?.addEventListener("abort", () => {
          aborted = true;
        });
        return { ok: false, code: "UNAVAILABLE", error: "offline" };
      },
      pollQrLogin: async () => ({ ok: true, status: "pending" }),
      verifyLoginCode: async () => ({ ok: true }),
      canOfflineLocalLogin: (code) => code === "UNAVAILABLE",
      loginAsOfflineLocalUser: loginOffline,
    };

    const host = document.createElement("div");
    document.body.appendChild(host);
    const [active, setActive] = createSignal(true);

    const dispose = render(
      () => (
        <StudiaProvider platform="desktop" accent="teal">
          <AuthSampleQr badge={<span>E</span>} />
          <WeChatAuthPanel
            active={active()}
            mobile
            brandMark={<span>E</span>}
            brandName="英语大观园"
            tagline="每一篇精读，都是积累。"
            inWeChatBrowser={false}
            devMode
            adapter={adapter}
          />
          <WeChatAuthDialog
            open={false}
            onOpenChange={() => {}}
            mobile={false}
            brandMark={<span>E</span>}
            brandName="英语大观园"
            tagline="每一篇精读，都是积累。"
            adapter={adapter}
          />
        </StudiaProvider>
      ),
      host,
    );

    try {
      await tick(20);
      flush();

      // Mobile non-WeChat defaults to code mode; switching back shows local mock QR.
      expect(host.textContent).toContain("一次性登录码");
      const switchToQrBtn = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("改用微信扫码"),
      );
      expect(switchToQrBtn).toBeTruthy();
      switchToQrBtn?.click();
      await tick(20);
      flush();

      expect(host.textContent).toContain("本地模拟");
      const mockLoginBtn = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("模拟登录"),
      );
      expect(mockLoginBtn).toBeTruthy();
      mockLoginBtn?.click();
      expect(loginOffline).toHaveBeenCalledTimes(1);

      setActive(false);
      flush();
      expect(aborted).toBe(true);
    } finally {
      dispose();
    }
  });
});
