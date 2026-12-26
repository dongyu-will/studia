import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IconsMotionLabExample } from "../playground/src/IconsShowcase";
import {
  ChecklistCard,
  createPomodoroTimer,
  PomodoroCard,
  type ChecklistItem,
} from "../src/cards/index";
import {
  CopyButton,
  ExpandableSearch,
  FilterPopover,
  StudiaProvider,
  type FilterSection,
} from "../src/index";
import { SettingsDialogShell, type SettingsPanelItem } from "../src/components/Shell";
import {
  createFileDropzoneController,
  FileDropzone,
  FilePickerTrigger,
  ImageLightbox,
} from "../src/media";

function mountTest(view: () => ReturnType<typeof StudiaProvider>) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const dispose = render(view, host);
  flush();
  return {
    host,
    cleanup: () => {
      dispose();
      host.remove();
    },
  };
}

describe("ARIA live regions across dynamic UI components (client)", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("CopyButton announces copied status outside Button and copy failure via role=alert", async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const copiedValues: string[] = [];
    const errors: unknown[] = [];

    const mounted = mountTest(() => (
      <StudiaProvider>
        <CopyButton
          value="E = mc^2"
          label="Copy formula"
          copiedLabel="Copied"
          copiedAriaLabel="Formula copied"
          onCopied={(v) => copiedValues.push(v)}
          onCopyError={(e) => errors.push(e)}
        />
      </StudiaProvider>
    ));
    cleanups.push(mounted.cleanup);

    const button = mounted.host.querySelector<HTMLButtonElement>("button.st-copy-button")!;
    const status = mounted.host.querySelector<HTMLElement>('[role="status"][aria-live="polite"]')!;
    const alert = mounted.host.querySelector<HTMLElement>('[role="alert"]')!;

    expect(button.contains(status)).toBe(false);
    expect(button.contains(alert)).toBe(false);
    expect(status.textContent).toBe("");
    expect(alert.textContent).toBe("");

    button.click();
    await Promise.resolve();
    await Promise.resolve();
    flush();

    expect(copiedValues).toEqual(["E = mc^2"]);
    expect(button.textContent?.trim()).toBe("Copied");
    expect(status.textContent).toBe("Formula copied");
    expect(alert.textContent).toBe("");

    // Failure path announces via role="alert" and still fires onCopyError.
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi.fn(async () => {
          throw new Error("Denied");
        }),
      },
    });

    button.click();
    await Promise.resolve();
    await Promise.resolve();
    flush();

    expect(errors).toHaveLength(1);
    expect(alert.textContent).toBe("Failed to copy");
  });

  it("FilePickerTrigger and transient FileDropzone announce added files without duplicating in controlled mode", () => {
    vi.useFakeTimers();

    const pickerCtrl = createFileDropzoneController();
    const transientCtrl = createFileDropzoneController();
    const controlledCtrl = createFileDropzoneController();
    const receivedPicker: File[][] = [];
    const receivedTransient: File[][] = [];
    const controlledAnnouncement = vi.fn(
      ({ added }: { added: readonly File[] }) => `Controlled ${added.length}`,
    );
    const [controlledFiles, setControlledFiles] = createSignal<File[]>([]);

    const mounted = mountTest(() => (
      <StudiaProvider>
        <FilePickerTrigger controller={pickerCtrl} onFiles={(files) => receivedPicker.push(files)}>
          Pick file
        </FilePickerTrigger>
        <FileDropzone
          controller={transientCtrl}
          multiple
          announcement={({ added }) => `Uploaded ${added.length} item(s)`}
          onFiles={(files) => receivedTransient.push(files)}
        />
        <FileDropzone
          controller={controlledCtrl}
          multiple
          value={controlledFiles()}
          announcement={controlledAnnouncement}
          onValueChange={(next) => setControlledFiles(next)}
        />
      </StudiaProvider>
    ));
    cleanups.push(mounted.cleanup);

    const getPoliteRegion = () =>
      document.body.querySelector<HTMLElement>('[data-ui-sdk-announcer=""]');

    const fileA = new File(["a"], "a.png", { type: "image/png" });
    const fileB = new File(["b"], "b.png", { type: "image/png" });

    pickerCtrl.addFiles([fileA]);
    flush();
    vi.advanceTimersByTime(100);
    expect(receivedPicker).toHaveLength(1);
    expect(getPoliteRegion()?.textContent).toBe("1 file added.");

    transientCtrl.addFiles([fileA, fileB]);
    flush();
    vi.advanceTimersByTime(100);
    expect(receivedTransient).toHaveLength(1);
    expect(getPoliteRegion()?.textContent).toBe("Uploaded 2 item(s)");

    // Non-transient controlled mode relies on @ui-sdk/core and must announce only once.
    controlledCtrl.addFiles([fileA]);
    flush();
    vi.advanceTimersByTime(100);
    expect(controlledCtrl.getValue()).toHaveLength(1);
    expect(controlledAnnouncement).toHaveBeenCalledTimes(1);
    expect(getPoliteRegion()?.textContent).toBe("Controlled 1");
  });

  it("SettingsDialogShell announces search result counts and empty state in polite live regions", () => {
    const items: SettingsPanelItem<"general">[] = [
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
    ];

    const mounted = mountTest(() => (
      <StudiaProvider platform="desktop">
        <SettingsDialogShell
          open
          onOpenChange={() => {}}
          items={items}
          searchAriaLabel="Search settings"
        />
      </StudiaProvider>
    ));
    cleanups.push(mounted.cleanup);

    const input = document.body.querySelector<HTMLInputElement>(
      'input[aria-label="Search settings"]',
    )!;
    const headerStatus = document.body.querySelector<HTMLElement>(
      'header [role="status"][aria-live="polite"][aria-atomic="true"]',
    )!;
    expect(headerStatus).not.toBeNull();
    expect(headerStatus.textContent?.trim()).toBe("");

    input.value = "exam";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(headerStatus.textContent?.trim()).toBe("共 1 项");

    input.value = "nonexistent-setting";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(headerStatus.textContent?.trim()).toBe("共 0 项");
    const emptyStatus = document.body.querySelector<HTMLElement>(
      'p[role="status"][aria-live="polite"][aria-atomic="true"]',
    );
    expect(emptyStatus?.textContent).toContain("nonexistent-setting");
  });

  it("ImageLightbox updates polite status slide counter when index changes", () => {
    const [index, setIndex] = createSignal(0);
    const mounted = mountTest(() => (
      <StudiaProvider platform="desktop">
        <ImageLightbox
          open
          onOpenChange={() => {}}
          images={[
            { id: "1", url: "https://example.com/1.png", name: "Page 1" },
            { id: "2", url: "https://example.com/2.png", name: "Page 2" },
          ]}
          index={index()}
          onIndexChange={setIndex}
        />
      </StudiaProvider>
    ));
    cleanups.push(mounted.cleanup);

    const counter = document.body.querySelector<HTMLElement>(
      'span[role="status"][aria-live="polite"][aria-atomic="true"]',
    )!;
    expect(counter.textContent?.trim()).toBe("1 / 2");

    setIndex(1);
    flush();
    expect(counter.textContent?.trim()).toBe("2 / 2");
  });

  it("PomodoroCard announces phase transitions and completed count without announcing per-second ticks", () => {
    let clockMs = 1000;
    const timer = createPomodoroTimer({
      presets: [
        { id: "short", label: "5s", focusMinutes: 0, breakMinutes: 0, focusSec: 5, breakSec: 3 },
      ],
      initialPresetId: "short",
      tickMs: 1000,
      now: () => clockMs,
      playSound: () => {},
    });
    cleanups.push(() => timer.dispose());

    const mounted = mountTest(() => (
      <StudiaProvider>
        <PomodoroCard controller={timer} />
      </StudiaProvider>
    ));
    cleanups.push(mounted.cleanup);

    const status = mounted.host.querySelector<HTMLElement>(
      '.st-sr-only[role="status"][aria-live="polite"][aria-atomic="true"]',
    )!;
    expect(status.textContent).toBe("");

    timer.start();
    flush();
    expect(status.textContent).toBe("专注中");

    // Per-second ticks must NOT overwrite or flood the status announcement.
    clockMs += 2000;
    timer.sync();
    flush();
    expect(status.textContent).toBe("专注中");

    // Phase completion announces new phase and completed count.
    clockMs += 3100;
    timer.sync();
    flush();
    expect(status.textContent).toContain("休息");
    expect(status.textContent).toContain("今日 1 个");
  });

  it("ChecklistCard announces completion ratio, empty state, and newly added items", () => {
    const [items, setItems] = createSignal<ChecklistItem[]>([
      { id: "1", label: "Read chapter 1", checked: false },
    ]);

    const mounted = mountTest(() => (
      <StudiaProvider>
        <ChecklistCard
          title="Goals"
          items={items()}
          onAddItem={(label) =>
            setItems((prev) => [...prev, { id: String(prev.length + 1), label, checked: false }])
          }
        />
      </StudiaProvider>
    ));
    cleanups.push(mounted.cleanup);

    const liveRegions = mounted.host.querySelectorAll<HTMLElement>(
      '[role="status"][aria-live="polite"]',
    );
    expect(liveRegions.length).toBeGreaterThanOrEqual(2);
    expect(liveRegions[0]?.textContent?.trim()).toBe("0/1");

    const input = mounted.host.querySelector<HTMLInputElement>("input.st-checklist-add-input")!;
    const form = mounted.host.querySelector<HTMLFormElement>("form")!;
    input.value = "Practice integrals";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    flush();

    const addedRegion = mounted.host.querySelector<HTMLElement>('.st-sr-only[role="status"]')!;
    expect(addedRegion.textContent).toBe("Added Practice integrals");
    expect(liveRegions[0]?.textContent?.trim()).toBe("0/2");
  });

  it("FilterPopover announces active filter counts and resets", () => {
    const [statusFilter, setStatusFilter] = createSignal("all");
    const [kindFilter, setKindFilter] = createSignal("all");

    const sections = (): FilterSection[] => [
      {
        id: "status",
        label: "Status",
        value: statusFilter(),
        defaultValue: "all",
        onChange: setStatusFilter,
        options: [
          { value: "all", label: "All", count: 10 },
          { value: "due", label: "Due", count: 4, triggerLabel: "Due only" },
        ],
      },
      {
        id: "kind",
        label: "Kind",
        value: kindFilter(),
        defaultValue: "all",
        onChange: setKindFilter,
        options: [
          { value: "all", label: "All", count: 10 },
          { value: "notes", label: "Notes", count: 6 },
        ],
      },
    ];

    const mounted = mountTest(() => (
      <StudiaProvider>
        <FilterPopover sections={sections()} ariaLabel="Filter items" />
      </StudiaProvider>
    ));
    cleanups.push(mounted.cleanup);

    const status = mounted.host.querySelector<HTMLElement>(
      '.st-sr-only[role="status"][aria-live="polite"]',
    )!;
    expect(status.textContent).toBe("");

    setStatusFilter("due");
    flush();
    expect(status.textContent).toBe("1 active filter: Due only");

    setKindFilter("notes");
    flush();
    expect(status.textContent).toBe("2 active filters");

    expect(mounted.host.querySelector(".st-filter-popover-clear")).toBeNull();
    setStatusFilter("all");
    setKindFilter("all");
    flush();
    expect(status.textContent).toBe("Filters reset");
  });

  it("ExpandableSearch announces when the search input is cleared", () => {
    const [query, setQuery] = createSignal("calculus");
    const mounted = mountTest(() => (
      <StudiaProvider>
        <ExpandableSearch
          value={query()}
          onValueChange={setQuery}
          placeholder="Search..."
          ariaLabel="Search notes"
        />
      </StudiaProvider>
    ));
    cleanups.push(mounted.cleanup);

    const status = mounted.host.querySelector<HTMLElement>(
      '.st-sr-only[role="status"][aria-live="polite"]',
    )!;
    expect(status.textContent).toBe("");

    const input = mounted.host.querySelector<HTMLInputElement>("input[type='search']")!;
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    flush();
    expect(input.value).toBe("");
    expect(status.textContent).toBe("Search cleared");
  });

  it("IconsMotionLabExample announces copied status in a sibling live region", () => {
    const mounted = mountTest(() => (
      <StudiaProvider>
        <IconsMotionLabExample />
      </StudiaProvider>
    ));
    cleanups.push(mounted.cleanup);

    const status = mounted.host.querySelector<HTMLElement>(
      '.st-sr-only[role="status"][aria-live="polite"]',
    )!;
    expect(status.textContent).toBe("");

    const copyBtn = Array.from(mounted.host.querySelectorAll<HTMLButtonElement>("button")).find(
      (btn) => btn.textContent?.includes("Copy formula") || btn.textContent?.includes("复制公式"),
    )!;
    copyBtn.click();
    flush();
    expect(status.textContent).toMatch(/Copied|已复制/);
  });
});
