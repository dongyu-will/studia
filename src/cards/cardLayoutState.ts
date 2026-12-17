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
  hiddenListLabel?: string;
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

export const DEFAULT_SLOT_LABELS: Record<CardSlotId, string> = {
  topLeft: "Top Left",
  topRight: "Top Right",
  bottomLeft: "Bottom Left",
  bottomRight: "Bottom Right",
};

export const TRANSFER_LIST_ORDER: string[] = [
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
