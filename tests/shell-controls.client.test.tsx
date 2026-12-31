import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StudiaProvider } from "../src/provider";
import {
  formatNotificationBadge,
  NotificationInboxPopover,
  SidebarAccountControl,
  type NotificationInboxItem,
} from "../src/components/Shell";
import { MenuItem } from "../src/components/Menu/Menu";

const disposers: Array<() => void> = [];

function tick(ms = 0) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

afterEach(() => {
  while (disposers.length > 0) {
    disposers.pop()?.();
  }
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("studia-ui/shell controls", () => {
  it("formats unread notification badge counts cleanly", () => {
    expect(formatNotificationBadge(-3)).toBe("0");
    expect(formatNotificationBadge(0)).toBe("0");
    expect(formatNotificationBadge(1)).toBe("1");
    expect(formatNotificationBadge(9)).toBe("9");
    expect(formatNotificationBadge(10)).toBe("9+");
    expect(formatNotificationBadge(120)).toBe("9+");
  });

  it("handles notification inbox filtering, detail navigation, mark-all-read, and clear-read", async () => {
    const onMarkAllRead = vi.fn();
    const onClearRead = vi.fn();
    const onDetailAction = vi.fn();
    const [items, setItems] = createSignal<NotificationInboxItem[]>([
      {
        id: "n-1",
        title: "批改完成",
        previewBody: "你的作文已完成批改",
        body: "你的作文已完成批改，点击查看详情。",
        categoryLabel: "写作",
        timeLabel: "刚刚",
        fullTimeLabel: "2026-12-30 22:00",
        read: false,
        actionLabel: "去查看",
      },
      {
        id: "n-2",
        title: "系统通知",
        previewBody: "新版本已上线",
        body: "新版本已上线。",
        categoryLabel: "系统",
        timeLabel: "昨天",
        read: true,
      },
    ]);

    const mount = document.createElement("div");
    document.body.appendChild(mount);

    disposers.push(
      render(
        () => (
          <StudiaProvider>
            <NotificationInboxPopover
              items={items()}
              onItemClick={(item) => {
                setItems((prev) =>
                  prev.map((it) => (it.id === item.id ? { ...it, read: true } : it)),
                );
              }}
              onMarkAllRead={() => {
                onMarkAllRead();
                setItems((prev) => prev.map((it) => ({ ...it, read: true })));
              }}
              onClearRead={() => {
                onClearRead();
                setItems((prev) => prev.filter((it) => !it.read));
              }}
              onDetailAction={onDetailAction}
            />
          </StudiaProvider>
        ),
        mount,
      ),
    );

    flush();
    await tick(20);

    const trigger = mount.querySelector("button[aria-label='通知，1 条未读']") as HTMLButtonElement;
    expect(trigger).not.toBeNull();
    expect(trigger.textContent?.trim()).toBe("1");

    trigger.click();
    flush();
    await tick(40);

    expect(document.body.textContent).toContain("批改完成");
    expect(document.body.textContent).toContain("系统通知");

    const unreadFilter = [...document.body.querySelectorAll("button")].find((el) =>
      el.textContent?.includes("仅看未读"),
    ) as HTMLButtonElement;
    expect(unreadFilter).toBeDefined();
    unreadFilter.click();
    flush();
    await tick(20);

    expect(document.body.textContent).toContain("批改完成");
    expect(document.body.textContent).not.toContain("系统通知");

    const markAllBtn = document.body.querySelector(
      "button[aria-label='全部标为已读']",
    ) as HTMLButtonElement;
    markAllBtn.click();
    flush();
    await tick(20);
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);

    // Switch back to all and clear read
    unreadFilter.click();
    flush();
    await tick(20);
    const clearReadBtn = [...document.body.querySelectorAll("button")].find((el) =>
      el.textContent?.includes("清空已读"),
    ) as HTMLButtonElement;
    expect(clearReadBtn).toBeDefined();
    clearReadBtn.click();
    flush();
    await tick(20);
    expect(onClearRead).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toContain("暂无通知");
  });

  it("supports uncontrolled detail view, back button, detail action, and hideWhenEmpty", async () => {
    const onDetailAction = vi.fn();
    const mount = document.createElement("div");
    document.body.appendChild(mount);

    disposers.push(
      render(
        () => (
          <StudiaProvider>
            <NotificationInboxPopover
              items={[
                {
                  id: "n-1",
                  title: "复盘提醒",
                  body: "今天有 3 个待复习项目",
                  categoryLabel: "复习",
                  timeLabel: "5 分钟前",
                  read: false,
                  actionLabel: "开始复习",
                },
              ]}
              onDetailAction={onDetailAction}
            />
            <NotificationInboxPopover items={[]} hideWhenEmpty />
          </StudiaProvider>
        ),
        mount,
      ),
    );

    flush();
    await tick(20);

    // Only the non-empty popover renders a trigger
    expect(mount.querySelectorAll("button").length).toBe(1);
    const trigger = mount.querySelector("button") as HTMLButtonElement;
    trigger.click();
    flush();
    await tick(40);

    const row = [...document.body.querySelectorAll("button")].find((el) =>
      el.textContent?.includes("复盘提醒"),
    ) as HTMLButtonElement;
    row.click();
    flush();
    await tick(20);

    expect(document.body.textContent).toContain("今天有 3 个待复习项目");
    const backBtn = document.body.querySelector(
      "button[aria-label='返回通知列表']",
    ) as HTMLButtonElement;
    expect(backBtn).not.toBeNull();
    backBtn.click();
    flush();
    await tick(20);
    expect(document.body.textContent).not.toContain("今天有 3 个待复习项目");

    const rowAgain = [...document.body.querySelectorAll("button")].find((el) =>
      el.textContent?.includes("复盘提醒"),
    ) as HTMLButtonElement;
    rowAgain.click();
    flush();
    await tick(20);

    const actionBtn = [...document.body.querySelectorAll("button")].find((el) =>
      el.textContent?.includes("开始复习"),
    ) as HTMLButtonElement;
    actionBtn.click();
    flush();
    await tick(20);
    expect(onDetailAction).toHaveBeenCalledTimes(1);
    expect(onDetailAction.mock.calls[0]?.[0]?.id).toBe("n-1");
  });

  it("handles SidebarAccountControl guest action and authenticated menu", async () => {
    const onGuestAction = vi.fn();
    const onProfileClick = vi.fn();
    const onSettings = vi.fn();
    const [authed, setAuthed] = createSignal(false);

    const mount = document.createElement("div");
    document.body.appendChild(mount);

    disposers.push(
      render(
        () => (
          <StudiaProvider>
            <SidebarAccountControl
              collapsed={false}
              authenticated={authed()}
              guestLabel="微信登录"
              onGuestAction={onGuestAction}
              name="测试同学"
              avatar={<span>测</span>}
              profileHeader={{
                avatar: <span>测</span>,
                name: "测试同学",
                subtitle: "@tester",
                onSelect: onProfileClick,
              }}
            >
              <MenuItem value="settings" onSelect={onSettings}>
                设置…
              </MenuItem>
            </SidebarAccountControl>
          </StudiaProvider>
        ),
        mount,
      ),
    );

    flush();
    await tick(20);

    const guestBtn = mount.querySelector("button[aria-label='微信登录']") as HTMLButtonElement;
    expect(guestBtn).not.toBeNull();
    guestBtn.click();
    expect(onGuestAction).toHaveBeenCalledTimes(1);

    setAuthed(true);
    flush();
    await tick(20);

    const trigger = mount.querySelector(
      "button[aria-label='账号菜单：测试同学']",
    ) as HTMLButtonElement;
    expect(trigger).not.toBeNull();
    trigger.click();
    flush();
    await tick(40);

    expect(document.body.textContent).toContain("@tester");
    expect(document.body.textContent).toContain("设置…");

    const settingsItem = [...document.body.querySelectorAll("[role='menuitem']")].find((el) =>
      el.textContent?.includes("设置…"),
    ) as HTMLElement;
    settingsItem.click();
    flush();
    await tick(20);
    expect(onSettings).toHaveBeenCalledTimes(1);
  });

  it("renders NotificationInboxPopover custom detail body and footer reactively without warnings", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const [items, setItems] = createSignal<NotificationInboxItem[]>([
      {
        id: "n-1",
        title: "批改完成",
        previewBody: "第一条预览",
        body: "第一条详情",
        categoryLabel: "写作",
        timeLabel: "刚刚",
        read: false,
      },
      {
        id: "n-2",
        title: "系统通知",
        previewBody: "第二条预览",
        body: "第二条详情",
        categoryLabel: "系统",
        timeLabel: "昨天",
        read: true,
      },
    ]);

    const mount = document.createElement("div");
    document.body.appendChild(mount);

    disposers.push(
      render(
        () => (
          <StudiaProvider>
            <NotificationInboxPopover
              items={items()}
              renderDetailBody={(item) => <div data-testid="custom-detail-body">{item.body}</div>}
              renderDetailFooter={(item) => (
                <div data-testid="custom-detail-footer">{item.title}</div>
              )}
            />
          </StudiaProvider>
        ),
        mount,
      ),
    );

    flush();
    await tick(20);

    const trigger = mount.querySelector("button[aria-label='通知，1 条未读']") as HTMLButtonElement;
    trigger.click();
    flush();
    await tick(40);

    const firstRow = [...document.body.querySelectorAll("button")].find((el) =>
      el.textContent?.includes("批改完成"),
    );
    expect(firstRow).toBeDefined();
    firstRow?.click();
    flush();
    await tick(20);

    expect(document.body.querySelector("[data-testid='custom-detail-body']")?.textContent).toBe(
      "第一条详情",
    );
    expect(document.body.querySelector("[data-testid='custom-detail-footer']")?.textContent).toBe(
      "批改完成",
    );

    // Update the currently viewed item reactively and also switch to the second item.
    setItems((prev) =>
      prev.map((item) =>
        item.id === "n-1" ? { ...item, title: "批改已更新", body: "更新后的详情" } : item,
      ),
    );
    flush();
    await tick(20);

    expect(document.body.querySelector("[data-testid='custom-detail-body']")?.textContent).toBe(
      "更新后的详情",
    );
    expect(document.body.querySelector("[data-testid='custom-detail-footer']")?.textContent).toBe(
      "批改已更新",
    );

    const backBtn = document.body.querySelector(
      "button[aria-label='返回通知列表']",
    ) as HTMLButtonElement;
    backBtn.click();
    flush();
    await tick(20);

    const secondRow = [...document.body.querySelectorAll("button")].find((el) =>
      el.textContent?.includes("系统通知"),
    );
    secondRow?.click();
    flush();
    await tick(20);

    expect(document.body.querySelector("[data-testid='custom-detail-body']")?.textContent).toBe(
      "第二条详情",
    );
    expect(document.body.querySelector("[data-testid='custom-detail-footer']")?.textContent).toBe(
      "系统通知",
    );

    const diagLogs = [...errorSpy.mock.calls, ...warnSpy.mock.calls].map((args) => args.join(" "));
    expect(diagLogs).toEqual([]);
  });
});
