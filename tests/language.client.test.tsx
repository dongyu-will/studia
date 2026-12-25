import { flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

describe("playground language", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("prefers a saved choice and persists the next language", async () => {
    const setItem = vi.fn();
    vi.stubGlobal("window", {
      navigator: { language: "zh-CN" },
      localStorage: { getItem: () => "en", setItem },
    });
    const { t, toggleLanguage } = await import("../playground/src/language");
    expect(t("Study", "学习")).toBe("Study");
    toggleLanguage();
    flush();
    expect(t("Study", "学习")).toBe("学习");
    expect(setItem).toHaveBeenCalledWith("studia.playground.language", "zh-CN");
  });

  it("supports Chinese browser variants and switching when storage is blocked", async () => {
    vi.stubGlobal("window", {
      navigator: { language: "zh-Hant-TW" },
      get localStorage() {
        throw new Error("Storage blocked");
      },
    });
    const { language, toggleLanguage } = await import("../playground/src/language");
    expect(language()).toBe("zh-CN");
    toggleLanguage();
    flush();
    expect(language()).toBe("en");
  });
});
