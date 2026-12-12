import { renderToString } from "@solidjs/web";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StudiaProvider } from "../src/provider";
import { OptionItem, OptionList, ReviewBar } from "../src/study";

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
    expect(language()).toBe("en");
  });
});

describe("study feedback labels", () => {
  it.each(["mobile", "desktop"] as const)(
    "localizes %s feedback and keeps unspecified defaults",
    (platform) => {
      const html = renderToString(() => (
        <StudiaProvider platform={platform}>
          <OptionList mode="multiple" value={["a", "b"]} correctValues={["b", "c"]} revealed>
            <OptionItem value="a" label="A" statusLabels={{ incorrect: "Incorrect" }} />
            <OptionItem value="b" label="B" statusLabels={{ correct: "Correct" }} />
            <OptionItem value="c" label="C" />
          </OptionList>
          <ReviewBar
            revealed
            ratingsLabel="Mastery rating"
            ratings={[{ value: "again", label: "Again" }]}
          />
        </StudiaProvider>
      ));
      expect(html).toContain("Incorrect");
      expect(html).toContain("Correct");
      expect(html).toContain("漏选");
      expect(html).toContain('aria-label="Mastery rating"');
      expect(html).not.toContain("statusLabels=");
    },
  );
});
