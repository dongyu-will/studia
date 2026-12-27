import type { JSX } from "@solidjs/web";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/solid/tabs";
import { For, Show, createEffect, createMemo, createSignal, onCleanup } from "solid-js";
import { useOptionalStudia } from "../../provider";
import { Button } from "../Button/Button";
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "../Dialog/Dialog";
import { Input, InputClear, InputGroup } from "../Input/Input";

export type SettingsNavTone =
  | "accent"
  | "blue"
  | "indigo"
  | "teal"
  | "orange"
  | "green"
  | "red"
  | "neutral";

export interface SettingsNavItem<TTabId extends string = string> {
  id: TTabId;
  label: string;
  tone?: SettingsNavTone;
  groupStart?: boolean;
  icon: () => JSX.Element;
  indicator?: () => JSX.Element | undefined;
}

export interface SettingsPanelRow {
  title: string;
  description?: string;
  keywords?: readonly string[];
  renderControl: () => JSX.Element;
}

export interface SettingsPanelSection {
  title?: string;
  description?: string;
  rows: readonly SettingsPanelRow[];
}

export interface SettingsPanelItem<TTabId extends string = string> extends Omit<
  SettingsNavItem<TTabId>,
  "icon"
> {
  icon?: () => JSX.Element;
  sections: readonly SettingsPanelSection[];
}

export interface SettingsSearchEntry<TTabId extends string = string> {
  id: string;
  tab: TTabId;
  section: string;
  title: string;
  description: string;
  keywords: readonly string[];
}

export interface SettingSectionProps {
  title?: string;
  description?: string;
  children: JSX.Element;
}

/** Grouped rounded settings card section targeted by `SettingsDialogShell` search highlights. */
export function SettingSection(props: SettingSectionProps) {
  return (
    <section class="flex flex-col gap-2" data-settings-section={props.title ?? ""}>
      <Show when={props.title || props.description}>
        <div class="flex items-baseline justify-between gap-2 px-1">
          <Show when={props.title}>
            <h3 class="text-xs font-semibold text-st-foreground">{props.title}</h3>
          </Show>
          <Show when={props.description}>
            <span class="text-xs text-st-subtle-foreground">{props.description}</span>
          </Show>
        </div>
      </Show>
      <div
        data-settings-card=""
        class="divide-y divide-st-separator overflow-hidden rounded-xl border border-st-separator bg-st-background/85 dark:bg-st-surface-subtle/70"
      >
        {props.children}
      </div>
    </section>
  );
}

export interface SettingRowProps {
  /** Match a custom search entry by id when multiple rows have the same title. */
  searchId?: string;
  title: string;
  description?: string;
  badge?: JSX.Element;
  control: JSX.Element;
  footer?: JSX.Element;
}

/** Single row inside a `SettingSection` with title, description, trailing control, and optional footer. */
export function SettingRow(props: SettingRowProps) {
  return (
    <div
      class="flex flex-col gap-2.5 px-4 py-3"
      data-settings-row={props.title}
      data-settings-entry={props.searchId}
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="text-[length:var(--st-sidebar-item-font-size,0.875rem)] font-medium text-st-foreground">
              {props.title}
            </span>
            <Show when={props.badge}>{props.badge}</Show>
          </div>
          <Show when={props.description}>
            <p class="mt-0.5 text-xs leading-relaxed text-st-subtle-foreground">
              {props.description}
            </p>
          </Show>
        </div>
        <div class="flex shrink-0 items-center gap-2">{props.control}</div>
      </div>
      <Show when={props.footer}>{props.footer}</Show>
    </div>
  );
}

function panelEntryId(tab: string, section: number, row: number): string {
  return `${tab}:${section}:${row}`;
}

function panelSearchEntries<TTabId extends string>(
  items: readonly SettingsPanelItem<TTabId>[],
): SettingsSearchEntry<TTabId>[] {
  return items.flatMap((item) =>
    item.sections.flatMap((section, sectionIndex) =>
      section.rows.map((row, rowIndex) => ({
        id: panelEntryId(item.id, sectionIndex, rowIndex),
        tab: item.id,
        section: section.title ?? "",
        title: row.title,
        description: row.description ?? "",
        keywords: [item.label, section.description ?? "", ...(row.keywords ?? [])],
      })),
    ),
  );
}

function SettingsPanel(props: { tab: string; sections: readonly SettingsPanelSection[] }) {
  return (
    <div class="flex flex-col gap-5">
      <For each={props.sections}>
        {(section, sectionIndex) => (
          <SettingSection title={section.title} description={section.description}>
            <For each={section.rows}>
              {(row, rowIndex) => (
                <SettingRow
                  searchId={panelEntryId(props.tab, sectionIndex(), rowIndex())}
                  title={row.title}
                  description={row.description}
                  control={row.renderControl()}
                />
              )}
            </For>
          </SettingSection>
        )}
      </For>
    </div>
  );
}

/** Case-insensitive multi-term matcher over settings entries. */
export function filterSettingsSearchEntries<TTabId extends string>(
  entries: readonly SettingsSearchEntry<TTabId>[],
  query: string,
): SettingsSearchEntry<TTabId>[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return entries.filter((entry) => {
    const haystack = [entry.title, entry.section, entry.description, ...entry.keywords]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

function DefaultSearchIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0 text-st-subtle-foreground"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function DefaultChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0 text-st-subtle-foreground"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function getScrollBehavior(): ScrollBehavior {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return "auto";
  }
  return "smooth";
}

function escapeSelectorAttr(value: string): string {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(value);
  }
  return value.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
}

interface SettingsDialogBaseProps<TTabId extends string> {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  title?: string;
  initialTab?: TTabId;
  /** Use compact macOS System Settings dimensions (`740×500`, `196px` sidebar) and omit the right-pane header by default. */
  compact?: boolean;
  /** Explicitly show or hide the right-pane header bar. Defaults to `!compact`. Always shown during search. */
  showHeader?: boolean;
  /** Return `false` (or resolve to `false`) to intercept and cancel switching tabs. */
  onBeforeTabChange?: (nextTab: TTabId, currentTab: TTabId) => boolean | Promise<boolean>;
  /** Return `false` (or resolve to `false`) to intercept and cancel closing the dialog. */
  onBeforeClose?: () => boolean | Promise<boolean>;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  clearSearchAriaLabel?: string;
  navAriaLabel?: string;
  searchResultsTitle?: string;
  emptySearchLabel?: (query: string) => string;
  clearSearchLabel?: string;
  resultCountLabel?: (count: number) => string;
  class?: string;
}

export type SettingsDialogShellProps<TTabId extends string = string> =
  SettingsDialogBaseProps<TTabId> &
    (
      | {
          items: readonly SettingsPanelItem<TTabId>[];
          renderPanel?: never;
          searchEntries?: never;
        }
      | {
          items: readonly (SettingsNavItem<TTabId> & { sections?: never })[];
          renderPanel: (tabId: TTabId) => JSX.Element;
          searchEntries?: readonly SettingsSearchEntry<TTabId>[];
        }
    );

/** Multi-pane macOS System Settings dialog shell with sidebar icon navigation and searchable row jump. */
export function SettingsDialogShell<TTabId extends string = string>(
  props: SettingsDialogShellProps<TTabId>,
) {
  const studia = useOptionalStudia();
  const platform = () => studia?.platform();
  const defaultTab = createMemo(() => props.initialTab ?? props.items[0]?.id);
  const [activeTab, setActiveTab] = createSignal<TTabId>((prev) =>
    props.open ? (defaultTab() ?? prev) : (prev ?? defaultTab()),
  );
  const [searchQuery, setSearchQuery] = createSignal("");

  let detailScrollRef: HTMLDivElement | undefined;
  let highlightedEl: HTMLElement | null = null;
  let addedTempTabIndex = false;
  let pendingFrameId: number | undefined;
  let highlightTimerId: ReturnType<typeof setTimeout> | undefined;
  let switchingTab = false;
  let closingGuard = false;

  const isSearching = () => searchQuery().trim().length > 0;
  const showHeaderBar = () => isSearching() || (props.showHeader ?? !props.compact);

  async function handleTabChange(next: TTabId) {
    const current = activeTab();
    if (!next || next === current || switchingTab) return;
    if (props.onBeforeTabChange) {
      switchingTab = true;
      let ok = true;
      try {
        ok = await props.onBeforeTabChange(next, current);
      } finally {
        switchingTab = false;
      }
      if (!ok) return;
    }
    setSearchQuery("");
    clearSectionHighlight();
    setActiveTab(() => next);
  }

  async function requestClose(details?: { cancel?: () => void }) {
    if (closingGuard) {
      details?.cancel?.();
      return;
    }
    const guard = props.onBeforeClose;
    if (!guard) {
      props.onOpenChange(false);
      return;
    }
    const result = guard();
    if (result === true) {
      props.onOpenChange(false);
      return;
    }
    details?.cancel?.();
    if (result === false) return;
    closingGuard = true;
    try {
      const ok = await result;
      if (ok) props.onOpenChange(false);
    } finally {
      closingGuard = false;
    }
  }
  const searchEntries = createMemo(() =>
    props.renderPanel ? (props.searchEntries ?? []) : panelSearchEntries(props.items),
  );
  const searchMatches = createMemo(() =>
    filterSettingsSearchEntries(searchEntries(), searchQuery()),
  );

  const navById = createMemo(() => {
    const map = new Map<TTabId, SettingsNavItem<TTabId> | SettingsPanelItem<TTabId>>();
    for (const item of props.items) {
      map.set(item.id, item);
    }
    return map;
  });

  const activeTabLabel = () => navById().get(activeTab())?.label ?? "";

  function clearSectionHighlight() {
    if (highlightTimerId !== undefined) {
      clearTimeout(highlightTimerId);
      highlightTimerId = undefined;
    }
    if (pendingFrameId !== undefined && typeof window !== "undefined") {
      window.cancelAnimationFrame(pendingFrameId);
      pendingFrameId = undefined;
    }
    if (highlightedEl) {
      highlightedEl.removeAttribute("data-highlighted");
      if (addedTempTabIndex) {
        highlightedEl.removeAttribute("tabindex");
        addedTempTabIndex = false;
      }
      highlightedEl = null;
    }
  }

  onCleanup(clearSectionHighlight);

  createEffect(
    () => props.open,
    (open) => {
      if (open) {
        setSearchQuery("");
      } else {
        clearSectionHighlight();
      }
    },
  );

  createEffect(
    () => activeTab(),
    () => {
      if (detailScrollRef && pendingFrameId === undefined) {
        detailScrollRef.scrollTop = 0;
      }
    },
  );

  function jumpToSearchEntry(entry: SettingsSearchEntry<TTabId>) {
    clearSectionHighlight();
    setSearchQuery("");
    setActiveTab(() => entry.tab);
    if (typeof window === "undefined") return;
    pendingFrameId = window.requestAnimationFrame(() => {
      pendingFrameId = undefined;
      if (
        !props.open ||
        activeTab() !== entry.tab ||
        isSearching() ||
        !searchEntries().includes(entry)
      )
        return;
      const panel = detailScrollRef?.querySelector<HTMLElement>(
        `[data-settings-tab="${escapeSelectorAttr(entry.tab)}"]`,
      );
      if (!panel) return;
      const section = entry.section
        ? panel.querySelector<HTMLElement>(
            `[data-settings-section="${escapeSelectorAttr(entry.section)}"]`,
          )
        : null;
      const rowSelector = `[data-settings-row="${escapeSelectorAttr(entry.title)}"]`;
      const target =
        panel.querySelector<HTMLElement>(
          `[data-settings-entry="${escapeSelectorAttr(entry.id)}"]`,
        ) ??
        (section ?? panel).querySelector<HTMLElement>(rowSelector) ??
        section;
      if (!target) return;
      target.scrollIntoView({ behavior: getScrollBehavior(), block: "nearest" });
      target.setAttribute("data-highlighted", "true");
      highlightedEl = target;
      const focusable = target.querySelector<HTMLElement>(
        'button:not(:disabled), input:not(:disabled), [role="switch"]:not([aria-disabled="true"]), [role="radio"]:not([aria-disabled="true"]), [tabindex="0"]',
      );
      if (focusable) {
        focusable.focus({ preventScroll: true });
      } else {
        if (target.getAttribute("tabindex") === null) {
          target.tabIndex = -1;
          addedTempTabIndex = true;
        }
        target.focus({ preventScroll: true });
      }
      highlightTimerId = setTimeout(() => {
        highlightTimerId = undefined;
        if (highlightedEl === target) {
          target.removeAttribute("data-highlighted");
        }
      }, 1400);
    });
  }

  return (
    <Dialog
      open={props.open}
      onOpenChange={(next, details) => {
        if (next) {
          props.onOpenChange(true);
          return;
        }
        void requestClose(details);
      }}
    >
      <DialogBackdrop />
      <DialogContent
        class={
          props.compact
            ? props.class
              ? `flex h-[min(500px,82dvh)] w-[740px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-st-surface p-0 ${props.class}`
              : "flex h-[min(500px,82dvh)] w-[740px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-st-surface p-0"
            : props.class
              ? `flex h-[min(580px,84dvh)] w-[860px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-st-surface p-0 ${props.class}`
              : "flex h-[min(580px,84dvh)] w-[860px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-st-surface p-0"
        }
      >
        <DialogTitle class="sr-only">{props.title ?? "设置"}</DialogTitle>

        <Tabs
          orientation={platform() === "mobile" ? "horizontal" : "vertical"}
          value={activeTab()}
          data-searching={isSearching() ? "true" : "false"}
          onValueChange={(next) => {
            if (next) {
              void handleTabChange(next as TTabId);
            }
          }}
          class={
            platform() === "desktop"
              ? "st-settings-nav-tabs flex min-h-0 flex-1 flex-row"
              : platform() === "mobile"
                ? "st-settings-nav-tabs flex min-h-0 flex-1 flex-col"
                : "st-settings-nav-tabs flex min-h-0 flex-1 flex-col sm:flex-row"
          }
        >
          <aside
            class={
              platform() === "desktop"
                ? props.compact
                  ? "flex w-[196px] shrink-0 flex-col border-r border-b-0 border-st-separator bg-st-background dark:bg-st-sidebar"
                  : "flex w-[232px] shrink-0 flex-col border-r border-b-0 border-st-separator bg-st-background"
                : platform() === "mobile"
                  ? props.compact
                    ? "flex w-full shrink-0 flex-col border-b border-st-separator bg-st-background dark:bg-st-sidebar"
                    : "flex w-full shrink-0 flex-col border-b border-st-separator bg-st-background"
                  : props.compact
                    ? "flex w-full shrink-0 flex-col border-b border-st-separator bg-st-background dark:bg-st-sidebar sm:w-[196px] sm:border-r sm:border-b-0"
                    : "flex w-full shrink-0 flex-col border-b border-st-separator bg-st-background sm:w-[232px] sm:border-r sm:border-b-0"
            }
          >
            <Show when={searchEntries().length > 0}>
              <div class="px-3 pt-3.5 pb-2.5">
                <InputGroup class="st-settings-sidebar-search w-full gap-1.5">
                  <DefaultSearchIcon />
                  <Input
                    value={searchQuery()}
                    onValueChange={(next) => setSearchQuery(next)}
                    onKeyDown={(e: KeyboardEvent) => {
                      if (e.isComposing || e.keyCode === 229) return;
                      if (e.key === "Escape" && searchQuery().length > 0) {
                        e.preventDefault();
                        e.stopPropagation();
                        setSearchQuery("");
                        return;
                      }
                      if (e.key === "Enter") {
                        const firstMatch = searchMatches()[0];
                        if (firstMatch) {
                          e.preventDefault();
                          jumpToSearchEntry(firstMatch);
                        }
                      }
                    }}
                    placeholder={props.searchPlaceholder ?? "搜索"}
                    aria-label={props.searchAriaLabel ?? "搜索设置"}
                    class="min-w-0 flex-1 text-xs"
                  />
                  <InputClear aria-label={props.clearSearchAriaLabel ?? "清空设置搜索"} />
                </InputGroup>
              </div>
            </Show>

            <TabsList
              aria-label={props.navAriaLabel ?? "设置分类"}
              class={[
                platform() === "desktop"
                  ? "flex min-h-0 flex-1 flex-col gap-1 overflow-x-auto overflow-y-auto overscroll-contain px-2.5 pb-3"
                  : platform() === "mobile"
                    ? "flex min-h-0 flex-1 flex-row gap-1 overflow-x-auto overscroll-contain px-2.5 pb-2.5"
                    : "flex min-h-0 flex-1 flex-row gap-1 overflow-x-auto overscroll-contain px-2.5 pb-2.5 sm:flex-col sm:overflow-y-auto sm:px-2.5 sm:pb-3",
                searchEntries().length === 0 ? "pt-3" : "",
              ]}
            >
              <For each={props.items}>
                {(item) => {
                  const active = () => activeTab() === item.id;
                  const showAccentPill = () => active() && !isSearching();
                  const tone = () => item.tone ?? "accent";
                  return (
                    <TabsTab
                      value={item.id}
                      data-active={active() ? "true" : undefined}
                      onClick={() => {
                        if (isSearching()) {
                          setSearchQuery("");
                          clearSectionHighlight();
                        }
                      }}
                      class={[
                        "flex shrink-0 items-center justify-between gap-2",
                        platform() === "desktop"
                          ? "w-full"
                          : platform() === "mobile"
                            ? ""
                            : "sm:w-full",
                        item.groupStart
                          ? platform() === "desktop"
                            ? "mt-3"
                            : platform() === "mobile"
                              ? ""
                              : "sm:mt-3"
                          : "",
                      ]}
                    >
                      <span class="flex min-w-0 items-center gap-2.5">
                        <Show when={item.icon}>
                          <span
                            class="st-settings-nav-icon flex size-6 shrink-0 items-center justify-center rounded-lg"
                            data-tone={
                              showAccentPill() && tone() === "accent" ? "on-accent" : tone()
                            }
                          >
                            {item.icon?.()}
                          </span>
                        </Show>
                        <span
                          class={[
                            "truncate text-[length:var(--st-sidebar-item-font-size,0.875rem)] leading-tight",
                            showAccentPill()
                              ? "font-semibold text-st-on-accent"
                              : "font-medium text-st-foreground",
                          ]}
                        >
                          {item.label}
                        </span>
                      </span>
                      <Show when={item.indicator?.()}>{(node) => node()}</Show>
                    </TabsTab>
                  );
                }}
              </For>
            </TabsList>
          </aside>

          <div class="flex min-h-0 flex-1 flex-col bg-st-surface">
            <Show when={showHeaderBar()}>
              <header class="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-st-separator/70 px-6">
                <h2 class="truncate text-[15px] font-semibold tracking-[-0.015em] text-st-foreground">
                  {isSearching() ? (props.searchResultsTitle ?? "搜索结果") : activeTabLabel()}
                </h2>
                <span
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                  class={[
                    "shrink-0 text-xs text-st-subtle-foreground tabular-nums",
                    isSearching() ? "" : "st-sr-only",
                  ]}
                >
                  <Show when={isSearching()}>
                    {props.resultCountLabel
                      ? props.resultCountLabel(searchMatches().length)
                      : `共 ${searchMatches().length} 项`}
                  </Show>
                </span>
              </header>
            </Show>

            <div
              ref={(el) => {
                detailScrollRef = el;
              }}
              class="st-scrollbar-gutter-stable min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5"
            >
              <Show when={isSearching()}>
                <Show
                  when={searchMatches().length > 0}
                  fallback={
                    <div class="flex flex-col items-center justify-center gap-3 rounded-xl border border-st-separator bg-st-background/85 px-6 py-10 text-center dark:bg-st-surface-subtle/70">
                      <p
                        role="status"
                        aria-live="polite"
                        aria-atomic="true"
                        class="text-sm text-st-muted"
                      >
                        {props.emptySearchLabel
                          ? props.emptySearchLabel(searchQuery().trim())
                          : `未找到与「${searchQuery().trim()}」相关的设置`}
                      </p>
                      <Button variant="secondary" size="sm" onClick={() => setSearchQuery("")}>
                        {props.clearSearchLabel ?? "清空搜索"}
                      </Button>
                    </div>
                  }
                >
                  <div class="divide-y divide-st-separator overflow-hidden rounded-xl border border-st-separator bg-st-background/85 dark:bg-st-surface-subtle/70">
                    <For each={searchMatches()}>
                      {(entry) => {
                        const navItem = () => navById().get(entry.tab);
                        return (
                          <Button
                            class="st-plain-button flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-st-surface-hover/55"
                            onClick={() => jumpToSearchEntry(entry)}
                          >
                            <Show when={navItem()?.icon}>
                              <span
                                class="st-settings-nav-icon flex size-6 shrink-0 items-center justify-center rounded-lg"
                                data-tone={navItem()?.tone ?? "accent"}
                              >
                                {navItem()?.icon?.()}
                              </span>
                            </Show>
                            <div class="min-w-0 flex-1">
                              <div class="flex flex-wrap items-baseline gap-2">
                                <span class="text-sm font-medium text-st-foreground">
                                  {entry.title}
                                </span>
                                <span class="text-xs text-st-subtle-foreground">
                                  {entry.section
                                    ? `${navItem()?.label ?? entry.tab} · ${entry.section}`
                                    : (navItem()?.label ?? entry.tab)}
                                </span>
                              </div>
                              <Show when={entry.description}>
                                <p class="mt-0.5 truncate text-xs text-st-subtle-foreground">
                                  {entry.description}
                                </p>
                              </Show>
                            </div>
                            <DefaultChevronRightIcon />
                          </Button>
                        );
                      }}
                    </For>
                  </div>
                </Show>
              </Show>

              <div class={isSearching() ? "hidden" : undefined}>
                <For each={props.items}>
                  {(item) => (
                    <TabsPanel value={item.id} data-settings-tab={item.id}>
                      <Show when={item.sections} fallback={props.renderPanel?.(item.id)}>
                        {(sections) => <SettingsPanel tab={item.id} sections={sections()} />}
                      </Show>
                    </TabsPanel>
                  )}
                </For>
              </div>
            </div>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
