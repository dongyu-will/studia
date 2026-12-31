import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { CountdownCard } from "../src/cards";
import { StudiaProvider } from "../src/provider";

describe("CountdownCard interactions (client)", () => {
  it("invokes onAction and onCardClick independently as sibling controls", () => {
    const onAction = vi.fn();
    const onCardClick = vi.fn();
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <CountdownCard
            title="距初试"
            pastTitle="考试日期已过"
            days={-3}
            actionLabel="更新日期"
            onAction={onAction}
            onCardClick={onCardClick}
            cardClickAriaLabel="打开倒计时设置"
          />
        </StudiaProvider>
      ),
      host,
    );

    try {
      flush();
      const card = host.querySelector<HTMLElement>('[data-slot="countdown-card"]');
      const headingBtn = host.querySelector<HTMLButtonElement>(
        'button[aria-label="打开倒计时设置"]',
      );
      const actionBtn = Array.from(host.querySelectorAll<HTMLButtonElement>("button")).find(
        (btn) => btn.textContent?.trim() === "更新日期",
      );

      expect(card).not.toBeNull();
      expect(headingBtn).not.toBeNull();
      expect(actionBtn).not.toBeNull();
      expect(headingBtn?.contains(actionBtn!)).toBe(false);

      actionBtn!.click();
      expect(onAction).toHaveBeenCalledTimes(1);
      expect(onCardClick).toHaveBeenCalledTimes(0);

      headingBtn!.click();
      expect(onAction).toHaveBeenCalledTimes(1);
      expect(onCardClick).toHaveBeenCalledTimes(1);

      card!.click();
      expect(onAction).toHaveBeenCalledTimes(1);
      expect(onCardClick).toHaveBeenCalledTimes(2);
    } finally {
      dispose();
      host.remove();
    }
  });
});
