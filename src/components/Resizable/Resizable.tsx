import {
  createResizableController,
  Resizable as UiResizable,
  ResizableHandle as UiResizableHandle,
  ResizablePanel as UiResizablePanel,
  resizableStorageKey,
  type ResizableChangeOptions,
  type ResizableController,
  type ResizableHandleProps as UiResizableHandleProps,
  type ResizableHandleState,
  type ResizableLayoutChangeDetails,
  type ResizableLayoutChangeReason,
  type ResizableLayoutCommitDetails,
  type ResizableOptions,
  type ResizablePanelProps as UiResizablePanelProps,
  type ResizablePanelState,
  type ResizableSize,
  type ResizableState,
  type ResizableStorage,
} from "@ui-sdk/solid/resizable";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

export interface ResizableProps extends Omit<Parameters<typeof UiResizable>[0], "class"> {
  bordered?: boolean;
  class?: string;
}

export function Resizable(props: ResizableProps) {
  const rest = omit(props, "bordered", "class");

  return (
    <UiResizable
      {...rest}
      data-bordered={props.bordered === false ? "false" : "true"}
      class={() => (props.class ? `st-resizable ${props.class}` : "st-resizable")}
    />
  );
}

export interface ResizablePanelProps extends Omit<Parameters<typeof UiResizablePanel>[0], "class"> {
  class?: string;
}

export function ResizablePanel(props: ResizablePanelProps) {
  const rest = omit(props, "class");

  return (
    <UiResizablePanel
      {...rest}
      class={() => (props.class ? `st-resizable-panel ${props.class}` : "st-resizable-panel")}
    />
  );
}

export interface ResizableHandleProps extends Omit<
  Parameters<typeof UiResizableHandle>[0],
  "class" | "children"
> {
  withGrip?: boolean;
  class?: string;
  children?: JSX.Element | ((state: ResizableHandleState) => JSX.Element);
}

export function ResizableHandle(props: ResizableHandleProps) {
  const rest = omit(props, "withGrip", "class", "children");

  return (
    <UiResizableHandle
      {...rest}
      data-grip={props.withGrip ? "true" : undefined}
      class={() =>
        props.class
          ? `st-resizable-handle st-focus-ring ${props.class}`
          : "st-resizable-handle st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <Show when={props.withGrip}>
            <span aria-hidden="true" class="st-resizable-grip" />
          </Show>
        </Show>
      )}
    </UiResizableHandle>
  );
}

export {
  createResizableController,
  resizableStorageKey,
  type ResizableChangeOptions,
  type ResizableController,
  type ResizableHandleState,
  type ResizableLayoutChangeDetails,
  type ResizableLayoutChangeReason,
  type ResizableLayoutCommitDetails,
  type ResizableOptions,
  type ResizablePanelState,
  type ResizableSize,
  type ResizableState,
  type ResizableStorage,
  type UiResizableHandleProps,
  type UiResizablePanelProps,
};
