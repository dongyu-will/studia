# Studia — UI and study tools for Solid

Studia provides 34 adaptive UI primitives along with dedicated dashboard cards, study tools, and feature icons for SolidJS 2. Generic headless primitives (`Checkbox`, `Accordion`, `Tabs`, `Command`, `DatePicker`, etc.) can be used directly from `@ui-sdk/solid` with `studia-ui/ui-sdk.css`. Use the same API for compact desktop controls and touch-friendly mobile layouts, and choose a theme, an accent color and a surface material for each part of your app.

[Playground](https://dongyu-will.github.io/studia/) · [Component exports](src/components/index.ts) · [Design guidelines](DESIGN.md)

## Quick start

Start in an existing Vite app with `solid-js` 2, `@solidjs/web` 2 and `@solidjs/vite-plugin`. Studia ships TSX source. Use `"jsx": "preserve"`, `"jsxImportSource": "@solidjs/web"` and `"moduleResolution": "bundler"` in your TypeScript config.

### 1. Install

For a local checkout next to the host app, run these commands from the host directory.

```sh
pnpm add file:../studia @ui-sdk/core@0.1.0-beta.26 @ui-sdk/solid@0.1.0-beta.26
pnpm add -D tailwindcss@4 @tailwindcss/vite@4
```

For a GitHub revision containing these APIs, replace the first command with the following. Pin your chosen commit in the host lockfile. Keep a single copy of `@ui-sdk/core` and match the two SDK versions.

```sh
pnpm add github:dongyu-will/studia @ui-sdk/core@0.1.0-beta.26 @ui-sdk/solid@0.1.0-beta.26
```

Merge the plugins and source handling into `vite.config.ts`. The SSR setting lets Vite compile TSX dependencies for Node.

```ts
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [solid(), tailwindcss()],
  optimizeDeps: { exclude: ["@ui-sdk/core", "studia-ui"] },
  ssr: { noExternal: ["studia-ui", "@ui-sdk/solid"] },
});
```

### 2. Add styles

Use this as `src/app.css` for all examples below. The order preserves the SDK layer and loads Tailwind once. The Studia entry scans its own sources and includes core, mobile, cards, study and icons. Put host overrides for `--st-*` after the imports.

```css
@import "@ui-sdk/core/layer.css";
@import "tailwindcss";
@import "studia-ui/tailwind.css";
```

[Modular CSS and optional SDK skins](#modular-css) are available for hosts that need individual layers.

### 3. Copy one example into `src/App.tsx`

Each example exports a default component for your existing Solid entry. Keep one stylesheet import and one top-level `StudiaProvider` when combining them.

#### Searchable settings

Define each setting once. The dialog builds the panel and search index from the same rows. Search for **密度** and press Enter to focus the switch.

```tsx
import { createSignal } from "solid-js";
import { Button, StudiaProvider, Switch } from "studia-ui";
import { SettingsDialogShell } from "studia-ui/shell";
import "./app.css";

export default function App() {
  const [open, setOpen] = createSignal(false);
  const [compact, setCompact] = createSignal(false);
  const rows = [
    {
      title: "紧凑模式",
      keywords: ["密度"],
      renderControl: () => (
        <Switch aria-label="紧凑模式" checked={compact()} onCheckedChange={setCompact} />
      ),
    },
  ];

  return (
    <StudiaProvider>
      <Button onClick={() => setOpen(true)}>打开设置</Button>
      <SettingsDialogShell
        open={open()}
        onOpenChange={setOpen}
        items={[{ id: "general", label: "常规", sections: [{ title: "显示", rows }] }]}
      />
    </StudiaProvider>
  );
}
```

For custom content, keep `items` with `renderPanel` and optional `searchEntries`. Use `SettingRow searchId` matching the entry ID to distinguish identically named rows in one section. Keep the two configuration modes separate.

#### Mobile sheet and toast

`MobileSheet` handles the grabber, heading, scrolling and safe-area padding. Apply layout classes to the scrollable region with `bodyClass`. Mount `AppToastHost` once inside your provider. Set `progress="action"` to show the remaining time for actionable toasts such as `notifyUndo`. The default is `"none"`. Glass notices skip this indicator. UI SDK owns the timer and pause state.

```tsx
import { createSignal } from "solid-js";
import { Button, StudiaProvider } from "studia-ui";
import { MobileSheet } from "studia-ui/mobile";
import { AppToastHost, toast } from "studia-ui/toast";
import "./app.css";

export default function App() {
  const [open, setOpen] = createSignal(false);
  const [sort, setSort] = createSignal("最近更新");

  function choose(label: string) {
    setSort(label);
    setOpen(false);
    toast.success(`已按${label}排序`);
  }

  return (
    <StudiaProvider>
      <Button onClick={() => setOpen(true)}>排序 · {sort()}</Button>
      <MobileSheet
        open={open()}
        onOpenChange={setOpen}
        ariaLabel="选择排序"
        title="选择排序"
        bodyClass="grid gap-2"
      >
        <Button onClick={() => choose("最近更新")}>最近更新</Button>
        <Button onClick={() => choose("创建时间")}>创建时间</Button>
      </MobileSheet>
      <AppToastHost />
    </StudiaProvider>
  );
}
```

#### Desktop dashboard

Open the widget dock and add a note. Focus its card to nudge it with arrow keys or remove it with Delete. Render ordinary cards directly in mobile views.

```tsx
import { createSignal } from "solid-js";
import { StudiaProvider } from "studia-ui";
import {
  BentoGridCanvas,
  BentoWidgetDock,
  createBentoGridEditor,
  type BentoGridItem,
} from "studia-ui/cards";
import "./app.css";

export default function App() {
  const [items, setItems] = createSignal<BentoGridItem<"note">[]>([]);
  const editor = createBentoGridEditor({
    items,
    onCommit: setItems,
    initialEditMode: true,
    cols: 3,
    widgets: {
      note: {
        id: "note",
        label: "便签",
        allowMultiple: true,
        defaultW: 1,
        defaultH: 1,
        minW: 1,
        minH: 1,
        maxW: 3,
        maxH: 2,
      },
    },
  });

  return (
    <StudiaProvider>
      <BentoWidgetDock editor={editor} />
      <BentoGridCanvas
        editor={editor}
        renderWidget={(item) => <strong>{item.instanceId}</strong>}
      />
    </StudiaProvider>
  );
}
```

The editor supplies the registry, layout, column count, gaps and editing actions to both components. Persist the next array in `onCommit`. Use `editor.nudgeWidget`, `editor.reorderWidget` and `editor.removeWidget` for extra controls. Explicit canvas callbacks and a custom dock list remain supported.

For a dashboard with a read-only view, omit `initialEditMode`, put the canvas inside a Tailwind `@container`, and use `editor.toggleEditMode` to switch modes. Show the dock only when `editor.editMode()` is true.

## Modular CSS

For a smaller build, replace the full `src/app.css` above with the layers your host uses. This example loads core and cards. Adjust `@source` relative to the stylesheet.

```css
@import "@ui-sdk/core/layer.css";
@import "tailwindcss";
@import "studia-ui/core.css";
@import "studia-ui/cards.css";
@source "../node_modules/studia-ui/src";
```

| Entry                  | Includes                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `studia-ui/core.css`   | Tokens, themes, controls, sheet, materials and surfaces, including `.st-header-frost`, `.st-composer` and `.st-toast-inverted`              |
| `studia-ui/shell.css`  | Tokens, themes, base, controls, `forms-basic.css`, `overlays-basic.css`, and shell surfaces (including settings navigation tabs and search) |
| `studia-ui/mobile.css` | Mobile glass, sliding loupes and trigger menus                                                                                              |
| `studia-ui/cards.css`  | Dashboard cards and layout editors                                                                                                          |
| `studia-ui/study.css`  | Study cards and reading annotations                                                                                                         |
| `studia-ui/icons.css`  | Luminous and animated feature icons (`@layer components`, safe to import directly alongside Tailwind 4)                                     |
| `studia-ui/styles.css` | Existing combined entry for core and study only                                                                                             |

If you also use bare `@ui-sdk/solid` controls, append these optional imports in order. The SDK rules target shared slots and can change control dimensions. SDK triggers can use `st-button-primary`, `st-button-secondary` or `st-button-ghost`.

```css
@import "@ui-sdk/core/web.css" layer(components);
@import "studia-ui/ui-sdk.css";
```

## Search highlighting

```tsx
import { createSignal } from "solid-js";
import { HighlightedText, Input, StudiaProvider } from "studia-ui";

export function SearchExample() {
  const [query, setQuery] = createSignal("notes");
  return (
    <StudiaProvider>
      <Input
        type="search"
        aria-label="Search notes"
        value={query()}
        onValueChange={(next) => setQuery(next)}
      />
      <p>
        <HighlightedText text="Weekly reading notes" query={query()} />
      </p>
    </StudiaProvider>
  );
}
```

`HighlightedText` matches each whitespace-separated term and merges overlapping matches. Choose `contains` (default), `startsWith` or `fuzzy` with the `mode` prop. For an existing app with its own theme, import from `studia-ui/highlighted-text` and supply `markClass` to use the component without Studia CSS or a provider.

## Appearance and layout

- **Material** accepts `solid` (default) or `glass`. Replace previous `classic` and `expressive` values with `glass`. Desktop glass uses a denser frosted background and compact rounded controls. Mobile glass keeps edge highlights and larger pill-shaped controls. Set `optics={false}` to disable refraction. Reading surfaces stay opaque.
- **Automatic layout** uses the viewport and primary pointer. Set `platform="desktop"` or `platform="mobile"` to follow your own layout rules.
- **Scoped themes** support `appearance="system"`, `"light"` and `"dark"`. Pick a preset with `accent` or customize the `--st-*` variables. Portaled overlays inherit the active scope.

## Shared controls

| Import                        | Usage                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `studia-ui/button`            | `Button` accepts Solid class lists, `fullWidth`, `iconOnly`, sizes from `xs` to `lg` and a `tinted` variant. Give icon buttons an accessible name. Use `unstyled` for a custom host surface with SDK behavior and your own focus styles. Glass buttons keep the label still while the background responds to presses. Set `optics={false}` to skip that enhancement. |
| `studia-ui/segmented-control` | Use `SegmentedControl` and `SegmentedControlItem` for custom content. The root renders its indicator. For equal widths and drag selection, pass `options`, `value`, `onValueChange` and `aria-label` to `SegmentedOptions`. Each option can include a numeric `count`, including zero. A custom `renderLabel` controls the entire label.                             |
| `studia-ui/sheet`             | `<Sheet expandable>` adds 50% and 85% stops on bottom sheets. Keep long content in an inner `min-h-0 flex-1 overflow-y-auto` region below the handle. Explicit `snapPoints` take precedence. Desktop inspectors still open from the side.                                                                                                                            |
| `studia-ui/optics`            | Use `liquidGlass` and `createDomSpring` inside a provider. Hosts with their own theme can use `createLiquidGlassRef(() => ({ enabled: true, theme: "light" }), "--glass-filter")` and apply the variable to a background pseudo-element.                                                                                                                             |
| `studia-ui/optics/math`       | Pure refraction and spring math calculations with no JSX or Solid runtime dependency.                                                                                                                                                                                                                                                                                |

## Study icons

Import `RemoveFromListIcon` (remove membership), `ReviewMarkIcon` (mark for later review), `PomodoroIcon`, `HeatmapIcon` and `ProgressIcon` from `studia-ui/icons`. The corresponding `StudiaIcon` names are `remove-from-list`, `review-mark`, `pomodoro`, `heatmap` and `progress`. Use `TrashIcon` for deletion and `StarIcon` for favorites. Pass `variant="luminous"` for colored dashboard headers or `active` for the default hybrid state. Give icon-only buttons an accessible name.

## Dashboard cards

Use `<ActivityHeatmapCard view="isometric" days={days} fitWidth />` to switch from the default `"grid"` to the SVG view. With `fitWidth`, the card shows recent days and keeps the full range for color and height scaling. The standalone view takes all supplied days. Give its parent a height.

```tsx
import { IsometricHeatmap } from "studia-ui/cards";

<div style={{ height: "15rem" }}>
  <IsometricHeatmap
    days={days}
    selectedDayId={selectedId()}
    onSelectDay={(day) => setSelectedId(day.id ?? day.date)}
    onActiveDayChange={setPreviewDay}
    formatDayAriaLabel={(day) => `${day.date}, ${day.count} reviews`}
  />
</div>;
```

Supply unique day IDs or dates. Drag to rotate, Shift-drag to pan, use the wheel or +/− to zoom and 0 to reset. Touch users can pan after zooming in. Arrow keys skip disabled days, Home/End move to the first/last enabled day and Enter/Space select. Localize the toolbar with `resetViewLabel`, `zoomInLabel` and `zoomOutLabel`.

Use `studia-ui/cards` to render individual cards on desktop or mobile. The module includes ten templates and the [desktop grid editor](#desktop-dashboard). The full Tailwind entry includes all card styles. For modular builds, add `studia-ui/cards.css` after `studia-ui/core.css`.

```tsx
import { MetricCard, ProgressBreakdownCard } from "studia-ui/cards";

export function OverviewCardsExample() {
  return (
    <>
      <ProgressBreakdownCard
        title="Overall Mastery"
        value="72%"
        items={[
          { id: "algebra", label: "Linear Algebra", value: 18, max: 25, tone: "accent" },
          { id: "calculus", label: "Calculus", value: 18, max: 25, tone: "success" },
        ]}
      />
      <MetricCard title="Current Streak" value="14" unit="days" />
    </>
  );
}
```

## Study tools

The full Tailwind entry includes study styles. For modular builds, import `studia-ui/study.css` after `studia-ui/core.css`, or use `studia-ui/styles.css` for both. The `studia-ui/study` entry provides question cards, choices and review actions. Your app supplies content and scheduling.

```tsx
import { createSignal } from "solid-js";
import { StudiaProvider } from "studia-ui";
import {
  QuestionCard,
  QuestionCardMeta,
  QuestionCardStem,
  QuestionCardBody,
  OptionList,
  OptionItem,
  ReviewBar,
  DEFAULT_MASTERY_RATINGS,
} from "studia-ui/study";

export function StudyExample() {
  const [selected, setSelected] = createSignal<string[]>([]);
  const [revealed, setRevealed] = createSignal(false);

  return (
    <StudiaProvider platform="auto" appearance="system" material="glass" accent="blue" optics>
      <QuestionCard>
        <QuestionCardMeta index="1 / 4">Calculus · Integrals</QuestionCardMeta>
        <QuestionCardStem>Evaluate ∫₀¹ x·eˣ dx.</QuestionCardStem>
        <QuestionCardBody>
          <OptionList
            value={selected()}
            onValueChange={setSelected}
            revealed={revealed()}
            correctValues={["b"]}
          >
            <OptionItem value="a" label="A" shortcut="1">
              0
            </OptionItem>
            <OptionItem value="b" label="B" shortcut="2">
              1
            </OptionItem>
          </OptionList>
        </QuestionCardBody>
      </QuestionCard>
      <ReviewBar
        revealed={revealed()}
        onReveal={() => setRevealed(true)}
        ratings={DEFAULT_MASTERY_RATINGS}
        onRate={(rating) => console.log("rated:", rating)}
      />
    </StudiaProvider>
  );
}
```

On mobile, `ReviewBar` keeps the previous and next buttons in place when ratings replace the reveal action. Supply `onPrev` and `onNext` to show them, and `canPrev` and `canNext` to disable them at queue boundaries. Keep rating labels short. Optional hints appear beneath the labels.

Enable `<OptionList eliminable compact>` for practice. Right-click, hold or press Delete on an unselected choice to cross it out. Activating it once restores it without submitting. Reveal or disable the list to suspend editing. Use `defaultEliminatedValues` for local state or pair `eliminatedValues` with `onEliminatedValuesChange` and reset the array when changing questions. Compact mode keeps letters and announces feedback to screen readers. Use `OptionItem.marker` for a custom marker and children for rich content. With `columns="auto"`, provide a content-specific `cacheKey` and optional `readExternalCache(key)` and `writeExternalCache(key, width)` callbacks to persist the measured two-column threshold.

To localize the study controls, pass `statusLabels={{ correct: "Correct", incorrect: "Incorrect", missed: "Missed", eliminated: "Eliminated" }}` to each `OptionItem`. Use `ratingsLabel="Mastery rating"` on `ReviewBar` for the rating group’s accessible name. Supply the button text with `prevLabel`, `nextLabel`, `revealLabel` and the labels in `ratings`.

## Companion project: Figra

[**Figra**](https://github.com/dongyu-will/figra) (_Mermaid for Math & STEM_) is an open-source (MIT / Apache-2.0), AI-native diagram language and Rust/WASM engine that compiles concise declarative text into interactive, verifiable 2D and 3D scientific diagrams. Because `studia-ui/study` stays renderer-agnostic, you can drop Figra's `<figra-diagram>` Web Component straight into `QuestionCardStem` or `QuestionCardBody` slots without coupling Studia to any diagram runtime.

- [Figra Live Playground](https://dongyu-will.github.io/figra/) · [GitHub](https://github.com/dongyu-will/figra) · [npm (`figra`)](https://www.npmjs.com/package/figra)

## Development

The playground provides five top-level sections (**Intro**, **Docs**, **Core**, **Extensions**, and **Icons**) with single-component hash routing, `⌘K` quick search, and per-stage desktop/mobile previews. On narrow screens, the directory opens in a bottom sheet. New work follows verified host application needs.

Use **中文** or **English** in the playground header to switch languages. The playground follows the browser language on first visit and remembers your selection locally.

```bash
pnpm install
pnpm dev       # Start the component playground on http://localhost:4173
pnpm check     # Typecheck, oxlint (Solid 2.0), token/icon checks, format check, unit tests, and build
pnpm test:e2e  # Playwright browser regression tests (Chromium, WebKit, and mobile WebKit)
```

## Scratchpad rendering

For long handwriting sessions, set `immutableStrokes` on `ScratchpadSurface` from `studia-ui/scratchpad` when each edit replaces the affected stroke or the entire list. Solid store arrays can still use push and splice. Leave this option off if you mutate point coordinates in place. Freehand previews and eraser hover/sweeps coalesce movement within a frame, hit-testing uses cached stroke bounds without walking reactive proxies, and erase-only edits clip redraws to the affected regions. Pen-up commits the sampled stroke immediately, and pointer-up flushes pending erase points even before the next frame.

## License

MIT
