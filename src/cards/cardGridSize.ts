export const CARD_GRID_SIZES = ["1x1", "1x2", "2x1", "2x2"] as const;

export type CardGridSize = (typeof CARD_GRID_SIZES)[number];

export type CardLayout = "auto" | CardGridSize;
