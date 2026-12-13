import type { JSX } from "@solidjs/web";
import { createInlineEdit, definePrimitive } from "@ui-sdk/core";
import { usePart, usePrimitive, type PartProps } from "@ui-sdk/solid/primitive";
import { omit, Show } from "solid-js";

export interface InlineEditableTextOptions {
  itemKey: string;
  value: string;
  disabled?: boolean;
  onCommit: (nextValue: string) => boolean | void;
}

export interface InlineEditableTextState {
  editing: string | null;
}

export interface InlineEditableTextProps {
  id: string;
  value: string;
  onCommit: (nextValue: string) => boolean | void;
  disabled?: boolean;
  ariaLabel?: string;
  editAriaLabel?: string;
  class?: string;
  displayClass?: string;
  inputClass?: string;
  renderDisplay?: () => JSX.Element;
}

const inlineEditablePrimitive = definePrimitive({
  name: "inline-editable-text",
  options: {
    itemKey: "string",
    value: "string",
    disabled: "boolean",
    onCommit: "callback",
  },
  state: (_options: InlineEditableTextOptions): InlineEditableTextState => ({
    editing: null,
  }),
  api: (context) => {
    const edit = createInlineEdit(context, {
      key: "editing",
      value: () => context.options().value,
      disabled: () => Boolean(context.options().disabled),
      commit: (_id, text) => {
        const trimmed = text.trim();
        if (!trimmed) return false;
        if (trimmed === context.options().value) return true;
        return context.options().onCommit(trimmed) !== false;
      },
    });
    const itemKey = () => context.options().itemKey;
    const disabled = () => Boolean(context.options().disabled);
    return { edit, itemKey, disabled };
  },
  slots: (slot) => ({
    root: slot({
      state: (state, { api }) => ({
        editing: api.edit.editing(state),
      }),
    }),
    display: slot({
      attrs: (_state, { api }) => ({
        tabindex: api.disabled() ? undefined : "0",
      }),
      on: {
        dblclick: (event, { api }) => {
          event.stopPropagation();
          api.edit.dblclick(event, api.itemKey());
        },
        keydown: (event, { api }) => {
          if (event.key === "F2" && api.edit.keydown(event, api.itemKey())) {
            event.preventDefault();
          }
        },
      },
    }),
    input: slot({
      attrs: () => ({
        type: "text",
      }),
      on: {
        keydown: (event, { api }) => {
          event.stopPropagation();
          api.edit.inputKeydown(event);
        },
        focusout: (event, { api }) => {
          api.edit.end("focus-out", event);
        },
        click: (event) => {
          event.stopPropagation();
        },
      },
      bind: (el, { api }) => api.edit.bindInput(el as HTMLInputElement),
    }),
  }),
});

function InlineEditableRoot(
  props: InlineEditableTextOptions & PartProps<"div", InlineEditableTextState>,
) {
  const handle = usePrimitive(inlineEditablePrimitive, () => ({
    itemKey: props.itemKey,
    value: props.value,
    disabled: props.disabled,
    onCommit: props.onCommit,
  }));
  const rest = omit(props, "itemKey", "value", "disabled", "onCommit");
  return usePart(handle, "root", undefined, rest, "div");
}

function InlineEditableDisplay(props: PartProps<"span", InlineEditableTextState>) {
  return usePart(inlineEditablePrimitive, "display", undefined, props, "span");
}

function InlineEditableInput(props: Omit<PartProps<"input", InlineEditableTextState>, "children">) {
  return usePart(inlineEditablePrimitive, "input", undefined, props, "input");
}

export function InlineEditableText(props: InlineEditableTextProps) {
  return (
    <InlineEditableRoot
      itemKey={props.id}
      value={props.value}
      disabled={props.disabled}
      onCommit={props.onCommit}
      class={props.class ?? "min-w-0 flex-1"}
    >
      {(state) => (
        <Show
          when={state.editing === props.id}
          fallback={
            <InlineEditableDisplay
              aria-label={props.ariaLabel ?? props.value}
              class={props.displayClass ?? "st-focus-ring block min-w-0 truncate rounded-sm"}
            >
              {props.renderDisplay ? props.renderDisplay() : props.value}
            </InlineEditableDisplay>
          }
        >
          <InlineEditableInput
            aria-label={props.editAriaLabel ?? props.ariaLabel ?? `Edit ${props.value}`}
            class={props.inputClass ?? "st-inline-editable-input"}
          />
        </Show>
      )}
    </InlineEditableRoot>
  );
}
