import {
  createTreeController,
  toggleTreeChecked,
  Tree as UiTree,
  treeCheckedStates,
  treeFromPaths,
  TreeGroup as UiTreeGroup,
  TreeItem as UiTreeItem,
  TreeItemCheckbox as UiTreeItemCheckbox,
  TreeItemIndicator as UiTreeItemIndicator,
  TreeItemLabel as UiTreeItemLabel,
  TreeItems,
  visibleTreeRows,
  type ListHighlightDetails,
  type TreeActionDetails,
  type TreeAnnouncement,
  type TreeApi,
  type TreeChangeOptions,
  type TreeCheckStrategy,
  type TreeCheckedChangeReason,
  type TreeCheckedState,
  type TreeCollection,
  type TreeCollectionNode,
  type TreeController,
  type TreeExpandedChangeReason,
  type TreeGroupProps as UiTreeGroupProps,
  type TreeGroupState,
  type TreeItemData,
  type TreeItemPartProps,
  type TreeItemProps as UiTreeItemProps,
  type TreeItemState,
  type TreeMode,
  type TreeOptions,
  type TreeProps as UiTreeProps,
  type TreeRow,
  type TreeState,
  type TreeValue,
  type TreeValueChangeReason,
} from "@ui-sdk/solid/tree";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      class="st-tree-chevron size-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M5 12h14" />
    </svg>
  );
}

export type TreeProps<Mode extends TreeMode = "single"> = Omit<UiTreeProps<Mode>, "class"> & {
  class?: string;
};

export function Tree<Mode extends TreeMode = "single">(props: TreeProps<Mode>) {
  const rest = omit(props, "class");

  return (
    <UiTree<Mode> {...rest} class={() => (props.class ? `st-tree ${props.class}` : "st-tree")} />
  );
}

export interface TreeItemProps extends Omit<Parameters<typeof UiTreeItem>[0], "class"> {
  class?: string;
}

export function TreeItem(props: TreeItemProps) {
  const rest = omit(props, "class");

  return (
    <UiTreeItem
      {...rest}
      class={() => (props.class ? `st-tree-item ${props.class}` : "st-tree-item")}
    />
  );
}

export interface TreeItemLabelProps extends Omit<Parameters<typeof UiTreeItemLabel>[0], "class"> {
  class?: string;
}

export function TreeItemLabel(props: TreeItemLabelProps) {
  const rest = omit(props, "class");

  return (
    <UiTreeItemLabel
      {...rest}
      class={() =>
        props.class
          ? `st-tree-item-label st-focus-ring ${props.class}`
          : "st-tree-item-label st-focus-ring"
      }
    />
  );
}

export interface TreeItemIndicatorProps extends Omit<
  Parameters<typeof UiTreeItemIndicator>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: TreeItemState) => JSX.Element);
}

export function TreeItemIndicator(props: TreeItemIndicatorProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiTreeItemIndicator
      {...rest}
      class={() =>
        props.class ? `st-tree-item-indicator ${props.class}` : "st-tree-item-indicator"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <ChevronRightIcon />
        </Show>
      )}
    </UiTreeItemIndicator>
  );
}

export interface TreeItemCheckboxProps extends Omit<
  Parameters<typeof UiTreeItemCheckbox>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: TreeItemState) => JSX.Element);
}

export function TreeItemCheckbox(props: TreeItemCheckboxProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiTreeItemCheckbox
      {...rest}
      class={() => (props.class ? `st-tree-item-checkbox ${props.class}` : "st-tree-item-checkbox")}
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <Show
            when={state.checked === "indeterminate"}
            fallback={
              <Show when={state.checked === true}>
                <CheckIcon />
              </Show>
            }
          >
            <MinusIcon />
          </Show>
        </Show>
      )}
    </UiTreeItemCheckbox>
  );
}

export interface TreeGroupProps extends Omit<Parameters<typeof UiTreeGroup>[0], "class"> {
  class?: string;
}

export function TreeGroup(props: TreeGroupProps) {
  const rest = omit(props, "class");

  return (
    <UiTreeGroup
      {...rest}
      class={() => (props.class ? `st-tree-group ${props.class}` : "st-tree-group")}
    />
  );
}

export {
  createTreeController,
  toggleTreeChecked,
  treeCheckedStates,
  treeFromPaths,
  TreeItems,
  visibleTreeRows,
  type ListHighlightDetails,
  type TreeActionDetails,
  type TreeAnnouncement,
  type TreeApi,
  type TreeChangeOptions,
  type TreeCheckedChangeReason,
  type TreeCheckedState,
  type TreeCheckStrategy,
  type TreeCollection,
  type TreeCollectionNode,
  type TreeController,
  type TreeExpandedChangeReason,
  type TreeGroupState,
  type TreeItemData,
  type TreeItemPartProps,
  type TreeItemState,
  type TreeMode,
  type TreeOptions,
  type TreeRow,
  type TreeState,
  type TreeValue,
  type TreeValueChangeReason,
  type UiTreeGroupProps,
  type UiTreeItemProps,
};
