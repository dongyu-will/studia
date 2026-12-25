import type { JSX } from "@solidjs/web";
import { bindLayer, position, type VirtualAnchor } from "@ui-sdk/core";
import { createEffect, createSignal, omit, onSettled, Show } from "solid-js";
import { callEventHandler, forwardComposedRef } from "../../internal/compose";
import { Toolbar, type ToolbarProps } from "../Toolbar/Toolbar";

export interface SelectionRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ResolvedSelection<T extends object> = T & {
  rect: SelectionRect;
};

export interface SelectionAnchorOptions<T extends object> {
  hostSelector: string;
  ignoreSelector?: string;
  minLength?: number;
  maxLength?: number;
  maxRawLength?: number;
  measureLength?: (excerpt: string) => number;
  extractText?: (range: Range) => string;
  disabled?: () => boolean;
  resetKey?: () => unknown;
  resolve: (ctx: { host: HTMLElement; excerpt: string; range: Range }) => T | null;
}

const BASE_IGNORE_SELECTOR = 'input, textarea, [contenteditable="true"]';

function createTransientScheduler() {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let rafId: number | undefined;
  return {
    schedule(fn: () => void, delayMs: number) {
      this.clear();
      const queueFrame = () => {
        rafId = requestAnimationFrame(() => {
          rafId = undefined;
          fn();
        });
      };
      if (delayMs <= 0) {
        queueFrame();
        return;
      }
      timeoutId = setTimeout(() => {
        timeoutId = undefined;
        queueFrame();
      }, delayMs);
    },
    clear() {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
        timeoutId = undefined;
      }
      if (rafId !== undefined) {
        cancelAnimationFrame(rafId);
        rafId = undefined;
      }
    },
  };
}

export function toSelectionVirtualAnchor(rect: SelectionRect): VirtualAnchor {
  return {
    getBoundingClientRect: () => ({
      x: rect.x,
      y: rect.y,
      left: rect.x,
      top: rect.y,
      right: rect.x + rect.width,
      bottom: rect.y + rect.height,
      width: rect.width,
      height: rect.height,
      toJSON: () => ({}),
    }),
  };
}

export function clearBrowserSelection(): void {
  if (typeof window === "undefined") return;
  window.getSelection()?.removeAllRanges();
}

export function createSelectionAnchor<T extends object>(options: SelectionAnchorOptions<T>) {
  const [selection, setSelection] = createSignal<ResolvedSelection<T> | null>(null);
  const [toolbarEl, setToolbarEl] = createSignal<HTMLDivElement | undefined>(undefined, {
    ownedWrite: true,
  });

  const ignoreSelector = options.ignoreSelector
    ? `${BASE_IGNORE_SELECTOR}, ${options.ignoreSelector}`
    : BASE_IGNORE_SELECTOR;
  const minLength = options.minLength ?? 1;
  const maxLength = options.maxLength ?? 240;
  const maxRawLength = options.maxRawLength ?? Math.max(maxLength, 2400);

  const selectionScheduler = createTransientScheduler();

  function clearSelection() {
    selectionScheduler.clear();
    setSelection(null);
  }

  function inspectCurrentSelection() {
    if (options.disabled?.()) {
      setSelection(null);
      return;
    }

    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      setSelection(null);
      return;
    }

    const range = sel.getRangeAt(0);
    const anchorEl =
      sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
    const focusEl = sel.focusNode instanceof Element ? sel.focusNode : sel.focusNode?.parentElement;

    if (!anchorEl || !focusEl) {
      setSelection(null);
      return;
    }

    if (anchorEl.closest(ignoreSelector) || focusEl.closest(ignoreSelector)) {
      setSelection(null);
      return;
    }

    const startHost = anchorEl.closest<HTMLElement>(options.hostSelector);
    const endHost = focusEl.closest<HTMLElement>(options.hostSelector);
    if (!startHost || startHost !== endHost) {
      setSelection(null);
      return;
    }

    const excerpt = options.extractText ? options.extractText(range) : range.toString().trim();
    const measuredLength = options.measureLength ? options.measureLength(excerpt) : excerpt.length;
    if (
      excerpt.length === 0 ||
      excerpt.length > maxRawLength ||
      measuredLength < minLength ||
      measuredLength > maxLength
    ) {
      setSelection(null);
      return;
    }

    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setSelection(null);
      return;
    }

    const resolved = options.resolve({ host: startHost, excerpt, range });
    if (!resolved) {
      setSelection(null);
      return;
    }

    setSelection(() => ({
      ...resolved,
      rect: {
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
      },
    }));
  }

  createEffect(
    () => [selection(), toolbarEl()] as const,
    ([snap, el]) => {
      if (!snap || !el || !el.isConnected) return;
      const anchor = toSelectionVirtualAnchor(snap.rect);
      const cleanPosition = position(anchor, el, {
        side: "top",
        align: "center",
        sideOffset: 8,
        collisionPadding: 8,
      });
      const cleanLayer = bindLayer(el, {
        onDismiss: () => clearSelection(),
      });
      return () => {
        cleanLayer();
        cleanPosition();
      };
    },
  );

  if (options.disabled) {
    const readDisabled = options.disabled;
    createEffect(
      () => Boolean(readDisabled()),
      (disabled) => {
        if (disabled) {
          clearSelection();
        }
      },
    );
  }

  if (options.resetKey) {
    const readResetKey = options.resetKey;
    createEffect(
      () => readResetKey(),
      () => {
        clearSelection();
      },
    );
  }

  onSettled(() => {
    const handleMouseUp = (event: MouseEvent) => {
      const el = toolbarEl();
      if (el && el.contains(event.target as Node)) return;
      selectionScheduler.schedule(inspectCurrentSelection, 0);
    };

    const handleTouchEnd = (event: TouchEvent) => {
      const el = toolbarEl();
      if (el && el.contains(event.target as Node)) return;
      selectionScheduler.schedule(inspectCurrentSelection, 120);
    };

    const handleSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        selectionScheduler.clear();
        if (selection()) {
          clearSelection();
        }
        return;
      }
      selectionScheduler.schedule(inspectCurrentSelection, 180);
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.shiftKey || event.key.startsWith("Arrow")) {
        selectionScheduler.schedule(inspectCurrentSelection, 0);
      }
    };

    const handleScroll = () => {
      selectionScheduler.clear();
      if (selection()) {
        clearSelection();
      }
    };

    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("touchend", handleTouchEnd, { passive: true });
    document.addEventListener("selectionchange", handleSelectionChange);
    document.addEventListener("keyup", handleKeyUp);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      selectionScheduler.clear();
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("touchend", handleTouchEnd);
      document.removeEventListener("selectionchange", handleSelectionChange);
      document.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("scroll", handleScroll, true);
    };
  });

  return { selection, clearSelection, setToolbarEl };
}

export interface SelectionFloatingToolbarProps<T extends { rect: SelectionRect }> extends Omit<
  ToolbarProps,
  "children" | "aria-label" | "class" | "variant" | "floating"
> {
  ariaLabel: string;
  selection: T | null;
  onToolbarRef: (el: HTMLDivElement | undefined) => void;
  class?: string;
  children: (selection: () => T) => JSX.Element;
}

export function SelectionFloatingToolbar<T extends { rect: SelectionRect }>(
  props: SelectionFloatingToolbarProps<T>,
) {
  const rest = omit(
    props,
    "ariaLabel",
    "selection",
    "onToolbarRef",
    "class",
    "children",
    "ref",
    "onMouseDown",
  );
  return (
    <Show when={props.selection}>
      {(snap) => (
        <Toolbar
          {...rest}
          ref={forwardComposedRef(
            () => props.ref as JSX.Ref<HTMLDivElement> | undefined,
            (el: HTMLDivElement) => {
              props.onToolbarRef(el);
            },
          )}
          variant="plain"
          floating
          aria-label={props.ariaLabel}
          onMouseDown={(e) => {
            callEventHandler(props.onMouseDown, e);
            e.preventDefault();
          }}
          class={
            props.class
              ? `st-floating st-selection-toolbar ${props.class}`
              : "st-floating st-selection-toolbar"
          }
        >
          {props.children(snap)}
        </Toolbar>
      )}
    </Show>
  );
}
