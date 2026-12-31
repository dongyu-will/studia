import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { DatePicker } from "../src/components/DatePicker/DatePicker";
import { StudiaProvider } from "../src/provider";

describe("studia-ui/date-picker", () => {
  it("renders accessible input and calendar trigger with locale defaults", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <DatePicker
          value="2026-12-20"
          onValueChange={() => undefined}
          inputAriaLabel="考试日期"
          triggerAriaLabel="打开日历选择考试日期"
        />
      </StudiaProvider>
    ));
    expect(html).toContain('aria-label="考试日期"');
    expect(html).toContain('aria-label="打开日历选择考试日期"');
    expect(html).toContain("border-st-border!");
  });

  it("supports custom icons and empty null value without throwing", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <DatePicker
          value={null}
          onValueChange={() => undefined}
          placeholder="选择日期"
          calendarIcon={<span data-custom-cal="">cal</span>}
        />
      </StudiaProvider>
    ));
    expect(html).toContain("data-custom-cal");
    expect(html).toContain('placeholder="选择日期"');
  });
});
