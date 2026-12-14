export interface BentoWidgetSpec<
  TWidgetId extends string = string,
  TConfig extends Record<string, unknown> = Record<string, unknown>,
> {
  id: TWidgetId;
  label: string;
  category?: string;
  description?: string;
  defaultW: number;
  defaultH: number;
  minW: number;
  minH: number;
  maxW: number;
  maxH: number;
  allowMultiple?: boolean;
  defaultConfig?: TConfig;
}

export interface BentoGridItem<TWidgetId extends string = string> {
  instanceId: string;
  widgetId: TWidgetId;
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
  config?: Record<string, unknown>;
}

export interface BentoGridConfig<TWidgetId extends string = string> {
  cols: number;
  maxRows: number;
  widgets: Record<TWidgetId, BentoWidgetSpec<TWidgetId>>;
  minEditRows?: number;
}

export type BentoGridPlacementMode = "move" | "resize" | "add";

export function clampBentoNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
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
  a: Pick<BentoGridItem, "col" | "row" | "colSpan" | "rowSpan">,
  b: Pick<BentoGridItem, "col" | "row" | "colSpan" | "rowSpan">,
): boolean {
  return (
    a.col < b.col + b.colSpan &&
    a.col + a.colSpan > b.col &&
    a.row < b.row + b.rowSpan &&
    a.row + a.rowSpan > b.row
  );
}

export function clampBentoGridItem<TWidgetId extends string>(
  item: BentoGridItem<TWidgetId>,
  config: BentoGridConfig<TWidgetId>,
): BentoGridItem<TWidgetId> {
  const spec = config.widgets[item.widgetId];
  const minW = spec?.minW ?? 1;
  const maxW = spec?.maxW ?? config.cols;
  const minH = spec?.minH ?? 1;
  const maxH = spec?.maxH ?? config.maxRows;
  const colSpan = Math.max(minW, Math.min(maxW, Math.round(item.colSpan)));
  const rowSpan = Math.max(minH, Math.min(maxH, Math.round(item.rowSpan)));
  const col = Math.max(0, Math.min(config.cols - colSpan, Math.round(item.col)));
  const row = Math.max(0, Math.min(config.maxRows - rowSpan, Math.round(item.row)));
  const itemConfig = resolveBentoWidgetConfig(config.widgets, item.widgetId, item.config);
  return {
    instanceId: item.instanceId,
    widgetId: item.widgetId,
    col,
    row,
    colSpan,
    rowSpan,
    ...(itemConfig ? { config: itemConfig } : {}),
  };
}

export function canPlaceBentoRect<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  rect: BentoGridItem<TWidgetId>,
  config: Pick<BentoGridConfig<TWidgetId>, "cols" | "maxRows">,
  ignoreInstanceId?: string,
): boolean {
  if (rect.col < 0 || rect.row < 0) return false;
  if (rect.col + rect.colSpan > config.cols) return false;
  if (rect.row + rect.rowSpan > config.maxRows) return false;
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
  const maxBottom = items.reduce((max, item) => Math.max(max, item.row + item.rowSpan), 0);
  if (!editMode) {
    return Math.max(1, Math.min(config.maxRows, maxBottom));
  }
  const minEditRows = config.minEditRows ?? 4;
  return Math.min(config.maxRows, Math.max(minEditRows, maxBottom + 1));
}

export function clampBentoResizeToFreeSpace<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  originItem: BentoGridItem<TWidgetId>,
  targetW: number,
  targetH: number,
  config: BentoGridConfig<TWidgetId>,
): { colSpan: number; rowSpan: number } {
  const spec = config.widgets[originItem.widgetId];
  const minW = spec?.minW ?? 1;
  const maxSpecW = spec?.maxW ?? config.cols;
  const minH = spec?.minH ?? 1;
  const maxSpecH = spec?.maxH ?? config.maxRows;
  const maxW = Math.min(maxSpecW, config.cols - originItem.col);
  const maxH = Math.min(maxSpecH, config.maxRows - originItem.row);
  const clampedTargetW = Math.max(minW, Math.min(maxW, targetW));
  const clampedTargetH = Math.max(minH, Math.min(maxH, targetH));

  const exactCandidate: BentoGridItem<TWidgetId> = {
    ...originItem,
    colSpan: clampedTargetW,
    rowSpan: clampedTargetH,
  };
  if (canPlaceBentoRect(items, exactCandidate, config, originItem.instanceId)) {
    return { colSpan: clampedTargetW, rowSpan: clampedTargetH };
  }

  let bestW = originItem.colSpan;
  let bestH = originItem.rowSpan;
  let bestScore = Infinity;

  for (let w = minW; w <= clampedTargetW; w += 1) {
    for (let h = minH; h <= clampedTargetH; h += 1) {
      const candidate: BentoGridItem<TWidgetId> = {
        ...originItem,
        colSpan: w,
        rowSpan: h,
      };
      if (!canPlaceBentoRect(items, candidate, config, originItem.instanceId)) continue;
      const dw = clampedTargetW - w;
      const dh = clampedTargetH - h;
      const score = dw * dw + dh * dh;
      if (score < bestScore || (score === bestScore && w * h > bestW * bestH)) {
        bestScore = score;
        bestW = w;
        bestH = h;
      }
    }
  }

  return { colSpan: bestW, rowSpan: bestH };
}

function trySwapTwoCards<TWidgetId extends string>(
  existing: BentoGridItem<TWidgetId>,
  victim: BentoGridItem<TWidgetId>,
  nonVictimOthers: readonly BentoGridItem<TWidgetId>[],
  config: BentoGridConfig<TWidgetId>,
): [BentoGridItem<TWidgetId>, BentoGridItem<TWidgetId>] | null {
  const sameRowSameHeight = existing.row === victim.row && existing.rowSpan === victim.rowSpan;
  if (sameRowSameHeight && existing.col + existing.colSpan === victim.col) {
    const movedRight: BentoGridItem<TWidgetId> = {
      ...existing,
      col: existing.col + victim.colSpan,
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
  if (sameRowSameHeight && victim.col + victim.colSpan === existing.col) {
    const movedLeft: BentoGridItem<TWidgetId> = {
      ...existing,
      col: victim.col,
    };
    const victimRight: BentoGridItem<TWidgetId> = {
      ...victim,
      col: victim.col + existing.colSpan,
    };
    if (
      !bentoRectsOverlap(movedLeft, victimRight) &&
      canPlaceBentoRect(nonVictimOthers, movedLeft, config) &&
      canPlaceBentoRect(nonVictimOthers, victimRight, config)
    ) {
      return [victimRight, movedLeft];
    }
  }

  const sameColSameWidth = existing.col === victim.col && existing.colSpan === victim.colSpan;
  if (sameColSameWidth && existing.row + existing.rowSpan === victim.row) {
    const movedBottom: BentoGridItem<TWidgetId> = {
      ...existing,
      row: existing.row + victim.rowSpan,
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
  if (sameColSameWidth && victim.row + victim.rowSpan === existing.row) {
    const movedTop: BentoGridItem<TWidgetId> = {
      ...existing,
      row: victim.row,
    };
    const victimBottom: BentoGridItem<TWidgetId> = {
      ...victim,
      row: victim.row + existing.rowSpan,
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

  if (mode === "resize" || mode === "add") {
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

export function findFirstAvailableBentoSlot<TWidgetId extends string>(
  items: readonly BentoGridItem<TWidgetId>[],
  widgetId: TWidgetId,
  instanceId: string,
  config: BentoGridConfig<TWidgetId>,
  itemConfig?: Record<string, unknown>,
): BentoGridItem<TWidgetId> | null {
  const spec = config.widgets[widgetId];
  if (!spec) return null;
  const trySizes: { w: number; h: number }[] = [];
  for (let w = spec.defaultW; w >= spec.minW; w -= 1) {
    for (let h = spec.defaultH; h >= spec.minH; h -= 1) {
      trySizes.push({ w, h });
    }
  }
  for (const { w, h } of trySizes) {
    for (let r = 0; r <= config.maxRows - h; r += 1) {
      for (let c = 0; c <= config.cols - w; c += 1) {
        const candidate: BentoGridItem<TWidgetId> = {
          instanceId,
          widgetId,
          col: c,
          row: r,
          colSpan: w,
          rowSpan: h,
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
    let placed: BentoGridItem<TWidgetId> | null = null;
    for (let r = 0; r <= config.maxRows - item.rowSpan; r += 1) {
      for (let c = 0; c <= config.cols - item.colSpan; c += 1) {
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
