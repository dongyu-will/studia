import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";
import { Button, type ButtonProps } from "../components/Button/Button";

export type CalloutTone =
  | "accent"
  | "blue"
  | "orange"
  | "green"
  | "red"
  | "indigo"
  | "teal"
  | "neutral";

export interface CalloutCardProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  "title" | "onClick"
> {
  icon?: JSX.Element;
  tone?: CalloutTone;
  title: string;
  description?: JSX.Element;
  actionLabel?: JSX.Element;
  ariaLabel?: string;
  ariaHasPopup?: JSX.AriaAttributes["aria-haspopup"];
  href?: string;
  target?: string;
  rel?: string;
  disabled?: boolean;
  onClick?: (event: MouseEvent) => void;
  surface?: "card" | "plain";
  class?: string;
  children?: JSX.Element;
}

export function CalloutCard(props: CalloutCardProps) {
  const rest = omit(
    props,
    "icon",
    "tone",
    "title",
    "description",
    "actionLabel",
    "ariaLabel",
    "ariaHasPopup",
    "href",
    "target",
    "rel",
    "disabled",
    "onClick",
    "surface",
    "class",
    "children",
  );

  const surfaceMode = () => props.surface ?? "card";
  const tone = () => props.tone ?? "accent";
  const isButtonMode = () => props.onClick !== undefined;
  const isLinkMode = () => !isButtonMode() && props.href !== undefined && !props.disabled;

  const renderBody = () => (
    <>
      <Show when={props.icon !== undefined}>
        <span class="st-callout-badge" data-tone={tone()} aria-hidden="true">
          {props.icon}
        </span>
      </Show>
      <span class="text-sm font-semibold text-st-foreground">{props.title}</span>
      <Show when={props.description !== undefined}>
        <span class="max-w-xs text-xs leading-relaxed text-st-subtle-foreground @[380px]/st-card:max-w-md">
          {props.description}
        </span>
      </Show>
      <Show when={props.actionLabel !== undefined}>
        <span class="st-callout-action">{props.actionLabel}</span>
      </Show>
      {props.children}
    </>
  );

  return (
    <Show
      when={isButtonMode()}
      fallback={
        <Show
          when={isLinkMode()}
          fallback={
            <section
              {...rest}
              data-slot="callout-card"
              data-surface={surfaceMode()}
              class={[
                "@container/st-card st-callout-card",
                surfaceMode() === "card" ? "st-surface" : "",
                props.class,
              ]}
            >
              {renderBody()}
            </section>
          }
        >
          <a
            {...(rest as JSX.AnchorHTMLAttributes<HTMLAnchorElement>)}
            href={props.href}
            target={props.target}
            rel={props.rel}
            aria-label={props.ariaLabel ?? props["aria-label"]}
            aria-haspopup={props.ariaHasPopup ?? props["aria-haspopup"]}
            data-slot="callout-card"
            data-surface={surfaceMode()}
            data-interactive="true"
            class={[
              "@container/st-card st-plain-button st-callout-card",
              surfaceMode() === "card" ? "st-surface" : "",
              props.class,
            ]}
          >
            {renderBody()}
          </a>
        </Show>
      }
    >
      <Button
        {...(rest as unknown as ButtonProps)}
        unstyled
        type="button"
        disabled={props.disabled}
        aria-label={props.ariaLabel ?? props["aria-label"]}
        aria-haspopup={props.ariaHasPopup ?? props["aria-haspopup"]}
        onClick={(e) => props.onClick?.(e)}
        data-slot="callout-card"
        data-surface={surfaceMode()}
        data-interactive={props.disabled ? undefined : "true"}
        class={[
          "@container/st-card st-plain-button st-callout-card",
          surfaceMode() === "card" ? "st-surface" : "",
          props.class,
        ]}
      >
        {renderBody()}
      </Button>
    </Show>
  );
}
