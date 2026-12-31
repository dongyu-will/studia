import type { JSX } from "@solidjs/web";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/solid/tabs";

export { TabsPanel as ViewTabPanel, TabsTab as ViewTab };

export interface ViewTabsProps<T extends string = string> {
  "aria-label": string;
  value: T | null;
  onValueChange: (value: T) => void;
  fullWidth?: boolean;
  class?: JSX.ClassValue;
  listClass?: JSX.ClassValue;
  children: JSX.Element;
}

/** Underline-styled horizontal tab strip backed by `@ui-sdk/solid/tabs`. */
export function ViewTabs<T extends string = string>(props: ViewTabsProps<T>) {
  return (
    <Tabs<T>
      value={props.value}
      onValueChange={(next) => {
        if (next !== null) props.onValueChange(next);
      }}
      class={["min-w-0 max-w-full", props.fullWidth && "w-full", props.class]}
    >
      <TabsList
        aria-label={props["aria-label"]}
        class={[
          "st-underline-tabs no-scrollbar h-9! max-w-full overflow-x-auto",
          props.fullWidth && "w-full",
          props.listClass,
        ]}
      >
        {props.children}
        <TabsIndicator />
      </TabsList>
    </Tabs>
  );
}
