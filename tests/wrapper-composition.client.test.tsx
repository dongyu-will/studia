import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MetricCard, PomodoroCard, TrendCard } from "../src/cards";
import { CopyButton } from "../src/components/CopyButton/CopyButton";
import { LikeButton } from "../src/components/LikeButton/LikeButton";
import { SelectionFloatingToolbar } from "../src/components/SelectionFloatingToolbar/SelectionFloatingToolbar";
import { SidebarNavItem } from "../src/components/Shell/SidebarShell";
import { Switch } from "../src/components/Switch/Switch";
import { MobileGlassSurface } from "../src/mobile/MobileGlass";
import { StudiaProvider } from "../src/provider";

describe("wrapper prop, ref, and event handler composition", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    vi.restoreAllMocks();
  });

  function mount(node: () => unknown) {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(() => <StudiaProvider>{node() as never}</StudiaProvider>, host);
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    return host;
  }

  it("preserves SidebarNavItem anchor click handlers alongside tooltip trigger click behavior", () => {
    const callerClick = vi.fn();
    const host = mount(() => (
      <SidebarNavItem
        label="Overview"
        href="#/overview"
        icon={<span />}
        rail
        onClick={callerClick}
      />
    ));
    const link = host.querySelector("a")!;
    expect(link).not.toBeNull();
    link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(callerClick).toHaveBeenCalledTimes(1);

    const hostNoHandler = mount(() => (
      <SidebarNavItem label="Inbox" href="#/inbox" icon={<span />} rail />
    ));
    const linkNoHandler = hostNoHandler.querySelector("a")!;
    expect(() =>
      linkNoHandler.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })),
    ).not.toThrow();
  });

  it("preserves caller ref, aria-describedby, pointer, focus, and click handlers on LikeButton and CopyButton with tooltips", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const likeRef = vi.fn();
    const likePointerEnter = vi.fn();
    const likeFocus = vi.fn();
    const likeClick = vi.fn();
    const copyRef = vi.fn();
    const copyPointerEnter = vi.fn();
    const copyFocus = vi.fn();
    const copyClick = vi.fn();

    const host = mount(() => (
      <>
        <LikeButton
          ref={likeRef}
          aria-describedby="like-help"
          onPointerEnter={likePointerEnter}
          onFocus={likeFocus}
          onClick={likeClick}
        />
        <CopyButton
          ref={copyRef}
          value="hello"
          tooltip="Copy text"
          aria-describedby="copy-help"
          onPointerEnter={copyPointerEnter}
          onFocus={copyFocus}
          onClick={copyClick}
        />
      </>
    ));

    flush();
    const buttons = host.querySelectorAll("button");
    const likeBtn = buttons[0];
    const copyBtn = buttons[1];

    expect(likeRef).toHaveBeenCalledWith(likeBtn);
    expect(copyRef).toHaveBeenCalledWith(copyBtn);
    expect(likeBtn.getAttribute("aria-describedby")).toContain("like-help");
    expect(copyBtn.getAttribute("aria-describedby")).toContain("copy-help");

    likeBtn.dispatchEvent(new Event("pointerenter", { bubbles: true }));
    likeBtn.dispatchEvent(new FocusEvent("focus"));
    likeBtn.click();
    expect(likePointerEnter).toHaveBeenCalledTimes(1);
    expect(likeFocus).toHaveBeenCalledTimes(1);
    expect(likeClick).toHaveBeenCalledTimes(1);

    copyBtn.dispatchEvent(new Event("pointerenter", { bubbles: true }));
    copyBtn.dispatchEvent(new FocusEvent("focus"));
    copyBtn.click();
    expect(copyPointerEnter).toHaveBeenCalledTimes(1);
    expect(copyFocus).toHaveBeenCalledTimes(1);
    expect(copyClick).toHaveBeenCalledTimes(1);

    const diagLogs = [...errorSpy.mock.calls, ...warnSpy.mock.calls].map((args) => args.join(" "));
    expect(diagLogs).toEqual([]);
  });

  it("composes refs and mouseDown handlers on SelectionFloatingToolbar and refs on MobileGlassSurface", () => {
    const toolbarRef = vi.fn();
    const callerToolbarRef = vi.fn();
    const callerMouseDown = vi.fn();
    const surfaceRef = vi.fn();
    const selection = { rect: { x: 0, y: 0, width: 100, height: 24 } };

    const host = mount(() => (
      <>
        <SelectionFloatingToolbar
          ariaLabel="Selection actions"
          selection={selection}
          onToolbarRef={toolbarRef}
          ref={callerToolbarRef}
          onMouseDown={callerMouseDown}
        >
          {() => <button type="button">Action</button>}
        </SelectionFloatingToolbar>
        <MobileGlassSurface ref={surfaceRef}>Glass</MobileGlassSurface>
      </>
    ));

    flush();
    expect(toolbarRef).toHaveBeenCalledTimes(1);
    expect(callerToolbarRef).toHaveBeenCalledTimes(1);
    expect(surfaceRef).toHaveBeenCalledTimes(1);

    const toolbar = host.querySelector('[aria-label="Selection actions"]')!;
    const md = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    toolbar.dispatchEvent(md);
    expect(callerMouseDown).toHaveBeenCalledTimes(1);
    expect(md.defaultPrevented).toBe(true);
  });

  it("applies class on unlabeled Switch and invokes Solid 2 tuple handlers on Switch and cards", () => {
    const pointerTuple = vi.fn();
    const metricClickTuple = vi.fn();
    const metricKeyTuple = vi.fn();
    const trendClickTuple = vi.fn();
    const trendKeyTuple = vi.fn();
    const pomoClickTuple = vi.fn();
    const cardClick = vi.fn();

    const host = mount(() => (
      <>
        <Switch
          aria-label="Unlabeled"
          class="caller-switch-class"
          trackClass="custom-track"
          onPointerDown={[pointerTuple, "sw-down"]}
        />
        <MetricCard
          title="Metric"
          value={42}
          onCardClick={cardClick}
          onClick={[metricClickTuple, "m-click"]}
          onKeyDown={[metricKeyTuple, "m-key"]}
        />
        <TrendCard
          title="Trend"
          value={10}
          points={[{ label: "D1", value: 1 }]}
          onCardClick={cardClick}
          onClick={[trendClickTuple, "t-click"]}
          onKeyDown={[trendKeyTuple, "t-key"]}
        />
        <PomodoroCard onCardClick={cardClick} onClick={[pomoClickTuple, "p-click"]} />
      </>
    ));

    flush();
    const sw = host.querySelector('[role="switch"]')!;
    expect(sw.className).toContain("caller-switch-class");
    expect(sw.className).toContain("custom-track");
    sw.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    expect(pointerTuple).toHaveBeenCalledWith("sw-down", expect.any(Event));

    const metric = host.querySelector<HTMLElement>('[data-slot="metric-card"]')!;
    metric.click();
    metric.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(metricClickTuple).toHaveBeenCalledWith("m-click", expect.any(MouseEvent));
    expect(metricKeyTuple).toHaveBeenCalledWith("m-key", expect.any(KeyboardEvent));

    const trend = host.querySelector<HTMLElement>('[data-slot="trend-card"]')!;
    trend.click();
    trend.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(trendClickTuple).toHaveBeenCalledWith("t-click", expect.any(MouseEvent));
    expect(trendKeyTuple).toHaveBeenCalledWith("t-key", expect.any(KeyboardEvent));

    const pomo = host.querySelector<HTMLElement>('[data-slot="pomodoro-card"]')!;
    pomo.click();
    expect(pomoClickTuple).toHaveBeenCalledWith("p-click", expect.any(MouseEvent));
    expect(cardClick).toHaveBeenCalledTimes(5);
  });
});
