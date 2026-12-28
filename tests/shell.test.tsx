import { renderToString } from "@solidjs/web";
import { describe, expect, expectTypeOf, it } from "vitest";
import {
  AppBootScreen,
  createBootShellController,
  CreditsBalanceCard,
  CreditsDialogShell,
  CreditsLedgerSection,
  CreditsPackGrid,
  CreditsPaymentPanel,
  EmptyState,
  ErrorBoundaryFallback,
  filterSettingsSearchEntries,
  formatOverlayErrorTitle,
  handleOverlayBoundaryError,
  isSingleKeyShortcut,
  OverlayBoundary,
  PageHeader,
  SettingRow,
  SettingSection,
  SettingsDialogShell,
  ShortcutHintChip,
  ShortcutsDialog,
  type SettingsDialogShellProps,
  type SettingsPanelItem,
  SidebarNavAction,
  SidebarNavItem,
  SidebarShell,
  SplitPrimaryAction,
  StageToolbar,
  STATUS_DOT_TONES,
  StatusDot,
  SurfaceCard,
  ToolbarIconButton,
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

    expect(Object.keys(STATUS_DOT_TONES).sort()).toEqual([
      "accent",
      "danger",
      "neutral",
      "success",
      "warning",
    ]);

    const dotOnlyHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <StatusDot tone="success" label="Healthy" dotOnly />
        <StatusDot tone="warning" label="Degraded" dotOnly />
        <StatusDot tone="danger" label="Failed" dotOnly />
        <StatusDot tone="accent" label="Active" dotOnly />
        <StatusDot tone="neutral" label="Idle" dotOnly />
      </StudiaProvider>
    ));
    expect(dotOnlyHtml.match(/role="img"/g)).toHaveLength(5);
    expect(dotOnlyHtml).toContain('aria-label="Healthy"');
    expect(dotOnlyHtml).toContain('aria-label="Degraded"');
    expect(dotOnlyHtml).toContain('aria-label="Failed"');
    expect(dotOnlyHtml).toContain('aria-label="Active"');
    expect(dotOnlyHtml).toContain('aria-label="Idle"');
    expect(dotOnlyHtml).toContain('data-status-shape="circle"');
    expect(dotOnlyHtml).toContain('data-status-shape="triangle"');
    expect(dotOnlyHtml).toContain('data-status-shape="diamond"');
    expect(dotOnlyHtml).toContain('data-status-shape="square"');
    expect(dotOnlyHtml).toContain('data-status-shape="ring"');
    expect(dotOnlyHtml).toContain("<polygon");
    expect(dotOnlyHtml).toContain("<rect");
    expect(dotOnlyHtml).toContain('fill="none" stroke="currentColor"');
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
    expect(html).toContain("st-sidebar-spacer");
    expect(html).toContain("--st-sidebar-rail-width:56px");
    expect(html).toContain("fixed inset-y-2.5 left-2.5 z-[25]");
    expect(html).not.toContain("md:fixed");
    expect(html).toContain("overscroll-contain");
    expect(html).not.toContain("md:sticky");
    expect(html).toContain("Daguan");
    expect(html).toContain("12");
    expect(html).toContain("st-sidebar-panel-stage");
    expect(html).toContain("st-settings-nav-tabs");
    expect(html).toContain('role="status" aria-live="polite" aria-atomic="true"');
    expect(html).toContain('data-settings-section="Schedule"');
    expect(html).toContain('data-settings-row="Exam date"');

    const inlineHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <SidebarShell
          collapsed={false}
          onCollapsedChange={() => {}}
          brand={<span>D</span>}
          title="Daguan"
          railWidth={64}
          fixed={false}
        >
          <SidebarNavItem href="#/" label="Home" icon={<span>H</span>} active />
        </SidebarShell>
      </StudiaProvider>
    ));
    expect(inlineHtml).toContain("st-sidebar-floating");
    expect(inlineHtml).toContain("--st-sidebar-rail-width:64px");
    expect(inlineHtml).not.toContain("st-sidebar-spacer");
    expect(inlineHtml).not.toContain("fixed inset-y-2.5");
    expect(inlineHtml).toContain("my-2 ml-2.5");

    const unscopedHtml = renderToString(() => (
      <SidebarShell
        collapsed={false}
        onCollapsedChange={() => {}}
        brand={<span>D</span>}
        title="Daguan"
      >
        <SidebarNavItem href="#/" label="Home" icon={<span>H</span>} active />
      </SidebarShell>
    ));
    expect(unscopedHtml).toContain("md:fixed");
    expect(unscopedHtml).toContain("md:block");
  });

  it("supports aligned trailing icons, badge variants, uncapped counts, and passthrough attributes on SidebarNavItem", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <SidebarNavItem
          href="#/home"
          label="Home"
          ariaLabel="Home nav"
          tooltip="Go home"
          icon={<span>H</span>}
          data-return-active=""
          data-guest-allow=""
          trailingAction={<SidebarNavAction label="Edit layout" icon={<span>E</span>} />}
        />
        <SidebarNavItem
          href="#/library"
          label="Library"
          icon={<span>L</span>}
          trailing={<span data-testid="static-trailing">B</span>}
        />
        <SidebarNavItem
          href="#/review"
          label="Review"
          icon={<span>R</span>}
          badgeCount={128}
          badgeMax={null}
        />
        <SidebarNavItem
          href="#/queue"
          label="Queue"
          icon={<span>Q</span>}
          badgeCount={128}
          badgeVariant="subtle"
        />
        <SidebarNavItem
          href="#/admin"
          label="Admin"
          icon={<span>A</span>}
          badgeCount={12}
          badgeVariant="accent"
        />
        <SidebarNavItem
          label="Sponsor"
          icon={<span>S</span>}
          data-active="true"
          data-guest-allow=""
        />
      </StudiaProvider>
    ));

    expect(html).toContain('aria-label="Home nav"');
    expect(html).toContain("data-return-active");
    expect(html).toContain("data-guest-allow");
    expect(html).toContain('aria-label="Edit layout"');
    expect(html).toContain("h-[var(--st-sidebar-item-height,2.125rem)]");
    expect(html).toContain("size-7!");
    expect(html).toContain("right-1.5");
    expect(html).toContain("pr-10");
    expect(html).toContain('data-testid="static-trailing"');
    expect(html).toContain("pr-[3px]");
    expect(html).toContain(">128<");
    expect(html).toContain(">99+<");
    expect(html).toContain("bg-st-surface-subtle");
    expect(html).toContain("bg-st-accent-bg");
    expect(html).toContain('data-active="true"');
    expect(html).not.toContain('aria-current="page"');
  });

  it("renders searchable sections and distinct same-title rows from a single declaration", () => {
    const items: SettingsPanelItem<"workspace">[] = [
      {
        id: "workspace",
        label: "Workspace",
        sections: [
          {
            title: "Display",
            description: "Choose how much to show",
            rows: [
              {
                title: "Compact",
                keywords: ["density"],
                renderControl: () => <button type="button">Sidebar</button>,
              },
              {
                title: "Compact",
                description: "Use a smaller card",
                renderControl: () => <button type="button">Cards</button>,
              },
            ],
          },
        ],
      },
    ];

    const html = renderToString(() => (
      <StudiaProvider>
        <SettingsDialogShell
          open
          onOpenChange={() => {}}
          items={items}
          searchAriaLabel="Search preferences"
        />
      </StudiaProvider>
    ));
    expect(html).toContain('aria-label="Search preferences"');
    expect(html).toContain('data-settings-tab="workspace"');
    expect(html).toContain("Choose how much to show");
    expect(html).toContain("Use a smaller card");
    expect(html).toContain(">Sidebar</button>");
    expect(html).toContain(">Cards</button>");
    expect(html.match(/data-settings-row="Compact"/g)).toHaveLength(2);
    const ids = Array.from(html.matchAll(/data-settings-entry="([^"]+)"/g), (m) => m[1]);
    expect(new Set(ids).size).toBe(2);
    expect(html).not.toContain("st-settings-nav-icon");
  });

  it("renders untitled SettingSection and SettingsPanelSection without a heading row", () => {
    const items: SettingsPanelItem<"general">[] = [
      {
        id: "general",
        label: "General",
        sections: [
          {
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

    const html = renderToString(() => (
      <StudiaProvider>
        <SettingSection>
          <SettingRow title="Standalone" control={<button type="button">Toggle</button>} />
        </SettingSection>
        <SettingsDialogShell open onOpenChange={() => {}} items={items} />
      </StudiaProvider>
    ));

    expect(html).toContain("data-settings-card");
    expect(html).not.toContain("<h3");
    expect(html).toContain('data-settings-row="Standalone"');
    expect(html).toContain('data-settings-row="Exam date"');
  });

  it("keeps panel declarations and custom rendering mutually exclusive", () => {
    const items = [{ id: "general", label: "General", icon: () => <span>G</span>, sections: [] }];
    const shell = { open: true, onOpenChange: () => {}, items };
    const mixed = { ...shell, renderPanel: () => <div /> };
    const duplicateIndex = { ...shell, searchEntries: [] };
    expectTypeOf(mixed).not.toExtend<SettingsDialogShellProps>();
    expectTypeOf(duplicateIndex).not.toExtend<SettingsDialogShellProps>();
  });

  it("classifies single-key shortcuts and renders ShortcutsDialog with ShortcutHintChip", () => {
    for (const key of ["s", "?", "space", "shift+/", "+", "g i"]) {
      expect(isSingleKeyShortcut(key)).toBe(true);
    }
    for (const key of ["mod+k", "ctrl+s", "alt+1", "escape", "arrowleft", "f1", ""]) {
      expect(isSingleKeyShortcut(key)).toBe(false);
    }

    const groups = [
      {
        title: "Global",
        items: [
          { keys: ["mod+k"], label: "Search" },
          { keys: ["?"], label: "Help" },
          { keys: ["escape"], label: "Dismiss" },
        ],
      },
    ];

    const chipHtml = renderToString(() => (
      <StudiaProvider>
        <ShortcutHintChip shortcut="mod+k" />
      </StudiaProvider>
    ));
    expect(chipHtml).toContain("<kbd");
    expect(chipHtml).not.toContain("aria-label=");
    expect(chipHtml).toContain("Control+K");
    expect(chipHtml).toContain("Ctrl+K");

    const enabledHtml = renderToString(() => (
      <StudiaProvider>
        <ShortcutsDialog
          open
          onOpenChange={() => {}}
          groups={groups}
          singleKeyEnabled
          onSingleKeyEnabledChange={() => {}}
        />
      </StudiaProvider>
    ));
    expect(enabledHtml).toContain("Search");
    expect(enabledHtml).toContain("Help");
    expect(enabledHtml).toContain('aria-label="启用单键快捷键"');
    expect(enabledHtml).not.toContain("data-shortcut-disabled");

    const disabledHtml = renderToString(() => (
      <StudiaProvider>
        <ShortcutsDialog
          open
          onOpenChange={() => {}}
          groups={groups}
          singleKeyEnabled={false}
          onSingleKeyEnabledChange={() => {}}
        />
      </StudiaProvider>
    ));
    expect(disabledHtml.match(/data-shortcut-disabled=""/g)).toHaveLength(1);
    expect(disabledHtml).toContain("已关闭");
    expect(disabledHtml).toMatch(/data-shortcut-disabled=""[\s\S]*?Help/);

    const readOnlyHtml = renderToString(() => (
      <StudiaProvider>
        <ShortcutsDialog open onOpenChange={() => {}} groups={groups} />
      </StudiaProvider>
    ));
    expect(readOnlyHtml).not.toContain('aria-label="启用单键快捷键"');
    expect(readOnlyHtml).not.toContain("data-shortcut-disabled");
  });

  it("renders AppBootScreen, ErrorBoundaryFallback secondaryAction, and OverlayBoundary on SSR without leaking timers", () => {
    const graceHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <AppBootScreen />
      </StudiaProvider>
    ));
    expect(graceHtml).toContain('data-boot-phase="grace"');

    const loadingHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <AppBootScreen graceMs={0} fullScreen={false} />
        <ErrorBoundaryFallback
          error="Oops"
          onReset={() => {}}
          secondaryAction={<button type="button">Dismiss</button>}
        />
        <OverlayBoundary mode="inline">
          <span>Overlay body</span>
        </OverlayBoundary>
      </StudiaProvider>
    ));
    expect(loadingHtml).toContain('data-boot-phase="loading"');
    expect(loadingHtml).toContain("Loading…");
    expect(loadingHtml).toContain("Dismiss");
    expect(loadingHtml).toContain("Overlay body");
  });

  it("drives boot shell phases and isolates overlay boundary error handlers", () => {
    const scheduled: Array<{ id: number; fn: () => void; ms: number }> = [];
    const cleared: number[] = [];
    let nextId = 1;
    let retried = 0;
    let reloaded = 0;

    const ctrl = createBootShellController({
      graceMs: 250,
      stallMs: 6000,
      onRetry: () => {
        retried += 1;
      },
      onReload: () => {
        reloaded += 1;
      },
      setTimer: (fn, ms) => {
        const id = nextId++;
        scheduled.push({ id, fn, ms });
        return id as unknown as ReturnType<typeof setTimeout>;
      },
      clearTimer: (handle) => {
        cleared.push(handle as unknown as number);
      },
    });

    expect(ctrl.phase()).toBe("grace");
    scheduled.shift()?.fn();
    expect(ctrl.phase()).toBe("loading");
    scheduled.shift()?.fn();
    expect(ctrl.phase()).toBe("stalled");

    ctrl.retry();
    expect(ctrl.phase()).toBe("loading");
    expect(retried).toBe(1);
    ctrl.reload();
    expect(reloaded).toBe(1);
    ctrl.dispose();
    ctrl.dispose();
    expect(cleared.length).toBeGreaterThanOrEqual(1);

    expect(formatOverlayErrorTitle("editor")).toBe("Failed to load editor");
    expect(formatOverlayErrorTitle()).toBe("Failed to load overlay");

    const dismissedIds: string[] = [];
    let capturedAction: (() => void) | undefined;
    let resetCalls = 0;
    let retryCalls = 0;
    let seenError: unknown;

    const cleanup = handleOverlayBoundaryError({
      error: new Error("Chunk missing"),
      label: "inspector",
      reset: () => {
        resetCalls += 1;
      },
      onError: (err) => {
        seenError = err;
        throw new Error("observer failure");
      },
      onDismiss: () => {
        throw new Error("dismiss failure");
      },
      onRetry: () => {
        retryCalls += 1;
      },
      feedback: {
        notify: () => "n-1",
        notifyAction: (title, opts) => {
          expect(title).toBe("Failed to load inspector");
          expect(opts.description).toBe("Chunk missing");
          expect(opts.actionLabel).toBe("Retry");
          capturedAction = opts.onAction;
          return "a-1";
        },
        dismissNotice: (id) => {
          dismissedIds.push(id);
        },
      },
    });

    expect(seenError).toBeInstanceOf(Error);
    capturedAction?.();
    expect(resetCalls).toBe(1);
    expect(retryCalls).toBe(1);
    cleanup();
    expect(dismissedIds).toEqual(["a-1"]);
  });

  it("renders StageToolbar, ToolbarIconButton, SplitPrimaryAction, and SidebarShell animated={false}", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <StageToolbar
          divider
          leading={<span>Views</span>}
          actions={
            <>
              <ToolbarIconButton label="Export" active>
                <span>E</span>
              </ToolbarIconButton>
              <SplitPrimaryAction
                label="Create"
                onClick={() => {}}
                trailing={<button type="button">More</button>}
              />
            </>
          }
        />
        <SidebarShell
          collapsed={false}
          animated={false}
          onCollapsedChange={() => {}}
          brand={<span>D</span>}
          title="Daguan"
        >
          <SidebarNavItem href="#/" label="Home" icon={<span>H</span>} active />
        </SidebarShell>
      </StudiaProvider>
    ));

    expect(html).toContain("data-stage-toolbar");
    expect(html).toContain("Views");
    expect(html).toContain('aria-label="Export"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("bg-st-accent-bg!");
    expect(html).toContain("Create");
    expect(html).toContain("More");
    expect(html).toContain('data-animated="false"');

    const defaultAnimatedHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <SidebarShell
          collapsed={false}
          onCollapsedChange={() => {}}
          brand={<span>D</span>}
          title="Daguan"
        >
          <SidebarNavItem href="#/" label="Home" icon={<span>H</span>} active />
        </SidebarShell>
      </StudiaProvider>
    ));
    expect(defaultAnimatedHtml).not.toContain("data-animated=");
  });

  it("supports SettingsDialogShell compact mode and renders generic CreditsDialogShell primitives", () => {
    const compactHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <SettingsDialogShell
          open
          compact
          onOpenChange={() => {}}
          items={[
            {
              id: "general",
              label: "General",
              tone: "teal",
              sections: [{ rows: [{ title: "Target", renderControl: () => <button /> }] }],
            },
          ]}
        />
      </StudiaProvider>
    ));
    expect(compactHtml).toContain("w-[740px]");
    expect(compactHtml).toContain("h-[min(500px,82dvh)]");
    expect(compactHtml).toContain("w-[196px]");
    expect(compactHtml).not.toContain("<header ");

    const blockedHref = ["java", "script:alert(1)"].join("");
    const creditsHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <CreditsDialogShell
          open
          onOpenChange={() => {}}
          title="Credits & Billing"
          tabs={[
            { value: "purchase", label: "Top up" },
            { value: "ledger", label: "Usage" },
          ]}
          activeTab="purchase"
          onRefresh={() => {}}
          balanceCard={<CreditsBalanceCard value={120} unit="credits" />}
        >
          <CreditsPackGrid
            items={[
              {
                id: "starter",
                name: "Starter Pack",
                subtitle: "100 credits",
                priceLabel: "¥10",
                actionLabel: "Buy ¥10",
                selected: true,
              },
            ]}
            onSelect={() => {}}
          />
          <CreditsPaymentPanel
            qrSrc="https://example.com/qr.png"
            qrAlt="Pay QR"
            expiryLabel="Valid until 20:00"
            actionHref="https://example.com/pay"
            actionLabel="Open checkout"
          />
          {/* oxlint-disable-next-line solid/jsx-no-script-url -- verifies protocol guard rejects script URLs */}
          <CreditsPaymentPanel actionHref={blockedHref} actionLabel="Blocked link" />
          <CreditsLedgerSection
            title="Grants"
            entries={[
              {
                id: 1,
                title: "Welcome bonus",
                timestamp: "Today",
                amountLabel: "+100",
                amountTone: "success",
              },
            ]}
          />
        </CreditsDialogShell>
      </StudiaProvider>
    ));
    expect(creditsHtml).toContain("Credits &amp; Billing");
    expect(creditsHtml).toContain("120");
    expect(creditsHtml).toContain("Starter Pack");
    expect(creditsHtml).toContain("https://example.com/pay");
    expect(creditsHtml).not.toContain("javascript:alert(1)");
    expect(creditsHtml).not.toContain("Blocked link");
    expect(creditsHtml).toContain("Welcome bonus");
    expect(creditsHtml).toContain("+100");
  });
});
