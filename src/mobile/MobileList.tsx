import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Button } from "../components/Button/Button";

function ChevronRightSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-4 shrink-0 text-st-subtle-foreground"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

/** Mobile drawer heading with pill count badge and optional trailing action. */
export function MobileDrawerHeader(props: {
  titleId?: string;
  title: string;
  count: string | number;
  icon?: JSX.Element;
  action?: JSX.Element;
}) {
  return (
    <div class="flex min-h-11 items-center gap-2 pl-1">
      <h2
        id={props.titleId}
        class="flex min-w-0 items-center gap-2 text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] text-st-foreground"
      >
        {props.icon}
        <span class="truncate">{props.title}</span>
      </h2>
      <span class="mr-auto shrink-0 rounded-full bg-st-surface-subtle px-2 py-0.5 text-xs font-medium text-st-muted tabular-nums">
        {props.count}
      </span>
      {props.action}
    </div>
  );
}

/** Compact inset section label with optional right-aligned metadata. */
export function MobileSectionHeader(props: {
  title: string;
  meta?: JSX.Element | string;
  icon?: JSX.Element;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}) {
  return (
    <div class={["flex items-center justify-between gap-2 px-1", props.class]}>
      <h2 class="flex min-w-0 items-center gap-1.5 text-[13px] font-semibold tracking-[-0.01em] text-st-muted">
        {props.icon}
        <span class="truncate">{props.title}</span>
      </h2>
      <Show when={props.meta !== undefined}>
        <span class="shrink-0 text-xs text-st-subtle-foreground tabular-nums">{props.meta}</span>
      </Show>
    </div>
  );
}

/** Inset grouped card list container with crisp hairline dividers. */
export function MobileListGroup(props: {
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
  children: JSX.Element;
}) {
  return (
    <div
      class={[
        "st-surface divide-y divide-st-separator overflow-hidden rounded-[20px] bg-st-surface",
        props.class,
      ]}
    >
      {props.children}
    </div>
  );
}

export interface MobileListRowProps {
  onClick: () => void;
  leading?: JSX.Element;
  title: JSX.Element | string;
  badge?: JSX.Element;
  subtitle?: JSX.Element | string;
  trailing?: JSX.Element;
  trailingAction?: JSX.Element;
  chevron?: boolean;
  chevronIcon?: JSX.Element;
  current?: boolean;
  disabled?: boolean;
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
}

/** Interactive row inside `MobileListGroup` with 56px min height, optional badge, chevron, and trailing action. */
export function MobileListRow(props: MobileListRowProps) {
  const row = () => (
    <div
      data-mobile-list-row=""
      data-disabled={props.disabled ? "" : undefined}
      class={[
        "st-mobile-list-row flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors",
        props.disabled
          ? "cursor-not-allowed opacity-45"
          : "cursor-pointer active:bg-st-surface-subtle",
        props.class,
      ]}
    >
      <div class="flex min-w-0 flex-1 items-center gap-3">
        <Show when={props.leading}>
          <span class="st-mobile-list-row-slot inline-flex shrink-0 items-center">
            {props.leading}
          </span>
        </Show>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <Button
              unstyled
              variant="ghost"
              type="button"
              disabled={props.disabled}
              aria-current={props.current ? "true" : undefined}
              onClick={() => props.onClick()}
              class="st-plain-button st-mobile-list-row-trigger min-w-0 max-w-full"
            >
              <span class="block truncate text-sm font-medium text-st-foreground">
                {props.title}
              </span>
            </Button>
            <Show when={props.badge}>
              <span class="st-mobile-list-row-slot inline-flex shrink-0 items-center">
                {props.badge}
              </span>
            </Show>
          </div>
          <Show when={props.subtitle}>
            <span class="mt-0.5 flex items-center gap-1.5 truncate text-xs text-st-subtle-foreground">
              {props.subtitle}
            </span>
          </Show>
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-2">
        <Show when={props.trailing}>
          <span class="st-mobile-list-row-slot inline-flex items-center">{props.trailing}</span>
        </Show>
        <Show when={props.chevron !== false}>
          <span class="inline-flex shrink-0 items-center" aria-hidden="true">
            <Show when={props.chevronIcon} fallback={<ChevronRightSvg />}>
              {props.chevronIcon}
            </Show>
          </span>
        </Show>
      </div>
    </div>
  );
  return (
    <Show when={props.trailingAction} fallback={row()}>
      {(action) => (
        <div data-mobile-action-row="" class="flex items-center gap-1 pr-4">
          <div class="min-w-0 flex-1">{row()}</div>
          {action()}
        </div>
      )}
    </Show>
  );
}
