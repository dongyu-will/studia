import {
  createTabsController,
  Tabs as UiTabs,
  TabsIndicator as UiTabsIndicator,
  TabsList as UiTabsList,
  TabsPanel as UiTabsPanel,
  TabsTab as UiTabsTab,
  TabsTabIcon as UiTabsTabIcon,
  type TabsChangeOptions,
  type TabsController,
  type TabsDirection,
  type TabsIndicatorState,
  type TabsListState,
  type TabsOrientation,
  type TabsPanelState,
  type TabsState,
  type TabsTabIconState,
  type TabsTabState,
  type TabsValueChangeReason,
} from "@ui-sdk/solid/tabs";
import { omit, Show } from "solid-js";

export type TabsVariant = "underline" | "pill";

type UiTabsProps<T extends string = string> = Parameters<typeof UiTabs<T>>[0];

export interface TabsProps<T extends string = string> extends Omit<UiTabsProps<T>, "class"> {
  variant?: TabsVariant;
  class?: string;
}

export function Tabs<T extends string = string>(props: TabsProps<T>) {
  const rest = omit(props, "variant", "class");

  return (
    <UiTabs<T>
      {...rest}
      data-variant={props.variant ?? "underline"}
      class={() => (props.class ? `st-tabs ${props.class}` : "st-tabs")}
    />
  );
}

export interface TabsListProps extends Omit<Parameters<typeof UiTabsList>[0], "class"> {
  fullWidth?: boolean;
  showIndicator?: boolean;
  class?: string;
}

export function TabsList(props: TabsListProps) {
  const rest = omit(props, "fullWidth", "showIndicator", "class", "children");

  return (
    <UiTabsList
      {...rest}
      data-full-width={props.fullWidth ? "true" : undefined}
      class={() => (props.class ? `st-tabs-list ${props.class}` : "st-tabs-list")}
    >
      {(state) => (
        <>
          {typeof props.children === "function" ? props.children(state) : props.children}
          <Show when={props.showIndicator !== false}>
            <UiTabsIndicator class="st-tabs-indicator" />
          </Show>
        </>
      )}
    </UiTabsList>
  );
}

export interface TabsTabProps extends Omit<Parameters<typeof UiTabsTab>[0], "class"> {
  class?: string;
}

export function TabsTab(props: TabsTabProps) {
  const rest = omit(props, "class");

  return (
    <UiTabsTab
      {...rest}
      class={() =>
        props.class ? `st-tabs-tab st-focus-ring ${props.class}` : "st-tabs-tab st-focus-ring"
      }
    />
  );
}

export interface TabsTabIconProps extends Omit<Parameters<typeof UiTabsTabIcon>[0], "class"> {
  class?: string;
}

export function TabsTabIcon(props: TabsTabIconProps) {
  const rest = omit(props, "class");

  return (
    <UiTabsTabIcon
      {...rest}
      class={() => (props.class ? `st-tabs-tab-icon ${props.class}` : "st-tabs-tab-icon")}
    />
  );
}

export interface TabsIndicatorProps extends Omit<Parameters<typeof UiTabsIndicator>[0], "class"> {
  class?: string;
}

export function TabsIndicator(props: TabsIndicatorProps) {
  const rest = omit(props, "class");

  return (
    <UiTabsIndicator
      {...rest}
      class={() => (props.class ? `st-tabs-indicator ${props.class}` : "st-tabs-indicator")}
    />
  );
}

export interface TabsPanelProps extends Omit<Parameters<typeof UiTabsPanel>[0], "class"> {
  class?: string;
}

export function TabsPanel(props: TabsPanelProps) {
  const rest = omit(props, "class");

  return (
    <UiTabsPanel
      {...rest}
      class={() =>
        props.class ? `st-tabs-panel st-focus-ring ${props.class}` : "st-tabs-panel st-focus-ring"
      }
    />
  );
}

export {
  createTabsController,
  type TabsChangeOptions,
  type TabsController,
  type TabsDirection,
  type TabsIndicatorState,
  type TabsListState,
  type TabsOrientation,
  type TabsPanelState,
  type TabsState,
  type TabsTabIconState,
  type TabsTabState,
  type TabsValueChangeReason,
};
