import {
  createEffect,
  createSignal,
  For,
  lazy,
  Loading,
  Match,
  onCleanup,
  onSettled,
  Show,
  Switch,
} from "solid-js";
import {
  Button,
  SegmentedControl,
  SegmentedControlItem,
  SkipLink,
  StudiaProvider,
  useRouteFocus,
  useStudia,
  type AppearanceMode,
} from "studia-ui";
import { initAutoHideScrollbars } from "studia-ui/shell";
import { PgKbd, PgSkeleton } from "./PlaygroundPrimitives";
import { SearchIcon } from "studia-ui/icons";
import {
  CatalogDirectory,
  CategoryPicker,
  firstExampleOfSection,
  GITHUB_REPO_URL,
  GitHubMarkSvg,
  isPlainLeftClick,
  parseHashToSelection,
  readInitialSelection,
  resolveSelectionFocusTarget,
  scrollToDocSection,
  sectionLabel,
  selectionToHash,
  type CatalogSelection,
} from "./CatalogDirectory";
import { MonitorIcon, MoonIcon, SunIcon } from "./ChromeIcons";
import { language, t, toggleLanguage } from "./language";

const CommandPalette = lazy(() => import("./CommandPalette"), { export: "CommandPalette" });
const ComponentCatalog = lazy(() => import("./ComponentCatalog"), { export: "ComponentCatalog" });
const DocsShowcase = lazy(() => import("./DocsShowcase"), { export: "DocsShowcase" });
const OverviewShowcase = lazy(() => import("./OverviewShowcase"), { export: "OverviewShowcase" });

function RouteLoadingFallback() {
  return (
    <div class="flex flex-col gap-4 py-2" aria-busy="true" aria-label={t("Loading view", "加载中")}>
      <PgSkeleton class="h-8 w-56 rounded-lg" />
      <PgSkeleton class="h-4 w-80 max-w-full rounded-md" />
      <PgSkeleton class="mt-2 h-56 w-full rounded-2xl" />
    </div>
  );
}

function LanguageSwitch() {
  return (
    <Button
      size="sm"
      variant="secondary"
      class="shrink-0 min-w-11 max-[58rem]:px-2"
      lang={t("zh-CN", "en")}
      aria-label={t("切换到中文", "Switch to English")}
      onClick={toggleLanguage}
    >
      <span class="max-[380px]:hidden">{t("中文", "English")}</span>
      <span class="min-[380px]:hidden">{t("中文", "EN")}</span>
    </Button>
  );
}

interface AppHeaderProps {
  selection: CatalogSelection;
  onSelect: (selection: CatalogSelection) => void;
  appearance: AppearanceMode;
  onAppearanceChange: (mode: AppearanceMode) => void;
  onOpenSearch: () => void;
}

function AppHeader(props: AppHeaderProps) {
  const navItems: readonly {
    readonly id: string;
    readonly label: () => string;
    readonly isActive: () => boolean;
    readonly target: () => CatalogSelection;
  }[] = [
    {
      id: "overview",
      label: () => t("Intro", "项目介绍"),
      isActive: () => props.selection.kind === "overview",
      target: () => ({ kind: "overview" }),
    },
    {
      id: "docs",
      label: () => t("Docs", "文档"),
      isActive: () => props.selection.kind === "docs",
      target: () => ({ kind: "docs" }),
    },
    {
      id: "core",
      label: () => sectionLabel("core"),
      isActive: () =>
        props.selection.kind === "component" && props.selection.category.group === "core",
      target: () => firstExampleOfSection("core"),
    },
    {
      id: "extensions",
      label: () => sectionLabel("extensions"),
      isActive: () =>
        props.selection.kind === "component" && props.selection.category.group === "extensions",
      target: () => firstExampleOfSection("extensions"),
    },
    {
      id: "icons",
      label: () => sectionLabel("icons"),
      isActive: () =>
        props.selection.kind === "component" && props.selection.category.group === "icons",
      target: () => firstExampleOfSection("icons"),
    },
  ];

  return (
    <header class="pg-app-header sticky top-0 z-30 h-14 border-b border-st-separator">
      <div class="mx-auto flex h-full max-w-[90rem] items-center justify-between gap-1 px-2 min-[380px]:gap-2 min-[380px]:px-3 sm:px-6">
        <div class="flex min-w-0 items-center gap-1 sm:gap-2.5">
          <CategoryPicker selection={props.selection} onSelect={props.onSelect} />
          <a
            href={selectionToHash({ kind: "overview" })}
            onClick={(event) => {
              if (!isPlainLeftClick(event)) return;
              event.preventDefault();
              props.onSelect({ kind: "overview" });
            }}
            class="st-focus-ring inline-flex shrink-0 items-center gap-2 rounded-lg min-[380px]:px-1.5 py-1 text-base font-semibold tracking-tight text-st-foreground no-underline"
          >
            <span>Studia</span>
            <span class="hidden sm:inline-flex rounded-full bg-st-surface-subtle px-1.5 py-0.5 font-mono text-[11px] font-medium text-st-subtle-foreground">
              v0.1
            </span>
          </a>

          <nav
            aria-label={t("Primary navigation", "主导航")}
            class="hidden lg:flex items-center gap-0.5 ml-2"
          >
            <For each={navItems}>
              {(item) => (
                <a
                  href={selectionToHash(item.target())}
                  aria-current={item.isActive() ? "page" : undefined}
                  onClick={(event) => {
                    if (!isPlainLeftClick(event)) return;
                    event.preventDefault();
                    props.onSelect(item.target());
                  }}
                  class={[
                    "st-focus-ring whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs no-underline transition-colors",
                    item.isActive()
                      ? "bg-st-surface-subtle font-medium text-st-foreground"
                      : "text-st-muted hover:text-st-foreground",
                  ]}
                >
                  {item.label()}
                </a>
              )}
            </For>
          </nav>
        </div>

        <div class="flex shrink-0 items-center gap-1 min-[380px]:gap-1.5 sm:gap-2">
          {/* Global Cmd+K search trigger */}
          <Button
            variant="secondary"
            size="sm"
            aria-label={t("Search components and docs", "搜索组件与文档")}
            onClick={(event) => {
              // WebKit skips button focus on click. Give the lazy dialog a return target.
              event.currentTarget.focus({ preventScroll: true });
              props.onOpenSearch();
            }}
            class="gap-2 px-2.5 text-st-muted"
          >
            <SearchIcon size={14} />
            <span class="hidden lg:inline text-xs">{t("Search…", "搜索…")}</span>
            <PgKbd size="sm" class="max-lg:hidden">
              ⌘K
            </PgKbd>
          </Button>

          {/* Unified compact appearance + language bar */}
          <SegmentedControl
            aria-label={t("Appearance mode", "外观模式")}
            value={props.appearance}
            onValueChange={(next) => {
              if (next) props.onAppearanceChange(next);
            }}
          >
            <SegmentedControlItem
              value="system"
              aria-label={t("System", "跟随系统")}
              title={t("System", "跟随系统")}
              class="px-2"
            >
              <MonitorIcon class="size-3.5" />
            </SegmentedControlItem>
            <SegmentedControlItem
              value="light"
              aria-label={t("Light", "浅色")}
              title={t("Light", "浅色")}
              class="px-2"
            >
              <SunIcon class="size-3.5" />
            </SegmentedControlItem>
            <SegmentedControlItem
              value="dark"
              aria-label={t("Dark", "深色")}
              title={t("Dark", "深色")}
              class="px-2"
            >
              <MoonIcon class="size-3.5" />
            </SegmentedControlItem>
          </SegmentedControl>

          <LanguageSwitch />

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub"
            aria-label={t("Open Studia on GitHub", "在 GitHub 上打开 Studia")}
            class="st-button st-focus-ring shrink-0 text-st-muted hover:text-st-foreground"
            data-variant="ghost"
            data-size="sm"
            data-icon-only="true"
          >
            <GitHubMarkSvg class="size-4" />
          </a>
        </div>
      </div>
    </header>
  );
}

function RootThemeSync() {
  const studia = useStudia();

  createEffect(
    () => studia.theme(),
    (theme) => {
      document.documentElement.dataset.theme = theme;
    },
  );
  onCleanup(() => {
    if (typeof document !== "undefined") {
      delete document.documentElement.dataset.theme;
    }
  });

  return null;
}

export function App() {
  const initialSelection = readInitialSelection();
  const [selection, setSelection] = createSignal<CatalogSelection>(initialSelection);
  const [appearance, setAppearance] = createSignal<AppearanceMode>("system");
  const [cmdkOpen, setCmdkOpen] = createSignal(false);
  const [cmdkMounted, setCmdkMounted] = createSignal(false);

  onSettled(() => initAutoHideScrollbars());

  useRouteFocus(selection, {
    resolveTarget: () => resolveSelectionFocusTarget(selection()),
    fallbackTarget: "#main-content",
  });

  const openCmdk = () => {
    setCmdkMounted(true);
    setCmdkOpen(true);
  };

  const toggleCmdk = () => {
    setCmdkMounted(true);
    setCmdkOpen((open) => !open);
  };

  const navigate = (next: CatalogSelection) => {
    setSelection(next);
    const targetHash = selectionToHash(next);
    if (typeof window !== "undefined") {
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      if (next.kind === "docs" && next.activeSectionId) {
        scrollToDocSection(next.activeSectionId, { focus: false });
      } else {
        window.scrollTo({ top: 0 });
      }
    }
  };

  if (typeof window !== "undefined") {
    const handleHashChange = () => {
      const parsed = parseHashToSelection(window.location.hash);
      setSelection(parsed);
      if (parsed.kind === "docs" && parsed.activeSectionId) {
        scrollToDocSection(parsed.activeSectionId, { focus: false });
      } else {
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    onCleanup(() => window.removeEventListener("hashchange", handleHashChange));

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggleCmdk();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    onCleanup(() => window.removeEventListener("keydown", handleKeyDown));

    if (initialSelection.kind === "docs" && initialSelection.activeSectionId) {
      scrollToDocSection(initialSelection.activeSectionId, { focus: false });
    }
  }

  const pageTitle = () => {
    const sel = selection();
    if (sel.kind === "overview") return t("Studia — Shared controls", "Studia — 通用控件");
    if (sel.kind === "docs") return t("Docs · Studia", "使用文档 · Studia");
    return `${sel.example.label()} · Studia`;
  };

  createEffect(
    () => ({ lang: language(), title: pageTitle() }),
    ({ lang, title }) => {
      document.documentElement.lang = lang;
      document.title = title;
    },
  );

  return (
    <StudiaProvider
      platform="desktop"
      appearance={appearance()}
      material="solid"
      accent="blue"
      optics
      class="relative flex min-h-dvh flex-col overflow-x-clip bg-st-background text-st-foreground"
    >
      <RootThemeSync />
      <SkipLink targetId="main-content">{t("Skip to main content", "跳到主内容")}</SkipLink>

      <AppHeader
        selection={selection()}
        onSelect={navigate}
        appearance={appearance()}
        onAppearanceChange={setAppearance}
        onOpenSearch={openCmdk}
      />

      <div class="mx-auto flex w-full max-w-[90rem] flex-1">
        <CatalogDirectory selection={selection()} onSelect={navigate} />

        <main
          id="main-content"
          tabindex={-1}
          class="min-w-0 flex-1 px-4 py-6 outline-none sm:px-8 sm:py-8 lg:px-10"
        >
          <div
            class={
              selection().kind === "overview"
                ? "mx-auto w-full max-w-5xl"
                : "mx-auto w-full max-w-4xl"
            }
          >
            <Loading fallback={<RouteLoadingFallback />}>
              <Switch fallback={<ComponentCatalog selection={selection()} onSelect={navigate} />}>
                <Match when={selection().kind === "overview"}>
                  <OverviewShowcase onSelect={navigate} />
                </Match>
                <Match when={selection().kind === "docs"}>
                  <DocsShowcase onSelect={navigate} />
                </Match>
              </Switch>
            </Loading>
          </div>
        </main>
      </div>

      <Show when={cmdkMounted()}>
        <Loading fallback={null}>
          <CommandPalette open={cmdkOpen()} onOpenChange={setCmdkOpen} onSelect={navigate} />
        </Loading>
      </Show>
    </StudiaProvider>
  );
}
