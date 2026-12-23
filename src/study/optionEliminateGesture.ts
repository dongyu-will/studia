export const OPTION_LONG_PRESS_MS = 400;
export const OPTION_LONG_PRESS_MOVE_TOLERANCE_PX = 10;
const SUPPRESS_RELEASE_MS = 400;
const TOUCH_CONTEXTMENU_GUARD_MS = 1000;

export type OptionEliminatePointerEvent = Pick<
  PointerEvent,
  "pointerId" | "pointerType" | "button" | "isPrimary" | "clientX" | "clientY"
>;

export interface OptionEliminateContextMenuEvent {
  preventDefault: () => void;
  pointerType?: string;
}

export interface OptionEliminateClickEvent {
  preventDefault: () => void;
}

export interface OptionEliminateGestureOptions {
  canEliminate: () => boolean;
  isEliminated: (optionId: string) => boolean;
  onToggle: (optionId: string) => void;
  delayMs?: number;
  moveTolerancePx?: number;
  now?: () => number;
  setTimer?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimer?: (id: ReturnType<typeof setTimeout>) => void;
  onVibrate?: () => void;
  windowTarget?: Pick<Window, "addEventListener" | "removeEventListener"> | null;
}

export interface OptionEliminateItemHandlers {
  onPointerDown: (event: OptionEliminatePointerEvent) => void;
  onPointerMove: (event: OptionEliminatePointerEvent) => void;
  onPointerUp: (event: Pick<PointerEvent, "pointerId">) => void;
  onPointerCancel: (event: Pick<PointerEvent, "pointerId">) => void;
  onPointerLeave: (event: Pick<PointerEvent, "pointerId">) => void;
  onContextMenu: (event: OptionEliminateContextMenuEvent) => void;
  onClick: (event: OptionEliminateClickEvent) => void;
}

export interface OptionEliminateGesture {
  onPointerDown: (optionId: string, event: OptionEliminatePointerEvent) => void;
  onPointerMove: (event: OptionEliminatePointerEvent) => void;
  onPointerUp: (event: Pick<PointerEvent, "pointerId">) => void;
  onPointerCancel: (event: Pick<PointerEvent, "pointerId">) => void;
  onPointerLeave: (event: Pick<PointerEvent, "pointerId">) => void;
  onContextMenu: (optionId: string, event: OptionEliminateContextMenuEvent) => void;
  onClick: (optionId: string, event: OptionEliminateClickEvent) => void;
  getItemProps: (optionId: string) => OptionEliminateItemHandlers;
  cancel: () => void;
}

function defaultVibrate(): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(10);
    }
  } catch {
    // Ignore vibration errors in restricted environments.
  }
}

/**
 * Coordinates long-press (touch/mouse/pen), desktop right-click, and click-to-restore
 * option elimination while suppressing duplicate contextmenu/click events after a long press.
 */
export function createOptionEliminateGesture(
  options: OptionEliminateGestureOptions,
): OptionEliminateGesture {
  const delayMs = options.delayMs ?? OPTION_LONG_PRESS_MS;
  const moveTolerancePx = options.moveTolerancePx ?? OPTION_LONG_PRESS_MOVE_TOLERANCE_PX;
  const now = options.now ?? (() => Date.now());
  const setTimer = options.setTimer ?? ((fn, ms) => globalThis.setTimeout(fn, ms));
  const clearTimer = options.clearTimer ?? ((id) => globalThis.clearTimeout(id));
  const onVibrate = options.onVibrate ?? defaultVibrate;
  const windowTarget =
    options.windowTarget !== undefined
      ? options.windowTarget
      : typeof window !== "undefined"
        ? window
        : null;

  let activePress: {
    optionId: string;
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
    timerId: ReturnType<typeof setTimeout>;
  } | null = null;
  let suppressedClickOptionId: string | null = null;
  let suppressCleanupTimer: ReturnType<typeof setTimeout> | null = null;
  let releaseListenerCleanup: (() => void) | null = null;
  let lastPointerType = "";
  let lastTouchLikeAt = -Infinity;

  function clearActivePress() {
    if (!activePress) return;
    clearTimer(activePress.timerId);
    activePress = null;
  }

  function clearSuppression() {
    suppressedClickOptionId = null;
    if (suppressCleanupTimer !== null) {
      clearTimer(suppressCleanupTimer);
      suppressCleanupTimer = null;
    }
    if (releaseListenerCleanup) {
      releaseListenerCleanup();
      releaseListenerCleanup = null;
    }
  }

  function armReleaseCleanup() {
    if (!windowTarget) return;
    const onRelease = () => {
      if (releaseListenerCleanup) {
        releaseListenerCleanup();
        releaseListenerCleanup = null;
      }
      if (suppressedClickOptionId === null) return;
      if (suppressCleanupTimer !== null) {
        clearTimer(suppressCleanupTimer);
      }
      suppressCleanupTimer = setTimer(() => {
        suppressCleanupTimer = null;
        suppressedClickOptionId = null;
      }, SUPPRESS_RELEASE_MS);
    };
    windowTarget.addEventListener("pointerup", onRelease, { once: true });
    windowTarget.addEventListener("pointercancel", onRelease, { once: true });
    releaseListenerCleanup = () => {
      windowTarget.removeEventListener("pointerup", onRelease);
      windowTarget.removeEventListener("pointercancel", onRelease);
    };
  }

  function onPointerDown(optionId: string, event: OptionEliminatePointerEvent) {
    clearSuppression();
    lastPointerType = event.pointerType || "";
    if (lastPointerType === "touch" || lastPointerType === "pen") {
      lastTouchLikeAt = now();
    }
    clearActivePress();
    if (!options.canEliminate() || event.button !== 0 || event.isPrimary === false) {
      return;
    }
    const pointerType = lastPointerType;
    const timerId = setTimer(() => {
      if (!activePress || activePress.optionId !== optionId) return;
      activePress = null;
      if (!options.canEliminate()) return;
      suppressedClickOptionId = optionId;
      if (pointerType === "touch" || pointerType === "pen") {
        lastTouchLikeAt = now();
        onVibrate();
      }
      armReleaseCleanup();
      options.onToggle(optionId);
    }, delayMs);
    activePress = {
      optionId,
      pointerId: event.pointerId,
      pointerType,
      startX: event.clientX,
      startY: event.clientY,
      timerId,
    };
  }

  function onPointerMove(event: OptionEliminatePointerEvent) {
    if (!activePress || event.pointerId !== activePress.pointerId) return;
    if (
      Math.hypot(event.clientX - activePress.startX, event.clientY - activePress.startY) >
      moveTolerancePx
    ) {
      clearActivePress();
    }
  }

  function onPointerUp(event: Pick<PointerEvent, "pointerId">) {
    if (activePress && event.pointerId === activePress.pointerId) {
      clearActivePress();
    }
  }

  function onPointerCancel(event: Pick<PointerEvent, "pointerId">) {
    if (activePress && event.pointerId === activePress.pointerId) {
      clearActivePress();
    }
  }

  function onPointerLeave(event: Pick<PointerEvent, "pointerId">) {
    if (activePress && event.pointerId === activePress.pointerId) {
      clearActivePress();
    }
  }

  function onContextMenu(optionId: string, event: OptionEliminateContextMenuEvent) {
    if (!options.canEliminate()) return;
    event.preventDefault();
    const eventPtrType = typeof event.pointerType === "string" ? event.pointerType : "";
    const ptrType = eventPtrType || lastPointerType;
    const isTouchLike =
      ptrType === "touch" ||
      ptrType === "pen" ||
      now() - lastTouchLikeAt < TOUCH_CONTEXTMENU_GUARD_MS;
    if (isTouchLike || suppressedClickOptionId === optionId || activePress?.optionId === optionId) {
      return;
    }
    options.onToggle(optionId);
  }

  function onClick(optionId: string, event: OptionEliminateClickEvent) {
    if (suppressedClickOptionId === optionId) {
      clearSuppression();
      event.preventDefault();
      return;
    }
    if (options.canEliminate() && options.isEliminated(optionId)) {
      event.preventDefault();
      options.onToggle(optionId);
    }
  }

  function getItemProps(optionId: string): OptionEliminateItemHandlers {
    return {
      onPointerDown: (event) => onPointerDown(optionId, event),
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onPointerLeave,
      onContextMenu: (event) => onContextMenu(optionId, event),
      onClick: (event) => onClick(optionId, event),
    };
  }

  function cancel() {
    clearActivePress();
    clearSuppression();
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onPointerLeave,
    onContextMenu,
    onClick,
    getItemProps,
    cancel,
  };
}
