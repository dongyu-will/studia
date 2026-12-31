import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { matchesSelectOption, SearchableSelect } from "../src/components/Select/SearchableSelect";
import { StudiaProvider } from "../src/provider";

describe("SearchableSelect", () => {
  it("matches multi-term queries across label and keywords", () => {
    expect(matchesSelectOption("清华大学", ["thu", "10003", "北京"], "thu 北京")).toBe(true);
    expect(matchesSelectOption("清华大学", ["thu", "10003", "北京"], "上海")).toBe(false);
    expect(matchesSelectOption("清华大学", undefined, "")).toBe(true);
  });

  it("renders searchable trigger with selected label and accessible attributes", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <SearchableSelect
          searchable
          value="10003"
          onValueChange={() => undefined}
          ariaLabel="目标院校"
          options={[
            { value: "10001", label: "北京大学", keywords: ["pku"] },
            { value: "10003", label: "清华大学", keywords: ["thu"] },
          ]}
        />
      </StudiaProvider>
    ));
    expect(html).toContain('aria-label="目标院校"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain("清华大学");
  });

  it("renders standard Select fallback when searchable is omitted", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <SearchableSelect
          value=""
          emptyLabel="全部地区"
          ariaLabel="地区"
          onValueChange={() => undefined}
          options={[{ value: "bj", label: "北京" }]}
        />
      </StudiaProvider>
    ));
    expect(html).toContain('aria-label="地区"');
    expect(html).toContain("st-select-trigger");
  });
});
