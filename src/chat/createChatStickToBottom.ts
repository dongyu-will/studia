import { createStickToBottom } from "@ui-sdk/core";
import { createEffect, createSignal } from "solid-js";

export interface ChatStickToBottomOptions {
  /** Distance from bottom (px) still considered pinned to bottom. Defaults to `28`. */
  threshold?: number;
}

export interface ChatStickToBottomController {
  setViewportEl: (el: HTMLElement | undefined) => void;
  scrollToBottom: (behavior?: ScrollBehavior) => void;
  showJumpToBottom: () => boolean;
  hasUnseen: () => boolean;
}

/**
 * Tracks chat scroll pinning via `@ui-sdk/core`'s `createStickToBottom`
 * and exposes reactive bottom-jump & unseen indicators.
 */
export function createChatStickToBottom(
  options?: ChatStickToBottomOptions,
): ChatStickToBottomController {
  const [stickState, setStickState] = createSignal({
    following: true,
    atBottom: true,
    unseen: false,
  });
  const stick = createStickToBottom({
    threshold: options?.threshold ?? 28,
    onChange: (next) => setStickState(next),
  });
  const [viewportEl, setViewportEl] = createSignal<HTMLElement | undefined>(undefined, {
    ownedWrite: true,
  });

  createEffect(
    () => viewportEl(),
    (el) => (el ? stick.connect(el) : undefined),
  );

  function scrollToBottom(behavior: ScrollBehavior = "instant") {
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        stick.scrollToBottom({ behavior });
      });
    } else {
      stick.scrollToBottom({ behavior });
    }
  }

  return {
    setViewportEl,
    scrollToBottom,
    showJumpToBottom: () => !stickState().following && !stickState().atBottom,
    hasUnseen: () => stickState().unseen,
  };
}
