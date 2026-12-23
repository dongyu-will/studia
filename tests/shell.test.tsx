import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  EmptyState,
  ErrorBoundaryFallback,
  filterSettingsSearchEntries,
  PageHeader,
  SettingRow,
  SettingSection,
  SettingsDialogShell,
  SidebarNavItem,
  SidebarShell,
  StatusDot,
  SurfaceCard,
} from "../src/components/Shell";
import { StudiaProvider } from "../src/provider";

describe("studia-ui/shell", () => {
  it("renders PageHeader, SurfaceCard, EmptyState (desktop & compact), StatusDot, and ErrorBoundaryFallback", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <PageHeader title="Bank" chapter="Calculus" subtitle="120 items" overlay />
        <StatusDot tone="warning" label="Offline mode" />
        <StatusDot tone="success" label="Ready" dotOnly />
        <SurfaceCard padded="md" radius="2xl">
          <span>Card content</span>
        </SurfaceCard>
        <EmptyState title="No items" badge="Empty" description="Nothing found yet." />
        <EmptyState compact title="Empty mobile" description="Compact mobile card." />
        <ErrorBoundaryFallback error={new Error("Boom")} onReset={() => {}} fullScreen />
      </StudiaProvider>
    ));

    expect(html).toContain("st-header-frost");
    expect(html).toContain("Bank");
    expect(html).toContain("Offline mode");
    expect(html).toContain('aria-label="Ready"');
    expect(html).toContain("Card content");
    expect(html).toContain("Nothing found yet.");
    expect(html).toContain("Compact mobile card.");
    expect(html).toContain("Boom");
    expect(html).toContain("Retry");
  });

  it("renders SidebarShell, SidebarNavItem, SettingsDialogShell, SettingSection, and filters search entries", () => {
    const entries = [
      {
        id: "theme",
        tab: "appearance" as const,
        section: "Theme",
        title: "Color scheme",
        description: "Light or dark appearance",
        keywords: ["dark", "light", "深色"],
      },
      {
        id: "exam",
        tab: "general" as const,
        section: "Schedule",
        title: "Exam date",
        description: "Target countdown date",
        keywords: ["countdown", "考研"],
      },
    ];

    expect(filterSettingsSearchEntries(entries, "")).toEqual([]);
    expect(filterSettingsSearchEntries(entries, "深色 theme").map((e) => e.id)).toEqual(["theme"]);
    expect(filterSettingsSearchEntries(entries, "countdown").map((e) => e.id)).toEqual(["exam"]);

    const html = renderToString(() => (
      <StudiaProvider platform="desktop" accent="teal">
        <SidebarShell
          collapsed={false}
          onCollapsedChange={() => {}}
          brand={<span>D</span>}
          title="Daguan"
          footer={<button type="button">Settings</button>}
          panel={<div>Panel body</div>}
          panelOpen={false}
          onPanelOpenChange={() => {}}
        >
          <SidebarNavItem href="#/" label="Home" icon={<span>H</span>} active />
          <SidebarNavItem href="#/review" label="Review" icon={<span>R</span>} badgeCount={12} />
        </SidebarShell>
        <SettingsDialogShell
          open
          onOpenChange={() => {}}
          initialTab="general"
          items={[
            { id: "general", label: "General", tone: "blue", icon: () => <span>G</span> },
            { id: "appearance", label: "Appearance", tone: "indigo", icon: () => <span>A</span> },
          ]}
          searchEntries={entries}
          renderPanel={(tabId) => (
            <SettingSection title={tabId === "general" ? "Schedule" : "Theme"}>
              <SettingRow
                title={tabId === "general" ? "Exam date" : "Color scheme"}
                control={<button type="button">Edit</button>}
              />
            </SettingSection>
          )}
        />
      </StudiaProvider>
    ));

    expect(html).toContain("st-sidebar-floating");
    expect(html).toContain("Daguan");
    expect(html).toContain("12");
    expect(html).toContain("st-sidebar-panel-stage");
    expect(html).toContain("st-settings-nav-tabs");
    expect(html).toContain('data-settings-section="Schedule"');
    expect(html).toContain('data-settings-row="Exam date"');
  });
});
