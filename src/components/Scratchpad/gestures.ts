export const MULTI_TOUCH_TAP_MAX_DURATION_MS = 300;
export const MULTI_TOUCH_TAP_MAX_MOVE_PX = 14;
export const TOUCH_PAN_SLOP_PX = 4;
export const PEN_PALM_COOLDOWN_MS = 350;
export const PALM_CONTACT_MAX_PX = 30;

export interface TouchPalmSnapshot {
  pointerType: string;
  width?: number;
  height?: number;
}

export function isLikelyPalmContact(event: TouchPalmSnapshot): boolean {
  if (event.pointerType !== "touch") return false;
  const largeWidth =
    typeof event.width === "number" &&
    Number.isFinite(event.width) &&
    event.width > PALM_CONTACT_MAX_PX;
  const largeHeight =
    typeof event.height === "number" &&
    Number.isFinite(event.height) &&
    event.height > PALM_CONTACT_MAX_PX;
  return largeWidth || largeHeight;
}

export function shouldRejectPalmTouch(
  event: TouchPalmSnapshot,
  state: {
    hasActiveNonTouchPointer: boolean;
    hasTempEraser: boolean;
    lastPenTimestampMs: number;
    nowMs: number;
    penSessionActive?: boolean;
  },
): boolean {
  if (event.pointerType !== "touch") return false;
  if (state.hasActiveNonTouchPointer || state.hasTempEraser) return true;
  const hasPenSession = state.penSessionActive ?? state.lastPenTimestampMs > 0;
  if (hasPenSession && isLikelyPalmContact(event)) return true;
  if (
    state.lastPenTimestampMs > 0 &&
    state.nowMs >= state.lastPenTimestampMs &&
    state.nowMs - state.lastPenTimestampMs < PEN_PALM_COOLDOWN_MS
  ) {
    return true;
  }
  return false;
}

export interface StylusPointerSnapshot {
  pointerType: string;
  button: number;
  buttons: number;
}

export function isStylusEraserPointer(event: StylusPointerSnapshot): boolean {
  if (event.pointerType !== "pen") return false;
  return (
    event.button === 2 ||
    event.button === 5 ||
    (event.buttons & 2) !== 0 ||
    (event.buttons & 32) !== 0
  );
}

export function shouldSuppressCanvasContextMenu(
  event: { pointerType?: string },
  lastPointerType: string | null,
  lastPenTimestampMs: number,
  nowMs: number,
): boolean {
  if (event.pointerType === "pen" || event.pointerType === "touch") return true;
  if (!event.pointerType && lastPointerType === "touch") return true;
  if (!event.pointerType && lastPointerType === "pen" && nowMs - lastPenTimestampMs < 1000) {
    return true;
  }
  return false;
}

export interface TouchPointerInput {
  pointerId: number;
  clientX: number;
  clientY: number;
}

export interface TouchPointRecord {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
}

export type TouchDownOutcome = "single-draw" | "hold" | "promoted" | "viewport";
export type TouchMoveOutcome = "single-draw" | "hold" | "promoted" | "viewport" | "none";
export type TouchEndOutcome = "single-draw" | "hold" | "undo" | "redo" | "viewport" | "none";

type TouchPhase = "idle" | "single-draw" | "pending-pan" | "tap-candidate" | "viewport";

export interface TouchGestureOptions {
  now?: () => number;
  setTimeout?: (fn: () => void, ms: number) => number;
  clearTimeout?: (id: number) => void;
  onCancelSingleDraw: () => void;
  onPromoteToViewport: (touches: TouchPointRecord[]) => void;
  onUndo: () => void;
  onRedo: () => void;
}

export function createTouchGestureController(options: TouchGestureOptions) {
  const now = options.now ?? (() => Date.now());
  const scheduleTimeout =
    options.setTimeout ??
    ((fn: () => void, ms: number) =>
      typeof window !== "undefined" ? window.setTimeout(fn, ms) : 0);
  const cancelTimeout =
    options.clearTimeout ??
    ((id: number) => {
      if (typeof window !== "undefined") window.clearTimeout(id);
    });

  const active = new Map<number, TouchPointRecord>();
  let phase: TouchPhase = "idle";
  let firstDownAt = 0;
  let maxTouches = 0;
  let hasLiftedAny = false;
  let cancelled = false;
  let timerId: number | undefined;

  function clearTimer() {
    if (timerId !== undefined) {
      cancelTimeout(timerId);
      timerId = undefined;
    }
  }

  function resetAll() {
    clearTimer();
    active.clear();
    phase = "idle";
    firstDownAt = 0;
    maxTouches = 0;
    hasLiftedAny = false;
    cancelled = false;
  }

  function armDurationTimer(remainingMs: number) {
    clearTimer();
    timerId = scheduleTimeout(
      () => {
        timerId = undefined;
        if (phase === "tap-candidate" || phase === "pending-pan") {
          promoteActiveToViewport(false);
        }
      },
      Math.max(0, remainingMs),
    );
  }

  function maxDisplacementFromStart(): number {
    let maxDist = 0;
    for (const pt of active.values()) {
      const dist = Math.hypot(pt.lastX - pt.startX, pt.lastY - pt.startY);
      if (dist > maxDist) maxDist = dist;
    }
    return maxDist;
  }

  function promoteActiveToViewport(anchorAtLast: boolean) {
    clearTimer();
    phase = "viewport";
    const snapshotTouches: TouchPointRecord[] = [];
    for (const pt of active.values()) {
      if (anchorAtLast) {
        pt.startX = pt.lastX;
        pt.startY = pt.lastY;
      }
      snapshotTouches.push({ ...pt });
    }
    options.onPromoteToViewport(snapshotTouches);
  }

  function onPointerDown(input: TouchPointerInput, config: { panMode: boolean }): TouchDownOutcome {
    const t = now();
    const record: TouchPointRecord = {
      pointerId: input.pointerId,
      startX: input.clientX,
      startY: input.clientY,
      lastX: input.clientX,
      lastY: input.clientY,
    };

    if (phase === "viewport") {
      active.set(input.pointerId, record);
      return "viewport";
    }

    if (phase === "idle") {
      active.clear();
      active.set(input.pointerId, record);
      firstDownAt = t;
      maxTouches = 1;
      hasLiftedAny = false;
      cancelled = false;
      if (config.panMode) {
        phase = "pending-pan";
        armDurationTimer(MULTI_TOUCH_TAP_MAX_DURATION_MS);
        return "hold";
      }
      phase = "single-draw";
      return "single-draw";
    }

    const elapsed = t - firstDownAt;

    if (phase === "single-draw") {
      const exceededBeforeSecond =
        maxDisplacementFromStart() > MULTI_TOUCH_TAP_MAX_MOVE_PX ||
        elapsed > MULTI_TOUCH_TAP_MAX_DURATION_MS ||
        hasLiftedAny;
      options.onCancelSingleDraw();
      active.set(input.pointerId, record);
      maxTouches = Math.max(maxTouches, active.size);
      if (exceededBeforeSecond) {
        promoteActiveToViewport(true);
        return "promoted";
      }
      phase = "tap-candidate";
      armDurationTimer(MULTI_TOUCH_TAP_MAX_DURATION_MS - elapsed);
      return "hold";
    }

    // phase is 'pending-pan' or 'tap-candidate'
    active.set(input.pointerId, record);
    if (hasLiftedAny || active.size > 3 || elapsed > MULTI_TOUCH_TAP_MAX_DURATION_MS) {
      cancelled = true;
      promoteActiveToViewport(false);
      return "promoted";
    }

    phase = "tap-candidate";
    maxTouches = Math.max(maxTouches, active.size);
    armDurationTimer(MULTI_TOUCH_TAP_MAX_DURATION_MS - elapsed);
    return "hold";
  }

  function onPointerMove(input: TouchPointerInput): TouchMoveOutcome {
    const pt = active.get(input.pointerId);
    if (!pt) return "none";

    pt.lastX = input.clientX;
    pt.lastY = input.clientY;

    if (phase === "viewport") return "viewport";
    if (phase === "single-draw") return "single-draw";

    const dist = Math.hypot(pt.lastX - pt.startX, pt.lastY - pt.startY);
    const elapsed = now() - firstDownAt;

    if (phase === "pending-pan") {
      if (dist > TOUCH_PAN_SLOP_PX || elapsed > MULTI_TOUCH_TAP_MAX_DURATION_MS) {
        promoteActiveToViewport(false);
        return "promoted";
      }
      return "hold";
    }

    if (phase === "tap-candidate") {
      if (dist > MULTI_TOUCH_TAP_MAX_MOVE_PX || elapsed > MULTI_TOUCH_TAP_MAX_DURATION_MS) {
        promoteActiveToViewport(false);
        return "promoted";
      }
      return "hold";
    }

    return "none";
  }

  function finishTouch(pointerId: number, isCancel: boolean): TouchEndOutcome {
    if (!active.has(pointerId)) return "none";

    const currentPhase = phase;
    active.delete(pointerId);

    if (isCancel) {
      cancelled = true;
    } else {
      hasLiftedAny = true;
    }

    if (currentPhase === "viewport") {
      if (active.size === 0) resetAll();
      return "viewport";
    }

    if (currentPhase === "single-draw") {
      if (active.size === 0) resetAll();
      return "single-draw";
    }

    if (active.size > 0) {
      if (isCancel) {
        clearTimer();
      }
      return "hold";
    }

    // All touches lifted before promotion
    const elapsed = now() - firstDownAt;
    const withinThreshold =
      !cancelled && elapsed <= MULTI_TOUCH_TAP_MAX_DURATION_MS && currentPhase === "tap-candidate";
    const touchPeak = maxTouches;

    resetAll();

    if (withinThreshold && touchPeak === 2) {
      options.onUndo();
      return "undo";
    }
    if (withinThreshold && touchPeak === 3) {
      options.onRedo();
      return "redo";
    }
    return "none";
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp(pointerId: number): TouchEndOutcome {
      return finishTouch(pointerId, false);
    },
    onPointerCancel(pointerId: number): TouchEndOutcome {
      return finishTouch(pointerId, true);
    },
    hasPointer(pointerId: number): boolean {
      return active.has(pointerId);
    },
    isPreViewportGesture(): boolean {
      return phase === "pending-pan" || phase === "tap-candidate";
    },
    reset: resetAll,
  };
}
