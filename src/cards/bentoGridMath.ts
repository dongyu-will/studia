import { getCardSizeSpan, isCardSize, type CardSize } from "./cardGridSize";

export interface BentoWidgetSpec<
  TWidgetId extends string = string,
  TConfig extends Record<string, unknown> = Record<string, unknown>,
> {
  id: TWidgetId;
  label: string;
  category?: string;
  description?: string;
  defaultSize: CardSize;
  sizes?: readonly CardSize[];
  allowMultiple?: boolean;
  defaultConfig?: TConfig;
}

export interface BentoGridItem<TWidgetId extends string = string> {
  instanceId: string;
  widgetId: TWidgetId;
  col: number;
  row: number;
  size: CardSize;
  config?: Record<string, unknown>;
}

export interface BentoGridConfig<TWidgetId extends string = string> {
  cols: number;
  maxRows: number;
  widgets: Record<TWidgetId, BentoWidgetSpec<TWidgetId>>;
  minEditRows?: number;
}

export type BentoGridPlacementMode = "move" | "add";

export function clampBentoNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function getCardArea(size: CardSize): number {
  const { colSpan, rowSpan } = getCardSizeSpan(size);
  return colSpan * rowSpan;
}

function fitsGridBounds(
  size: CardSize,
  config: Pick<BentoGridConfig, "cols" | "maxRows">,
): boolean {
  const { colSpan, rowSpan } = getCardSizeSpan(size);
  return colSpan <= config.cols && rowSpan <= config.maxRows;
}

/**
 * Returns deduplicated valid semantic presets supported by a widget spec,
 * guaranteeing that `spec.defaultSize` is always included.
 */
export function resolveBentoWidgetSizes(
  spec: Pick<BentoWidgetSpec, "defaultSize" | "sizes">,
): readonly CardSize[] {
  const result: CardSize[] = [];
  const seen = new Set<CardSize>();
  const add = (candidate: unknown) => {
    if (!isCardSize(candidate) || seen.has(candidate)) return;
    seen.add(candidate);
    result.push(candidate);
  };
  for (const candidate of spec.sizes ?? []) {
    add(candidate);
  }
  if (!seen.has(spec.defaultSize) && isCardSize(spec.defaultSize)) {
    result.unshift(spec.defaultSize);
  }
  return result.length > 0 ? result : [spec.defaultSize];
}

export function resolveBentoWidgetConfig<TWidgetId extends string>(
  widgets: Record<TWidgetId, BentoWidgetSpec<TWidgetId>>,
  widgetId: TWidgetId,
  rawConfig?: unknown,
): Record<string, unknown> | undefined {
  const defaultConfig = widgets[widgetId]?.defaultConfig;
  const hasRaw = isPlainRecord(rawConfig);
  if (!defaultConfig && !hasRaw) return undefined;
  return {
    ...defaultConfig,
    ...(hasRaw ? rawConfig : undefined),
  };
}

export function bentoRectsOverlap(
  a: Pick<BentoGridItem, "col" | "row" | "size">,
  b: Pick<BentoGridItem, "col" | "row" | "size">,
): boolean {
  const spanA = getCardSizeSpan(a.size);
  const spanB = getCardSizeSpan(b.size);
  return (
    a.col < b.col + spanB.colSpan &&
    a.col + spanA.colSpan > b.col &&
    a.row < b.row + spanB.rowSpan &&
    a.row + spanA.rowSpan > b.row
  );
}

export function clampBentoGridItem<TWidgetId extends string>(
  item: BentoGridItem<TWidgetId>,
  config: BentoGridConfig<TWidgetId>,
): BentoGridItem<TWidgetId> {
  const spec = config.widgets[item.widgetId];
  const allowed = spec ? resolveBentoWidgetSizes(spec) : [item.size];
  let size: CardSize;
  if (isCardSize(item.size) && allowed.includes(item.size) && fitsGridBounds(item.size, config)) {
    size = item.size;
  } else if (spec && isCardSize(spec.defaultSize) && fitsGridBounds(spec.defaultSize, config)) {
    size = spec.defaultSize;
  } else {
    size = allowed.find((candidate) => fitsGridBounds(candidate, config)) ?? "compact";
  }
  const { colSpan, rowSpan } = getCardSizeSpan(size);
  const col = Math.max(0, Math.min(config.cols - colSpan, Math.round(item.col)));
  const row = Math.max(0, Math.min(config.maxRows - rowSpan, Math.round(item.row)));
  const itemConfig = resolveBentoWidgetConfig(config.widgets, item.widgetId, item.config);
  return {
    instanceId: item.instanceId,
    widgetId: item.widgetId,
    col,
    row,
    size,
    ...(itemConfig ? { config: itemConfig } : {}),
  };
}

export function canPlaceBentoRect<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  rect: BentoGridItem<TWidgetId>,
  config: Pick<BentoGridConfig<TWidgetId>, "cols" | "maxRows">,
  ignoreInstanceId?: string,
): boolean {
  const { colSpan, rowSpan } = getCardSizeSpan(rect.size);
  if (rect.col < 0 || rect.row < 0) return false;
  if (rect.col + colSpan > config.cols) return false;
  if (rect.row + rowSpan > config.maxRows) return false;
  for (const item of items) {
    if (ignoreInstanceId && item.instanceId === ignoreInstanceId) continue;
    if (bentoRectsOverlap(rect, item)) return false;
  }
  return true;
}

export function computeBentoGridRowCount<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  editMode: boolean,
  config: Pick<BentoGridConfig<TWidgetId>, "maxRows" | "minEditRows">,
): number {
  const maxBottom = items.reduce(
    (max, item) => Math.max(max, item.row + getCardSizeSpan(item.size).rowSpan),
    0,
  );
  if (!editMode) {
    return Math.max(1, Math.min(config.maxRows, maxBottom));
  }
  const minEditRows = config.minEditRows ?? 4;
  return Math.min(config.maxRows, Math.max(minEditRows, maxBottom + 1));
}

function trySwapTwoCards<TWidgetId extends string>(
  existing: BentoGridItem<TWidgetId>,
  victim: BentoGridItem<TWidgetId>,
  nonVictimOthers: readonly BentoGridItem<TWidgetId>[],
  config: BentoGridConfig<TWidgetId>,
): [BentoGridItem<TWidgetId>, BentoGridItem<TWidgetId>] | null {
  const existingSpan = getCardSizeSpan(existing.size);
  const victimSpan = getCardSizeSpan(victim.size);

  const sameRowSameHeight =
    existing.row === victim.row && existingSpan.rowSpan === victimSpan.rowSpan;
  if (sameRowSameHeight && existing.col + existingSpan.colSpan === victim.col) {
    const movedRight: BentoGridItem<TWidgetId> = {
      ...existing,
      col: existing.col + victimSpan.colSpan,
    };
    const victimLeft: BentoGridItem<TWidgetId> = {
      ...victim,
      col: existing.col,
    };
    if (
      !bentoRectsOverlap(movedRight, victimLeft) &&
      canPlaceBentoRect(nonVictimOthers, movedRight, config) &&
      canPlaceBentoRect(nonVictimOthers, victimLeft, config)
    ) {
      return [victimLeft, movedRight];
    }
  }
  if (sameRowSameHeight && victim.col + victimSpan.colSpan === existing.col) {
    const movedLeft: BentoGridItem<TWidgetId> = {
      ...existing,
      col: victim.col,
    };
    const victimRight: BentoGridItem<TWidgetId> = {
      ...victim,
      col: victim.col + existingSpan.colSpan,
    };
    if (
      !bentoRectsOverlap(movedLeft, victimRight) &&
      canPlaceBentoRect(nonVictimOthers, movedLeft, config) &&
      canPlaceBentoRect(nonVictimOthers, victimRight, config)
    ) {
      return [victimRight, movedLeft];
    }
  }

  const sameColSameWidth =
    existing.col === victim.col && existingSpan.colSpan === victimSpan.colSpan;
  if (sameColSameWidth && existing.row + existingSpan.rowSpan === victim.row) {
    const movedBottom: BentoGridItem<TWidgetId> = {
      ...existing,
      row: existing.row + victimSpan.rowSpan,
    };
    const victimTop: BentoGridItem<TWidgetId> = {
      ...victim,
      row: existing.row,
    };
    if (
      !bentoRectsOverlap(movedBottom, victimTop) &&
      canPlaceBentoRect(nonVictimOthers, movedBottom, config) &&
      canPlaceBentoRect(nonVictimOthers, victimTop, config)
    ) {
      return [victimTop, movedBottom];
    }
  }
  if (sameColSameWidth && victim.row + victimSpan.rowSpan === existing.row) {
    const movedTop: BentoGridItem<TWidgetId> = {
      ...existing,
      row: victim.row,
    };
    const victimBottom: BentoGridItem<TWidgetId> = {
      ...victim,
      row: victim.row + existingSpan.rowSpan,
    };
    if (
      !bentoRectsOverlap(movedTop, victimBottom) &&
      canPlaceBentoRect(nonVictimOthers, movedTop, config) &&
      canPlaceBentoRect(nonVictimOthers, victimBottom, config)
    ) {
      return [victimBottom, movedTop];
    }
  }

  const movedAtVictim = clampBentoGridItem(
    {
      ...existing,
      col: victim.col,
      row: victim.row,
    },
    config,
  );
  const victimAtOrigin = clampBentoGridItem(
    {
      ...victim,
      col: existing.col,
      row: existing.row,
    },
    config,
  );
  if (
    movedAtVictim.col === victim.col &&
    movedAtVictim.row === victim.row &&
    victimAtOrigin.col === existing.col &&
    victimAtOrigin.row === existing.row &&
    !bentoRectsOverlap(movedAtVictim, victimAtOrigin) &&
    canPlaceBentoRect(nonVictimOthers, movedAtVictim, config) &&
    canPlaceBentoRect(nonVictimOthers, victimAtOrigin, config)
  ) {
    return [victimAtOrigin, movedAtVictim];
  }

  return null;
}

export function resolveBentoGridPlacement<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  rawCandidate: BentoGridItem<TWidgetId>,
  config: BentoGridConfig<TWidgetId>,
  mode: BentoGridPlacementMode = "move",
): BentoGridItem<TWidgetId>[] | null {
  const candidate = clampBentoGridItem(rawCandidate, config);
  const existing = items.find((item) => item.instanceId === candidate.instanceId);
  const others = items.filter((item) => item.instanceId !== candidate.instanceId);
  const colliding = others.filter((item) => bentoRectsOverlap(candidate, item));

  if (colliding.length === 0) {
    return [...others, candidate];
  }

  if (mode === "add") {
    return null;
  }

  if (existing && colliding.length === 1) {
    const victim = colliding[0];
    const nonVictimOthers = others.filter((item) => item.instanceId !== victim.instanceId);
    const swapped = trySwapTwoCards(existing, victim, nonVictimOthers, config);
    if (swapped) {
      return [...nonVictimOthers, swapped[0], swapped[1]];
    }
  }

  return null;
}

/**
 * Attempts to switch a placed widget to a discrete preset size without displacing neighbors.
 * Cards near the right or bottom edge shift inward just enough to stay within grid bounds.
 */
export function resolveBentoItemSizeChange<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  instanceId: string,
  targetSize: CardSize,
  config: BentoGridConfig<TWidgetId>,
): BentoGridItem<TWidgetId>[] | null {
  const origin = items.find((item) => item.instanceId === instanceId);
  if (!origin || origin.size === targetSize) return null;
  const spec = config.widgets[origin.widgetId];
  if (!spec) return null;
  if (!resolveBentoWidgetSizes(spec).includes(targetSize)) return null;
  if (!fitsGridBounds(targetSize, config)) return null;

  const { colSpan, rowSpan } = getCardSizeSpan(targetSize);
  const candidate: BentoGridItem<TWidgetId> = {
    ...origin,
    size: targetSize,
    col: Math.max(0, Math.min(origin.col, config.cols - colSpan)),
    row: Math.max(0, Math.min(origin.row, config.maxRows - rowSpan)),
  };
  if (!canPlaceBentoRect(items, candidate, config, origin.instanceId)) {
    return null;
  }
  return items.map((item) => (item.instanceId === instanceId ? candidate : item));
}

export function findFirstAvailableBentoSlot<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  widgetId: TWidgetId,
  instanceId: string,
  config: BentoGridConfig<TWidgetId>,
  itemConfig?: Record<string, unknown>,
): BentoGridItem<TWidgetId> | null {
  const spec = config.widgets[widgetId];
  if (!spec) return null;
  const allowed = resolveBentoWidgetSizes(spec);
  const defaultArea = getCardArea(spec.defaultSize);
  const others = allowed.filter((size) => size !== spec.defaultSize);
  const smallerOrEqual = others
    .filter((size) => getCardArea(size) <= defaultArea)
    .sort((a, b) => getCardArea(b) - getCardArea(a));
  const larger = others
    .filter((size) => getCardArea(size) > defaultArea)
    .sort((a, b) => getCardArea(a) - getCardArea(b));
  const trySizes = [spec.defaultSize, ...smallerOrEqual, ...larger];

  for (const size of trySizes) {
    const { colSpan, rowSpan } = getCardSizeSpan(size);
    if (colSpan > config.cols || rowSpan > config.maxRows) continue;
    for (let r = 0; r <= config.maxRows - rowSpan; r += 1) {
      for (let c = 0; c <= config.cols - colSpan; c += 1) {
        const candidate: BentoGridItem<TWidgetId> = {
          instanceId,
          widgetId,
          col: c,
          row: r,
          size,
          ...(itemConfig ? { config: itemConfig } : {}),
        };
        if (canPlaceBentoRect(items, candidate, config)) {
          return candidate;
        }
      }
    }
  }
  return null;
}

export function canAddBentoWidget<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  widgetId: TWidgetId,
  widgets: Record<TWidgetId, BentoWidgetSpec<TWidgetId>>,
): boolean {
  const spec = widgets[widgetId];
  if (!spec) return false;
  if (spec.allowMultiple) return true;
  return !items.some((item) => item.widgetId === widgetId);
}

export function reorderBentoItem<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  instanceId: string,
  dir: -1 | 1,
  config: BentoGridConfig<TWidgetId>,
): BentoGridItem<TWidgetId>[] | null {
  const ordered = [...items].sort((a, b) => a.row - b.row || a.col - b.col);
  const idx = ordered.findIndex((item) => item.instanceId === instanceId);
  const targetIdx = idx + dir;
  if (idx < 0 || targetIdx < 0 || targetIdx >= ordered.length) return null;

  const current = ordered[idx];
  const target = ordered[targetIdx];
  const others = ordered.filter((_, i) => i !== idx && i !== targetIdx);

  const swapped = trySwapTwoCards(current, target, others, config);
  if (swapped) {
    const [newTarget, newCurrent] = swapped;
    const cmp = newCurrent.row - newTarget.row || newCurrent.col - newTarget.col;
    if ((dir === -1 && cmp < 0) || (dir === 1 && cmp > 0)) {
      return [...others, newTarget, newCurrent];
    }
  }

  const desired = [...ordered];
  [desired[idx], desired[targetIdx]] = [desired[targetIdx], desired[idx]];

  const packed: BentoGridItem<TWidgetId>[] = [];
  let minLinear = 0;
  for (const item of desired) {
    const { colSpan, rowSpan } = getCardSizeSpan(item.size);
    let placed: BentoGridItem<TWidgetId> | null = null;
    for (let r = 0; r <= config.maxRows - rowSpan; r += 1) {
      for (let c = 0; c <= config.cols - colSpan; c += 1) {
        if (r * config.cols + c < minLinear) continue;
        const candidate: BentoGridItem<TWidgetId> = { ...item, col: c, row: r };
        if (canPlaceBentoRect(packed, candidate, config)) {
          placed = candidate;
          minLinear = r * config.cols + c + 1;
          break;
        }
      }
      if (placed) break;
    }
    if (!placed) return null;
    packed.push(placed);
  }

  return packed;
}

export function nudgeBentoItem<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  instanceId: string,
  dCol: number,
  dRow: number,
  config: BentoGridConfig<TWidgetId>,
): BentoGridItem<TWidgetId>[] | null {
  const existing = items.find((item) => item.instanceId === instanceId);
  if (!existing) return null;

  for (let step = 1; step <= config.cols; step += 1) {
    const candidate = clampBentoGridItem(
      {
        ...existing,
        col: existing.col + dCol * step,
        row: existing.row + dRow * step,
      },
      config,
    );
    if (candidate.col === existing.col && candidate.row === existing.row) {
      return null;
    }
    const resolved = resolveBentoGridPlacement(items, candidate, config, "move");
    if (resolved) {
      return resolved;
    }
  }
  return null;
}
