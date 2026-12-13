import {
  bindDrag,
  bindDragPreview,
  createAutoScroll,
  createRovingFocus,
  createTransfer,
  css,
  definePrimitive,
  dragThreshold,
  isRTL,
  transferMessage,
  type DragPreview,
  type TransferDraft,
  type TransferLists,
  type TransferReason,
} from "@ui-sdk/core";
import { usePart, usePrimitive, type PartProps } from "@ui-sdk/solid/primitive";
import { omit } from "solid-js";

export type { TransferDraft, TransferLists, TransferReason };

export interface TransferDetails {
  reason: TransferReason;
  event?: Event;
  key: string;
  from: string;
  to: string;
  index: number;
}

export type TransferBoardOrientation = "vertical" | "horizontal";

export interface TransferBoardOptions {
  lists: TransferLists;
  order?: string[];
  orientation?: TransferBoardOrientation | ((list: string) => TransferBoardOrientation);
  onTransfer?: (next: TransferLists, details: TransferDetails) => void;
  label?: (key: string) => string | undefined;
  listLabel?: (list: string) => string | undefined;
  ignoreSelector?: string;
  formatMessage?: Parameters<typeof createTransfer>[1]["message"];
}

export function computeHorizontalDropIndex(
  rects: readonly Pick<DOMRect, "top" | "bottom" | "left" | "width">[],
  pointerX: number,
  pointerY: number,
  rtl = false,
): number {
  if (rects.length === 0) return 0;

  interface VisualRow {
    top: number;
    bottom: number;
    startIndex: number;
    rects: Pick<DOMRect, "top" | "bottom" | "left" | "width">[];
  }

  const rows: VisualRow[] = [];
  for (let i = 0; i < rects.length; i += 1) {
    const rect = rects[i];
    const last = rows.at(-1);
    if (!last || rect.top >= last.bottom - 2) {
      rows.push({
        top: rect.top,
        bottom: rect.bottom,
        startIndex: i,
        rects: [rect],
      });
    } else {
      last.top = Math.min(last.top, rect.top);
      last.bottom = Math.max(last.bottom, rect.bottom);
      last.rects.push(rect);
    }
  }

  let targetRowIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const dy =
      pointerY < row.top ? row.top - pointerY : pointerY > row.bottom ? pointerY - row.bottom : 0;
    if (dy < bestDistance) {
      bestDistance = dy;
      targetRowIndex = i;
    }
  }

  const targetRow = rows[targetRowIndex];
  let inRowOffset = 0;
  for (const rect of targetRow.rects) {
    const midX = rect.left + rect.width / 2;
    if (rtl ? midX > pointerX : midX < pointerX) {
      inRowOffset += 1;
    }
  }
  return targetRow.startIndex + inRowOffset;
}

export interface TransferBoardState {
  lists: TransferLists;
  moving: TransferDraft | null;
  focused: string | null;
}

const DEFAULT_IGNORE_SELECTOR = "[data-transfer-ignore]";

const transferBoardPrimitive = definePrimitive({
  name: "transfer-board",
  options: {
    lists: "value",
    order: "list",
    orientation: "value",
    onTransfer: "callback",
    label: "callback",
    listLabel: "callback",
    ignoreSelector: "string",
    formatMessage: "callback",
  },
  state: (options: TransferBoardOptions): TransferBoardState => ({
    lists: options.lists,
    moving: null,
    focused: null,
  }),
  sync: (options) => ({ lists: options.lists }),
  api: (context) => {
    const listElements = new Map<string, HTMLElement>();
    const itemElements = new Map<string, HTMLElement>();
    let pointerDropActive = false;
    let stopPointerDrag: (() => void) | undefined;
    context.onDestroy(() => stopPointerDrag?.());

    const roving = createRovingFocus(context, {
      slot: "item",
      key: "focused",
      orientation: () => "horizontal",
    });
    const transfer = createTransfer(context, {
      key: "lists",
      draft: "moving",
      order: () => context.options().order ?? Object.keys(context.store.get().lists),
      set: (nextLists, details) => {
        context.store.set({ lists: nextLists });
        context
          .options()
          .onTransfer?.(nextLists, pointerDropActive ? { ...details, reason: "drag" } : details);
        return true;
      },
      label: (key) => context.options().label?.(key),
      listLabel: (list) => context.options().listLabel?.(list),
      createAutoScroll: false,
      message: (msg) => {
        const formatter = context.options().formatMessage;
        return formatter ? formatter(msg) : transferMessage(msg);
      },
    });
    const ignoreSelector = () => context.options().ignoreSelector ?? DEFAULT_IGNORE_SELECTOR;

    const pointerdown = (event: PointerEvent, key: string) => {
      const orientationOption = context.options().orientation;
      if (!orientationOption) {
        transfer.pointerdown(event, key);
        return;
      }

      const start = itemElements.get(key);
      if (
        !start ||
        event.button !== 0 ||
        !event.isPrimary ||
        event.defaultPrevented ||
        context.store.get().moving
      ) {
        return;
      }

      stopPointerDrag?.();
      let pointer = { x: event.clientX, y: event.clientY };
      let dragging = false;
      let focused = false;
      let lastMove: PointerEvent | undefined;
      let preview: DragPreview | undefined;
      const scroll = createAutoScroll({
        ignore: () => preview?.el ?? null,
        onScroll: () => track(),
      });

      const resolveOrientation = (list: string): TransferBoardOrientation =>
        typeof orientationOption === "function" ? orientationOption(list) : orientationOption;

      const listAt = (x: number, y: number): string | undefined => {
        let best: { list: string; distance: number } | undefined;
        for (const [list, el] of listElements) {
          if (!el.isConnected) continue;
          const rect = el.getBoundingClientRect();
          const dx = x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0;
          const dy = y < rect.top ? rect.top - y : y > rect.bottom ? y - rect.bottom : 0;
          const distance = Math.hypot(dx, dy);
          if (!best || distance < best.distance) {
            best = { list, distance };
          }
        }
        return best?.list;
      };

      const track = () => {
        const current = context.store.get().moving;
        const list = listAt(pointer.x, pointer.y);
        if (!current || list === undefined) return;
        const listEl = listElements.get(list);
        if (!listEl) return;

        const others = (current.lists[list] ?? []).filter((k) => !current.keys.includes(k));
        let index = 0;
        if (resolveOrientation(list) === "horizontal") {
          const rects = others
            .map((k) => itemElements.get(k)?.getBoundingClientRect())
            .filter((rect): rect is DOMRect => rect !== undefined);
          index = computeHorizontalDropIndex(rects, pointer.x, pointer.y, isRTL(listEl));
        } else {
          for (const k of others) {
            const rect = itemElements.get(k)?.getBoundingClientRect();
            if (rect && rect.top + rect.height / 2 < pointer.y) {
              index += 1;
            }
          }
        }
        transfer.moveTo(list, index);
      };

      const cleanDrag = bindDrag(start, event, {
        threshold: dragThreshold,
        cancelOnEscape: true,
        onStart: () => {
          const before = start.getBoundingClientRect();
          if (!transfer.grab(key)) {
            return false;
          }
          const current = context.store.get().moving;
          if (current) {
            context.store.set({ moving: { ...current, pointer: true } });
          }
          const after = start.getBoundingClientRect();
          preview = bindDragPreview(start, {
            x: event.clientX + after.left - before.left,
            y: event.clientY + after.top - before.top,
          });
          preview.el.removeAttribute("data-moving");
          preview.el.removeAttribute("data-dragging");
          dragging = true;
          focused = start.contains(start.ownerDocument.activeElement);
        },
        onMove: ({ x, y, event: moveEvent }) => {
          moveEvent.preventDefault();
          lastMove = moveEvent;
          pointer = { x, y };
          preview?.move(x, y);
          scroll.update(x, y);
          track();
        },
        onEnd: (endEvent, canceled) => {
          const dragged = dragging;
          scroll.stop();
          preview?.remove();
          preview = undefined;
          dragging = false;
          stopPointerDrag = undefined;
          if (!dragged) return;
          if (canceled) {
            transfer.cancel();
          } else {
            pointerDropActive = true;
            try {
              transfer.drop(lastMove ?? endEvent);
            } finally {
              pointerDropActive = false;
            }
          }
          if (focused) {
            queueMicrotask(() => {
              const el = itemElements.get(key);
              if (el?.isConnected) {
                el.focus();
              }
            });
          }
        },
      });
      stopPointerDrag = () => {
        scroll.stop();
        cleanDrag();
        preview?.remove();
        preview = undefined;
        dragging = false;
        pointerDropActive = false;
        stopPointerDrag = undefined;
      };
    };

    const bindListElement = (el: HTMLElement, list: string) => {
      listElements.set(list, el);
      const cleanTransferList = transfer.bindList(el, list);
      return () => {
        cleanTransferList();
        if (listElements.get(list) === el) {
          listElements.delete(list);
        }
      };
    };

    const bindItemElement = (el: HTMLElement, key: string) => {
      itemElements.set(key, el);
      const cleanTransferItem = transfer.bindItem(el, key);
      return () => {
        cleanTransferItem();
        if (itemElements.get(key) === el) {
          itemElements.delete(key);
        }
      };
    };

    return {
      roving,
      transfer,
      ignoreSelector,
      pointerdown,
      bindListElement,
      bindItemElement,
    };
  },
  slots: (slot) => ({
    root: slot({
      state: (state, { api }) => ({
        lists: api.transfer.lists(state),
        moving: state.moving,
        focused: state.focused,
      }),
    }),
    list: slot<{ value: string }>({
      props: { value: "string" },
      bind: (el, { api, props }) => api.bindListElement(el, props.value),
    }),
    item: slot<{ value: string }>({
      props: { value: "string" },
      focus: "roving",
      attrs: (state, { key, props, api }) => ({
        tabindex: api.roving.tabIndex(state, { key, props }),
        "data-moving": api.transfer.moving(state, props.value) ? "" : undefined,
        "data-dragging": api.transfer.dragging(state, props.value) ? "" : undefined,
        style: css({
          "touch-action": "none",
        }),
      }),
      on: {
        pointerdown: (event, { api, key }) => {
          const target = event.target as HTMLElement | null;
          const selector = api.ignoreSelector();
          if (selector && target?.closest(selector)) return;
          api.pointerdown(event, key);
        },
        keydown: (event, { api, key, el }) => {
          const target = event.target as HTMLElement | null;
          const selector = api.ignoreSelector();
          if (selector && target?.closest(selector)) return;
          if (api.transfer.keydown(event, key)) return;
          if (el) api.roving.keydown(event, el);
        },
      },
      bind: (el, part) => {
        const cleanRoving = part.api.roving.bind(el, part);
        const cleanItem = part.api.bindItemElement(el, part.key);
        return () => {
          cleanItem();
          cleanRoving();
        };
      },
    }),
  }),
});

export function TransferBoard(props: TransferBoardOptions & PartProps<"div", TransferBoardState>) {
  const handle = usePrimitive(transferBoardPrimitive, () => ({
    lists: props.lists,
    order: props.order,
    orientation: props.orientation,
    onTransfer: props.onTransfer,
    label: props.label,
    listLabel: props.listLabel,
    ignoreSelector: props.ignoreSelector,
    formatMessage: props.formatMessage,
  }));
  const rest = omit(
    props,
    "lists",
    "order",
    "orientation",
    "onTransfer",
    "label",
    "listLabel",
    "ignoreSelector",
    "formatMessage",
  );
  return usePart(handle, "root", undefined, rest, "div");
}

export function TransferBoardList(
  props: { value: string } & Omit<PartProps<"div", TransferBoardState>, "value">,
) {
  const rest = omit(props, "value");
  return usePart(transferBoardPrimitive, "list", () => ({ value: props.value }), rest, "div");
}

export function TransferBoardItem(
  props: { value: string } & Omit<PartProps<"div", TransferBoardState>, "value">,
) {
  const rest = omit(props, "value");
  return usePart(transferBoardPrimitive, "item", () => ({ value: props.value }), rest, "div");
}
