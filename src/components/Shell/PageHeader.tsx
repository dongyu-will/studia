import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { TruncatedTextTooltip } from "../Tooltip/Tooltip";

export interface PageHeaderProps {
  title?: string;
  chapter?: string;
  subtitle?: string;
  leading?: JSX.Element;
  center?: JSX.Element;
  actions?: JSX.Element;
  overlay?: boolean;
  /** CSS class for the frosted backdrop layer behind overlay headers. Defaults to `"st-header-frost"`. */
  frostClass?: string;
  /** Optional CSS custom property name for scrollbar gutter compensation (e.g. `"--list-scrollbar-width"`). */
  scrollbarWidthVar?: string;
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
}

/** Sticky / overlay stage header with truncated title tooltips, container-query metadata, and frosted scroll edge. */
export function PageHeader(props: PageHeaderProps) {
  const hasTitle = () => Boolean(props.title?.trim());
  const hasMeta = () => hasTitle() || Boolean((props.chapter || props.subtitle) && !props.center);

  return (
    <header
      data-overlay-header={props.overlay ? "true" : undefined}
      style={{
        "padding-inline-end": `var(${props.scrollbarWidthVar ?? "--st-scrollbar-width"}, 0px)`,
      }}
      class={[
        "z-20 w-full shrink-0 pt-5 pb-2.5",
        props.overlay
          ? "sticky top-0 md:absolute md:inset-x-0 md:top-0"
          : "sticky top-0 bg-st-background",
        props.class,
      ]}
    >
      <Show when={props.overlay}>
        <div
          aria-hidden="true"
          class={[
            props.frostClass ?? "st-header-frost",
            "pointer-events-none absolute inset-x-0 top-0 -bottom-4 -z-10",
          ]}
        />
      </Show>
      <div class="w-full px-5 sm:px-7">
        <div
          data-page-header-bar=""
          class="@container/header relative flex h-10 w-full items-center justify-between gap-3"
        >
          <div class="flex min-w-0 flex-1 items-center gap-2.5">
            <Show when={props.leading}>{props.leading}</Show>
            <Show when={hasMeta()}>
              <div class="flex min-w-0 items-baseline gap-2.5">
                <Show when={hasTitle()}>
                  <TruncatedTextTooltip
                    as="h1"
                    label={props.title ?? ""}
                    side="bottom"
                    class="min-w-0 truncate text-xl leading-[1.1] font-semibold tracking-[-0.02em] text-st-foreground"
                  />
                </Show>
                <Show when={props.chapter && !props.center}>
                  <Show when={hasTitle()}>
                    <span
                      class="hidden shrink-0 text-xs text-st-subtle-foreground/60 sm:inline"
                      aria-hidden="true"
                    >
                      /
                    </span>
                  </Show>
                  <TruncatedTextTooltip
                    as="span"
                    label={props.chapter ?? ""}
                    side="bottom"
                    class="hidden min-w-0 truncate text-xs font-medium text-st-muted sm:inline"
                  />
                </Show>
                <Show when={props.subtitle && !props.center}>
                  <p class="page-header-secondary hidden max-w-[24cqw] truncate text-xs text-st-subtle-foreground tabular-nums md:block">
                    {props.subtitle}
                  </p>
                </Show>
              </div>
            </Show>
            <Show when={props.center}>
              <div class="flex min-w-0 flex-1 items-center">{props.center}</div>
            </Show>
          </div>

          <Show when={props.actions}>
            <div class="flex shrink-0 items-center gap-2">{props.actions}</div>
          </Show>
        </div>
      </div>
    </header>
  );
}
