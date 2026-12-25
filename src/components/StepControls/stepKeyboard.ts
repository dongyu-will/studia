import { createSignal, type Accessor } from "solid-js";

export interface StepAnnouncer {
  message: Accessor<string>;
  announce: (text: string) => void;
  clear: () => void;
}

/** Creates a signal-backed polite live-region announcer for discrete step actions. */
export function createStepAnnouncer(): StepAnnouncer {
  const [message, setMessage] = createSignal("");
  return {
    message,
    announce: (text: string) => {
      setMessage(text);
    },
    clear: () => {
      setMessage("");
    },
  };
}

export interface DirectionalStepDelta {
  dx: -1 | 0 | 1;
  dy: -1 | 0 | 1;
}

/** Resolves an arrow key name to a unit 2D step delta, or null for non-arrow keys. */
export function resolveDirectionalStep(key: string): DirectionalStepDelta | null {
  switch (key) {
    case "ArrowLeft":
      return { dx: -1, dy: 0 };
    case "ArrowRight":
      return { dx: 1, dy: 0 };
    case "ArrowUp":
      return { dx: 0, dy: -1 };
    case "ArrowDown":
      return { dx: 0, dy: 1 };
    default:
      return null;
  }
}

export interface DirectionalKeyStepOptions {
  /** Require Shift to be pressed (true) or not pressed (false). Omit to allow both. */
  shiftKey?: boolean;
  /** Require Alt to be pressed (true) or not pressed (false). Omit to allow both. */
  altKey?: boolean;
  /** Disallow Ctrl/Meta modifiers (default: true). */
  ignoreMod?: boolean;
  /** Called for arrow keys with unit deltas (-1 | 0 | 1). Return false to skip preventing default. */
  onStep?: (dx: -1 | 0 | 1, dy: -1 | 0 | 1, event: KeyboardEvent) => boolean | void;
  /** Optional zoom-in handler for `+` / `=`. */
  onZoomIn?: (event: KeyboardEvent) => boolean | void;
  /** Optional zoom-out handler for `-`. */
  onZoomOut?: (event: KeyboardEvent) => boolean | void;
  /** Optional reset handler for `0`. */
  onReset?: (event: KeyboardEvent) => boolean | void;
}

/**
 * Shared keyboard step handler for directional arrow stepping and optional zoom/reset shortcuts.
 * Returns `true` when the key event was handled.
 */
export function handleDirectionalKeyStep(
  event: KeyboardEvent,
  options: DirectionalKeyStepOptions,
): boolean {
  if ((options.ignoreMod ?? true) && (event.ctrlKey || event.metaKey)) {
    return false;
  }

  const delta = resolveDirectionalStep(event.key);
  if (delta && options.onStep) {
    if (options.shiftKey !== undefined && event.shiftKey !== options.shiftKey) {
      return false;
    }
    if (options.altKey !== undefined && event.altKey !== options.altKey) {
      return false;
    }
    const result = options.onStep(delta.dx, delta.dy, event);
    if (result !== false) {
      event.preventDefault();
      return true;
    }
    return false;
  }

  if (options.altKey === true || options.shiftKey === true) {
    return false;
  }

  if ((event.key === "+" || event.key === "=") && options.onZoomIn) {
    const result = options.onZoomIn(event);
    if (result !== false) {
      event.preventDefault();
      return true;
    }
  }

  if (event.key === "-" && options.onZoomOut) {
    const result = options.onZoomOut(event);
    if (result !== false) {
      event.preventDefault();
      return true;
    }
  }

  if (event.key === "0" && options.onReset) {
    const result = options.onReset(event);
    if (result !== false) {
      event.preventDefault();
      return true;
    }
  }

  return false;
}
