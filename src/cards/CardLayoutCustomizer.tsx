import { isRTL } from "@ui-sdk/core";
import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, omit, Show } from "solid-js";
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
  type TransferBoardOptions,
  type TransferLists,
} from "../components/TransferBoard/TransferBoard";
import { CardHiddenTray, CardSelectedControls, CardSlotZone } from "./CardLayoutPanels";
import {
  CARD_SLOT_IDS,
  cardSlotLayoutsEqual,
  cloneCardSlotLayout,
  DEFAULT_SLOT_LABELS,
  findCardFieldSlot,
  getHiddenCardFields,
  moveCardField,
  resolveActiveCardPreset,
  sanitizeCardSlotLayout,
  toggleCardField,
  TRANSFER_LIST_ORDER,
  type CardLayoutField,
  type CardLayoutLabels,
  type CardLayoutPreset,
  type CardSlotId,
  type CardSlotLayout,
} from "./cardLayoutState";

export {
  CARD_SLOT_IDS,
  cardSlotLayoutsEqual,
  cloneCardSlotLayout,
  findCardFieldSlot,
  getHiddenCardFields,
  moveCardField,
  resolveActiveCardPreset,
  sanitizeCardSlotLayout,
  toggleCardField,
  type CardLayoutField,
  type CardLayoutLabels,
  type CardLayoutPreset,
  type CardSlotId,
  type CardSlotLayout,
};

export interface CardLayoutCustomizerProps<TField extends string = string> {
  layout: CardSlotLayout<TField>;
  onLayoutChange: (next: CardSlotLayout<TField>) => void;
  fields: readonly CardLayoutField<TField>[];
  presets?: readonly CardLayoutPreset<TField>[];
  defaultLayout?: CardSlotLayout<TField>;
  pinnedTopRight?: JSX.Element | boolean;
  bodyPreview?: JSX.Element;
  labels?: CardLayoutLabels;
  formatTransferMessage?: TransferBoardOptions["formatMessage"];
  ignoreSelector?: string;
  slotMemory?: Map<TField, CardSlotId>;
  selectedFieldId?: TField | null;
  onSelectedFieldIdChange?: (next: TField | null) => void;
  showHeader?: boolean;
  class?: string;
}

export interface CardLayoutCustomizerDialogProps<TField extends string = string> extends Omit<
  CardLayoutCustomizerProps<TField>,
  "showHeader" | "class"
> {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  anchored?: boolean;
  showCloseButton?: boolean;
  contentClass?: string;
  boardClass?: string;
}

export function CardLayoutCustomizer<TField extends string = string>(
  props: CardLayoutCustomizerProps<TField>,
) {
  const [internalSelected, setInternalSelected] = createSignal<TField | null>(null);
  const selectedFieldId = () =>
    props.selectedFieldId !== undefined ? props.selectedFieldId : internalSelected();
  const setSelectedFieldId = (next: TField | null | ((prev: TField | null) => TField | null)) => {
    const resolved = typeof next === "function" ? next(selectedFieldId()) : next;
    if (props.selectedFieldId === undefined) {
      setInternalSelected(() => resolved);
    }
    props.onSelectedFieldIdChange?.(resolved);
  };
  const fallbackSlotMemory = new Map<TField, CardSlotId>();
  const slotMemory = () => props.slotMemory ?? fallbackSlotMemory;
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
      slotMemory().set(fieldId, currentSlot);
    }
    if (target !== "hidden") {
      slotMemory().set(fieldId, target);
    }
    props.onLayoutChange(moveCardField(props.layout, fieldId, target, targetIndex));
  }

  function commitToggle(fieldId: TField) {
    const doc = rootEl?.ownerDocument;
    const hadFocus = Boolean(doc && rootEl && rootEl.contains(doc.activeElement));
    const currentSlot = findCardFieldSlot(props.layout, fieldId);
    const wasVisible = currentSlot !== null;
    if (currentSlot) {
      slotMemory().set(fieldId, currentSlot);
      if (selectedFieldId() === fieldId) {
        setSelectedFieldId(null);
      }
    }
    const next = toggleCardField(props.layout, fieldId, props.fields, slotMemory().get(fieldId));
    const restoredSlot = findCardFieldSlot(next, fieldId);
    if (restoredSlot) {
      slotMemory().set(fieldId, restoredSlot);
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
        slotMemory().set(field.id, prevSlot);
      } else if (nextSlot) {
        slotMemory().set(field.id, nextSlot);
      }
    }
    props.onLayoutChange(sanitized);
  }

  function handleSelectField(fieldId: TField) {
    setSelectedFieldId((prev) => (prev === fieldId ? null : fieldId));
  }

  function handleDropSelectedIntoSlot(slot: CardSlotId) {
    const id = selectedFieldId();
    if (id) commitMove(id, slot, props.layout[slot].length);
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
        ignoreSelector={props.ignoreSelector}
        formatMessage={props.formatTransferMessage}
        label={(key) => fieldShortLabel(key as TField)}
        listLabel={(list) =>
          list === "hidden"
            ? (props.labels?.hiddenListLabel ?? props.labels?.hiddenTrayTitle ?? "Hidden")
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
                  <CardSlotZone
                    slot="topLeft"
                    label={slotLabel("topLeft")}
                    items={slotItems("topLeft")}
                    selectedFieldId={selectedFieldId()}
                    pinnedTopRight={props.pinnedTopRight}
                    labels={props.labels}
                    fieldShortLabel={fieldShortLabel}
                    fieldFullLabel={fieldFullLabel}
                    onSelectField={handleSelectField}
                    onDropSelectedIntoSlot={handleDropSelectedIntoSlot}
                    onToggleField={commitToggle}
                  />
                  <CardSlotZone
                    slot="topRight"
                    label={slotLabel("topRight")}
                    items={slotItems("topRight")}
                    alignRight
                    selectedFieldId={selectedFieldId()}
                    pinnedTopRight={props.pinnedTopRight}
                    labels={props.labels}
                    fieldShortLabel={fieldShortLabel}
                    fieldFullLabel={fieldFullLabel}
                    onSelectField={handleSelectField}
                    onDropSelectedIntoSlot={handleDropSelectedIntoSlot}
                    onToggleField={commitToggle}
                  />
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
                  <CardSlotZone
                    slot="bottomLeft"
                    label={slotLabel("bottomLeft")}
                    items={slotItems("bottomLeft")}
                    selectedFieldId={selectedFieldId()}
                    labels={props.labels}
                    fieldShortLabel={fieldShortLabel}
                    fieldFullLabel={fieldFullLabel}
                    onSelectField={handleSelectField}
                    onDropSelectedIntoSlot={handleDropSelectedIntoSlot}
                    onToggleField={commitToggle}
                  />
                  <CardSlotZone
                    slot="bottomRight"
                    label={slotLabel("bottomRight")}
                    items={slotItems("bottomRight")}
                    alignRight
                    selectedFieldId={selectedFieldId()}
                    labels={props.labels}
                    fieldShortLabel={fieldShortLabel}
                    fieldFullLabel={fieldFullLabel}
                    onSelectField={handleSelectField}
                    onDropSelectedIntoSlot={handleDropSelectedIntoSlot}
                    onToggleField={commitToggle}
                  />
                </div>

                <Show when={isBottomEmpty()}>
                  <p class="mt-2 text-center text-[11px] text-st-subtle-foreground">
                    {props.labels?.bottomEmptyHint ??
                      "Bottom slots are empty; the card footer collapses automatically."}
                  </p>
                </Show>
              </div>

              <Show when={selectedSlotInfo()}>
                {(info) => (
                  <CardSelectedControls
                    info={info()}
                    rtl={rootEl ? isRTL(rootEl) : false}
                    layout={props.layout}
                    labels={props.labels}
                    slotLabel={slotLabel}
                    fieldShortLabel={fieldShortLabel}
                    onMove={commitMove}
                    onToggle={commitToggle}
                  />
                )}
              </Show>

              <CardHiddenTray
                hiddenFields={liveHidden()}
                labels={props.labels}
                fieldShortLabel={fieldShortLabel}
                fieldFullLabel={fieldFullLabel}
                onToggleField={commitToggle}
              />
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
  const customizerProps = omit(
    props,
    "open",
    "onOpenChange",
    "contentClass",
    "boardClass",
    "anchored",
    "showCloseButton",
    "slotMemory",
    "selectedFieldId",
    "onSelectedFieldIdChange",
  );
  const dialogSlotMemory = new Map<TField, CardSlotId>();
  const [internalSelected, setInternalSelected] = createSignal<TField | null>(null);
  const selectedFieldId = () =>
    props.selectedFieldId !== undefined ? props.selectedFieldId : internalSelected();
  const setSelectedFieldId = (next: TField | null) => {
    if (props.selectedFieldId === undefined) {
      setInternalSelected(() => next);
    }
    props.onSelectedFieldIdChange?.(next);
  };

  createEffect(
    () => props.open,
    (isOpen, prevOpen) => {
      if (prevOpen && !isOpen) {
        setSelectedFieldId(null);
      }
    },
  );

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
    setSelectedFieldId(null);
    props.onLayoutChange(cloneCardSlotLayout(base));
  }

  return (
    <Dialog open={props.open} onOpenChange={(next) => props.onOpenChange(next)}>
      <DialogBackdrop />
      <DialogContent
        anchored={props.anchored}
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
            <Show when={props.showCloseButton !== false}>
              <DialogClose icon aria-label={props.labels?.closeLabel ?? "Close"} />
            </Show>
          </div>
        </div>

        <div class="st-dialog-scroll mt-3">
          <CardLayoutCustomizer
            {...customizerProps}
            slotMemory={props.slotMemory ?? dialogSlotMemory}
            selectedFieldId={selectedFieldId()}
            onSelectedFieldIdChange={setSelectedFieldId}
            showHeader={false}
            class={props.boardClass}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
