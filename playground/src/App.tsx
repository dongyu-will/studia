import { createEffect, createSignal, For, Show } from "solid-js";
import {
  Button,
  liquidGlass,
  Popover,
  PopoverContent,
  PopoverTrigger,
  readViewportMetrics,
  resolvePlatform,
  StudiaProvider,
  SegmentedControl,
  SegmentedControlItem,
  useStudia,
  type AccentMode,
  type AppearanceMode,
  type MaterialMode,
} from "studia-ui";
import { language, toggleLanguage, t } from "./language";
import {
  CatalogDirectory,
  CategoryPicker,
  ExampleFilter,
  initialSelection,
  selectionSummary,
} from "./CatalogDirectory";
import { ComponentCatalog } from "./ComponentCatalog";

const ACCENT_PRESETS: ReadonlyArray<{
  value: AccentMode;
  label: string;
  swatchClass: string;
}> = [
  {
    value: "blue",
    get label() {
      return t("Blue", "蓝色");
    },
    swatchClass: "bg-[#007aff]",
  },
  {
    value: "amber",
    get label() {
      return t("Amber", "琥珀色");
    },
    swatchClass: "bg-[#d69800]",
  },
  {
    value: "orange",
    get label() {
      return t("Orange", "橙色");
    },
    swatchClass: "bg-[#ff9500]",
  },
  {
    value: "red",
    get label() {
      return t("Red", "红色");
    },
    swatchClass: "bg-[#ff3b30]",
  },
  {
    value: "green",
    get label() {
      return t("Green", "绿色");
    },
    swatchClass: "bg-[#34c759]",
  },
  {
    value: "graphite",
    get label() {
      return t("Graphite", "石墨色");
    },
    swatchClass: "bg-[#636366]",
  },
];

interface PlaygroundNavProps {
  appearance: AppearanceMode;
  mobileMaterial: MaterialMode | undefined;
  accent: AccentMode;
  opticsEnabled: boolean;
  onAppearanceChange: (mode: AppearanceMode) => void;
  onMaterialChange: (mode: MaterialMode) => void;
  onAccentChange: (accent: AccentMode) => void;
  onToggleOptics: () => void;
}

function LanguageSwitch() {
  return (
    <Button
      size="sm"
      variant="secondary"
      class="shrink-0 min-w-11 max-[58rem]:min-h-11 max-[58rem]:px-2"
      lang={t("zh-CN", "en")}
      aria-label={t("切换到中文", "Switch to English")}
      onClick={toggleLanguage}
    >
      {t("中文", "English")}
    </Button>
  );
}

function MaterialOptions() {
  return (
    <>
      <SegmentedControlItem value="solid">{t("Solid", "实色")}</SegmentedControlItem>
      <SegmentedControlItem value="glass">{t("Glass", "玻璃")}</SegmentedControlItem>
    </>
  );
}

function PlaygroundNav(props: PlaygroundNavProps) {
  const studia = useStudia();
  const [nav, setNav] = createSignal<HTMLElement>();
  createEffect(nav, (element) => {
    if (!element) return;
    const observer = new ResizeObserver(() => {
      element.parentElement?.style.setProperty(
        "--st-playground-nav-height",
        element.offsetHeight + "px",
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  });
  const canAdjustOptics = () => studia.material() === "glass" && studia.opticsSupported();
  const navGlassRef = liquidGlass({
    get radius() {
      return studia.platform() === "mobile" ? 22 : 16;
    },
    bezelWidth: 16,
    strength: 1.0,
    blur: 1.6,
    dispersion: 0.06,
  });

  return (
    <nav
      ref={(element) => {
        navGlassRef(element);
        setNav(element);
      }}
      class="st-glass sticky top-2 z-20 rounded-[var(--st-panel-radius)] px-3 py-2 sm:top-3 sm:px-4 sm:py-2.5"
    >
      {/* Compact header */}
      <div class="flex flex-wrap items-center justify-between gap-1 min-[58rem]:hidden">
        <h1 class="text-base font-semibold tracking-tight text-st-foreground">Studia</h1>
        <div class="flex items-center gap-1">
          <LanguageSwitch />
          <Popover>
            <PopoverTrigger
              class="st-button st-focus-ring min-h-11 min-w-11 shrink-0 px-2"
              data-variant="secondary"
              data-size="sm"
            >
              {t("Style", "样式")}
            </PopoverTrigger>
            <PopoverContent class="w-[min(20rem,calc(100vw-2rem))]">
              <div class="flex flex-col gap-3 p-1 text-xs">
                <Show when={props.mobileMaterial !== undefined}>
                  <div class="flex flex-col gap-1.5">
                    <span class="font-medium text-st-muted">{t("Material", "材质")}</span>
                    <SegmentedControl
                      aria-label={t("Mobile material", "移动端材质")}
                      fullWidth
                      value={props.mobileMaterial}
                      onValueChange={(next) => {
                        if (next) props.onMaterialChange(next);
                      }}
                    >
                      <MaterialOptions />
                    </SegmentedControl>
                  </div>
                </Show>

                <div class="flex flex-col gap-1.5">
                  <span class="font-medium text-st-muted">{t("Appearance", "外观")}</span>
                  <SegmentedControl
                    aria-label={t("Mobile appearance mode", "移动端外观")}
                    fullWidth
                    value={props.appearance}
                    onValueChange={(next) => {
                      if (next) props.onAppearanceChange(next);
                    }}
                  >
                    <SegmentedControlItem value="system">
                      {t("System", "跟随系统")}
                    </SegmentedControlItem>
                    <SegmentedControlItem value="light">{t("Light", "浅色")}</SegmentedControlItem>
                    <SegmentedControlItem value="dark">{t("Dark", "深色")}</SegmentedControlItem>
                  </SegmentedControl>
                </div>

                <div class="flex items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label={t("Mobile accent preset", "移动端强调色")}
                    class="flex items-center gap-1 rounded-full bg-st-field-fill px-2 py-1"
                  >
                    <For each={ACCENT_PRESETS}>
                      {(preset) => (
                        <Button
                          unstyled
                          type="button"
                          title={preset.label}
                          aria-label={preset.label}
                          aria-pressed={props.accent === preset.value ? "true" : "false"}
                          onClick={() => props.onAccentChange(preset.value)}
                          class={[
                            "st-focus-ring size-4 cursor-pointer rounded-full transition-transform",
                            preset.swatchClass,
                            props.accent === preset.value
                              ? "scale-110 ring-2 ring-st-foreground ring-offset-1 ring-offset-st-surface"
                              : "opacity-80 hover:opacity-100",
                          ]}
                        />
                      )}
                    </For>
                  </div>

                  <Show when={canAdjustOptics()}>
                    <Button
                      size="sm"
                      variant={props.opticsEnabled ? "primary" : "secondary"}
                      aria-pressed={props.opticsEnabled ? "true" : "false"}
                      onClick={() => props.onToggleOptics()}
                    >
                      {t("Optics:", "光学效果")}{" "}
                      {props.opticsEnabled ? t("On", "开") : t("Off", "关")}
                    </Button>
                  </Show>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Full control bar */}
      <div class="hidden flex-wrap items-center justify-between gap-3 min-[58rem]:flex">
        <h1 class="text-base font-semibold tracking-tight text-st-foreground">Studia</h1>
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <Show when={props.mobileMaterial !== undefined}>
            <SegmentedControl
              aria-label={t("Material", "材质")}
              value={props.mobileMaterial}
              onValueChange={(next) => {
                if (next) props.onMaterialChange(next);
              }}
            >
              <MaterialOptions />
            </SegmentedControl>
          </Show>

          <div
            role="group"
            aria-label={t("Accent color preset", "强调色")}
            class="flex items-center gap-1 rounded-full bg-st-field-fill px-2 py-1"
          >
            <For each={ACCENT_PRESETS}>
              {(preset) => (
                <Button
                  unstyled
                  type="button"
                  title={preset.label}
                  aria-label={preset.label}
                  aria-pressed={props.accent === preset.value ? "true" : "false"}
                  onClick={() => props.onAccentChange(preset.value)}
                  class={[
                    "st-focus-ring size-4 cursor-pointer rounded-full transition-transform",
                    preset.swatchClass,
                    props.accent === preset.value
                      ? "scale-110 ring-2 ring-st-foreground ring-offset-1 ring-offset-st-surface"
                      : "opacity-80 hover:opacity-100",
                  ]}
                />
              )}
            </For>
          </div>

          <SegmentedControl
            aria-label={t("Appearance mode", "外观模式")}
            value={props.appearance}
            onValueChange={(next) => {
              if (next) props.onAppearanceChange(next);
            }}
          >
            <SegmentedControlItem value="system">{t("System", "跟随系统")}</SegmentedControlItem>
            <SegmentedControlItem value="light">{t("Light", "浅色")}</SegmentedControlItem>
            <SegmentedControlItem value="dark">{t("Dark", "深色")}</SegmentedControlItem>
          </SegmentedControl>

          <Show when={canAdjustOptics()}>
            <Button
              size="sm"
              variant={props.opticsEnabled ? "primary" : "secondary"}
              aria-pressed={props.opticsEnabled ? "true" : "false"}
              onClick={() => props.onToggleOptics()}
            >
              {t("Optics:", "光学效果")} {props.opticsEnabled ? t("On", "开") : t("Off", "关")}
            </Button>
          </Show>
          <LanguageSwitch />
        </div>
      </div>
    </nav>
  );
}

export function App() {
  createEffect(language, (lang) => {
    document.documentElement.lang = lang;
    document.title = lang === "en" ? "Studia — Shared controls" : "Studia — 通用控件";
  });

  const [selection, setSelection] = createSignal(initialSelection);
  const [viewMode, setViewMode] = createSignal(resolvePlatform("auto", readViewportMetrics()));
  const [appearance, setAppearance] = createSignal<AppearanceMode>("system");
  const [mobileMaterial, setMobileMaterial] = createSignal<MaterialMode>("solid");
  const material = () => (viewMode() === "mobile" ? mobileMaterial() : "solid");
  const [accent, setAccent] = createSignal<AccentMode>("blue");
  const [opticsEnabled, setOpticsEnabled] = createSignal(true);

  return (
    <StudiaProvider
      appearance={appearance()}
      material={material()}
      accent={accent()}
      optics={opticsEnabled()}
      class="relative min-h-screen overflow-x-clip bg-st-background text-st-foreground"
    >
      <div class="playground-shell mx-auto flex max-w-6xl flex-col gap-3 px-2 py-2 sm:gap-4 sm:px-6 sm:py-4">
        <PlaygroundNav
          appearance={appearance()}
          mobileMaterial={viewMode() === "mobile" ? mobileMaterial() : undefined}
          accent={accent()}
          opticsEnabled={opticsEnabled()}
          onAppearanceChange={setAppearance}
          onMaterialChange={setMobileMaterial}
          onAccentChange={setAccent}
          onToggleOptics={() => setOpticsEnabled((v) => !v)}
        />

        <CatalogDirectory selection={selection()} onSelect={setSelection} />
        <div class="playground-preview flex min-w-0 flex-col gap-3 sm:gap-4">
          <header class="st-surface flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2 sm:px-4 sm:py-2.5">
            <h2
              class={
                selection().category.examples.length === 1
                  ? "catalog-title text-sm font-semibold"
                  : "sr-only"
              }
              aria-live="polite"
            >
              {selectionSummary(selection())}
            </h2>
            <CategoryPicker selection={selection()} onSelect={setSelection} />
            <Show when={selection().category.examples.length > 1}>
              <ExampleFilter selection={selection()} onSelect={setSelection} />
            </Show>
            <SegmentedControl
              aria-label={t("Platform mode", "平台模式")}
              class="preview-platform shrink-0"
              value={viewMode()}
              onValueChange={(next) => {
                if (next) setViewMode(next);
              }}
            >
              <SegmentedControlItem value="desktop">{t("Desktop", "桌面")}</SegmentedControlItem>
              <SegmentedControlItem value="mobile">{t("Mobile", "移动")}</SegmentedControlItem>
            </SegmentedControl>
          </header>
          <StudiaProvider
            platform={viewMode()}
            appearance={appearance()}
            material={material()}
            accent={accent()}
            optics={opticsEnabled()}
          >
            <ComponentCatalog selection={selection()} />
          </StudiaProvider>
        </div>
      </div>
    </StudiaProvider>
  );
}
