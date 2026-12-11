import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";
import { composeRefs, liquidGlass } from "../../optics";

export type NavigationBarVariant = "frosted" | "glass" | "solid" | "transparent";

export interface NavigationBarProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  title?: JSX.Element;
  subtitle?: JSX.Element;
  leading?: JSX.Element;
  center?: JSX.Element;
  trailing?: JSX.Element;
  largeTitle?: boolean;
  sticky?: boolean;
  variant?: NavigationBarVariant;
  class?: string;
}

export function NavigationBar(props: NavigationBarProps) {
  const glassRef = liquidGlass({
    get enabled() {
      return props.variant === "glass";
    },
    bezelWidth: 16,
    strength: 1.0,
    blur: 1.8,
    dispersion: 0.07,
    radius: 14,
  });
  const rest = omit(
    props,
    "title",
    "subtitle",
    "leading",
    "center",
    "trailing",
    "largeTitle",
    "sticky",
    "variant",
    "class",
    "ref",
  );

  return (
    <header
      {...rest}
      ref={composeRefs(props.ref as ((el: HTMLElement) => void) | undefined, glassRef)}
      data-variant={props.variant ?? "frosted"}
      data-sticky={props.sticky ? "true" : undefined}
      class={[
        "st-navbar",
        {
          "st-glass": props.variant === "glass",
          "st-popover": (props.variant ?? "frosted") === "frosted",
        },
        props.class,
      ]}
    >
      <div class="st-navbar-row">
        <div class="st-navbar-leading">{props.leading}</div>
        <div class="st-navbar-center">
          <Show when={props.center === undefined} fallback={props.center}>
            <Show when={!props.largeTitle && props.title !== undefined}>
              <h2 class="st-navbar-title">{props.title}</h2>
            </Show>
            <Show when={!props.largeTitle && props.subtitle !== undefined}>
              <p class="st-navbar-subtitle">{props.subtitle}</p>
            </Show>
          </Show>
        </div>
        <div class="st-navbar-trailing">{props.trailing}</div>
      </div>

      <Show when={props.largeTitle && props.title !== undefined}>
        <h2 class="st-navbar-large-title">{props.title}</h2>
      </Show>
    </header>
  );
}
