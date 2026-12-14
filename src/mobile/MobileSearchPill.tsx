import type { JSX } from "@solidjs/web";
import { Input, InputClear, InputGroup } from "@ui-sdk/solid/input";
import { Show } from "solid-js";
import { mobileLiquidGlass } from "./MobileGlass";
import { MOBILE_ICON_BUTTON_BASE } from "./MobileGlassIconButton";

function SearchSvg() {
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
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function CloseSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export interface MobileSearchPillProps {
  value: string;
  onValueChange: (next: string) => void;
  placeholder: string;
  ariaLabel: string;
  clearAriaLabel?: string;
  searchIcon?: JSX.Element;
  clearIcon?: JSX.Element;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

/** Floating capsule search bar with Liquid Glass backing and clear button. */
export function MobileSearchPill(props: MobileSearchPillProps) {
  const glassRef = mobileLiquidGlass({ bezelWidth: 16 });
  return (
    <InputGroup
      ref={glassRef}
      class={[
        "st-mobile-glass st-mobile-search-pill flex h-11 items-center gap-2 rounded-full px-3.5",
        props.class,
      ]}
    >
      <Show when={props.searchIcon} fallback={<SearchSvg />}>
        {props.searchIcon}
      </Show>
      <Input
        type="search"
        aria-label={props.ariaLabel}
        value={props.value}
        onValueChange={props.onValueChange}
        placeholder={props.placeholder}
        class="min-w-0 flex-1 px-0! py-1.5! text-base text-ellipsis text-st-foreground placeholder:text-st-subtle-foreground"
      />
      <InputClear
        aria-label={props.clearAriaLabel ?? "Clear search"}
        class={`${MOBILE_ICON_BUTTON_BASE} st-plain-button -mr-2 size-11 disabled:opacity-40`}
      >
        <span class="inline-flex size-5 items-center justify-center rounded-full bg-st-surface-subtle text-st-subtle-foreground">
          <Show when={props.clearIcon} fallback={<CloseSvg />}>
            {props.clearIcon}
          </Show>
        </span>
      </InputClear>
    </InputGroup>
  );
}
