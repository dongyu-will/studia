import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SettingsDialogShell, type SettingsPanelItem } from "../src/components/Shell";
import { StudiaProvider } from "../src/provider";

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
});
