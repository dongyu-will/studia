import { createSignal, For, Show } from "solid-js";
import {
  Button,
  liquidGlass,
  Popover,
  PopoverContent,
  PopoverTrigger,
  StudiaProvider,
  SegmentedControl,
  SegmentedControlItem,
  useStudia,
  type AccentMode,
  type AppearanceMode,
  type MaterialMode,
  type PlatformMode,
} from "studia-ui";
import { ComponentCatalog } from "./ComponentCatalog";
import { NotesDemo } from "./NotesDemo";
import { StudyDemo } from "./StudyDemo";

type PlaygroundView = "study" | "components" | "notes";

const ACCENT_PRESETS: ReadonlyArray<{
  value: AccentMode;
  label: string;
  swatchClass: string;
}> = [
  { value: "blue", label: "System Blue", swatchClass: "bg-[#007aff]" },
  { value: "amber", label: "Notes Amber", swatchClass: "bg-[#d69800]" },
  { value: "orange", label: "Orange", swatchClass: "bg-[#ff9500]" },
  { value: "red", label: "Red", swatchClass: "bg-[#ff3b30]" },
  { value: "green", label: "Green", swatchClass: "bg-[#34c759]" },
  { value: "graphite", label: "Graphite", swatchClass: "bg-[#636366]" },
];

interface PlaygroundNavProps {
  view: PlaygroundView;
  viewMode: PlatformMode | "compare";
  appearance: AppearanceMode;
  material: MaterialMode;
  accent: AccentMode;
  opticsEnabled: boolean;
  onViewChange: (view: PlaygroundView) => void;
  onViewModeChange: (mode: PlatformMode | "compare") => void;
  onAppearanceChange: (mode: AppearanceMode) => void;
  onMaterialChange: (mode: MaterialMode) => void;
  onAccentChange: (accent: AccentMode) => void;
  onToggleOptics: () => void;
}

function PlaygroundNav(props: PlaygroundNavProps) {
  const studia = useStudia();
  const navGlassRef = liquidGlass({
    get enabled() {
      return studia.material() === "glass" || studia.material() === "expressive";
    },
    bezelWidth: 16,
    strength: 1.0,
    blur: 1.6,
    dispersion: 0.06,
  });

  return (
    <nav
      ref={navGlassRef}
      class="st-glass sticky top-2 z-20 rounded-[var(--st-panel-radius)] px-3 py-2 sm:top-3 sm:px-4 sm:py-2.5"
    >
      {/* Compact single-row mobile header (< 768px) */}
      <div class="flex items-center justify-between gap-2 md:hidden">
        <div class="flex min-w-0 items-center gap-2">
          <h1 class="shrink-0 text-sm font-semibold tracking-tight text-st-foreground">Studia</h1>
          <SegmentedControl
            aria-label="Mobile playground view"
            value={props.view}
            onValueChange={(next) => {
              if (next) props.onViewChange(next);
            }}
          >
            <SegmentedControlItem value="study">Study</SegmentedControlItem>
            <SegmentedControlItem value="components">UI</SegmentedControlItem>
            <SegmentedControlItem value="notes">Notes</SegmentedControlItem>
          </SegmentedControl>
        </div>

        <Popover>
          <PopoverTrigger
            class="st-button st-focus-ring shrink-0"
            data-variant="secondary"
            data-size="sm"
          >
            样式
          </PopoverTrigger>
          <PopoverContent class="w-[min(20rem,calc(100vw-2rem))]">
            <div class="flex flex-col gap-3 p-1 text-xs">
              <div class="flex flex-col gap-1.5">
                <span class="font-medium text-st-muted">Era</span>
                <SegmentedControl
                  aria-label="Mobile style era"
                  fullWidth
                  value={props.material}
                  onValueChange={(next) => {
                    if (next) props.onMaterialChange(next);
                  }}
                >
                  <SegmentedControlItem value="glass">Glass</SegmentedControlItem>
                  <SegmentedControlItem value="classic">Classic</SegmentedControlItem>
                  <SegmentedControlItem value="expressive">Expr</SegmentedControlItem>
                  <SegmentedControlItem value="solid">Solid</SegmentedControlItem>
                </SegmentedControl>
              </div>

              <div class="flex flex-col gap-1.5">
                <span class="font-medium text-st-muted">Platform</span>
                <SegmentedControl
                  aria-label="Mobile platform mode"
                  fullWidth
                  value={props.viewMode}
                  onValueChange={(next) => {
                    if (next) props.onViewModeChange(next);
                  }}
                >
                  <SegmentedControlItem value="auto">Auto</SegmentedControlItem>
                  <SegmentedControlItem value="desktop">Desk</SegmentedControlItem>
                  <SegmentedControlItem value="mobile">Mob</SegmentedControlItem>
                  <SegmentedControlItem value="compare">Cmp</SegmentedControlItem>
                </SegmentedControl>
              </div>

              <div class="flex flex-col gap-1.5">
                <span class="font-medium text-st-muted">Appearance</span>
                <SegmentedControl
                  aria-label="Mobile appearance mode"
                  fullWidth
                  value={props.appearance}
                  onValueChange={(next) => {
                    if (next) props.onAppearanceChange(next);
                  }}
                >
                  <SegmentedControlItem value="system">System</SegmentedControlItem>
                  <SegmentedControlItem value="light">Light</SegmentedControlItem>
                  <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
                </SegmentedControl>
              </div>

              <div class="flex items-center justify-between gap-2">
                <div
                  role="group"
                  aria-label="Mobile accent preset"
                  class="flex items-center gap-1 rounded-full bg-st-field-fill px-2 py-1"
                >
                  <For each={ACCENT_PRESETS}>
                    {(preset) => (
                      <button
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

                <Show when={props.material === "glass" || props.material === "expressive"}>
                  <Button
                    size="sm"
                    variant={props.opticsEnabled ? "primary" : "secondary"}
                    onClick={() => props.onToggleOptics()}
                  >
                    Optics: {props.opticsEnabled ? "On" : "Off"}
                  </Button>
                </Show>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Desktop full control bar (>= 768px) */}
      <div class="hidden flex-wrap items-center justify-between gap-3 md:flex">
        <div class="flex flex-wrap items-center gap-3">
          <div class="flex items-baseline gap-2">
            <h1 class="text-sm font-semibold tracking-tight text-st-foreground">Studia</h1>
            <span class="hidden text-xs text-st-muted lg:inline">Calm Study Craft</span>
          </div>

          <SegmentedControl
            aria-label="Playground view"
            value={props.view}
            onValueChange={(next) => {
              if (next) props.onViewChange(next);
            }}
          >
            <SegmentedControlItem value="study">Study Workbench</SegmentedControlItem>
            <SegmentedControlItem value="components">Components</SegmentedControlItem>
            <SegmentedControlItem value="notes">Notes</SegmentedControlItem>
          </SegmentedControl>
        </div>

        <div class="flex flex-wrap items-center gap-2 text-xs">
          <SegmentedControl
            aria-label="Style era"
            value={props.material}
            onValueChange={(next) => {
              if (next) props.onMaterialChange(next);
            }}
          >
            <SegmentedControlItem value="glass">Liquid Glass</SegmentedControlItem>
            <SegmentedControlItem value="classic">Classic</SegmentedControlItem>
            <SegmentedControlItem value="expressive">Expressive</SegmentedControlItem>
            <SegmentedControlItem value="solid">Solid</SegmentedControlItem>
          </SegmentedControl>

          <div
            role="group"
            aria-label="Accent color preset"
            class="flex items-center gap-1 rounded-full bg-st-field-fill px-2 py-1"
          >
            <For each={ACCENT_PRESETS}>
              {(preset) => (
                <button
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
            aria-label="Platform mode"
            value={props.viewMode}
            onValueChange={(next) => {
              if (next) props.onViewModeChange(next);
            }}
          >
            <SegmentedControlItem value="auto">Auto</SegmentedControlItem>
            <SegmentedControlItem value="desktop">Desktop</SegmentedControlItem>
            <SegmentedControlItem value="mobile">Mobile</SegmentedControlItem>
            <SegmentedControlItem value="compare">Compare</SegmentedControlItem>
          </SegmentedControl>

          <SegmentedControl
            aria-label="Appearance mode"
            value={props.appearance}
            onValueChange={(next) => {
              if (next) props.onAppearanceChange(next);
            }}
          >
            <SegmentedControlItem value="system">System</SegmentedControlItem>
            <SegmentedControlItem value="light">Light</SegmentedControlItem>
            <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
          </SegmentedControl>

          <Show when={props.material === "glass" || props.material === "expressive"}>
            <Button
              size="sm"
              variant={props.opticsEnabled ? "primary" : "secondary"}
              onClick={() => props.onToggleOptics()}
            >
              Optics: {props.opticsEnabled ? "On" : "Off"}
            </Button>
          </Show>
        </div>
      </div>
    </nav>
  );
}

export function App() {
  const [view, setView] = createSignal<PlaygroundView>("study");
  const [viewMode, setViewMode] = createSignal<PlatformMode | "compare">("auto");
  const [appearance, setAppearance] = createSignal<AppearanceMode>("system");
  const [material, setMaterial] = createSignal<MaterialMode>("glass");
  const [accent, setAccent] = createSignal<AccentMode>("blue");
  const [opticsEnabled, setOpticsEnabled] = createSignal(true);

  const singlePlatform = (): PlatformMode => {
    const mode = viewMode();
    return mode === "compare" ? "auto" : mode;
  };

  return (
    <StudiaProvider
      platform={singlePlatform()}
      appearance={appearance()}
      material={material()}
      accent={accent()}
      optics={opticsEnabled()}
      class="relative min-h-screen overflow-x-clip bg-st-background text-st-foreground"
    >
      <div class="mx-auto flex max-w-6xl flex-col gap-3 px-2 py-2 sm:gap-5 sm:px-6 sm:py-5">
        <PlaygroundNav
          view={view()}
          viewMode={viewMode()}
          appearance={appearance()}
          material={material()}
          accent={accent()}
          opticsEnabled={opticsEnabled()}
          onViewChange={setView}
          onViewModeChange={setViewMode}
          onAppearanceChange={setAppearance}
          onMaterialChange={setMaterial}
          onAccentChange={setAccent}
          onToggleOptics={() => setOpticsEnabled((v) => !v)}
        />

        <Show
          when={viewMode() === "compare"}
          fallback={
            <Show
              when={view() === "study"}
              fallback={
                <Show when={view() === "notes"} fallback={<ComponentCatalog />}>
                  <NotesDemo />
                </Show>
              }
            >
              <StudyDemo />
            </Show>
          }
        >
          <div class="grid gap-6 xl:grid-cols-2">
            <StudiaProvider
              platform="desktop"
              appearance="light"
              material={material()}
              accent={accent()}
              optics={opticsEnabled()}
              class="rounded-[var(--st-panel-radius)] border border-st-border bg-st-background p-4"
            >
              <Show
                when={view() === "study"}
                fallback={
                  <Show
                    when={view() === "notes"}
                    fallback={
                      <ComponentCatalog
                        title="Desktop · Light"
                        subtitle="macOS productivity geometry, crisp paper & grouped surfaces"
                      />
                    }
                  >
                    <NotesDemo title="Desktop · Light" compact />
                  </Show>
                }
              >
                <StudyDemo title="Desktop · Light" compact enableKeyboard={false} />
              </Show>
            </StudiaProvider>

            <StudiaProvider
              platform="mobile"
              appearance="dark"
              material={material()}
              accent={accent()}
              optics={opticsEnabled()}
              class="rounded-[var(--st-panel-radius)] border border-st-border bg-st-background p-4"
            >
              <Show
                when={view() === "study"}
                fallback={
                  <Show
                    when={view() === "notes"}
                    fallback={
                      <ComponentCatalog
                        title="Mobile · Dark"
                        subtitle="iOS touch targets, OLED dark grouped canvas & Sheet overlays"
                      />
                    }
                  >
                    <NotesDemo title="Mobile · Dark" />
                  </Show>
                }
              >
                <StudyDemo title="Mobile · Dark" enableKeyboard={false} />
              </Show>
            </StudiaProvider>
          </div>
        </Show>
      </div>
    </StudiaProvider>
  );
}
