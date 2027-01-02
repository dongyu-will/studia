import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { COUNTDOWN_SIZES, CountdownCard } from "../src/cards";
import { StudiaProvider } from "../src/provider";

describe("CountdownCard", () => {
  it("exports all four semantic Bento sizes", () => {
    expect(COUNTDOWN_SIZES).toEqual(["compact", "wide", "tall", "large"]);
  });

  it("renders upcoming countdown across compact, wide, tall, and large sizes", () => {
    for (const size of COUNTDOWN_SIZES) {
      const html = renderToString(() => (
        <StudiaProvider platform="desktop">
          <CountdownCard
            title="距初试"
            targetDate="2026-12-20"
            days={42}
            dateLabel="初试日期"
            periodLabel="剩余周期"
            hint="约 6 周"
            size={size}
          />
        </StudiaProvider>
      ));
      expect(html).toContain(`data-slot="countdown-card"`);
      expect(html).toContain(`data-size="${size}"`);
      expect(html).toContain("42");
      expect(html).toContain("距初试");
      expect(html).toContain("2026-12-20");
    }
  });

  it("renders past and empty states with action button", () => {
    const pastHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <CountdownCard
          title="距初试"
          pastTitle="考试日期已过"
          targetDate="2025-12-20"
          days={-5}
          actionLabel="更新日期"
          onAction={() => undefined}
        />
      </StudiaProvider>
    ));
    expect(pastHtml).toContain("考试日期已过");
    expect(pastHtml).toContain("更新日期");

    const emptyHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <CountdownCard
          title="距初试"
          emptyTitle="未设置日期"
          days={null}
          actionLabel="去设置"
          onCardClick={() => undefined}
          cardClickAriaLabel="打开设置修改考试日期"
        />
      </StudiaProvider>
    ));
    expect(emptyHtml).toContain("未设置日期");
    expect(emptyHtml).toContain('aria-label="打开设置修改考试日期"');
    expect(emptyHtml).toContain("去设置");
  });

  it("renders sibling buttons without nesting when both onCardClick and onAction are set", () => {
    const cases = [
      ...COUNTDOWN_SIZES.map((size) => ({
        size,
        boxSize: undefined as { w: number; h: number } | undefined,
      })),
      { size: "compact" as const, boxSize: { w: 160, h: 110 } },
    ];
    for (const { size, boxSize } of cases) {
      const html = renderToString(() => (
        <StudiaProvider platform="desktop">
          <CountdownCard
            title="距初试"
            pastTitle="考试日期已过"
            days={-3}
            size={size}
            boxSize={boxSize}
            actionLabel="更新日期"
            onAction={() => undefined}
            onCardClick={() => undefined}
          />
        </StudiaProvider>
      ));
      const buttonOpenings = html.match(/<button\b/g) ?? [];
      expect(buttonOpenings).toHaveLength(2);
      expect(html).not.toMatch(/<button\b(?:(?!<\/button>).)*<button\b/s);
      expect(html).toContain("更新日期");
    }
  });

  it("adapts to micro boxSize containers", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <CountdownCard title="距初试" days={10} boxSize={{ w: 160, h: 110 }} surface="plain" />
      </StudiaProvider>
    ));
    expect(html).toContain('data-surface="plain"');
    expect(html).toContain('data-slot="countdown-number"');
    expect(html).toContain('data-size="micro"');
    expect(html).toContain("10");
  });
});
