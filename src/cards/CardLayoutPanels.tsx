import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { HintTooltip, nonButtonTooltipProps } from "../components/Tooltip/Tooltip";
import { TransferBoardItem, TransferBoardList } from "../components/TransferBoard/TransferBoard";
import {
  CARD_SLOT_IDS,
  type CardLayoutLabels,
  type CardSlotId,
  type CardSlotLayout,
} from "./cardLayoutState";

function GripDotsSvg() {
  return (
    <svg aria-hidden="true" class="size-3 shrink-0 text-st-subtle-foreground" viewBox="0 0 12 12">
      <circle cx="4" cy="2.5" r="1" fill="currentColor" />
      <circle cx="8" cy="2.5" r="1" fill="currentColor" />
      <circle cx="4" cy="6" r="1" fill="currentColor" />
      <circle cx="8" cy="6" r="1" fill="currentColor" />
      <circle cx="4" cy="9.5" r="1" fill="currentColor" />
      <circle cx="8" cy="9.5" r="1" fill="currentColor" />
    </svg>
  );
}

function CloseSmallSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3 shrink-0"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
    >
      <path d="M3 3l6 6M9 3L3 9" />
    </svg>
  );
}

function DotsVerticalSvg() {
  return (
    <svg aria-hidden="true" class="size-3.5 shrink-0" viewBox="0 0 12 12" fill="currentColor">
      <circle cx="6" cy="2.5" r="1.1" />
      <circle cx="6" cy="6" r="1.1" />
      <circle cx="6" cy="9.5" r="1.1" />
    </svg>
  );
}

function ChevronLeftSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M8.5 3.5L5 7l3.5 3.5" />
    </svg>
  );
}

function ChevronRightSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M5.5 3.5L9 7l-3.5 3.5" />
    </svg>
  );
}

export interface CardSlotZoneProps<TField extends string> {
  slot: CardSlotId;
  label: string;
  items: readonly TField[];
  alignRight?: boolean;
  selectedFieldId: TField | null;
  pinnedTopRight?: JSX.Element | boolean;
  labels?: CardLayoutLabels;
  fieldShortLabel: (fieldId: TField) => string;
  fieldFullLabel: (fieldId: TField) => string;
  onSelectField: (fieldId: TField) => void;
  onDropSelectedIntoSlot: (slot: CardSlotId) => void;
  onToggleField: (fieldId: TField) => void;
}

export function CardSlotZone<TField extends string>(props: CardSlotZoneProps<TField>) {
  const showPinned = () => props.slot === "topRight" && Boolean(props.pinnedTopRight);

  return (
    <TransferBoardList
      value={props.slot}
      data-card-slot={props.slot}
      data-selectable={props.selectedFieldId ? "true" : undefined}
      onClick={(e: MouseEvent) => {
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            "[data-card-pinned], [data-field-chip], button, a, input, select, textarea",
          )
        ) {
          return;
        }
        if (props.selectedFieldId) {
          props.onDropSelectedIntoSlot(props.slot);
        }
      }}
      class={props.alignRight ? "st-card-slot-zone shrink-0" : "st-card-slot-zone min-w-0 flex-1"}
    >
      <div
        class={[
          "flex items-center gap-1 text-[11px] font-medium text-st-subtle-foreground",
          props.alignRight ? "justify-end" : "justify-between",
        ]}
      >
        <span>{props.label}</span>
      </div>

      <div
        class={[
          "st-no-scrollbar flex min-h-7 flex-nowrap items-center gap-1.5 overflow-x-auto",
          props.alignRight ? "justify-end" : "justify-start",
        ]}
      >
        <Show
          when={props.items.length > 0 || showPinned()}
          fallback={
            <span class="text-[11px] text-st-subtle-foreground">
              {props.labels?.emptySlotPlaceholder ?? "Drop here"}
            </span>
          }
        >
          <For each={props.items}>
            {(fieldId) => {
              const isSelected = () => props.selectedFieldId === fieldId;
              const fullName = () => props.fieldFullLabel(fieldId);
              return (
                <TransferBoardItem
                  value={fieldId}
                  data-field-chip={fieldId}
                  data-selected={isSelected() ? "true" : undefined}
                  onClick={(e: MouseEvent) => {
                    e.stopPropagation();
                    props.onSelectField(fieldId);
                  }}
                  class="st-card-field-chip"
                >
                  <GripDotsSvg />
                  <span class="whitespace-nowrap">{props.fieldShortLabel(fieldId)}</span>
                  <Button
                    unstyled
                    type="button"
                    data-transfer-ignore=""
                    data-hide-field=""
                    aria-label={
                      props.labels?.hideFieldAriaLabel?.(fullName()) ?? `Hide ${fullName()}`
                    }
                    onClick={(e: MouseEvent) => {
                      e.stopPropagation();
                      props.onToggleField(fieldId);
                    }}
                    class="st-plain-button st-card-field-hide"
                  >
                    <CloseSmallSvg />
                  </Button>
                </TransferBoardItem>
              );
            }}
          </For>

          <Show when={showPinned()}>
            <span
              data-card-pinned=""
              class="contents"
              onClick={(e: MouseEvent) => e.stopPropagation()}
            >
              <Show
                when={props.pinnedTopRight === true}
                fallback={props.pinnedTopRight as JSX.Element}
              >
                <HintTooltip
                  label={
                    props.labels?.pinnedOverflowTooltip ??
                    "Pinned to top right; hidden actions stay available here"
                  }
                  render={(tp) => (
                    <span
                      {...nonButtonTooltipProps(tp)}
                      class="inline-flex h-6.5 items-center rounded-md bg-st-surface-subtle px-1.5 text-st-subtle-foreground select-none"
                    >
                      <DotsVerticalSvg />
                    </span>
                  )}
                />
              </Show>
            </span>
          </Show>
        </Show>
      </div>
    </TransferBoardList>
  );
}

export interface SelectedSlotInfo<TField extends string> {
  id: TField;
  slot: CardSlotId;
  index: number;
  total: number;
}

export interface CardSelectedControlsProps<TField extends string> {
  info: SelectedSlotInfo<TField>;
  rtl: boolean;
  layout: CardSlotLayout<TField>;
  labels?: CardLayoutLabels;
  slotLabel: (slot: CardSlotId) => string;
  fieldShortLabel: (fieldId: TField) => string;
  onMove: (fieldId: TField, target: CardSlotId | "hidden", targetIndex?: number) => void;
  onToggle: (fieldId: TField) => void;
}

export function CardSelectedControls<TField extends string>(
  props: CardSelectedControlsProps<TField>,
) {
  const leftDelta = () => (props.rtl ? 1 : -1);
  const atLeftEdge = () =>
    props.rtl ? props.info.index >= props.info.total - 1 : props.info.index === 0;
  const atRightEdge = () =>
    props.rtl ? props.info.index === 0 : props.info.index >= props.info.total - 1;

  return (
    <div
      data-card-selected-controls=""
      class="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-st-surface-subtle/80 px-2.5 py-2"
    >
      <div class="flex items-center gap-1.5">
        <span class="text-xs font-medium text-st-foreground">
          {props.labels?.selectedPrefix?.(props.fieldShortLabel(props.info.id)) ??
            `Selected: ${props.fieldShortLabel(props.info.id)}`}
        </span>
        <div class="inline-flex items-center gap-0.5 rounded-md bg-st-surface p-0.5">
          <Button
            unstyled
            type="button"
            aria-label={props.labels?.moveLeftLabel ?? "Move left"}
            disabled={atLeftEdge()}
            onClick={() =>
              props.onMove(props.info.id, props.info.slot, props.info.index + leftDelta())
            }
            class="st-plain-button st-card-move-btn"
          >
            <ChevronLeftSvg />
          </Button>
          <Button
            unstyled
            type="button"
            aria-label={props.labels?.moveRightLabel ?? "Move right"}
            disabled={atRightEdge()}
            onClick={() =>
              props.onMove(props.info.id, props.info.slot, props.info.index - leftDelta())
            }
            class="st-plain-button st-card-move-btn"
          >
            <ChevronRightSvg />
          </Button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-1">
        <For each={CARD_SLOT_IDS}>
          {(slotKey) => {
            const isHere = () => props.info.slot === slotKey;
            return (
              <Button
                unstyled
                type="button"
                disabled={isHere()}
                onClick={() => props.onMove(props.info.id, slotKey, props.layout[slotKey].length)}
                class={["st-plain-button st-card-slot-shortcut", { "is-active": isHere() }]}
              >
                {props.slotLabel(slotKey)}
              </Button>
            );
          }}
        </For>
        <Button
          unstyled
          type="button"
          onClick={() => props.onToggle(props.info.id)}
          class="st-plain-button st-card-slot-shortcut is-danger"
        >
          {props.labels?.hideLabel ?? "Hide"}
        </Button>
      </div>
    </div>
  );
}

export interface CardHiddenTrayProps<TField extends string> {
  hiddenFields: readonly TField[];
  labels?: CardLayoutLabels;
  fieldShortLabel: (fieldId: TField) => string;
  fieldFullLabel: (fieldId: TField) => string;
  onToggleField: (fieldId: TField) => void;
}

export function CardHiddenTray<TField extends string>(props: CardHiddenTrayProps<TField>) {
  return (
    <TransferBoardList value="hidden" data-card-slot="hidden" class="st-card-hidden-tray">
      <div class="flex items-center justify-between text-[11px] text-st-subtle-foreground">
        <span class="font-medium">{props.labels?.hiddenTrayTitle ?? "Hidden fields"}</span>
        <span class="tabular-nums">
          {props.labels?.hiddenCountLabel?.(props.hiddenFields.length) ??
            `${props.hiddenFields.length}`}
        </span>
      </div>

      <Show
        when={props.hiddenFields.length > 0}
        fallback={
          <p class="mt-1.5 text-[11px] text-st-subtle-foreground">
            {props.labels?.hiddenEmptyHint ??
              "All fields are visible. Click × on any field above to hide it."}
          </p>
        }
      >
        <div class="mt-2 flex flex-wrap gap-1.5">
          <For each={props.hiddenFields}>
            {(fieldId) => {
              const fullName = () => props.fieldFullLabel(fieldId);
              return (
                <TransferBoardItem
                  value={fieldId}
                  data-hidden-field={fieldId}
                  onClick={() => props.onToggleField(fieldId)}
                  class="st-card-hidden-chip"
                >
                  <Button
                    unstyled
                    type="button"
                    data-transfer-ignore=""
                    data-restore-field={fieldId}
                    aria-label={
                      props.labels?.showFieldAriaLabel?.(fullName()) ?? `Show ${fullName()}`
                    }
                    onClick={(e: MouseEvent) => {
                      e.stopPropagation();
                      props.onToggleField(fieldId);
                    }}
                    class="st-plain-button st-card-hidden-restore"
                  >
                    <span aria-hidden="true">+</span>
                  </Button>
                  <span>{props.fieldShortLabel(fieldId)}</span>
                </TransferBoardItem>
              );
            }}
          </For>
        </div>
      </Show>
    </TransferBoardList>
  );
}
