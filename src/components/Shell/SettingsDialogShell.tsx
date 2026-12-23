import type { JSX } from "@solidjs/web";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/solid/tabs";
import { For, Show, createEffect, createMemo, createSignal, onCleanup } from "solid-js";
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

export interface SettingsSearchEntry<TTabId extends string = string> {
  id: string;
  tab: TTabId;
  section: string;
  title: string;
  description: string;
  keywords: readonly string[];
}

export interface SettingSectionProps {
  title: string;
  description?: string;
  children: JSX.Element;
}

/** Grouped rounded settings card section targeted by `SettingsDialogShell` search highlights. */
export function SettingSection(props: SettingSectionProps) {
  return (
    <section class="flex flex-col gap-2" data-settings-section={props.title}>
      <div class="flex items-baseline justify-between gap-2 px-1">
        <h3 class="text-xs font-semibold text-st-foreground">{props.title}</h3>
        <Show when={props.description}>
          <span class="text-xs text-st-subtle-foreground">{props.description}</span>
        </Show>
      </div>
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
  title: string;
  description?: string;
  badge?: JSX.Element;
  control: JSX.Element;
  footer?: JSX.Element;
}

/** Single row inside a `SettingSection` with title, description, trailing control, and optional footer. */
export function SettingRow(props: SettingRowProps) {
  return (
    <div class="flex flex-col gap-2.5 px-4 py-3" data-settings-row={props.title}>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-st-foreground">{props.title}</span>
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

export interface SettingsDialogShellProps<TTabId extends string = string> {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  title?: string;
  initialTab?: TTabId;
  items: readonly SettingsNavItem<TTabId>[];
  searchEntries?: readonly SettingsSearchEntry<TTabId>[];
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  clearSearchAriaLabel?: string;
  navAriaLabel?: string;
  searchResultsTitle?: string;
  emptySearchLabel?: (query: string) => string;
  clearSearchLabel?: string;
  resultCountLabel?: (count: number) => string;
  renderPanel: (tabId: TTabId) => JSX.Element;
  class?: string;
}

/** Multi-pane macOS System Settings dialog shell with sidebar icon navigation and searchable row jump. */
export function SettingsDialogShell<TTabId extends string = string>(
  props: SettingsDialogShellProps<TTabId>,
) {
  const defaultTab = () => props.initialTab ?? props.items[0]?.id;
  const [activeTab, setActiveTab] = createSignal<TTabId>((prev) =>
    props.open ? (defaultTab() ?? prev) : (prev ?? defaultTab()),
  );
  const [searchQuery, setSearchQuery] = createSignal("");

  let detailScrollRef: HTMLDivElement | undefined;
  let highlightedEl: HTMLElement | null = null;
  let addedTempTabIndex = false;
  let pendingFrameId: number | undefined;
  let highlightTimerId: ReturnType<typeof setTimeout> | undefined;

  const isSearching = () => searchQuery().trim().length > 0;
  const searchMatches = createMemo(() =>
    filterSettingsSearchEntries(props.searchEntries ?? [], searchQuery()),
  );

  const navById = createMemo(() => {
    const map = new Map<TTabId, SettingsNavItem<TTabId>>();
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
    () => ({ open: props.open, initialTab: props.initialTab }),
    ({ open, initialTab }, prev) => {
      if (open && (!prev || !prev.open) && initialTab) {
        setActiveTab(() => initialTab);
      }
      if (!open) {
        setSearchQuery("");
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
      const target =
        detailScrollRef?.querySelector<HTMLElement>(
          `[data-settings-row="${escapeSelectorAttr(entry.title)}"]`,
        ) ??
        detailScrollRef?.querySelector<HTMLElement>(
          `[data-settings-section="${escapeSelectorAttr(entry.section)}"]`,
        );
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
    <Dialog open={props.open} onOpenChange={(next) => props.onOpenChange(next)}>
      <DialogBackdrop />
      <DialogContent
        class={
          props.class
            ? `flex h-[min(580px,84dvh)] w-[860px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-st-surface p-0 ${props.class}`
            : "flex h-[min(580px,84dvh)] w-[860px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-st-surface p-0"
        }
      >
        <DialogTitle class="sr-only">{props.title ?? "设置"}</DialogTitle>

        <Tabs
          orientation="vertical"
          value={activeTab()}
          data-searching={isSearching() ? "true" : "false"}
          onValueChange={(next) => {
            if (next) {
              setSearchQuery("");
              clearSectionHighlight();
              setActiveTab(() => next as TTabId);
            }
          }}
          class="st-settings-nav-tabs flex min-h-0 flex-1 flex-col sm:flex-row"
        >
          <aside class="flex w-full shrink-0 flex-col border-b border-st-separator bg-st-background sm:w-[232px] sm:border-r sm:border-b-0">
            <Show when={(props.searchEntries?.length ?? 0) > 0}>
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
                "flex min-h-0 flex-1 flex-row gap-1 overflow-x-auto overscroll-contain px-2.5 pb-2.5 sm:flex-col sm:overflow-y-auto sm:px-2.5 sm:pb-3",
                (props.searchEntries?.length ?? 0) === 0 ? "pt-3" : "",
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
                      aria-label={item.label}
                      data-active={active() ? "true" : undefined}
                      onClick={() => {
                        if (isSearching()) {
                          setSearchQuery("");
                          clearSectionHighlight();
                        }
                      }}
                      class={[
                        "flex shrink-0 items-center justify-between gap-2 sm:w-full",
                        item.groupStart ? "sm:mt-3" : "",
                      ]}
                    >
                      <span class="flex min-w-0 items-center gap-2.5">
                        <span
                          class="st-settings-nav-icon flex size-6 shrink-0 items-center justify-center rounded-lg"
                          data-tone={showAccentPill() && tone() === "accent" ? "on-accent" : tone()}
                        >
                          {item.icon()}
                        </span>
                        <span
                          class={[
                            "truncate text-sm leading-tight",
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
            <header class="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-st-separator/70 px-6">
              <h2 class="truncate text-[15px] font-semibold tracking-[-0.015em] text-st-foreground">
                {isSearching() ? (props.searchResultsTitle ?? "搜索结果") : activeTabLabel()}
              </h2>
              <Show when={isSearching()}>
                <span class="shrink-0 text-xs text-st-subtle-foreground tabular-nums">
                  {props.resultCountLabel
                    ? props.resultCountLabel(searchMatches().length)
                    : `共 ${searchMatches().length} 项`}
                </span>
              </Show>
            </header>

            <div
              ref={(el) => {
                detailScrollRef = el;
              }}
              class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5"
            >
              <Show when={isSearching()}>
                <Show
                  when={searchMatches().length > 0}
                  fallback={
                    <div class="flex flex-col items-center justify-center gap-3 rounded-xl border border-st-separator bg-st-background/85 px-6 py-10 text-center dark:bg-st-surface-subtle/70">
                      <p class="text-sm text-st-muted">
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
                            <span
                              class="st-settings-nav-icon flex size-6 shrink-0 items-center justify-center rounded-lg"
                              data-tone={navItem()?.tone ?? "accent"}
                            >
                              {navItem()?.icon()}
                            </span>
                            <div class="min-w-0 flex-1">
                              <div class="flex flex-wrap items-baseline gap-2">
                                <span class="text-sm font-medium text-st-foreground">
                                  {entry.title}
                                </span>
                                <span class="text-xs text-st-subtle-foreground">
                                  {navItem()?.label ?? entry.tab} · {entry.section}
                                </span>
                              </div>
                              <p class="mt-0.5 truncate text-xs text-st-subtle-foreground">
                                {entry.description}
                              </p>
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
                  {(item) => <TabsPanel value={item.id}>{props.renderPanel(item.id)}</TabsPanel>}
                </For>
              </div>
            </div>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
