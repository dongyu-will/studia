import type { JSX } from "@solidjs/web";
import { createUniqueId, onSettled, Show } from "solid-js";
import { MobileGlassIconButton } from "./MobileGlassIconButton";

function ArrowLeftSvg() {
  return (
    <svg
      aria-hidden="true"
      class="st-mobile-glass-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export interface MobileSubpageProps {
  title: string;
  backLabel: string;
  onBack: () => void;
  backIcon?: JSX.Element;
  headingAction?: JSX.Element;
  children: JSX.Element;
}

/** Full-height mobile subpage frame with safe-area header, auto-focused title, and back trigger. */
export function MobileSubpage(props: MobileSubpageProps) {
  const titleId = createUniqueId();
  let heading: HTMLHeadingElement | undefined;
  onSettled(() => heading?.focus({ preventScroll: true }));

  return (
    <section
      class="flex h-dvh min-h-0 w-full flex-col overflow-hidden bg-st-background"
      aria-labelledby={titleId}
    >
      <header class="st-mobile-pt-safe mx-auto grid w-full max-w-[560px] shrink-0 grid-cols-[44px_1fr_44px] items-center gap-3 px-4 pb-3">
        <MobileGlassIconButton aria-label={props.backLabel} onClick={() => props.onBack()}>
          <Show when={props.backIcon} fallback={<ArrowLeftSvg />}>
            {props.backIcon}
          </Show>
        </MobileGlassIconButton>
        <h1
          id={titleId}
          ref={heading}
          tabindex="-1"
          class="text-center text-base font-semibold text-st-foreground focus:outline-none"
        >
          {props.title}
        </h1>
        {props.headingAction}
      </header>

      <div class="mx-auto min-h-0 w-full max-w-[560px] flex-1 overflow-y-auto px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
        {props.children}
      </div>
    </section>
  );
}
