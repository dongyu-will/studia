import type { JSX } from "@solidjs/web";
import { createInlineEdit, definePrimitive } from "@ui-sdk/core";
import { usePart, usePrimitive, type PartProps } from "@ui-sdk/solid/primitive";
import { createEffect, omit, Show } from "solid-js";

export type InlineEditableTriggerMode = "default" | "manual";

export interface InlineEditableStartOptions {
  text?: string;
}

interface InlineEditableBinding {
  start: (options?: InlineEditableStartOptions) => boolean;
  commit: () => boolean;
  cancel: () => void;
  isEditing: () => boolean;
}

export interface InlineEditableController {
  start: (options?: InlineEditableStartOptions) => boolean;
  commit: () => boolean;
  cancel: () => void;
  isEditing: () => boolean;
}

const controllerBinders = new WeakMap<
  InlineEditableController,
  (binding: InlineEditableBinding | null, expected?: InlineEditableBinding) => void
>();

/** Creates a controller to start, commit, cancel, or inspect inline editing programmatically. */
export function createInlineEditableController(): InlineEditableController {
  let active: InlineEditableBinding | null = null;
  const controller: InlineEditableController = {
    start: (options) => active?.start(options) ?? false,
    commit: () => active?.commit() ?? false,
    cancel: () => active?.cancel(),
    isEditing: () => active?.isEditing() ?? false,
  };
  controllerBinders.set(controller, (binding, expected) => {
    if (binding === null && expected && active !== expected) return;
    active = binding;
  });
  return controller;
}

export interface InlineEditableTextOptions {
  itemKey: string;
  value: string;
  disabled?: boolean;
  manual?: boolean;
  onCommit: (nextValue: string) => boolean | void;
  onEditingChange?: (editing: boolean) => void;
}

export interface InlineEditableTextState {
  editing: string | null;
}

export interface InlineEditableTextProps {
  id: string;
  value: string;
  onCommit: (nextValue: string) => boolean | void;
  controller?: InlineEditableController;
  trigger?: InlineEditableTriggerMode;
  onEditingChange?: (editing: boolean) => void;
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
    manual: "boolean",
    onCommit: "callback",
    onEditingChange: "callback",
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
    const manual = () => Boolean(context.options().manual);
    let prevEditing = edit.editing(context.store.get()) === context.options().itemKey;
    context.store.subscribe(() => {
      const nextEditing = edit.editing(context.store.get()) === itemKey();
      if (nextEditing === prevEditing) return;
      prevEditing = nextEditing;
      context.options().onEditingChange?.(nextEditing);
    });
    return {
      edit,
      itemKey,
      disabled,
      manual,
      start: (opts?: InlineEditableStartOptions) =>
        edit.start(itemKey(), { reason: "imperative", text: opts?.text }),
      commit: () => edit.end("imperative"),
      cancel: () => edit.cancel(),
      isEditing: () => edit.editing(context.store.get()) === itemKey(),
    };
  },
  slots: (slot) => ({
    root: slot({
      state: (state, { api }) => ({
        editing: api.edit.editing(state),
      }),
    }),
    display: slot({
      attrs: (_state, { api }) => ({
        role: api.manual() ? undefined : "button",
        tabindex: api.disabled() || api.manual() ? undefined : "0",
        "aria-disabled": !api.manual() && api.disabled() ? "true" : undefined,
      }),
      on: {
        dblclick: (event, { api }) => {
          if (api.manual()) return;
          event.stopPropagation();
          api.edit.dblclick(event, api.itemKey());
        },
        keydown: (event, { api }) => {
          if (api.manual() || api.disabled()) return;
          if (event.ctrlKey || event.metaKey || event.altKey) return;
          if (event.key === "F2" || event.key === "Enter") {
            if (api.edit.keydown(event, api.itemKey())) {
              event.preventDefault();
            }
            return;
          }
          if (event.key === " " || event.key === "Spacebar") {
            if (
              !event.defaultPrevented &&
              api.edit.start(api.itemKey(), { reason: "edit-key", event })
            ) {
              event.preventDefault();
            }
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
  props: InlineEditableTextOptions & { controller?: InlineEditableController } & PartProps<
      "div",
      InlineEditableTextState
    >,
) {
  const handle = usePrimitive(inlineEditablePrimitive, () => ({
    itemKey: props.itemKey,
    value: props.value,
    disabled: props.disabled,
    manual: props.manual,
    onCommit: props.onCommit,
    onEditingChange: props.onEditingChange,
  }));

  const attachController = (ctrl: InlineEditableController | undefined) => {
    if (!ctrl) return undefined;
    const setter = controllerBinders.get(ctrl);
    if (!setter) return undefined;
    const binding: InlineEditableBinding = {
      start: (opts) => handle.api.start(opts),
      commit: () => handle.api.commit(),
      cancel: () => handle.api.cancel(),
      isEditing: () => handle.api.isEditing(),
    };
    setter(binding);
    return () => setter(null, binding);
  };

  createEffect(
    () => props.controller,
    (ctrl) => attachController(ctrl),
  );

  const rest = omit(
    props,
    "itemKey",
    "value",
    "disabled",
    "manual",
    "onCommit",
    "onEditingChange",
    "controller",
  );
  return usePart(handle, "root", undefined, rest, "div");
}

function InlineEditableDisplay(props: PartProps<"span", InlineEditableTextState>) {
  return usePart(inlineEditablePrimitive, "display", undefined, props, "span");
}

function InlineEditableInput(props: Omit<PartProps<"input", InlineEditableTextState>, "children">) {
  return usePart(inlineEditablePrimitive, "input", undefined, props, "input");
}

export function InlineEditableText(props: InlineEditableTextProps) {
  const isManual = () => props.trigger === "manual";
  return (
    <InlineEditableRoot
      itemKey={props.id}
      value={props.value}
      disabled={props.disabled}
      manual={isManual()}
      controller={props.controller}
      onCommit={props.onCommit}
      onEditingChange={props.onEditingChange}
      class={props.class ?? "min-w-0 flex-1"}
    >
      {(state) => (
        <Show
          when={state.editing === props.id}
          fallback={
            <InlineEditableDisplay
              aria-label={isManual() ? props.ariaLabel : (props.ariaLabel ?? props.value)}
              class={
                props.displayClass ??
                (isManual() ? "block min-w-0" : "st-focus-ring block min-w-0 truncate rounded-sm")
              }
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
