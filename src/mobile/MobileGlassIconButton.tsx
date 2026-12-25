import type { JSX } from "@solidjs/web";
import { MenuTrigger } from "@ui-sdk/solid/menu";
import { type ComponentProps, omit, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { mobileLiquidGlass } from "./MobileGlass";

const HEADER_BEZEL = 14;

export const MOBILE_ICON_BUTTON_BASE =
  "inline-flex! shrink-0 cursor-pointer items-center! justify-center! rounded-full! p-0! disabled:cursor-not-allowed";

const GLASS_CLASS = `${MOBILE_ICON_BUTTON_BASE} pointer-events-auto st-focus-ring`;

function SpinnerSvg() {
  return (
    <svg
      aria-hidden="true"
      class="st-mobile-glass-icon motion-safe:animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

export type MobileGlassIconButtonProps = Pick<
  ComponentProps<typeof Button>,
  "disabled" | "onClick" | "aria-expanded" | "aria-haspopup"
> & {
  "aria-label": string;
  size?: "md" | "lg";
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
  children: JSX.Element;
};

/** Circular floating Liquid Glass icon button sized for 44px+ mobile touch targets. */
export function MobileGlassIconButton(props: MobileGlassIconButtonProps) {
  const rest = omit(props, "size", "class", "children");
  const glassRef = mobileLiquidGlass({
    get bezelWidth() {
      return props.size === "lg" ? 16 : HEADER_BEZEL;
    },
    interactive: true,
  });
  return (
    <Button
      unstyled
      {...rest}
      ref={glassRef}
      shape="capsule"
      variant="glass"
      type="button"
      class={[
        "st-mobile-glass st-mobile-glass-interactive st-plain-button",
        GLASS_CLASS,
        "text-st-foreground!",
        props.size === "lg" ? "size-12" : "size-11",
        props.class,
      ]}
    >
      {props.children}
    </Button>
  );
}

export interface MobileGlassMenuTriggerProps {
  "aria-label": string;
  icon: JSX.Element;
  loadingIcon?: JSX.Element;
  active?: boolean;
  busy?: boolean;
  keepVisible?: boolean;
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
}

/** Liquid Glass MenuTrigger designed to pair with `.st-trigger-menu` morphing menus. */
export function MobileGlassMenuTrigger(props: MobileGlassMenuTriggerProps) {
  const glassRef = mobileLiquidGlass({ bezelWidth: HEADER_BEZEL, interactive: true });
  return (
    <MenuTrigger
      ref={glassRef}
      aria-label={props["aria-label"]}
      aria-busy={props.busy ? "true" : undefined}
      disabled={props.busy}
      class={[
        GLASS_CLASS,
        "st-mobile-glass st-mobile-glass-interactive size-11",
        props.keepVisible && "opacity-100!",
        props.active ? "text-st-accent-text!" : "text-st-foreground!",
        props.class,
      ]}
    >
      <Show when={props.busy} fallback={props.icon}>
        <Show when={props.loadingIcon} fallback={<SpinnerSvg />}>
          {props.loadingIcon}
        </Show>
      </Show>
    </MenuTrigger>
  );
}
