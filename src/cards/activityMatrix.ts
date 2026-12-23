export type ActivityHeatmapLevel = 0 | 1 | 2 | 3 | 4;
export type ActivityHeatmapTone = "success" | "accent" | "warning";

export interface ActivityHeatmapDay {
  id?: string;
  date: string;
  count: number;
  level?: ActivityHeatmapLevel;
  label?: string;
  disabled?: boolean;
}

export interface ActivityHeatmapMatrixCell {
  id: string;
  row: number;
  col: number;
  day: ActivityHeatmapDay | null;
  level: ActivityHeatmapLevel;
  disabled: boolean;
}

export interface ActivityHeatmapMatrix {
  rows: number;
  cols: number;
  maxCount: number;
  cells: ActivityHeatmapMatrixCell[];
}

/**
 * Maps a non-negative activity count to a discrete 0..4 heatmap intensity level.
 */
export function computeHeatmapLevel(count: number, maxCount: number): ActivityHeatmapLevel {
  if (!Number.isFinite(count) || count <= 0) return 0;
  if (!Number.isFinite(maxCount) || maxCount <= 0) return 1;
  const ratio = Math.min(1, count / maxCount);
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

/**
 * Organizes linear daily activity records into a column-major heatmap matrix
 * (default 7 rows per week column, oldest left to newest right).
 */
export function buildActivityHeatmapMatrix(
  days: readonly ActivityHeatmapDay[],
  rawRows = 7,
  maxCountOverride?: number,
): ActivityHeatmapMatrix {
  const rows = Number.isFinite(rawRows) ? Math.max(1, Math.floor(rawRows)) : 7;
  if (days.length === 0) {
    return { rows, cols: 0, maxCount: 0, cells: [] };
  }

  let maxCount = 0;
  for (const day of days) {
    if (Number.isFinite(day.count) && day.count > maxCount) {
      maxCount = day.count;
    }
  }
  if (
    maxCountOverride !== undefined &&
    Number.isFinite(maxCountOverride) &&
    maxCountOverride > maxCount
  ) {
    maxCount = maxCountOverride;
  }

  const cols = Math.ceil(days.length / rows);
  const cells: ActivityHeatmapMatrixCell[] = [];

  for (let col = 0; col < cols; col += 1) {
    for (let row = 0; row < rows; row += 1) {
      const idx = col * rows + row;
      const day = idx < days.length ? days[idx] : null;
      const level: ActivityHeatmapLevel = day
        ? (day.level ?? computeHeatmapLevel(day.count, maxCount))
        : 0;
      const disabled = !day || Boolean(day.disabled);
      cells.push({
        id: day?.id ?? day?.date ?? `pad-${col}-${row}`,
        row,
        col,
        day,
        level,
        disabled,
      });
    }
  }

  return { rows, cols, maxCount, cells };
}
