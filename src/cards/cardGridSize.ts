export const CARD_SIZES = ["compact", "wide", "tall", "large"] as const;

export type CardSize = (typeof CARD_SIZES)[number];

export interface CardSizeSpan {
  readonly colSpan: 1 | 2;
  readonly rowSpan: 1 | 2;
}

export const CARD_SIZE_SPANS: Readonly<Record<CardSize, CardSizeSpan>> = {
  compact: { colSpan: 1, rowSpan: 1 },
  wide: { colSpan: 2, rowSpan: 1 },
  tall: { colSpan: 1, rowSpan: 2 },
  large: { colSpan: 2, rowSpan: 2 },
};

const CARD_SIZE_SET = new Set<string>(CARD_SIZES);

/**
 * Returns the canonical `colSpan × rowSpan` footprint for a semantic card size preset.
 */
export function getCardSizeSpan(size: CardSize): CardSizeSpan {
  return CARD_SIZE_SPANS[size];
}

/**
 * Returns true when `value` is one of the four canonical semantic card sizes.
 */
export function isCardSize(value: unknown): value is CardSize {
  return typeof value === "string" && CARD_SIZE_SET.has(value);
}

/**
 * Formats a semantic card size as `colSpan×rowSpan` (e.g. `"2×1"` for `wide`).
 */
export function formatCardSizeSpan(size: CardSize): string {
  const { colSpan, rowSpan } = CARD_SIZE_SPANS[size];
  return `${colSpan}×${rowSpan}`;
}
