# Studia — UI and study tools for Solid

Studia provides 27 curated adaptive & optical UI primitives along with dedicated dashboard cards, study tools, and feature icons for SolidJS 2. Generic headless primitives (`Checkbox`, `Accordion`, `Tabs`, `Command`, `DatePicker`, etc.) can be used directly from `@ui-sdk/solid` with `studia-ui/ui-sdk.css`. Use the same API for compact desktop controls and touch-friendly mobile layouts, and choose a theme, an accent color and a surface material for each part of your app.

[Playground](https://dongyu-will.github.io/studia/) · [Component exports](src/components/index.ts) · [Design guidelines](DESIGN.md)

## Quick start

Use SolidJS 2, `@solidjs/web` 2, matching versions of `@ui-sdk/core` and `@ui-sdk/solid` (tested with 0.1.0-beta.25), and Tailwind CSS 4. This package ships TSX source. In a Solid Vite project, install a local checkout with `pnpm add file:../studia` and exclude `@ui-sdk/core` and `studia-ui` from Vite dependency prebundling.

In your stylesheet, adjust the source path relative to the CSS file.

```css
@import "@ui-sdk/core/layer.css";
@import "tailwindcss";
@source "../node_modules/studia-ui/src";
/* Include @ui-sdk/core/web.css when styling bare @ui-sdk/solid overlays with ui-sdk.css */
@import "@ui-sdk/core/web.css" layer(components);
@import "studia-ui/core.css";
/* Optional add-on layers */
@import "studia-ui/ui-sdk.css";
@import "studia-ui/mobile.css";
@import "studia-ui/study.css";
@import "studia-ui/cards.css";
```

Import host tokens after `core.css` to override `--st-*` defaults. `core.css` already includes `surfaces.css` (interactive surfaces, frosted sticky header `.st-header-frost`, scrollbars, recessed composers `.st-composer`, inverted floating toast `.st-toast-inverted`, and anchored dialogs `<DialogContent anchored>`). Add `studia-ui/ui-sdk.css` (paired with `@ui-sdk/core/web.css`) when styling bare `@ui-sdk/solid` primitives directly with `--st-*` tokens, `studia-ui/mobile.css` for mobile liquid glass surfaces (`.st-mobile-glass`), sliding loupes (`.st-loupe`), and trigger-to-menu morphing (`.st-trigger-menu`), `studia-ui/study.css` for study cards and inline reading annotations, and `studia-ui/cards.css` for dashboard data cards and the card layout customizer. SDK triggers can reuse `st-button-primary`, `st-button-secondary` or `st-button-ghost` without changing their layout. For a full-width bottom sheet, put `st-sheet-inset` on `SheetContent`, then use `st-sheet-heading` and `st-sheet-body` for the fixed header and scrollable content. The body includes bottom safe-area padding.

```tsx
import { createSignal } from "solid-js";
import { HighlightedText, Input, StudiaProvider } from "studia-ui";

export function SearchExample() {
  const [query, setQuery] = createSignal("notes");
  return (
    <StudiaProvider>
      <Input type="search" aria-label="Search notes" value={query()} onValueChange={(next) => setQuery(next)} />
      <p><HighlightedText text="Weekly reading notes" query={query()} /></p>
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

| Import | Usage |
| --- | --- |
| `studia-ui/button` | `Button` accepts Solid class lists, `fullWidth`, `iconOnly`, sizes from `xs` to `lg` and a `tinted` variant. Give icon buttons an accessible name. Use `unstyled` for a custom host surface with SDK behavior and your own focus styles. Glass buttons keep the label still while the background responds to presses. Set `optics={false}` to skip that enhancement. |
| `studia-ui/segmented-control` | Use `SegmentedControl` and `SegmentedControlItem` for custom content. The root renders its indicator. For equal widths and drag selection, pass `options`, `value`, `onValueChange` and `aria-label` to `SegmentedOptions`. Each option can include a numeric `count`, including zero. A custom `renderLabel` controls the entire label. |
| `studia-ui/sheet` | `<Sheet expandable>` adds 50% and 85% stops on bottom sheets. Keep long content in an inner `min-h-0 flex-1 overflow-y-auto` region below the handle. Explicit `snapPoints` take precedence. Desktop inspectors still open from the side. |
| `studia-ui/optics` | Use `liquidGlass` inside a provider. Hosts with their own theme can use `createLiquidGlassRef(() => ({ enabled: true, theme: "light" }), "--glass-filter")` and apply the variable to a background pseudo-element. |
| `studia-ui/optics/math` | Access the optics and spring calculations without importing JSX components. |

## Dashboard cards

Import `studia-ui/cards.css` after `studia-ui/core.css` (not bundled in `studia-ui/styles.css`). The `studia-ui/cards` entry provides overview and home-screen card templates (`ProgressBreakdownCard`, `MetricCard`, `ActionListCard`, `QuickSearchCard`, `CalloutCard`) plus the 4-slot layout editor (`CardLayoutCustomizer`, `CardLayoutCustomizerDialog`).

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

Import `studia-ui/study.css` after `studia-ui/core.css`, or use `studia-ui/styles.css` for both. The `studia-ui/study` entry provides question cards, choices and review actions. Your app supplies content and scheduling.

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
            <OptionItem value="a" label="A" shortcut="1">0</OptionItem>
            <OptionItem value="b" label="B" shortcut="2">1</OptionItem>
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

To localize the study controls, pass `statusLabels={{ correct: "Correct", incorrect: "Incorrect", missed: "Missed" }}` to each `OptionItem`. Use `ratingsLabel="Mastery rating"` on `ReviewBar` for the rating group’s accessible name. Supply the button text with `prevLabel`, `nextLabel`, `revealLabel` and the labels in `ratings`.

## Companion project: Figra

[**Figra**](https://github.com/dongyu-will/figra) (*Mermaid for Math & STEM*) is an open-source (MIT / Apache-2.0), AI-native diagram language and Rust/WASM engine that compiles concise declarative text into interactive, verifiable 2D and 3D scientific diagrams. Because `studia-ui/study` stays renderer-agnostic, you can drop Figra's `<figra-diagram>` Web Component straight into `QuestionCardStem` or `QuestionCardBody` slots without coupling Studia to any diagram runtime.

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

## License

MIT
