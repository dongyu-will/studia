export interface CursorRangeTarget {
  start: number;
  end: number;
  expectedText?: string;
}

export type CursorRemapResult =
  | { action: "update"; start: number; end: number; expectedText?: string }
  | { action: "skip" };

/**
 * Remaps a queued cursor replacement after an earlier recognition splices into the same line.
 * Identical selections collapse to `nextCaret` so sequential writes append instead of overwriting;
 * partial overlaps with an `expectedText` guard return `skip` to trigger conflict fallback.
 */
export function remapQueuedCursorTarget(params: {
  target: CursorRangeTarget;
  spliceStart: number;
  spliceEnd: number;
  nextCaret: number;
  delta: number;
  previousBase: string;
  nextBase: string;
  wasBlankLine: boolean;
}): CursorRemapResult {
  const { target, spliceStart, spliceEnd, nextCaret, delta, previousBase, nextBase, wasBlankLine } =
    params;

  if (target.expectedText !== undefined && target.expectedText !== previousBase) {
    return { action: "skip" };
  }

  const otherStart = Math.max(0, Math.min(previousBase.length, target.start));
  const otherEnd = Math.max(otherStart, Math.min(previousBase.length, target.end));
  const expected = target.expectedText !== undefined ? { expectedText: nextBase } : {};

  if (wasBlankLine || (otherStart === spliceStart && otherEnd === spliceEnd)) {
    return { action: "update", start: nextCaret, end: nextCaret, ...expected };
  }
  if (otherEnd <= spliceStart) {
    return { action: "update", start: otherStart, end: otherEnd, ...expected };
  }
  if (otherStart >= spliceEnd) {
    const nextStart = Math.max(0, Math.min(nextBase.length, otherStart + delta));
    const nextEnd = Math.max(nextStart, Math.min(nextBase.length, otherEnd + delta));
    return { action: "update", start: nextStart, end: nextEnd, ...expected };
  }
  if (target.expectedText !== undefined) {
    return { action: "skip" };
  }
  return { action: "update", start: nextCaret, end: nextCaret };
}
