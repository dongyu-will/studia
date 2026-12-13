import { isRTL } from "@ui-sdk/core";
import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, omit, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../components/Dialog/Dialog";
import { Toggle, ToggleGroup } from "../components/Toggle/Toggle";
import {
  TransferBoard,
  TransferBoardItem,
  TransferBoardList,
  type TransferLists,
} from "../components/TransferBoard/TransferBoard";
import { HintTooltip, nonButtonTooltipProps } from "../components/Tooltip/Tooltip";

export type CardSlotId = "topLeft" | "topRight" | "bottomLeft" | "bottomRight";

export const CARD_SLOT_IDS: readonly CardSlotId[] = [
  "topLeft",
  "topRight",
  "bottomLeft",
  "bottomRight",
];

export type CardSlotLayout<TField extends string = string> = Record<CardSlotId, TField[]>;

export interface CardLayoutField<TField extends string = string> {
  id: TField;
  label: string;
  shortLabel?: string;
  defaultSlot: CardSlotId;
  description?: string;
}

export interface CardLayoutPreset<TField extends string = string> {
  id: string;
  label: string;
  description?: string;
  layout: CardSlotLayout<TField>;
}

export interface CardLayoutLabels {
  title?: string;
  description?: string;
  reset?: string;
  closeLabel?: string;
  presetsAriaLabel?: string;
  slots?: Partial<Record<CardSlotId, string>>;
  bodyPlaceholder?: string;
  emptySlotPlaceholder?: string;
  bottomEmptyHint?: string;
  pinnedOverflowTooltip?: string;
  hiddenTrayTitle?: string;
  hiddenEmptyHint?: string;
  hiddenCountLabel?: (count: number) => string;
  selectedPrefix?: (label: string) => string;
  moveLeftLabel?: string;
  moveRightLabel?: string;
  hideLabel?: string;
  hideFieldAriaLabel?: (label: string) => string;
  showFieldAriaLabel?: (label: string) => string;
}

export interface CardLayoutCustomizerProps<TField extends string = string> {
  layout: CardSlotLayout<TField>;
  onLayoutChange: (next: CardSlotLayout<TField>) => void;
  fields: readonly CardLayoutField<TField>[];
  presets?: readonly CardLayoutPreset<TField>[];
  defaultLayout?: CardSlotLayout<TField>;
  pinnedTopRight?: JSX.Element | boolean;
  bodyPreview?: JSX.Element;
  labels?: CardLayoutLabels;
  showHeader?: boolean;
  class?: string;
}

export interface CardLayoutCustomizerDialogProps<TField extends string = string> extends Omit<
  CardLayoutCustomizerProps<TField>,
  "showHeader" | "class"
> {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  contentClass?: string;
  boardClass?: string;
}

const DEFAULT_SLOT_LABELS: Record<CardSlotId, string> = {
  topLeft: "Top Left",
  topRight: "Top Right",
  bottomLeft: "Bottom Left",
  bottomRight: "Bottom Right",
};

const TRANSFER_LIST_ORDER: string[] = [
  "topLeft",
  "topRight",
  "bottomLeft",
  "bottomRight",
  "hidden",
];

/**
 * Creates a shallow-cloned copy of a 4-slot card layout configuration.
 */
export function cloneCardSlotLayout<TField extends string>(
  layout: CardSlotLayout<TField>,
): CardSlotLayout<TField> {
  return {
    topLeft: [...layout.topLeft],
    topRight: [...layout.topRight],
    bottomLeft: [...layout.bottomLeft],
    bottomRight: [...layout.bottomRight],
  };
}

/**
 * Finds which slot currently holds `fieldId`, or returns `null` when hidden.
 */
export function findCardFieldSlot<TField extends string>(
  layout: CardSlotLayout<TField>,
  fieldId: TField,
): CardSlotId | null {
  for (const slot of CARD_SLOT_IDS) {
    if (layout[slot].includes(fieldId)) return slot;
  }
  return null;
}

/**
 * Lists all fields not currently assigned to any of the 4 visible card slots.
 */
export function getHiddenCardFields<TField extends string>(
  layout: CardSlotLayout<TField>,
  fields: readonly CardLayoutField<TField>[],
): CardLayoutField<TField>[] {
  const visible = new Set<TField>();
  for (const slot of CARD_SLOT_IDS) {
    for (const id of layout[slot]) {
      visible.add(id);
    }
  }
  return fields.filter((field) => !visible.has(field.id));
}

/**
 * Checks whether two 4-slot layouts contain identical ordered field IDs.
 */
export function cardSlotLayoutsEqual<TField extends string>(
  a: CardSlotLayout<TField>,
  b: CardSlotLayout<TField>,
): boolean {
  return CARD_SLOT_IDS.every(
    (slot) => a[slot].length === b[slot].length && a[slot].every((id, idx) => id === b[slot][idx]),
  );
}

/**
 * Returns the ID of the matching preset, or `"custom"` when none matches.
 */
export function resolveActiveCardPreset<TField extends string>(
  layout: CardSlotLayout<TField>,
  presets: readonly CardLayoutPreset<TField>[],
): string {
  for (const preset of presets) {
    if (cardSlotLayoutsEqual(layout, preset.layout)) {
      return preset.id;
    }
  }
  return "custom";
}

/**
 * Immutably moves `fieldId` into `target` slot (at destination `targetIndex`) or hides it.
 */
export function moveCardField<TField extends string>(
  layout: CardSlotLayout<TField>,
  fieldId: TField,
  target: CardSlotId | "hidden",
  targetIndex?: number,
): CardSlotLayout<TField> {
  const next = cloneCardSlotLayout(layout);
  for (const slot of CARD_SLOT_IDS) {
    const idx = next[slot].indexOf(fieldId);
    if (idx !== -1) {
      next[slot].splice(idx, 1);
    }
  }
  if (target !== "hidden") {
    const list = next[target];
    const insertAt =
      targetIndex === undefined || !Number.isFinite(targetIndex)
        ? list.length
        : Math.max(0, Math.min(Math.floor(targetIndex), list.length));
    list.splice(insertAt, 0, fieldId);
  }
  return next;
}

/**
 * Toggles visibility of `fieldId`, restoring hidden fields to `rememberedSlot` or `defaultSlot`.
 */
export function toggleCardField<TField extends string>(
  layout: CardSlotLayout<TField>,
  fieldId: TField,
  fields: readonly CardLayoutField<TField>[],
  rememberedSlot?: CardSlotId,
): CardSlotLayout<TField> {
  if (findCardFieldSlot(layout, fieldId)) {
    return moveCardField(layout, fieldId, "hidden");
  }
  const meta = fields.find((field) => field.id === fieldId);
  const targetSlot = rememberedSlot ?? meta?.defaultSlot ?? "topLeft";
  return moveCardField(layout, fieldId, targetSlot);
}

/**
 * Validates and deduplicates persisted unknown layout data against known field IDs.
 */
export function sanitizeCardSlotLayout<TField extends string>(
  raw: unknown,
  validIds: ReadonlySet<TField>,
  fallback: CardSlotLayout<TField>,
): CardSlotLayout<TField> {
  if (!raw || typeof raw !== "object") {
    return cloneCardSlotLayout(fallback);
  }
  const record = raw as Partial<Record<CardSlotId, unknown>>;
  const seen = new Set<TField>();
  const next: CardSlotLayout<TField> = {
    topLeft: [],
    topRight: [],
    bottomLeft: [],
    bottomRight: [],
  };

  let recognizedAnySlot = false;
  for (const slot of CARD_SLOT_IDS) {
    const list = record[slot];
    if (!Array.isArray(list)) continue;
    recognizedAnySlot = true;
    for (const item of list) {
      if (typeof item !== "string") continue;
      const id = item as TField;
      if (!validIds.has(id) || seen.has(id)) continue;
      seen.add(id);
      next[slot].push(id);
    }
  }

  return recognizedAnySlot ? next : cloneCardSlotLayout(fallback);
}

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

export function CardLayoutCustomizer<TField extends string = string>(
  props: CardLayoutCustomizerProps<TField>,
) {
  const [selectedFieldId, setSelectedFieldId] = createSignal<TField | null>(null);
  const lastSlotMemory = new Map<TField, CardSlotId>();
  let rootEl: HTMLDivElement | undefined;

  const fieldMap = createMemo(() => {
    const map = new Map<TField, CardLayoutField<TField>>();
    for (const field of props.fields) {
      map.set(field.id, field);
    }
    return map;
  });

  const validIdSet = createMemo(() => new Set<TField>(props.fields.map((f) => f.id)));

  const slotLabel = (slot: CardSlotId) => props.labels?.slots?.[slot] ?? DEFAULT_SLOT_LABELS[slot];

  const fieldShortLabel = (fieldId: TField) => {
    const meta = fieldMap().get(fieldId);
    return meta?.shortLabel ?? meta?.label ?? fieldId;
  };

  const fieldFullLabel = (fieldId: TField) => {
    const meta = fieldMap().get(fieldId);
    return meta?.label ?? meta?.shortLabel ?? fieldId;
  };

  const hiddenFields = createMemo(() => getHiddenCardFields(props.layout, props.fields));

  const transferLists = createMemo<TransferLists>(() => ({
    topLeft: [...props.layout.topLeft],
    topRight: [...props.layout.topRight],
    bottomLeft: [...props.layout.bottomLeft],
    bottomRight: [...props.layout.bottomRight],
    hidden: hiddenFields().map((f) => f.id),
  }));

  const matchedPresetId = createMemo(
    () => props.presets?.find((p) => cardSlotLayoutsEqual(props.layout, p.layout))?.id ?? null,
  );

  const baselineLayout = createMemo(
    () => props.defaultLayout ?? props.presets?.[0]?.layout ?? null,
  );

  const isModified = createMemo(() => {
    const base = baselineLayout();
    return base ? !cardSlotLayoutsEqual(props.layout, base) : false;
  });

  const isBottomEmpty = () =>
    props.layout.bottomLeft.length === 0 && props.layout.bottomRight.length === 0;

  const selectedSlotInfo = createMemo(() => {
    const id = selectedFieldId();
    if (!id) return null;
    for (const slot of CARD_SLOT_IDS) {
      const idx = props.layout[slot].indexOf(id);
      if (idx !== -1) {
        return { id, slot, index: idx, total: props.layout[slot].length };
      }
    }
    return null;
  });

  function commitMove(fieldId: TField, target: CardSlotId | "hidden", targetIndex?: number) {
    const currentSlot = findCardFieldSlot(props.layout, fieldId);
    if (currentSlot) {
      lastSlotMemory.set(fieldId, currentSlot);
    }
    if (target !== "hidden") {
      lastSlotMemory.set(fieldId, target);
    }
    props.onLayoutChange(moveCardField(props.layout, fieldId, target, targetIndex));
  }

  function commitToggle(fieldId: TField) {
    const doc = rootEl?.ownerDocument;
    const hadFocus = Boolean(doc && rootEl && rootEl.contains(doc.activeElement));
    const currentSlot = findCardFieldSlot(props.layout, fieldId);
    const wasVisible = currentSlot !== null;
    if (currentSlot) {
      lastSlotMemory.set(fieldId, currentSlot);
      if (selectedFieldId() === fieldId) {
        setSelectedFieldId(null);
      }
    }
    const next = toggleCardField(props.layout, fieldId, props.fields, lastSlotMemory.get(fieldId));
    const restoredSlot = findCardFieldSlot(next, fieldId);
    if (restoredSlot) {
      lastSlotMemory.set(fieldId, restoredSlot);
    }
    props.onLayoutChange(next);
    if (hadFocus) {
      queueMicrotask(() => {
        if (!rootEl) return;
        if (wasVisible) {
          const restoreBtn = [...rootEl.querySelectorAll<HTMLElement>("[data-restore-field]")].find(
            (el) => el.getAttribute("data-restore-field") === fieldId,
          );
          restoreBtn?.focus({ preventScroll: true });
          return;
        }
        const chip = [...rootEl.querySelectorAll<HTMLElement>("[data-field-chip]")].find(
          (el) => el.getAttribute("data-field-chip") === fieldId,
        );
        const hideBtn = chip?.querySelector<HTMLElement>("[data-hide-field]");
        (hideBtn ?? chip)?.focus({ preventScroll: true });
      });
    }
  }

  function handleReset() {
    const base = baselineLayout();
    if (!base) return;
    setSelectedFieldId(null);
    props.onLayoutChange(cloneCardSlotLayout(base));
  }

  function handleTransfer(nextLists: TransferLists) {
    const sanitized = sanitizeCardSlotLayout(nextLists, validIdSet(), props.layout);
    for (const field of props.fields) {
      const prevSlot = findCardFieldSlot(props.layout, field.id);
      const nextSlot = findCardFieldSlot(sanitized, field.id);
      if (prevSlot && !nextSlot) {
        lastSlotMemory.set(field.id, prevSlot);
      } else if (nextSlot) {
        lastSlotMemory.set(field.id, nextSlot);
      }
    }
    props.onLayoutChange(sanitized);
  }

  function renderSlotZone(slot: CardSlotId, slotItems: () => TField[], alignRight?: boolean) {
    const showPinned = () => slot === "topRight" && Boolean(props.pinnedTopRight);
    return (
      <TransferBoardList
        value={slot}
        data-card-slot={slot}
        data-selectable={selectedFieldId() ? "true" : undefined}
        onClick={(e: MouseEvent) => {
          const target = e.target as HTMLElement | null;
          if (
            target?.closest(
              "[data-card-pinned], [data-field-chip], button, a, input, select, textarea",
            )
          ) {
            return;
          }
          const id = selectedFieldId();
          if (id) commitMove(id, slot, props.layout[slot].length);
        }}
        class={alignRight ? "st-card-slot-zone shrink-0" : "st-card-slot-zone min-w-0 flex-1"}
      >
        <div
          class={[
            "flex items-center gap-1 text-[11px] font-medium text-st-subtle-foreground",
            alignRight ? "justify-end" : "justify-between",
          ]}
        >
          <span>{slotLabel(slot)}</span>
        </div>

        <div
          class={[
            "st-no-scrollbar flex min-h-7 flex-nowrap items-center gap-1.5 overflow-x-auto",
            alignRight ? "justify-end" : "justify-start",
          ]}
        >
          <Show
            when={slotItems().length > 0 || showPinned()}
            fallback={
              <span class="text-[11px] text-st-subtle-foreground">
                {props.labels?.emptySlotPlaceholder ?? "Drop here"}
              </span>
            }
          >
            <For each={slotItems()}>
              {(fieldId) => {
                const isSelected = () => selectedFieldId() === fieldId;
                const fullName = () => fieldFullLabel(fieldId);
                return (
                  <TransferBoardItem
                    value={fieldId}
                    data-field-chip={fieldId}
                    data-selected={isSelected() ? "true" : undefined}
                    onClick={(e: MouseEvent) => {
                      e.stopPropagation();
                      setSelectedFieldId((prev) => (prev === fieldId ? null : fieldId));
                    }}
                    class="st-card-field-chip"
                  >
                    <GripDotsSvg />
                    <span class="whitespace-nowrap">{fieldShortLabel(fieldId)}</span>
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
                        commitToggle(fieldId);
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

  return (
    <div
      ref={rootEl}
      data-slot="card-layout-customizer"
      class={["st-card-customizer", props.class]}
    >
      <Show when={props.showHeader !== false}>
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-sm font-semibold tracking-[-0.015em] text-st-foreground">
              {props.labels?.title ?? "Customize card layout"}
            </h3>
            <p class="mt-0.5 text-xs text-st-subtle-foreground">
              {props.labels?.description ??
                "Drag or select fields to reorder across slots; changes apply immediately."}
            </p>
          </div>
          <Show when={baselineLayout() !== null}>
            <Button
              variant="ghost"
              size="xs"
              disabled={!isModified()}
              onClick={handleReset}
              class="shrink-0"
            >
              {props.labels?.reset ?? "Reset"}
            </Button>
          </Show>
        </div>
      </Show>

      <Show when={(props.presets?.length ?? 0) > 0}>
        <ToggleGroup
          aria-label={props.labels?.presetsAriaLabel ?? "Layout presets"}
          deselectable={false}
          value={matchedPresetId() ? [matchedPresetId()!] : []}
          onValueChange={(next) => {
            const id = next[0];
            const matched = props.presets?.find((p) => p.id === id);
            if (matched) {
              setSelectedFieldId(null);
              props.onLayoutChange(cloneCardSlotLayout(matched.layout));
            }
          }}
          class="st-card-preset-group"
        >
          <For each={props.presets ?? []}>
            {(preset) => (
              <Toggle value={preset.id} data-preset-id={preset.id} class="st-card-preset-item">
                {preset.label}
              </Toggle>
            )}
          </For>
        </ToggleGroup>
      </Show>

      <TransferBoard
        lists={transferLists()}
        order={TRANSFER_LIST_ORDER}
        orientation="horizontal"
        label={(key) => fieldShortLabel(key as TField)}
        listLabel={(list) =>
          list === "hidden"
            ? (props.labels?.hiddenTrayTitle ?? "Hidden")
            : slotLabel(list as CardSlotId)
        }
        onTransfer={(nextLists) => handleTransfer(nextLists)}
      >
        {(boardState) => {
          const liveLists = () => (boardState.moving ? boardState.moving.lists : transferLists());
          const slotItems = (slot: CardSlotId) => (liveLists()[slot] ?? []) as TField[];
          const liveHidden = () => (liveLists().hidden ?? []) as TField[];

          return (
            <>
              <div class="st-surface rounded-xl p-3">
                <div class="st-no-scrollbar flex flex-nowrap items-stretch gap-2 overflow-x-auto">
                  {renderSlotZone("topLeft", () => slotItems("topLeft"))}
                  {renderSlotZone("topRight", () => slotItems("topRight"), true)}
                </div>

                <Show
                  when={props.bodyPreview !== undefined}
                  fallback={
                    <div class="my-2.5 flex flex-col gap-1.5 rounded-lg bg-st-surface-subtle/75 px-3 py-2.5">
                      <div class="flex items-center justify-between gap-2">
                        <div class="h-2 w-2/3 rounded-full bg-st-surface-hover" />
                        <span class="text-[11px] text-st-subtle-foreground">
                          {props.labels?.bodyPlaceholder ?? "Main card body (fixed)"}
                        </span>
                      </div>
                      <div class="h-2 w-1/2 rounded-full bg-st-surface-hover/80" />
                    </div>
                  }
                >
                  <div class="my-2.5">{props.bodyPreview}</div>
                </Show>

                <div class="st-no-scrollbar flex flex-nowrap items-stretch gap-2 overflow-x-auto">
                  {renderSlotZone("bottomLeft", () => slotItems("bottomLeft"))}
                  {renderSlotZone("bottomRight", () => slotItems("bottomRight"), true)}
                </div>

                <Show when={isBottomEmpty()}>
                  <p class="mt-2 text-center text-[11px] text-st-subtle-foreground">
                    {props.labels?.bottomEmptyHint ??
                      "Bottom slots are empty; the card footer collapses automatically."}
                  </p>
                </Show>
              </div>

              <Show when={selectedSlotInfo()}>
                {(info) => {
                  const rtl = () => (rootEl ? isRTL(rootEl) : false);
                  const leftDelta = () => (rtl() ? 1 : -1);
                  const atLeftEdge = () =>
                    rtl() ? info().index >= info().total - 1 : info().index === 0;
                  const atRightEdge = () =>
                    rtl() ? info().index === 0 : info().index >= info().total - 1;
                  return (
                    <div
                      data-card-selected-controls=""
                      class="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-st-surface-subtle/80 px-2.5 py-2"
                    >
                      <div class="flex items-center gap-1.5">
                        <span class="text-xs font-medium text-st-foreground">
                          {props.labels?.selectedPrefix?.(fieldShortLabel(info().id)) ??
                            `Selected: ${fieldShortLabel(info().id)}`}
                        </span>
                        <div class="inline-flex items-center gap-0.5 rounded-md bg-st-surface p-0.5">
                          <Button
                            unstyled
                            type="button"
                            aria-label={props.labels?.moveLeftLabel ?? "Move left"}
                            disabled={atLeftEdge()}
                            onClick={() =>
                              commitMove(info().id, info().slot, info().index + leftDelta())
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
                              commitMove(info().id, info().slot, info().index - leftDelta())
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
                            const isHere = () => info().slot === slotKey;
                            return (
                              <Button
                                unstyled
                                type="button"
                                disabled={isHere()}
                                onClick={() =>
                                  commitMove(info().id, slotKey, props.layout[slotKey].length)
                                }
                                class={[
                                  "st-plain-button st-card-slot-shortcut",
                                  { "is-active": isHere() },
                                ]}
                              >
                                {slotLabel(slotKey)}
                              </Button>
                            );
                          }}
                        </For>
                        <Button
                          unstyled
                          type="button"
                          onClick={() => commitToggle(info().id)}
                          class="st-plain-button st-card-slot-shortcut is-danger"
                        >
                          {props.labels?.hideLabel ?? "Hide"}
                        </Button>
                      </div>
                    </div>
                  );
                }}
              </Show>

              <TransferBoardList value="hidden" data-card-slot="hidden" class="st-card-hidden-tray">
                <div class="flex items-center justify-between text-[11px] text-st-subtle-foreground">
                  <span class="font-medium">
                    {props.labels?.hiddenTrayTitle ?? "Hidden fields"}
                  </span>
                  <span class="tabular-nums">
                    {props.labels?.hiddenCountLabel?.(liveHidden().length) ??
                      `${liveHidden().length}`}
                  </span>
                </div>

                <Show
                  when={liveHidden().length > 0}
                  fallback={
                    <p class="mt-1.5 text-[11px] text-st-subtle-foreground">
                      {props.labels?.hiddenEmptyHint ??
                        "All fields are visible. Click × on any field above to hide it."}
                    </p>
                  }
                >
                  <div class="mt-2 flex flex-wrap gap-1.5">
                    <For each={liveHidden()}>
                      {(fieldId) => {
                        const fullName = () => fieldFullLabel(fieldId);
                        return (
                          <TransferBoardItem
                            value={fieldId}
                            data-hidden-field={fieldId}
                            onClick={() => commitToggle(fieldId)}
                            class="st-card-hidden-chip"
                          >
                            <Button
                              unstyled
                              type="button"
                              data-transfer-ignore=""
                              data-restore-field={fieldId}
                              aria-label={
                                props.labels?.showFieldAriaLabel?.(fullName()) ??
                                `Show ${fullName()}`
                              }
                              onClick={(e: MouseEvent) => {
                                e.stopPropagation();
                                commitToggle(fieldId);
                              }}
                              class="st-plain-button st-card-hidden-restore"
                            >
                              <span aria-hidden="true">+</span>
                            </Button>
                            <span>{fieldShortLabel(fieldId)}</span>
                          </TransferBoardItem>
                        );
                      }}
                    </For>
                  </div>
                </Show>
              </TransferBoardList>
            </>
          );
        }}
      </TransferBoard>
    </div>
  );
}

export function CardLayoutCustomizerDialog<TField extends string = string>(
  props: CardLayoutCustomizerDialogProps<TField>,
) {
  const customizerProps = omit(props, "open", "onOpenChange", "contentClass", "boardClass");

  const baselineLayout = createMemo(
    () => props.defaultLayout ?? props.presets?.[0]?.layout ?? null,
  );
  const isModified = createMemo(() => {
    const base = baselineLayout();
    return base ? !cardSlotLayoutsEqual(props.layout, base) : false;
  });

  function handleReset() {
    const base = baselineLayout();
    if (!base) return;
    props.onLayoutChange(cloneCardSlotLayout(base));
  }

  return (
    <Dialog open={props.open} onOpenChange={(next) => props.onOpenChange(next)}>
      <DialogBackdrop />
      <DialogContent
        anchored
        class={
          props.contentClass
            ? `st-card-customizer-dialog ${props.contentClass}`
            : "st-card-customizer-dialog"
        }
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <DialogTitle>{props.labels?.title ?? "Customize card layout"}</DialogTitle>
            <DialogDescription class="mt-0.5">
              {props.labels?.description ??
                "Drag or select fields to reorder across slots; changes apply immediately."}
            </DialogDescription>
          </div>
          <div class="flex shrink-0 items-center gap-1.5">
            <Show when={baselineLayout() !== null}>
              <Button
                variant="ghost"
                size="xs"
                disabled={!isModified()}
                onClick={handleReset}
                class="shrink-0"
              >
                {props.labels?.reset ?? "Reset"}
              </Button>
            </Show>
            <DialogClose icon aria-label={props.labels?.closeLabel ?? "Close"} />
          </div>
        </div>

        <div class="st-dialog-scroll mt-3">
          <CardLayoutCustomizer {...customizerProps} showHeader={false} class={props.boardClass} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
