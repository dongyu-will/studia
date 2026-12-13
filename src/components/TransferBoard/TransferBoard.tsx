import {
  createRovingFocus,
  createTransfer,
  css,
  definePrimitive,
  transferMessage,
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

export interface TransferBoardOptions {
  lists: TransferLists;
  order?: string[];
  onTransfer?: (next: TransferLists, details: TransferDetails) => void;
  label?: (key: string) => string | undefined;
  listLabel?: (list: string) => string | undefined;
  ignoreSelector?: string;
  formatMessage?: Parameters<typeof createTransfer>[1]["message"];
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
        context.options().onTransfer?.(nextLists, details);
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
    return { roving, transfer, ignoreSelector };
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
      bind: (el, { api, props }) => api.transfer.bindList(el, props.value),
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
          api.transfer.pointerdown(event, key);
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
        const cleanItem = part.api.transfer.bindItem(el, part.key);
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
