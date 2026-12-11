# Studia

An open-source, Apple-inspired adaptive learning & study UI system for **SolidJS 2 + `@ui-sdk/solid` + Tailwind CSS 4**, crafted around **Calm Study Craft** (**One API. Desktop Study Workbench × Mobile Companion.**).

Live Playground: https://dongyu-will.github.io/studia/

## Architecture

- **Core Primitives (`studia-ui`)**: 50 unified adaptive primitives (`StudiaProvider`, `Button`, `Input`, `Textarea`, `Field`, `NumberInput`, `PasswordInput`, `Switch`, `Slider`, `SegmentedControl`, `Select`, `Combobox`, `Command`, `FileInput`, `Calendar`, `DatePicker`, `Checkbox`, `Radio`, `Toggle`, `Tabs`, `Accordion`, `Collapsible`, `Popover`, `HoverCard`, `Dialog`, `AlertDialog`, `Menu`, `Sheet`, `Tooltip`, `Toast`, `Avatar`, `Badge`, `Progress`, `Meter`, `Separator`, `List`, `Card`, `Pagination`, `ScrollArea`, `Resizable`, `Timeline`, `Tree`, `StatusDot`, `EmptyState`, `CopyButton`, `Kbd`, `Skeleton`, `Sidebar`, `TabBar`, `Toolbar`, `NavigationBar`) — one public API across desktop and mobile.
- **Study & Practice Suite (`studia-ui/study`, S0)**: Domain-agnostic study interaction primitives built on Studia tokens and UI SDK behaviors:
  - `QuestionCard` (`Header`, `Meta`, `Actions`, `Stem`, `Body`, `Footer`) — solid high-contrast reading surface accepting arbitrary text, Markdown, math, or custom figures.
  - `OptionList` & `OptionItem` — single/multiple choice & recall support with dual-channel (icon + tint) `default` / `selected` / `correct` / `incorrect` / `missed` states and keyboard shortcut hints on desktop.
  - `ExplanationPanel` (`Trigger`, `Content`, `Section`) — accessible disclosure built on `@ui-sdk/solid/collapsible`.
  - `ReviewBar` — two-step practice bar (`Reveal` → configurable mastery/FSRS rating pills), adapting between a desktop keyboard bar and a single-row floating mobile glass capsule.
- **Calm Study Craft & Materials (`src/styles`)**: Scoped `--st-*` CSS variables (`data-platform`, `data-theme`, `data-material`, `data-accent`, `data-optics`) with Tailwind v4 `@theme inline` utilities, switchable `glass` / `classic` / `expressive` / `solid` floating chrome, and strict solid high-contrast reading surfaces.
- **Progressive Optics (`src/optics`)**: Zero-dependency SVG `feDisplacementMap` refraction + damped spring physics for floating navigation, review capsules, and tactile switches/sliders, gracefully degrading when unsupported or disabled.

## Quick Start (Solid 2.0 + Tailwind v4)

Import `@ui-sdk/core/layer.css` and `studia-ui/styles.css` in your stylesheet, and point Tailwind v4 `@source` at `studia-ui/src`:

```css
@import "@ui-sdk/core/layer.css";
@import "tailwindcss";
@source "../node_modules/studia-ui/src";
@import "studia-ui/styles.css";
```

Wrap your app in `StudiaProvider` and compose core + study primitives:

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
  ExplanationPanel,
  ExplanationTrigger,
  ExplanationContent,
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
          <ExplanationPanel open={revealed()} onOpenChange={setRevealed}>
            <ExplanationTrigger title="Solution" />
            <ExplanationContent>Integration by parts gives [x·eˣ - eˣ]₀¹ = 1.</ExplanationContent>
          </ExplanationPanel>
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

## Development

```bash
pnpm install
pnpm dev       # Start Study Workbench & component playground on http://localhost:4173
pnpm check     # Typecheck, oxlint (Solid 2.0), token check, format check, unit tests, and build
```

## License

MIT
