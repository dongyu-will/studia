import type { JSX } from "@solidjs/web";
import { createUniqueId, onSettled, Show } from "solid-js";
import { MobileGlassSurface } from "./MobileGlass";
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
      class="relative flex min-h-full w-full flex-1 flex-col bg-st-background"
      aria-labelledby={titleId}
    >
      <header class="st-mobile-top-float st-mobile-subpage-header pointer-events-none sticky top-0 z-30 mx-auto grid w-full max-w-[560px] shrink-0 grid-cols-[minmax(44px,1fr)_minmax(0,auto)_minmax(44px,1fr)] items-center gap-2 px-4 pb-3 print:hidden">
        <div class="flex items-center justify-self-start">
          <MobileGlassIconButton aria-label={props.backLabel} onClick={() => props.onBack()}>
            <Show when={props.backIcon} fallback={<ArrowLeftSvg />}>
              {props.backIcon}
            </Show>
          </MobileGlassIconButton>
        </div>
        <MobileGlassSurface
          bezelWidth={15}
          class="pointer-events-auto inline-flex h-11 max-w-full min-w-0 items-center justify-center justify-self-center rounded-full px-4"
        >
          <h1
            id={titleId}
            ref={heading}
            tabindex="-1"
            class="truncate text-sm font-semibold tracking-[-0.01em] text-st-foreground focus:outline-none"
          >
            {props.title}
          </h1>
        </MobileGlassSurface>
        <div class="flex items-center justify-self-end *:pointer-events-auto">
          {props.headingAction}
        </div>
      </header>

      <div class="mx-auto w-full max-w-[560px] flex-1 px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
        {props.children}
      </div>
    </section>
  );
}
