import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BentoGridCanvas,
  createBentoGridEditor,
  createPomodoroTimer,
  PomodoroCard,
  type BentoWidgetSpec,
} from "../src/cards";
import {
  SettingsDialogShell,
  ShortcutHintChip,
  SidebarNavItem,
  type SettingsNavItem,
} from "../src/components/Shell";
import { VirtualList } from "../src/components/VirtualList";
import {
  Button,
  ExpandableSearch,
  FilterPopover,
  filterBaselineOption,
  LikeButton,
  StudiaProvider,
  type FilterSection,
} from "../src/index";
import {
  DocumentImageList,
  ImageLightbox,
  ImageThumbnailStrip,
  type MediaImageItem,
} from "../src/media";

const cleanups: Array<() => void> = [];

function mount(ui: () => ReturnType<typeof StudiaProvider>) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const dispose = render(() => <StudiaProvider platform="desktop">{ui()}</StudiaProvider>, host);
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
  vi.restoreAllMocks();
});

describe("standardized ARIA roles, names, and states across 13 shared primitives", () => {
  it("1. FilterPopover preserves visible active filter text and counts in its trigger accessible name", () => {
    const [status, setStatus] = createSignal("all");
    const [kind, setKind] = createSignal("all");
    const sections = (): FilterSection[] => [
      {
        id: "status",
        label: "Status",
        value: status(),
        defaultValue: "all",
        onChange: setStatus,
        options: [
          { value: "all", label: "All", count: 10 },
          { value: "due", label: "Due", count: 4, triggerLabel: "Due only" },
        ],
      },
      {
        id: "kind",
        label: "Kind",
        value: kind(),
        defaultValue: "all",
        onChange: setKind,
        options: [
          { value: "all", label: "All", count: 10 },
          { value: "notes", label: "Notes", count: 6 },
        ],
      },
    ];

    const host = mount(() => <FilterPopover sections={sections()} ariaLabel="Filters" />);
    const trigger = host.querySelector<HTMLButtonElement>(".st-filter-popover-trigger")!;

    expect(trigger.getAttribute("data-icon-only")).toBe("true");
    expect(trigger.getAttribute("aria-label")).toBe("Filters");

    setStatus("due");
    flush();
    expect(trigger.getAttribute("data-icon-only")).toBeNull();
    expect(trigger.textContent).toContain("Due only");
    expect(trigger.getAttribute("aria-label")).toBe("Filters: Due only");

    setKind("notes");
    flush();
    expect(trigger.textContent).toContain("2");
    expect(trigger.getAttribute("aria-label")).toBe("Filters (2)");
  });

  it("1b. FilterPopover supports multi-select sections with accurate counts and chip deselection", () => {
    let latestStatus = "all";
    let latestTopics: string[] = [];
    const [status, setStatus] = createSignal("all");
    const [topics, setTopics] = createSignal<string[]>([]);
    const sections = (): FilterSection[] => [
      {
        id: "status",
        label: "Status",
        value: status(),
        defaultValue: "all",
        onChange: (next) => {
          latestStatus = next;
          setStatus(next);
        },
        options: [filterBaselineOption(10), { value: "due", label: "Due", count: 4 }],
      },
      {
        id: "topic",
        label: "Topic",
        multiple: true,
        value: topics(),
        onChange: (next) => {
          latestTopics = next;
          setTopics(next);
        },
        options: [
          filterBaselineOption(10),
          { value: "calculus", label: "Calculus", count: 6 },
          { value: "algebra", label: "Linear Algebra", count: 4 },
        ],
      },
    ];

    const host = mount(() => <FilterPopover sections={sections()} ariaLabel="Filters" />);
    const trigger = host.querySelector<HTMLButtonElement>(".st-filter-popover-trigger")!;
    trigger.click();
    flush();

    const popover = document.querySelector<HTMLElement>(".st-filter-popover-content")!;
    const findChip = (label: string) =>
      Array.from(popover.querySelectorAll<HTMLButtonElement>(".st-filter-popover-chip")).find(
        (el) => el.textContent?.includes(label),
      )!;

    findChip("Calculus").click();
    flush();
    expect(latestTopics).toEqual(["calculus"]);
    expect(findChip("Calculus").getAttribute("aria-pressed")).toBe("true");
    expect(trigger.textContent).toContain("Calculus");
    expect(trigger.getAttribute("aria-label")).toBe("Filters: Calculus");

    findChip("Linear Algebra").click();
    flush();
    expect(latestTopics).toEqual(["calculus", "algebra"]);
    expect(findChip("Calculus").getAttribute("aria-pressed")).toBe("true");
    expect(findChip("Linear Algebra").getAttribute("aria-pressed")).toBe("true");
    expect(trigger.textContent).toContain("2");
    expect(trigger.getAttribute("aria-label")).toBe("Filters (2)");

    findChip("Calculus").click();
    flush();
    expect(latestTopics).toEqual(["algebra"]);
    expect(findChip("Calculus").getAttribute("aria-pressed")).toBe("false");
    expect(findChip("Linear Algebra").getAttribute("aria-pressed")).toBe("true");
    expect(trigger.textContent).toContain("Linear Algebra");
    expect(trigger.getAttribute("aria-label")).toBe("Filters: Linear Algebra");

    findChip("Due").click();
    findChip("Calculus").click();
    flush();
    expect(latestStatus).toBe("due");
    expect(latestTopics).toEqual(["calculus", "algebra"]);
    expect(trigger.getAttribute("aria-label")).toBe("Filters (3)");
    expect(host.querySelector(".st-filter-popover-clear")).toBeNull();
    expect(popover.querySelector(".st-filter-popover-footer")).toBeNull();

    findChip("Due").click();
    flush();
    findChip("Calculus").click();
    flush();
    findChip("Linear Algebra").click();
    flush();
    expect(latestStatus).toBe("all");
    expect(latestTopics).toEqual([]);
    expect(trigger.getAttribute("data-icon-only")).toBe("true");
    expect(trigger.getAttribute("aria-label")).toBe("Filters");
  });

  it("2. SidebarNavItem omits aria-label when expanded so badges remain accessible, and applies it only in rail mode", () => {
    const [rail, setRail] = createSignal(false);
    const host = mount(() => (
      <nav aria-label="Sidebar">
        <SidebarNavItem
          label="Review"
          icon={<span aria-hidden="true">R</span>}
          badgeCount={12}
          rail={rail()}
          onClick={() => {}}
        />
        <SidebarNavItem
          href="#/inbox"
          label="Inbox"
          icon={<span aria-hidden="true">I</span>}
          badge={<span>New</span>}
          rail={rail()}
        />
      </nav>
    ));

    const btn = host.querySelector<HTMLButtonElement>("button")!;
    const link = host.querySelector<HTMLAnchorElement>("a")!;

    expect(btn.getAttribute("aria-label")).toBeNull();
    expect(btn.textContent).toContain("Review");
    expect(btn.textContent).toContain("12");

    expect(link.getAttribute("aria-label")).toBeNull();
    expect(link.textContent).toContain("Inbox");
    expect(link.textContent).toContain("New");

    setRail(true);
    flush();
    expect(btn.getAttribute("aria-label")).toBe("Review");
    expect(link.getAttribute("aria-label")).toBe("Inbox");
  });

  it("3. SettingsDialogShell omits aria-label on TabsTab so label and indicator form the accessible name", () => {
    const warn = vi.spyOn(console, "warn");
    const [pending, setPending] = createSignal(3);
    const items: SettingsNavItem<"general" | "sync">[] = [
      {
        id: "general",
        label: "General",
        icon: () => <span aria-hidden="true">G</span>,
      },
      {
        id: "sync",
        label: "Sync",
        icon: () => <span aria-hidden="true">S</span>,
        indicator: () => (pending() ? <span>{pending()} pending</span> : undefined),
      },
    ];

    mount(() => (
      <SettingsDialogShell
        open
        onOpenChange={() => {}}
        initialTab="general"
        items={items}
        renderPanel={() => <div>Panel</div>}
      />
    ));

    const tabs = Array.from(document.body.querySelectorAll<HTMLElement>('[role="tab"]'));
    expect(tabs).toHaveLength(2);
    for (const tab of tabs) {
      expect(tab.getAttribute("aria-label")).toBeNull();
    }
    expect(tabs[1]?.textContent).toContain("Sync");
    expect(tabs[1]?.textContent).toContain("3 pending");
    setPending(0);
    flush();
    expect(tabs[1]?.textContent).not.toContain("pending");
    setPending(5);
    flush();
    expect(tabs[1]?.textContent).toContain("5 pending");
    expect(warn.mock.calls.flat().join(" ")).not.toContain("STRICT_READ_UNTRACKED");
  });

  it("4. LikeButton keeps a stable aria-label while aria-pressed toggles", () => {
    const host = mount(() => (
      <LikeButton defaultLiked={false} label="Like" likedLabel="Unlike" tooltip={false} />
    ));
    const btn = host.querySelector<HTMLButtonElement>("button.st-like-button")!;

    expect(btn.getAttribute("aria-label")).toBe("Like");
    expect(btn.getAttribute("aria-pressed")).toBe("false");

    btn.click();
    flush();
    expect(btn.getAttribute("aria-label")).toBe("Like");
    expect(btn.getAttribute("aria-pressed")).toBe("true");
  });

  it("5. ImageLightbox keeps stable toggle labels alongside aria-pressed and sets aria-current on the active thumbnail", () => {
    const [index, setIndex] = createSignal(0);
    const images: MediaImageItem[] = [
      { id: "1", url: "https://example.com/1.png", name: "Page 1", documentTone: true },
      { id: "2", url: "https://example.com/2.png", name: "Page 2", documentTone: true },
    ];

    mount(() => (
      <ImageLightbox
        open
        onOpenChange={() => {}}
        images={images}
        index={index()}
        onIndexChange={setIndex}
      />
    ));

    const toggles = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>("button.st-toggle"),
    );
    expect(toggles).toHaveLength(2);
    const [darkToggle, zoomToggle] = toggles;

    // Dark-adapt toggle starts active (pressed="true") with stable label.
    expect(darkToggle?.textContent?.trim()).toBe("Dark invert");
    expect(darkToggle?.getAttribute("aria-pressed")).toBe("true");
    darkToggle?.click();
    flush();
    expect(darkToggle?.textContent?.trim()).toBe("Dark invert");
    expect(darkToggle?.getAttribute("aria-pressed")).toBe("false");

    // Actual-size toggle starts inactive (pressed="false") with stable label.
    expect(zoomToggle?.textContent?.trim()).toBe("Actual size");
    expect(zoomToggle?.getAttribute("aria-pressed")).toBe("false");
    zoomToggle?.click();
    flush();
    expect(zoomToggle?.textContent?.trim()).toBe("Actual size");
    expect(zoomToggle?.getAttribute("aria-pressed")).toBe("true");

    // Thumbnail buttons expose aria-current="true" only on the active thumbnail.
    const thumbs = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>('button[aria-label^="View image "]'),
    );
    expect(thumbs).toHaveLength(2);
    expect(thumbs[0]?.getAttribute("aria-current")).toBe("true");
    expect(thumbs[1]?.getAttribute("aria-current")).toBeNull();

    thumbs[1]?.click();
    flush();
    expect(thumbs[0]?.getAttribute("aria-current")).toBeNull();
    expect(thumbs[1]?.getAttribute("aria-current")).toBe("true");
  });

  it("6. DocumentImageList keeps a stable dark-adapt Toggle label while aria-pressed reflects active state", () => {
    const images: MediaImageItem[] = [
      { id: "1", url: "https://example.com/scan.png", name: "Scan 1", documentTone: true },
    ];
    const host = mount(() => <DocumentImageList images={images} />);
    const toggle = host.querySelector<HTMLButtonElement>("button.st-toggle")!;
    const img = host.querySelector<HTMLImageElement>("img")!;

    expect(toggle.textContent?.trim()).toBe("Night invert");
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(img.getAttribute("data-dark-adapt")).toBe("true");

    toggle.click();
    flush();
    expect(toggle.textContent?.trim()).toBe("Night invert");
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(img.getAttribute("data-dark-adapt")).toBe("false");
  });

  it("7. PomodoroCard keeps a stable sound button aria-label while aria-pressed toggles", () => {
    const controller = createPomodoroTimer({ tickMs: 1000, playSound: () => {} });
    cleanups.push(() => controller.dispose());

    const host = mount(() => (
      <PomodoroCard
        controller={controller}
        showSoundToggle
        labels={{ soundOn: "Chime", soundOff: "Unmute chime" }}
      />
    ));
    const soundBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Chime"]')!;
    expect(soundBtn).not.toBeNull();
    expect(soundBtn.getAttribute("aria-pressed")).toBe("true");

    soundBtn.click();
    flush();
    expect(soundBtn.getAttribute("aria-label")).toBe("Chime");
    expect(soundBtn.getAttribute("aria-pressed")).toBe("false");
  });

  it("8. VirtualList sets role=region when ariaLabel is non-empty and omits both when empty", () => {
    const [label, setLabel] = createSignal<string | undefined>("Study items");
    const host = mount(() => (
      <VirtualList
        items={["a", "b"]}
        getKey={(item) => item}
        ariaLabel={label()}
        renderItem={(item) => <span>{item}</span>}
      />
    ));

    const scroller = host.querySelector<HTMLDivElement>("[data-virtual-list]")!;
    expect(scroller.getAttribute("role")).toBe("region");
    expect(scroller.getAttribute("aria-label")).toBe("Study items");

    setLabel("   ");
    flush();
    expect(scroller.getAttribute("role")).toBeNull();
    expect(scroller.getAttribute("aria-label")).toBeNull();

    setLabel(undefined);
    flush();
    expect(scroller.getAttribute("role")).toBeNull();
    expect(scroller.getAttribute("aria-label")).toBeNull();
  });

  it("9. ShortcutHintChip omits aria-label on generic kbd and exposes accessible text via sr-only", () => {
    const host = mount(() => (
      <div>
        <ShortcutHintChip shortcut="mod+k" />
        <ShortcutHintChip shortcut="k" />
      </div>
    ));

    const kbds = Array.from(host.querySelectorAll<HTMLElement>("kbd"));
    expect(kbds).toHaveLength(2);
    for (const kbd of kbds) {
      expect(kbd.getAttribute("aria-label")).toBeNull();
    }
    expect(kbds[0]?.querySelector('[aria-hidden="true"]')?.textContent).toContain("Ctrl+K");
    expect(kbds[0]?.querySelector(".sr-only")?.textContent).toBe("Control+K");
  });

  it("10. BentoGridCanvas assigns role=region on editable BentoPlacedCard alongside tabindex and aria-label", () => {
    type W = "a";
    const widgets: Record<W, BentoWidgetSpec<W>> = {
      a: { id: "a", label: "Metric", defaultSize: "compact", sizes: ["compact", "wide", "tall"] },
    };
    const [items, setItems] = createSignal([
      { instanceId: "w-1", widgetId: "a" as const, col: 0, row: 0, size: "compact" as const },
    ]);
    let editor!: ReturnType<typeof createBentoGridEditor<W>>;

    const host = mount(() => {
      editor = createBentoGridEditor<W>({
        cols: 2,
        widgets,
        items,
        onCommit: setItems,
      });
      return (
        <BentoGridCanvas editor={editor} renderWidget={(item) => <span>{item.widgetId}</span>} />
      );
    });

    const cell = host.querySelector<HTMLDivElement>(".st-bento-cell")!;
    expect(cell.getAttribute("role")).toBeNull();
    expect(cell.getAttribute("tabindex")).toBeNull();
    expect(cell.getAttribute("aria-label")).toBeNull();

    editor.enterEditMode();
    flush();
    expect(cell.getAttribute("role")).toBe("region");
    expect(cell.getAttribute("tabindex")).toBe("0");
    expect(cell.getAttribute("aria-label")).toContain("Metric");
  });

  it("11. ExpandableSearch links trigger aria-controls to input id and hides collapsed input with inert and aria-hidden", () => {
    const [value, setValue] = createSignal("");
    const [open, setOpen] = createSignal(false);

    const host = mount(() => (
      <ExpandableSearch
        value={value()}
        onValueChange={setValue}
        open={open()}
        onOpenChange={setOpen}
        placeholder="Search notes..."
        ariaLabel="Search notes"
      />
    ));

    const trigger = host.querySelector<HTMLButtonElement>("button[aria-expanded]")!;
    const input = host.querySelector<HTMLInputElement>('input[type="search"]')!;

    expect(input.id).toBeTruthy();
    expect(trigger.getAttribute("aria-controls")).toBe(input.id);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(input.hasAttribute("inert")).toBe(true);
    expect(input.getAttribute("aria-hidden")).toBe("true");
    expect(input.getAttribute("tabindex")).toBe("-1");

    setOpen(true);
    flush();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(input.hasAttribute("inert")).toBe(false);
    expect(input.getAttribute("aria-hidden")).toBeNull();
    expect(input.getAttribute("tabindex")).toBe("0");
  });

  it("12. ImageThumbnailStrip gives each thumbnail remove button a unique accessible name", () => {
    const images: MediaImageItem[] = [
      { id: "1", url: "https://example.com/a.png", name: "Page 1" },
      { id: "2", url: "https://example.com/b.png" },
    ];
    const host = mount(() => (
      <div>
        <ImageThumbnailStrip images={images} editable onRemove={() => {}} />
        <ImageThumbnailStrip images={images} editable removeLabel="移除图片" onRemove={() => {}} />
      </div>
    ));

    const removeButtons = Array.from(host.querySelectorAll<HTMLButtonElement>("button")).filter(
      (btn) => btn.textContent?.trim() === "×",
    );
    expect(removeButtons.map((btn) => btn.getAttribute("aria-label"))).toEqual([
      "Remove Page 1",
      "Remove Image 2",
      "移除图片: Page 1",
      "移除图片: Image 2",
    ]);
  });

  it("13. Button sets aria-busy=true alongside data-pending when loading is true", () => {
    const [loading, setLoading] = createSignal(true);
    const host = mount(() => <Button loading={loading()}>Save</Button>);
    const btn = host.querySelector<HTMLButtonElement>("button")!;

    expect(btn.getAttribute("aria-busy")).toBe("true");
    expect(btn.getAttribute("data-pending")).toBe("");
    expect(btn.disabled).toBe(true);

    setLoading(false);
    flush();
    expect(btn.getAttribute("aria-busy")).toBeNull();
    expect(btn.getAttribute("data-pending")).toBeNull();
    expect(btn.disabled).toBe(false);
  });
});
