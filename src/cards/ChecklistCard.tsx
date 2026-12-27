import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, omit, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { Meter, MeterIndicator, MeterTrack, type MeterTone } from "../components/Meter/Meter";
import { isCardInteractiveTarget } from "./CardSettingsDialog";

export const CHECKLIST_SIZES = ["tall", "large"] as const;
export type ChecklistCardSize = (typeof CHECKLIST_SIZES)[number];

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  meta?: string;
  disabled?: boolean;
}

export interface ChecklistStats {
  completed: number;
  total: number;
  percent: number;
}

export interface ChecklistCardProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  title: JSX.Element;
  icon?: JSX.Element;
  summary?: JSX.Element;
  headerAction?: JSX.Element;
  onCardClick?: () => void;
  cardClickAriaLabel?: string;
  items: readonly ChecklistItem[];
  onToggleItem?: (id: string, checked: boolean) => void;
  onAddItem?: (label: string) => void;
  addPlaceholder?: string;
  addButtonLabel?: JSX.Element;
  addInputAriaLabel?: string;
  columns?: 1 | 2 | "auto";
  showProgress?: boolean;
  progressTone?: MeterTone;
  progressAriaLabel?: string;
  empty?: JSX.Element;
  emptyText?: string;
  footer?: JSX.Element;
  size?: ChecklistCardSize;
  surface?: "card" | "plain";
  class?: string;
}

/**
 * Computes completed count, total count, and rounded completion percentage for checklist items.
 */
export function computeChecklistStats(items: readonly ChecklistItem[]): ChecklistStats {
  const total = items.length;
  if (total === 0) {
    return { completed: 0, total: 0, percent: 0 };
  }
  let completed = 0;
  for (const item of items) {
    if (item.checked) completed += 1;
  }
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

function CheckMarkSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3 shrink-0"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </svg>
  );
}

export function ChecklistCard(props: ChecklistCardProps) {
  const rest = omit(
    props,
    "title",
    "icon",
    "summary",
    "headerAction",
    "onCardClick",
    "cardClickAriaLabel",
    "items",
    "onToggleItem",
    "onAddItem",
    "addPlaceholder",
    "addButtonLabel",
    "addInputAriaLabel",
    "columns",
    "showProgress",
    "progressTone",
    "progressAriaLabel",
    "empty",
    "emptyText",
    "footer",
    "size",
    "surface",
    "class",
  );

  const [draft, setDraft] = createSignal("");
  const [addedAnnouncement, setAddedAnnouncement] = createSignal("");
  const surfaceMode = () => props.surface ?? "card";
  const stats = createMemo(() => computeChecklistStats(props.items));
  const showProgress = () => props.showProgress !== false && stats().total > 0;
  const allCompleted = () => stats().total > 0 && stats().completed === stats().total;

  const gridClass = () => {
    const cols = props.columns ?? "auto";
    if (cols === 2) return "grid content-start auto-rows-max grid-cols-2 gap-1.5";
    if (cols === 1) return "flex flex-col gap-1.5";
    if (props.size === "tall") return "flex flex-col gap-1.5";
    return "grid content-start auto-rows-max grid-cols-1 gap-1.5 @[440px]/st-card:grid-cols-2 @[720px]/st-card:grid-cols-3";
  };

  function handleAddSubmit(event: SubmitEvent) {
    event.preventDefault();
    const trimmed = draft().trim();
    if (!trimmed) return;
    props.onAddItem?.(trimmed);
    setAddedAnnouncement(`Added ${trimmed}`);
    setDraft("");
  }

  const isInteractive = () => props.onCardClick !== undefined;

  function handleCardClick(event: MouseEvent & { currentTarget: HTMLElement; target: Element }) {
    if (typeof rest.onClick === "function") {
      rest.onClick(event);
    }
    if (!props.onCardClick || event.defaultPrevented) return;
    if (isCardInteractiveTarget(event.target, event.currentTarget)) return;
    props.onCardClick();
  }

  const titleInner = () => (
    <>
      <Show when={props.icon !== undefined}>
        <span class="flex shrink-0 items-center text-st-accent-text" aria-hidden="true">
          {props.icon}
        </span>
      </Show>
      <span class="truncate">{props.title}</span>
    </>
  );

  return (
    <section
      {...rest}
      data-slot="checklist-card"
      data-surface={surfaceMode()}
      data-size={props.size}
      data-completed={allCompleted() ? "true" : undefined}
      data-interactive={isInteractive() ? "true" : undefined}
      onClick={handleCardClick}
      class={[
        "@container/st-card st-home-card justify-between gap-1.5",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <div class="flex min-h-0 flex-1 flex-col gap-1.5">
        <div class="flex shrink-0 items-center justify-between gap-2">
          <Show
            when={isInteractive()}
            fallback={
              <span class="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
                {titleInner()}
              </span>
            }
          >
            <button
              type="button"
              aria-label={
                props.cardClickAriaLabel ??
                (typeof props.title === "string" ? props.title : "Card settings")
              }
              onClick={() => props.onCardClick?.()}
              class="st-card-click-trigger text-sm font-semibold text-st-foreground"
            >
              {titleInner()}
            </button>
          </Show>
          <div class="flex shrink-0 items-center gap-1.5">
            <span
              role="status"
              aria-live="polite"
              aria-atomic="true"
              class="shrink-0 text-xs font-normal text-st-subtle-foreground tabular-nums"
            >
              <Show
                when={props.summary !== undefined}
                fallback={`${stats().completed}/${stats().total}`}
              >
                {props.summary}
              </Show>
            </span>
            <Show when={props.headerAction !== undefined}>{props.headerAction}</Show>
          </div>
        </div>

        <Show when={showProgress()}>
          <Meter
            value={stats().percent}
            min={0}
            max={100}
            size="sm"
            tone={props.progressTone ?? (allCompleted() ? "success" : "accent")}
            aria-label={
              props.progressAriaLabel ??
              (typeof props.title === "string" ? `${props.title} progress` : "Checklist progress")
            }
          >
            <MeterTrack>
              <MeterIndicator />
            </MeterTrack>
          </Meter>
        </Show>

        <Show
          when={props.items.length > 0}
          fallback={
            <Show
              when={props.empty !== undefined}
              fallback={
                <div
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                  lang={props.emptyText === undefined ? "en" : undefined}
                  class="flex min-h-16 flex-1 items-center justify-center rounded-[10px] bg-st-surface-subtle/60 px-4 py-3 text-center text-xs text-st-subtle-foreground"
                >
                  {props.emptyText ?? "No items"}
                </div>
              }
            >
              {props.empty}
            </Show>
          }
        >
          <div role="group" class={["min-h-0 flex-1 overflow-y-auto", gridClass()]}>
            <For each={props.items} keyed={(item) => item.id}>
              {(item) => (
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item().checked ? "true" : "false"}
                  disabled={item().disabled}
                  data-checked={item().checked ? "true" : undefined}
                  onClick={() => {
                    if (!item().disabled) {
                      props.onToggleItem?.(item().id, !item().checked);
                    }
                  }}
                  class="st-plain-button st-checklist-row"
                >
                  <span class="st-checklist-box" data-checked={item().checked ? "true" : undefined}>
                    <Show when={item().checked}>
                      <CheckMarkSvg />
                    </Show>
                  </span>
                  <span class="st-checklist-label truncate text-sm font-medium">
                    {item().label}
                  </span>
                  <Show when={item().meta !== undefined}>
                    <span class="ml-auto shrink-0 text-xs text-st-subtle-foreground tabular-nums">
                      {item().meta}
                    </span>
                  </Show>
                </button>
              )}
            </For>
          </div>
        </Show>
      </div>

      <Show when={props.onAddItem !== undefined}>
        <form onSubmit={handleAddSubmit} class="flex shrink-0 items-center gap-1.5">
          <input
            type="text"
            value={draft()}
            onInput={(event) => setDraft(event.currentTarget.value)}
            placeholder={props.addPlaceholder ?? "Add item…"}
            aria-label={props.addInputAriaLabel ?? props.addPlaceholder ?? "Add checklist item"}
            lang={
              props.addPlaceholder === undefined || props.addInputAriaLabel === undefined
                ? "en"
                : undefined
            }
            class="st-checklist-add-input"
          />
          <Button
            type="submit"
            variant="secondary"
            size="xs"
            lang={props.addButtonLabel === undefined ? "en" : undefined}
            disabled={draft().trim().length === 0}
            class="shrink-0"
          >
            {props.addButtonLabel ?? "Add"}
          </Button>
        </form>
      </Show>

      <Show when={props.footer !== undefined}>
        <div class="flex shrink-0 items-center justify-end gap-2">{props.footer}</div>
      </Show>
      <span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {addedAnnouncement()}
      </span>
    </section>
  );
}
