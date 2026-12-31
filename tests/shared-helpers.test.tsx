import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { BrandMark } from "../src/brand/BrandMark";
import { UserAvatar } from "../src/components/Avatar/UserAvatar";
import {
  createDefaultWeChatAuthAdapter,
  DEFAULT_AUTH_BASE_PATH,
  parseAuthUser,
} from "../src/auth/core";
import { formatCny } from "../src/billing/core";

describe("shared brand, avatar, auth user, and billing helpers", () => {
  it("renders BrandMark SVG cleanly", () => {
    const html = renderToString(() => <BrandMark class="size-6" />);
    expect(html).toContain('viewBox="0 0 64 64"');
    expect(html).toContain("size-6");
    expect(html).toContain('aria-hidden="true"');
  });

  it("renders UserAvatar with unicode-safe initial fallback and semantic ring", () => {
    const fallbackHtml = renderToString(() => <UserAvatar name="  alice" size="lg" />);
    expect(fallbackHtml).toContain('data-size="xl"');
    expect(fallbackHtml).toContain("ring-1 ring-st-border");
    expect(fallbackHtml).toContain(">A<");

    const noRingHtml = renderToString(() => (
      <UserAvatar fallbackInitial="学" ring={false} bgClass="bg-st-accent-bg" />
    ));
    expect(noRingHtml).not.toContain("ring-1 ring-st-border");
    expect(noRingHtml).toContain("bg-st-accent-bg");
    expect(noRingHtml).toContain(">学<");
  });

  it("parses auth users and builds default WeChat adapter", () => {
    expect(DEFAULT_AUTH_BASE_PATH).toBe("/api/v1/auth");
    expect(parseAuthUser(null)).toBeNull();
    expect(parseAuthUser({ id: "u1", username: "lin" })).toEqual({
      id: "u1",
      username: "lin",
      nickname: "lin",
    });
    expect(parseAuthUser({ id: "u1", username: "lin" }, { requireNickname: true })).toBeNull();
    expect(
      parseAuthUser(
        { id: "u2", username: "chen", nickname: "Chen", aiCredits: 120, providers: ["wechat"] },
        { defaultRole: "user" },
      ),
    ).toEqual({
      id: "u2",
      username: "chen",
      nickname: "Chen",
      role: "user",
      aiCredits: 120,
      providers: ["wechat"],
    });

    const adapter = createDefaultWeChatAuthAdapter();
    expect(typeof adapter.startQrLogin).toBe("function");
    expect(adapter.buildOAuthStartUrl?.("/home")).toContain("/api/v1/auth/wechat/oauth/start");
  });

  it("formats CNY currency amounts", () => {
    expect(formatCny(18)).toBe("¥18.00");
    expect(formatCny("6.5")).toBe("¥6.50");
  });
});
