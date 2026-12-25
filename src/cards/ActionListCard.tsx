import type { JSX } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";
import { Button, type ButtonVariant } from "../components/Button/Button";
import { Meter, MeterIndicator, MeterTrack, type MeterTone } from "../components/Meter/Meter";
import { computeItemPercent } from "./ProgressBreakdownCard";

export interface ActionListProgress {
  value: number;
  max?: number;
  ariaLabel?: string;
  tone?: MeterTone;
}

export interface ActionListMetric {
  value: string | number;
  label?: string;
}

export interface ActionListItem {
  id: string;
  title: string;
  subtitle?: string;
  meta?: string;
  icon?: JSX.Element;
  progress?: number;
  progressMax?: number;
  disabled?: boolean;
  href?: string;
  onClick?: () => void;
}

export const ACTION_LIST_LAYOUTS = ["2x1", "3x1", "4x1", "2x2", "3x2", "4x2"] as const;
export type ActionListLayout = (typeof ACTION_LIST_LAYOUTS)[number] | (`${number}x${number}` & {});

/**
 * Parses an `RxC` layout token (e.g. `"2x1"`, `"3x1"`, `"4x2"`) into positive integer row/column spans.
 * Returns `undefined` when the string is not a valid `RxC` tuple.
 */
export function parseActionListLayout(
  layout: string | undefined,
): { rows: number; cols: number } | undefined {
  if (!layout) return undefined;
  const match = /^([1-9]\d*)x([1-9]\d*)$/.exec(layout.trim());
  if (!match) return undefined;
  const rows = Number(match[1]);
  const cols = Number(match[2]);
  if (!Number.isSafeInteger(rows) || !Number.isSafeInteger(cols)) return undefined;
  return { rows, cols };
}

export interface ActionListCardProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  title?: JSX.Element;
  icon?: JSX.Element;
  meta?: JSX.Element;
  headerAction?: JSX.Element;
  heading?: JSX.Element;
  headingIcon?: JSX.Element;
  subtitle?: JSX.Element;
  progress?: ActionListProgress;
  metric?: ActionListMetric;
  items?: readonly ActionListItem[];
  maxItems?: number;
  columns?: 1 | 2 | "auto";
  empty?: JSX.Element;
  emptyText?: string;
  actionLabel?: JSX.Element;
  actionAriaLabel?: string;
  actionVariant?: ButtonVariant;
  actionDisabled?: boolean;
  onAction?: () => void;
  footer?: JSX.Element;
  layout?: ActionListLayout;
  surface?: "card" | "plain";
  class?: string;
}

/**
 * Slices an optional list of action items up to `maxItems` safely.
 */
export function sliceActionListItems<T>(
  items: readonly T[] | undefined,
  maxItems?: number,
): readonly T[] {
  if (!items || items.length === 0) return [];
  if (maxItems === undefined || !Number.isFinite(maxItems)) return items;
  return items.slice(0, Math.max(0, Math.floor(maxItems)));
}

function ChevronRightSvg() {
  return (
    <svg
      aria-hidden="true"
      class="st-home-row-caret size-4"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M6 3.5L10.5 8L6 12.5" />
    </svg>
  );
}

function ActionListRow(props: { item: ActionListItem }) {
  const isLink = () => props.item.href !== undefined && !props.item.disabled;
  const isButton = () => !isLink() && props.item.onClick !== undefined;
  const isInteractive = () => isLink() || isButton();

  const titleInner = () => (
    <>
      <Show when={props.item.icon !== undefined}>
        <span class="flex shrink-0 items-center text-st-muted" aria-hidden="true">
          {props.item.icon}
        </span>
      </Show>
      <span class="truncate text-sm font-medium text-st-foreground">{props.item.title}</span>
    </>
  );

  return (
    <div
      class="st-home-row"
      data-static={!isInteractive() ? "true" : undefined}
      data-disabled={props.item.disabled ? "" : undefined}
    >
      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
        <div class="flex min-w-0 items-center justify-between gap-2">
          <Show
            when={isLink()}
            fallback={
              <Show
                when={isButton()}
                fallback={<span class="flex min-w-0 items-center gap-2">{titleInner()}</span>}
              >
                <Button
                  unstyled
                  type="button"
                  disabled={props.item.disabled}
                  onClick={() => props.item.onClick?.()}
                  class="st-plain-button st-home-row-trigger min-w-0 gap-2"
                >
                  {titleInner()}
                </Button>
              </Show>
            }
          >
            <a
              href={props.item.href}
              onClick={() => props.item.onClick?.()}
              class="st-plain-button st-home-row-trigger min-w-0 gap-2"
            >
              {titleInner()}
            </a>
          </Show>
          <Show when={props.item.meta !== undefined}>
            <span class="shrink-0 text-xs text-st-subtle-foreground tabular-nums">
              {props.item.meta}
            </span>
          </Show>
        </div>
        <Show when={props.item.subtitle !== undefined}>
          <span class="truncate text-xs text-st-muted">{props.item.subtitle}</span>
        </Show>
        <Show when={props.item.progress !== undefined}>
          <Meter
            value={computeItemPercent(props.item.progress ?? 0, props.item.progressMax)}
            min={0}
            max={100}
            size="sm"
            aria-label={props.item.title}
            class={isInteractive() ? "st-home-row-meter" : undefined}
          >
            <MeterTrack>
              <MeterIndicator />
            </MeterTrack>
          </Meter>
        </Show>
      </div>
      <Show when={isInteractive()}>
        <ChevronRightSvg />
      </Show>
    </div>
  );
}

export function ActionListCard(props: ActionListCardProps) {
  const rest = omit(
    props,
    "title",
    "icon",
    "meta",
    "headerAction",
    "heading",
    "headingIcon",
    "subtitle",
    "progress",
    "metric",
    "items",
    "maxItems",
    "columns",
    "empty",
    "emptyText",
    "actionLabel",
    "actionAriaLabel",
    "actionVariant",
    "actionDisabled",
    "onAction",
    "footer",
    "layout",
    "surface",
    "class",
  );

  const surfaceMode = () => props.surface ?? "card";
  const layoutMode = (): ActionListLayout => props.layout ?? "2x2";
  const visibleItems = createMemo(() => sliceActionListItems(props.items, props.maxItems));
  const hasHeader = () =>
    props.title !== undefined || props.meta !== undefined || props.headerAction !== undefined;
  const hasHeroSubject = () =>
    props.heading !== undefined || props.subtitle !== undefined || props.progress !== undefined;
  const hasItemsProp = () => props.items !== undefined;
  const hasCta = () => props.actionLabel !== undefined && props.onAction !== undefined;

  const progressPercent = createMemo(() => {
    const p = props.progress;
    if (!p) return 0;
    return computeItemPercent(p.value, p.max);
  });

  const renderHeader = () => (
    <Show when={hasHeader()}>
      <div class="flex shrink-0 items-center justify-between gap-2">
        <Show when={props.title !== undefined} fallback={<span />}>
          <span class="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
            <Show when={props.icon !== undefined}>
              <span class="flex shrink-0 items-center text-st-accent-text" aria-hidden="true">
                {props.icon}
              </span>
            </Show>
            <span class="truncate">{props.title}</span>
          </span>
        </Show>
        <div class="flex shrink-0 items-center gap-2">
          <Show when={props.meta !== undefined}>
            <span class="text-xs font-normal text-st-subtle-foreground tabular-nums">
              {props.meta}
            </span>
          </Show>
          <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
        </div>
      </div>
    </Show>
  );

  const renderCta = (options?: { size?: "sm" | "md"; fullWidth?: boolean }) => (
    <Show when={hasCta()}>
      <Button
        variant={props.actionVariant ?? "primary"}
        size={options?.size ?? "md"}
        disabled={props.actionDisabled}
        aria-label={props.actionAriaLabel}
        onClick={() => props.onAction?.()}
        class={["st-action-list-cta", options?.fullWidth ? "w-full" : ""]}
      >
        {props.actionLabel}
      </Button>
    </Show>
  );

  const gridClass = () => {
    const cols = props.columns ?? "auto";
    if (cols === 2) {
      return "grid content-start auto-rows-max grid-cols-2 gap-1.5";
    }
    if (cols === 1) {
      return "flex flex-col gap-1.5";
    }
    if (parseActionListLayout(layoutMode())?.cols === 1) {
      return "flex flex-col gap-1.5";
    }
    return "grid content-start auto-rows-max grid-cols-1 gap-1.5 @[440px]/st-card:grid-cols-2 @[720px]/st-card:grid-cols-3";
  };

  return (
    <section
      {...rest}
      data-slot="action-list-card"
      data-surface={surfaceMode()}
      data-layout={layoutMode()}
      class={[
        "@container/st-card st-home-card justify-between gap-1.5",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <div class="flex min-h-0 flex-1 flex-col gap-1.5">
        {renderHeader()}

        <Show when={hasHeroSubject()}>
          <div class="flex shrink-0 flex-col gap-1">
            <Show when={props.heading !== undefined}>
              <div class="flex min-w-0 items-center gap-2">
                <Show when={props.headingIcon !== undefined}>
                  <span class="flex shrink-0 items-center" aria-hidden="true">
                    {props.headingIcon}
                  </span>
                </Show>
                <h3 class="truncate text-sm font-semibold tracking-[-0.015em] text-st-foreground @[300px]/st-card:text-base">
                  {props.heading}
                </h3>
              </div>
            </Show>
            <Show when={props.subtitle !== undefined}>
              <p class="truncate text-xs text-st-muted">{props.subtitle}</p>
            </Show>
            <Show when={props.progress !== undefined}>
              <Meter
                value={progressPercent()}
                min={0}
                max={100}
                size="sm"
                tone={props.progress?.tone ?? "accent"}
                aria-label={props.progress?.ariaLabel ?? "Progress"}
                lang={props.progress?.ariaLabel === undefined ? "en" : undefined}
              >
                <MeterTrack>
                  <MeterIndicator />
                </MeterTrack>
              </Meter>
            </Show>
          </div>
        </Show>

        <Show when={props.metric !== undefined}>
          <div class="flex shrink-0 items-baseline gap-1.5">
            <span class="text-[24px] leading-[1.05] font-semibold tracking-[-0.03em] text-st-foreground tabular-nums @[260px]/st-card:text-[30px] @[420px]/st-card:text-[34px]">
              {props.metric?.value}
            </span>
            <Show when={props.metric?.label !== undefined}>
              <span class="text-sm font-medium text-st-muted">{props.metric?.label}</span>
            </Show>
          </div>
        </Show>

        <Show when={hasItemsProp()}>
          <Show
            when={visibleItems().length > 0}
            fallback={
              <Show
                when={props.empty !== undefined}
                fallback={
                  <Show when={props.emptyText !== undefined}>
                    <div class="flex min-h-16 flex-1 items-center justify-center rounded-[10px] bg-st-surface-subtle/60 px-4 py-3 text-center text-xs text-st-subtle-foreground">
                      {props.emptyText}
                    </div>
                  </Show>
                }
              >
                {props.empty}
              </Show>
            }
          >
            <div class={["min-h-0 flex-1 overflow-y-auto", gridClass()]}>
              <For each={visibleItems()} keyed={(item) => item.id}>
                {(item) => <ActionListRow item={item()} />}
              </For>
            </div>
          </Show>
        </Show>
      </div>

      <Show when={props.footer !== undefined || hasCta()}>
        <div class="flex shrink-0 items-center justify-end gap-2">
          {props.footer}
          {renderCta()}
        </div>
      </Show>
    </section>
  );
}
