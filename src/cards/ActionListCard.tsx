import type { JSX } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";
import { Button, type ButtonVariant } from "../components/Button/Button";
import { Meter, MeterIndicator, MeterTrack, type MeterTone } from "../components/Meter/Meter";
import type { CardLayout } from "./cardGridSize";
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

export type ActionListLayout = CardLayout;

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
  const layoutMode = () => props.layout ?? "auto";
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

  const renderHeader = (compact = false) => (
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
        <Show when={!compact}>
          <div class="flex shrink-0 items-center gap-2">
            <Show when={props.meta !== undefined}>
              <span class="text-xs font-normal text-st-subtle-foreground tabular-nums">
                {props.meta}
              </span>
            </Show>
            <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
          </div>
        </Show>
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

  const renderRowInner = (item: ActionListItem, interactive: boolean) => (
    <>
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="flex min-w-0 items-center justify-between gap-2">
          <span class="flex min-w-0 items-center gap-2">
            <Show when={item.icon !== undefined}>
              <span class="flex shrink-0 items-center text-st-muted" aria-hidden="true">
                {item.icon}
              </span>
            </Show>
            <span class="truncate text-sm font-medium text-st-foreground">{item.title}</span>
          </span>
          <Show when={item.meta !== undefined}>
            <span class="shrink-0 text-xs text-st-subtle-foreground tabular-nums">{item.meta}</span>
          </Show>
        </span>
        <Show when={item.subtitle !== undefined}>
          <span class="truncate text-xs text-st-muted">{item.subtitle}</span>
        </Show>
        <Show when={item.progress !== undefined}>
          <Meter
            value={computeItemPercent(item.progress ?? 0, item.progressMax)}
            min={0}
            max={100}
            size="sm"
            aria-label={item.title}
          >
            <MeterTrack>
              <MeterIndicator />
            </MeterTrack>
          </Meter>
        </Show>
      </span>
      <Show when={interactive}>
        <ChevronRightSvg />
      </Show>
    </>
  );

  const renderItem = (item: ActionListItem) => (
    <Show
      when={item.href !== undefined && !item.disabled}
      fallback={
        <Show
          when={item.onClick !== undefined}
          fallback={
            <div class="st-home-row" data-static="true">
              {renderRowInner(item, false)}
            </div>
          }
        >
          <Button
            unstyled
            type="button"
            disabled={item.disabled}
            onClick={() => item.onClick?.()}
            class="st-plain-button st-home-row"
          >
            {renderRowInner(item, true)}
          </Button>
        </Show>
      }
    >
      <a href={item.href} onClick={() => item.onClick?.()} class="st-plain-button st-home-row">
        {renderRowInner(item, true)}
      </a>
    </Show>
  );

  const is1x1 = () => layoutMode() === "1x1";
  const is1x2 = () => layoutMode() === "1x2";
  const is2x1 = () => layoutMode() === "2x1";
  const is2x2 = () => layoutMode() === "2x2";

  const gridClass = () => {
    const cols = props.columns ?? "auto";
    if (cols === 2) {
      return "grid grid-cols-2 gap-1.5";
    }
    if (cols === 1) {
      return "flex flex-col gap-1.5";
    }
    if (is2x1()) {
      return "flex flex-col gap-1.5";
    }
    if (is2x2()) {
      return "grid grid-cols-1 gap-1.5 @[440px]/st-card:grid-cols-2";
    }
    return "grid grid-cols-1 gap-1.5 @[520px]/st-card:grid-cols-2";
  };

  return (
    <section
      {...rest}
      data-slot="action-list-card"
      data-surface={surfaceMode()}
      data-layout={layoutMode()}
      class={[
        "@container/st-card st-home-card justify-between gap-3",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <Show
        when={!is1x1()}
        fallback={
          <div class="flex min-h-0 flex-1 flex-col justify-between gap-2">
            {renderHeader(true)}
            <div class="flex min-h-0 flex-1 flex-col justify-center gap-1.5">
              <Show
                when={props.metric !== undefined}
                fallback={
                  <Show
                    when={
                      props.heading !== undefined ||
                      props.progress !== undefined ||
                      hasCta() ||
                      visibleItems().length === 0
                    }
                    fallback={
                      <div class="flex min-w-0 flex-col gap-1">{renderItem(visibleItems()[0])}</div>
                    }
                  >
                    <>
                      <Show when={props.heading !== undefined}>
                        <div class="flex min-w-0 items-center gap-1.5">
                          <Show when={props.headingIcon !== undefined}>
                            <span class="flex shrink-0 items-center" aria-hidden="true">
                              {props.headingIcon}
                            </span>
                          </Show>
                          <span class="truncate text-sm font-semibold text-st-foreground">
                            {props.heading}
                          </span>
                        </div>
                      </Show>
                      <Show when={props.progress !== undefined}>
                        <Meter
                          value={progressPercent()}
                          min={0}
                          max={100}
                          size="sm"
                          tone={props.progress?.tone ?? "accent"}
                          aria-label={props.progress?.ariaLabel ?? "Progress"}
                        >
                          <MeterTrack>
                            <MeterIndicator />
                          </MeterTrack>
                        </Meter>
                      </Show>
                    </>
                  </Show>
                }
              >
                <div class="flex items-baseline gap-1.5">
                  <span class="text-[32px] leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums">
                    {props.metric?.value}
                  </span>
                  <Show when={props.metric?.label !== undefined}>
                    <span class="truncate text-xs font-medium text-st-muted">
                      {props.metric?.label}
                    </span>
                  </Show>
                </div>
              </Show>
            </div>
            <Show when={hasCta()}>{renderCta({ size: "sm", fullWidth: true })}</Show>
          </div>
        }
      >
        <Show
          when={!is1x2()}
          fallback={
            <div class="flex min-h-0 flex-1 flex-wrap items-center justify-between gap-3 @[440px]/st-card:flex-nowrap">
              <div class="flex min-w-0 flex-1 flex-col gap-1.5">
                {renderHeader()}
                <Show when={props.heading !== undefined}>
                  <div class="flex min-w-0 items-center gap-2">
                    <Show when={props.headingIcon !== undefined}>
                      <span class="flex shrink-0 items-center" aria-hidden="true">
                        {props.headingIcon}
                      </span>
                    </Show>
                    <span class="truncate text-[15px] font-semibold text-st-foreground">
                      {props.heading}
                    </span>
                  </div>
                </Show>
                <Show when={props.progress !== undefined}>
                  <Meter
                    value={progressPercent()}
                    min={0}
                    max={100}
                    size="sm"
                    tone={props.progress?.tone ?? "accent"}
                    aria-label={props.progress?.ariaLabel ?? "Progress"}
                  >
                    <MeterTrack>
                      <MeterIndicator />
                    </MeterTrack>
                  </Meter>
                </Show>
                <Show when={props.metric !== undefined}>
                  <div class="flex items-baseline gap-1.5">
                    <span class="text-[32px] leading-none font-semibold tracking-[-0.03em] text-st-foreground tabular-nums">
                      {props.metric?.value}
                    </span>
                    <Show when={props.metric?.label !== undefined}>
                      <span class="truncate text-xs font-medium text-st-muted">
                        {props.metric?.label}
                      </span>
                    </Show>
                  </div>
                </Show>
              </div>

              <Show when={visibleItems().length > 0}>
                <div class="min-w-0 basis-full @[440px]/st-card:basis-0 @[440px]/st-card:flex-1">
                  {renderItem(visibleItems()[0])}
                </div>
              </Show>

              <Show when={hasCta()}>{renderCta()}</Show>
            </div>
          }
        >
          <div class="flex min-h-0 flex-1 flex-col gap-2.5">
            {renderHeader()}

            <Show when={hasHeroSubject()}>
              <div class="flex shrink-0 flex-col gap-1.5">
                <Show when={props.heading !== undefined}>
                  <div class="flex min-w-0 items-center gap-2">
                    <Show when={props.headingIcon !== undefined}>
                      <span class="flex shrink-0 items-center" aria-hidden="true">
                        {props.headingIcon}
                      </span>
                    </Show>
                    <h3 class="truncate text-base font-semibold tracking-[-0.015em] text-st-foreground">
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
                <span class="text-[36px] leading-[1.05] font-semibold tracking-[-0.03em] text-st-foreground tabular-nums">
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
                  <For each={visibleItems()}>{(item) => renderItem(item)}</For>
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
        </Show>
      </Show>
    </section>
  );
}
