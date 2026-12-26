import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BentoWidgetDock,
  createBentoGridEditor,
  type BentoGridEditorController,
  type BentoWidgetSpec,
} from "../src/cards";
import {
  PageHeader,
  SettingsDialogShell,
  SidebarNavItem,
  SidebarShell,
  type SettingsPanelItem,
} from "../src/components/Shell";
import { StudiaProvider, type PlatformMode } from "../src/provider";
import { OptionItem, OptionList } from "../src/study";

describe("SettingsDialogShell tab and search lifecycle (client)", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    vi.restoreAllMocks();
  });

  it("resets activeTab to initialTab on reopen and clears search query on close", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const items: SettingsPanelItem<"general" | "appearance">[] = [
      {
        id: "general",
        label: "General",
        sections: [
          {
            title: "Schedule",
            rows: [
              {
                title: "Exam date",
                renderControl: () => <button type="button">Edit</button>,
              },
            ],
          },
        ],
      },
      {
        id: "appearance",
        label: "Appearance",
        sections: [
          {
            title: "Theme",
            rows: [
              {
                title: "Color scheme",
                renderControl: () => <button type="button">Dark</button>,
              },
            ],
          },
        ],
      },
    ];

    const [open, setOpen] = createSignal(true);
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <SettingsDialogShell
            open={open()}
            onOpenChange={setOpen}
            initialTab="general"
            items={items}
            searchAriaLabel="Search settings"
          />
        </StudiaProvider>
      ),
      host,
    );
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    flush();

    const getTab = (label: string) =>
      Array.from(document.body.querySelectorAll<HTMLElement>('[role="tab"]')).find(
        (el) => el.textContent?.trim() === label,
      ) ?? null;
    const getTabsRoot = () => document.body.querySelector<HTMLElement>(".st-settings-nav-tabs");
    const getSearchInput = () =>
      document.body.querySelector<HTMLInputElement>('input[aria-label="Search settings"]');

    expect(getTab("General")?.getAttribute("data-active")).toBe("true");
    expect(getTab("Appearance")?.getAttribute("data-active")).toBeNull();

    // Switch to Appearance tab and enter a search query.
    getTab("Appearance")!.click();
    flush();
    expect(getTab("Appearance")?.getAttribute("data-active")).toBe("true");
    expect(getTab("General")?.getAttribute("data-active")).toBeNull();

    const input = getSearchInput()!;
    input.value = "exam";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(getTabsRoot()?.getAttribute("data-searching")).toBe("true");

    // Close and reopen the dialog: search clears on close and activeTab resets to initialTab.
    setOpen(false);
    flush();
    setOpen(true);
    flush();

    expect(getTab("General")?.getAttribute("data-active")).toBe("true");
    expect(getTab("Appearance")?.getAttribute("data-active")).toBeNull();
    expect(getTabsRoot()?.getAttribute("data-searching")).toBe("false");
    expect(getSearchInput()?.value).toBe("");

    const diagLogs = [...errorSpy.mock.calls, ...warnSpy.mock.calls].map((args) => args.join(" "));
    expect(diagLogs).toEqual([]);
  });

  it("switches shared layout classes on platform toggle without losing active tab, search input, or selected option", () => {
    const items: SettingsPanelItem<"general" | "appearance">[] = [
      {
        id: "general",
        label: "General",
        sections: [
          {
            title: "Schedule",
            rows: [
              {
                title: "Exam date",
                renderControl: () => <button type="button">Edit</button>,
              },
            ],
          },
        ],
      },
      {
        id: "appearance",
        label: "Appearance",
        groupStart: true,
        sections: [
          {
            title: "Theme",
            rows: [
              {
                title: "Color scheme",
                renderControl: () => <button type="button">Dark</button>,
              },
            ],
          },
        ],
      },
    ];

    const widgets: Record<"timer" | "notes", BentoWidgetSpec<"timer" | "notes">> = {
      timer: {
        id: "timer",
        label: "Timer",
        defaultW: 1,
        defaultH: 1,
        minW: 1,
        minH: 1,
        maxW: 2,
        maxH: 2,
      },
      notes: {
        id: "notes",
        label: "Notes",
        defaultW: 2,
        defaultH: 1,
        minW: 1,
        minH: 1,
        maxW: 4,
        maxH: 2,
      },
    };

    const [platform, setPlatform] = createSignal<PlatformMode>("desktop");
    const [open, setOpen] = createSignal(true);
    let editorRef!: BentoGridEditorController<"timer" | "notes">;

    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(() => {
      const editor = createBentoGridEditor<"timer" | "notes">({
        items: () => [],
        onCommit: () => {},
        widgets,
        initialEditMode: true,
      });
      editorRef = editor;
      return (
        <StudiaProvider platform={platform()}>
          <SidebarShell
            collapsed={false}
            onCollapsedChange={() => {}}
            brand={<span>S</span>}
            title="Studia"
          >
            <SidebarNavItem label="Home" icon={<span>H</span>} active />
          </SidebarShell>
          <PageHeader title="Bank" chapter="Calculus" subtitle="120 items" overlay />
          <BentoWidgetDock editor={editor} />
          <OptionList columns={2} defaultValue={["a"]}>
            <OptionItem value="a" label="A">
              Alpha
            </OptionItem>
            <OptionItem value="b" label="B">
              Beta
            </OptionItem>
          </OptionList>
          <SettingsDialogShell
            open={open()}
            onOpenChange={setOpen}
            initialTab="general"
            items={items}
            searchAriaLabel="Search settings"
          />
        </StudiaProvider>
      );
    }, host);
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    flush();

    editorRef.showDockNotice("No space");
    flush();

    // Mutate state before toggling platform: switch tab, type search, select option B.
    const getTab = (label: string) =>
      Array.from(document.body.querySelectorAll<HTMLElement>('[role="tab"]')).find(
        (el) => el.textContent?.trim() === label,
      )!;
    getTab("Appearance").click();
    flush();

    const searchInput = document.body.querySelector<HTMLInputElement>(
      'input[aria-label="Search settings"]',
    )!;
    searchInput.value = "color";
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    flush();

    const optionB = host.querySelector<HTMLButtonElement>('[data-option-value="b"]')!;
    optionB.click();
    flush();

    // Open BentoWidgetDock popover after outside clicks so it remains open while toggling platform.
    const dockTrigger = host.querySelector<HTMLButtonElement>(
      '[data-bento-widget-dock] button[aria-label="打开组件库目录"]',
    )!;
    dockTrigger.click();
    flush();

    // Verify desktop layout classes and portaled data-platform="desktop".
    const spacer = host.querySelector<HTMLElement>(".st-sidebar-spacer")!;
    const sidebarAside = host.querySelector<HTMLElement>("aside.st-sidebar-floating")!;
    const header = host.querySelector<HTMLElement>("header[data-overlay-header]")!;
    const subtitle = host.querySelector<HTMLElement>(".page-header-secondary")!;
    const dockNotice = host.querySelector<HTMLElement>('[data-bento-widget-dock] [role="status"]')!;
    const dockGrid = document.body.querySelector<HTMLElement>(
      '[data-slot="popover-content"] .grid',
    )!;
    const dialogContent = document.body.querySelector<HTMLElement>('[data-slot="dialog-content"]')!;
    const settingsTabs = document.body.querySelector<HTMLElement>(".st-settings-nav-tabs")!;
    const settingsAside = settingsTabs.querySelector<HTMLElement>("aside")!;
    const settingsList = settingsTabs.querySelector<HTMLElement>('[data-slot="tabs-list"]')!;

    expect(spacer.className).toContain("block");
    expect(spacer.className).not.toContain("hidden");
    expect(sidebarAside.className).toContain("fixed");
    expect(sidebarAside.className).toContain("rounded-2xl");
    expect(header.className).toContain("absolute");
    expect(subtitle.className).toContain("block");
    expect(dockNotice.className).toContain("inline");
    expect(dockGrid.className).toContain("grid-cols-2");
    expect(dialogContent.getAttribute("data-platform")).toBe("desktop");
    expect(settingsTabs.getAttribute("data-orientation")).toBe("vertical");
    expect(settingsTabs.className).toContain("flex-row");
    expect(settingsAside.className).toContain("w-[232px]");
    expect(settingsList.className).toContain("flex-col");

    // Toggle to mobile platform and verify layout updates immediately while preserving state.
    setPlatform("mobile");
    flush();

    const freshDockGrid = document.body.querySelector<HTMLElement>(
      '[data-slot="popover-content"] .grid',
    )!;
    const freshDialogContent = document.body.querySelector<HTMLElement>(
      '[data-slot="dialog-content"]',
    )!;
    const freshSettingsTabs = document.body.querySelector<HTMLElement>(".st-settings-nav-tabs")!;
    const freshSettingsAside = freshSettingsTabs.querySelector<HTMLElement>("aside")!;
    const freshSettingsList =
      freshSettingsTabs.querySelector<HTMLElement>('[data-slot="tabs-list"]')!;
    const freshSearchInput = document.body.querySelector<HTMLInputElement>(
      'input[aria-label="Search settings"]',
    )!;

    expect(freshDockGrid.className).toContain("grid-cols-1");
    expect(freshDockGrid.className).not.toContain("grid-cols-2");
    expect(spacer.className).toContain("hidden");
    expect(sidebarAside.className).toContain("w-full");
    expect(sidebarAside.className).not.toContain("fixed");
    expect(header.className).toContain("sticky");
    expect(header.className).not.toContain("absolute");
    expect(subtitle.className).toContain("hidden");
    expect(dockNotice.className).toContain("hidden");
    expect(freshDialogContent.getAttribute("data-platform")).toBe("mobile");
    expect(freshSettingsTabs.getAttribute("data-orientation")).toBe("horizontal");
    expect(freshSettingsTabs.className).toContain("flex-col");
    expect(freshSettingsAside.className).toContain("w-full");
    expect(freshSettingsList.className).toContain("flex-row");

    // State preservation checks: active tab, search query, and selected option.
    expect(getTab("Appearance").getAttribute("data-active")).toBe("true");
    expect(freshSearchInput.value).toBe("color");
    expect(optionB.getAttribute("data-selected")).toBe("true");
  });

  it("resolves 820px coarse-pointer auto mode to mobile layout across shared components", () => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(820);
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: query === "(pointer: coarse)",
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    );

    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider platform="auto">
          <SidebarShell
            collapsed={false}
            onCollapsedChange={() => {}}
            brand={<span>S</span>}
            title="Studia"
          >
            <SidebarNavItem label="Home" icon={<span>H</span>} active />
          </SidebarShell>
          <PageHeader title="Bank" chapter="Calculus" subtitle="120 items" overlay />
        </StudiaProvider>
      ),
      host,
    );
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    flush();

    expect(host.querySelector("[data-studia-root]")?.getAttribute("data-platform")).toBe("mobile");
    expect(host.querySelector(".st-sidebar-spacer")?.className).toContain("hidden");
    expect(host.querySelector("header[data-overlay-header]")?.className).toContain("sticky");
    expect(host.querySelector(".page-header-secondary")?.className).toContain("hidden");
  });

  it("preserves sm:/md: responsive fallback classes when rendered outside StudiaProvider", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <>
          <SidebarShell
            collapsed={false}
            onCollapsedChange={() => {}}
            brand={<span>S</span>}
            title="Studia"
          >
            <SidebarNavItem label="Home" icon={<span>H</span>} active />
          </SidebarShell>
          <PageHeader title="Bank" chapter="Calculus" subtitle="120 items" overlay />
          <SettingsDialogShell
            open
            onOpenChange={() => {}}
            items={[
              {
                id: "general",
                label: "General",
                sections: [{ rows: [{ title: "Item", renderControl: () => <button /> }] }],
              },
            ]}
          />
        </>
      ),
      host,
    );
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    flush();

    expect(host.querySelector(".st-sidebar-spacer")?.className).toContain("md:block");
    expect(host.querySelector("aside.st-sidebar-floating")?.className).toContain("md:fixed");
    expect(host.querySelector("header[data-overlay-header]")?.className).toContain("md:absolute");
    expect(host.querySelector(".page-header-secondary")?.className).toContain("md:block");
    expect(document.body.querySelector(".st-settings-nav-tabs")?.className).toContain(
      "sm:flex-row",
    );
  });
});
