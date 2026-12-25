import { render, type JSX } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActionListCard, MetricCard, ProgressBreakdownCard, TrendCard } from "../src/cards/index";
import { StudiaProvider } from "../src/index";
import { DocumentImageList, type MediaImageItem } from "../src/media/index";
import { MobileListGroup, MobileListRow } from "../src/mobile/index";

const cleanups: (() => void)[] = [];

function mount(view: () => JSX.Element, platform: "desktop" | "mobile" = "desktop"): HTMLElement {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const dispose = render(() => <StudiaProvider platform={platform}>{view()}</StudiaProvider>, host);
  cleanups.push(() => {
    dispose();
    host.remove();
  });
  flush();
  return host;
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

const SAMPLE_IMAGES: MediaImageItem[] = [
  { id: "1", url: "https://example.com/a.png", name: "Page 1", documentTone: true },
  { id: "2", url: "https://example.com/b.png", name: "Page 2" },
];

describe("a11y dedicated title triggers and sibling layouts", () => {
  it("renders MetricCard with dedicated title button trigger and sibling action slots", () => {
    const onCardClick = vi.fn();
    const onHeaderAction = vi.fn();
    const onFooterAction = vi.fn();
    const onMainAction = vi.fn();

    const host = mount(() => (
      <MetricCard
        layout="1x2"
        title="Exam countdown"
        value={42}
        unit="days"
        onCardClick={onCardClick}
        cardClickAriaLabel="Configure exam countdown"
        headerAction={
          <button type="button" onClick={onHeaderAction}>
            Settings
          </button>
        }
        footer={
          <button type="button" onClick={onFooterAction}>
            History
          </button>
        }
        action={
          <button type="button" onClick={onMainAction}>
            Open
          </button>
        }
      />
    ));

    const section = host.querySelector<HTMLElement>('[data-slot="metric-card"]')!;
    expect(section.getAttribute("role")).toBeNull();
    expect(section.getAttribute("tabindex")).toBeNull();
    expect(section.getAttribute("data-interactive")).toBe("true");

    const titleTrigger = section.querySelector<HTMLButtonElement>("button.st-card-click-trigger")!;
    expect(titleTrigger).not.toBeNull();
    expect(titleTrigger.type).toBe("button");
    expect(titleTrigger.getAttribute("aria-label")).toBe("Configure exam countdown");

    const buttons = Array.from(section.querySelectorAll("button"));
    expect(buttons).toHaveLength(4);
    for (const btn of buttons) {
      expect(btn.parentElement?.closest("button, [role='button']")).toBeNull();
    }

    // Clicking title trigger calls onCardClick exactly once (not doubled by section delegation).
    titleTrigger.click();
    expect(onCardClick).toHaveBeenCalledTimes(1);

    // Clicking card background delegates to onCardClick.
    section.click();
    expect(onCardClick).toHaveBeenCalledTimes(2);

    // Clicking sibling action buttons never triggers onCardClick.
    buttons[1].click();
    buttons[2].click();
    buttons[3].click();
    expect(onHeaderAction).toHaveBeenCalledTimes(1);
    expect(onFooterAction).toHaveBeenCalledTimes(1);
    expect(onMainAction).toHaveBeenCalledTimes(1);
    expect(onCardClick).toHaveBeenCalledTimes(2);
  });

  it("renders TrendCard with dedicated title button trigger and sibling headerAction", () => {
    const onCardClick = vi.fn();
    const onHeaderAction = vi.fn();

    const host = mount(() => (
      <TrendCard
        layout="1x2"
        title="Daily practice"
        value={38}
        delta="+22%"
        points={[
          { label: "D1", value: 20 },
          { label: "D2", value: 38 },
        ]}
        onCardClick={onCardClick}
        cardClickAriaLabel="Open trend settings"
        headerAction={
          <button type="button" onClick={onHeaderAction}>
            Filter
          </button>
        }
      />
    ));

    const section = host.querySelector<HTMLElement>('[data-slot="trend-card"]')!;
    expect(section.getAttribute("role")).toBeNull();
    expect(section.getAttribute("tabindex")).toBeNull();
    expect(section.getAttribute("data-interactive")).toBe("true");

    const titleTrigger = section.querySelector<HTMLButtonElement>("button.st-card-click-trigger")!;
    expect(titleTrigger).not.toBeNull();
    expect(titleTrigger.type).toBe("button");
    expect(titleTrigger.getAttribute("aria-label")).toBe("Open trend settings");

    const buttons = Array.from(section.querySelectorAll("button"));
    expect(buttons).toHaveLength(2);
    for (const btn of buttons) {
      expect(btn.parentElement?.closest("button, [role='button']")).toBeNull();
    }

    titleTrigger.click();
    expect(onCardClick).toHaveBeenCalledTimes(1);

    section.click();
    expect(onCardClick).toHaveBeenCalledTimes(2);

    buttons[1].click();
    expect(onHeaderAction).toHaveBeenCalledTimes(1);
    expect(onCardClick).toHaveBeenCalledTimes(2);
  });

  it("renders ProgressBreakdownCard interactive rows with sibling Meter outside Button", () => {
    const onRowClick = vi.fn();

    const host = mount(() => (
      <ProgressBreakdownCard
        layout="2x2"
        title="Mastery"
        value="64%"
        items={[
          { id: "calc", label: "Calculus", value: 40, max: 50, onClick: onRowClick },
          { id: "la", label: "Linear Algebra", value: 24, max: 50 },
        ]}
      />
    ));

    const meters = Array.from(host.querySelectorAll('[role="meter"]'));
    expect(meters).toHaveLength(2);
    for (const meter of meters) {
      expect(meter.closest("button, a")).toBeNull();
    }

    const row = host.querySelector<HTMLElement>(".st-home-row")!;
    expect(row.tagName).toBe("DIV");
    const trigger = row.querySelector<HTMLButtonElement>("button.st-home-row-trigger")!;
    expect(trigger).not.toBeNull();
    expect(trigger.querySelector('[role="meter"]')).toBeNull();
    expect(trigger.querySelector("div")).toBeNull();

    trigger.click();
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it("renders ActionListCard button and link rows with sibling Meter outside interactive triggers", () => {
    const onBtnClick = vi.fn();
    const onLinkClick = vi.fn();
    const onDisabledClick = vi.fn();

    const host = mount(() => (
      <ActionListCard
        title="Continue learning"
        items={[
          { id: "1", title: "Button row", subtitle: "Sub 1", progress: 60, onClick: onBtnClick },
          {
            id: "2",
            title: "Link row",
            href: "#item-2",
            progress: 75,
            onClick: onLinkClick,
          },
          {
            id: "3",
            title: "Disabled row",
            progress: 20,
            disabled: true,
            onClick: onDisabledClick,
          },
          { id: "4", title: "Static row", progress: 40 },
        ]}
      />
    ));

    const meters = Array.from(host.querySelectorAll('[role="meter"]'));
    expect(meters).toHaveLength(4);
    for (const meter of meters) {
      expect(meter.closest("button, a")).toBeNull();
    }

    const rows = Array.from(host.querySelectorAll<HTMLElement>(".st-home-row"));
    expect(rows).toHaveLength(4);

    const btnTrigger = rows[0].querySelector<HTMLButtonElement>("button.st-home-row-trigger")!;
    expect(btnTrigger).not.toBeNull();
    expect(btnTrigger.querySelector("div")).toBeNull();
    btnTrigger.click();
    expect(onBtnClick).toHaveBeenCalledTimes(1);

    const linkTrigger = rows[1].querySelector<HTMLAnchorElement>("a.st-home-row-trigger")!;
    expect(linkTrigger).not.toBeNull();
    expect(linkTrigger.getAttribute("href")).toBe("#item-2");
    expect(linkTrigger.querySelector("div")).toBeNull();
    linkTrigger.click();
    expect(onLinkClick).toHaveBeenCalledTimes(1);

    expect(rows[2].hasAttribute("data-disabled")).toBe(true);
    const disabledTrigger = rows[2].querySelector<HTMLButtonElement>("button.st-home-row-trigger")!;
    expect(disabledTrigger.disabled).toBe(true);

    expect(rows[3].getAttribute("data-static")).toBe("true");
    expect(rows[3].querySelector("button, a")).toBeNull();
  });

  it("renders MobileListRow with phrasing-only button and sibling interactive slots", () => {
    const onRowClick = vi.fn();
    const onLeadingClick = vi.fn();
    const onBadgeClick = vi.fn();
    const onTrailingClick = vi.fn();
    const onTrailingActionClick = vi.fn();

    const host = mount(
      () => (
        <MobileListGroup>
          <MobileListRow
            title="Calculus"
            subtitle="12 items"
            current
            onClick={onRowClick}
            leading={
              <button type="button" onClick={onLeadingClick}>
                Pin
              </button>
            }
            badge={
              <button type="button" onClick={onBadgeClick}>
                New
              </button>
            }
            trailing={
              <button type="button" onClick={onTrailingClick}>
                Info
              </button>
            }
            trailingAction={
              <button type="button" onClick={onTrailingActionClick}>
                More
              </button>
            }
          />
        </MobileListGroup>
      ),
      "mobile",
    );

    const rowContainer = host.querySelector<HTMLElement>("[data-mobile-list-row]")!;
    expect(rowContainer.tagName).toBe("DIV");

    const rowTrigger = rowContainer.querySelector<HTMLButtonElement>(
      "button.st-mobile-list-row-trigger",
    )!;
    expect(rowTrigger).not.toBeNull();
    expect(rowTrigger.getAttribute("aria-current")).toBe("true");
    expect(rowTrigger.querySelector("div")).toBeNull();
    expect(rowTrigger.querySelector("button, a, input")).toBeNull();

    const allButtons = Array.from(host.querySelectorAll("button"));
    expect(allButtons).toHaveLength(5);
    for (const btn of allButtons) {
      expect(btn.parentElement?.closest("button, [role='button']")).toBeNull();
    }

    rowTrigger.click();
    expect(onRowClick).toHaveBeenCalledTimes(1);

    allButtons.find((b) => b.textContent === "Pin")!.click();
    allButtons.find((b) => b.textContent === "New")!.click();
    allButtons.find((b) => b.textContent === "Info")!.click();
    allButtons.find((b) => b.textContent === "More")!.click();

    expect(onLeadingClick).toHaveBeenCalledTimes(1);
    expect(onBadgeClick).toHaveBeenCalledTimes(1);
    expect(onTrailingClick).toHaveBeenCalledTimes(1);
    expect(onTrailingActionClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it("renders DocumentImageList buttons only when onSelect is defined", () => {
    const staticHost = mount(() => <DocumentImageList images={SAMPLE_IMAGES} />);
    expect(staticHost.querySelectorAll("img")).toHaveLength(2);
    // Only the dark-adapt toggle button should exist, not image trigger buttons.
    const staticButtons = Array.from(staticHost.querySelectorAll("button"));
    expect(staticButtons.every((b) => !b.querySelector("img"))).toBe(true);
    expect(staticHost.querySelector('[aria-label^="View full image"]')).toBeNull();

    const onSelect = vi.fn();
    const interactiveHost = mount(() => (
      <DocumentImageList images={SAMPLE_IMAGES} onSelect={onSelect} />
    ));
    const imageButtons = Array.from(
      interactiveHost.querySelectorAll<HTMLButtonElement>('button[aria-label^="View full image"]'),
    );
    expect(imageButtons).toHaveLength(2);
    imageButtons[1].click();
    expect(onSelect).toHaveBeenCalledWith(1);
  });
});
