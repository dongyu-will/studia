import {
  createMenuController,
  Menu as UiMenu,
  MenuArrow as UiMenuArrow,
  MenuCheckboxItem as UiMenuCheckboxItem,
  MenuContent as UiMenuContent,
  MenuContextTrigger as UiMenuContextTrigger,
  MenuGroup as UiMenuGroup,
  MenuGroupLabel as UiMenuGroupLabel,
  MenuItem as UiMenuItem,
  MenuItemIcon as UiMenuItemIcon,
  MenuItemIndicator as UiMenuItemIndicator,
  MenuItems as UiMenuItems,
  MenuRadioGroup as UiMenuRadioGroup,
  MenuRadioItem as UiMenuRadioItem,
  MenuSeparator as UiMenuSeparator,
  MenuShortcut as UiMenuShortcut,
  MenuSub as UiMenuSub,
  MenuSubContent as UiMenuSubContent,
  MenuSubTrigger as UiMenuSubTrigger,
  MenuTrigger as UiMenuTrigger,
  type MenuActionDetails,
  type MenuCheckboxItemState,
  type MenuCheckedChangeReason,
  type MenuContentState,
  type MenuController,
  type MenuData,
  type MenuDataItem,
  type MenuDismissReason,
  type MenuItemState,
  type MenuOpenChangeReason,
  type MenuProps,
  type MenuRadioGroupState,
  type MenuRadioItemState,
  type MenuSubProps,
  type MenuTriggerState,
  type MenuValueChangeReason,
} from "@ui-sdk/solid/menu";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";
import { composeRefs, liquidGlass } from "../../optics";
import { useStudia } from "../../provider";

export {
  UiMenu as Menu,
  UiMenuArrow as MenuArrow,
  UiMenuContextTrigger as MenuContextTrigger,
  UiMenuGroup as MenuGroup,
  UiMenuItems as MenuItems,
  UiMenuRadioGroup as MenuRadioGroup,
  UiMenuSub as MenuSub,
  UiMenuTrigger as MenuTrigger,
};

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.85em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function DotIcon() {
  return (
    <svg aria-hidden="true" class="size-[0.45em]" viewBox="0 0 12 12" fill="currentColor">
      <circle cx="6" cy="6" r="5" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      class="ml-auto size-[0.95em] text-st-muted"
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

export type MenuContentProps<Payload = unknown> = Omit<
  Parameters<typeof UiMenuContent<Payload>>[0],
  "class"
> & {
  class?: string;
};

function useMenuGlassRef(studia: ReturnType<typeof useStudia>) {
  return liquidGlass({
    get enabled() {
      return studia.material() === "expressive";
    },
    bezelWidth: 16,
    strength: 0.9,
    blur: 2.0,
    dispersion: 0.06,
    get radius() {
      return studia.platform() === "mobile" ? 22 : 14;
    },
  });
}

export function MenuContent<Payload = unknown>(props: MenuContentProps<Payload>) {
  const studia = useStudia();
  const glassRef = useMenuGlassRef(studia);
  const rest = omit(props, "class", "ref");

  return (
    <UiMenuContent<Payload>
      {...rest}
      ref={composeRefs(props.ref as ((el: HTMLDivElement) => void) | undefined, glassRef)}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class ? `st-menu-content st-popover ${props.class}` : "st-menu-content st-popover"
      }
    />
  );
}

export function MenuSubContent<Payload = unknown>(props: MenuContentProps<Payload>) {
  const studia = useStudia();
  const glassRef = useMenuGlassRef(studia);
  const rest = omit(props, "class", "ref");

  return (
    <UiMenuSubContent<Payload>
      {...rest}
      ref={composeRefs(props.ref as ((el: HTMLDivElement) => void) | undefined, glassRef)}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class ? `st-menu-content st-popover ${props.class}` : "st-menu-content st-popover"
      }
    />
  );
}

export interface MenuItemProps extends Omit<Parameters<typeof UiMenuItem>[0], "class"> {
  destructive?: boolean;
  class?: string;
}

export function MenuItem(props: MenuItemProps) {
  const rest = omit(props, "destructive", "class");

  return (
    <UiMenuItem
      {...rest}
      data-destructive={props.destructive ? "true" : undefined}
      class={() => (props.class ? `st-menu-item ${props.class}` : "st-menu-item")}
    />
  );
}

export interface MenuCheckboxItemProps extends Omit<
  Parameters<typeof UiMenuCheckboxItem>[0],
  "class" | "children"
> {
  hideIndicator?: boolean;
  class?: string;
  children?: JSX.Element | ((state: MenuCheckboxItemState) => JSX.Element);
}

export function MenuCheckboxItem(props: MenuCheckboxItemProps) {
  const rest = omit(props, "hideIndicator", "class", "children");

  return (
    <UiMenuCheckboxItem
      {...rest}
      class={() => (props.class ? `st-menu-item ${props.class}` : "st-menu-item")}
    >
      {(state) => (
        <>
          <Show when={!props.hideIndicator}>
            <UiMenuItemIndicator class="st-menu-indicator" keepMounted>
              <CheckIcon />
            </UiMenuItemIndicator>
          </Show>
          {typeof props.children === "function" ? props.children(state) : props.children}
        </>
      )}
    </UiMenuCheckboxItem>
  );
}

export interface MenuRadioItemProps extends Omit<
  Parameters<typeof UiMenuRadioItem>[0],
  "class" | "children"
> {
  hideIndicator?: boolean;
  class?: string;
  children?: JSX.Element | ((state: MenuRadioItemState) => JSX.Element);
}

export function MenuRadioItem(props: MenuRadioItemProps) {
  const rest = omit(props, "hideIndicator", "class", "children");

  return (
    <UiMenuRadioItem
      {...rest}
      class={() => (props.class ? `st-menu-item ${props.class}` : "st-menu-item")}
    >
      {(state) => (
        <>
          <Show when={!props.hideIndicator}>
            <UiMenuItemIndicator class="st-menu-indicator" keepMounted>
              <DotIcon />
            </UiMenuItemIndicator>
          </Show>
          {typeof props.children === "function" ? props.children(state) : props.children}
        </>
      )}
    </UiMenuRadioItem>
  );
}

export interface MenuSubTriggerProps extends Omit<
  Parameters<typeof UiMenuSubTrigger>[0],
  "class" | "children"
> {
  hideIndicator?: boolean;
  class?: string;
  children?: JSX.Element | ((state: MenuTriggerState) => JSX.Element);
}

export function MenuSubTrigger(props: MenuSubTriggerProps) {
  const rest = omit(props, "hideIndicator", "class", "children");

  return (
    <UiMenuSubTrigger
      {...rest}
      class={() => (props.class ? `st-menu-item ${props.class}` : "st-menu-item")}
    >
      {(state) => (
        <>
          {typeof props.children === "function" ? props.children(state) : props.children}
          <Show when={!props.hideIndicator}>
            <ChevronRightIcon />
          </Show>
        </>
      )}
    </UiMenuSubTrigger>
  );
}

export interface MenuItemIndicatorProps extends Omit<
  Parameters<typeof UiMenuItemIndicator>[0],
  "class"
> {
  class?: string;
}

export function MenuItemIndicator(props: MenuItemIndicatorProps) {
  const rest = omit(props, "class");
  return (
    <UiMenuItemIndicator
      {...rest}
      class={() => (props.class ? `st-menu-indicator ${props.class}` : "st-menu-indicator")}
    />
  );
}

export interface MenuItemIconProps extends Omit<Parameters<typeof UiMenuItemIcon>[0], "class"> {
  class?: string;
}

export function MenuItemIcon(props: MenuItemIconProps) {
  const rest = omit(props, "class");
  return (
    <UiMenuItemIcon
      {...rest}
      class={() => (props.class ? `st-menu-icon ${props.class}` : "st-menu-icon")}
    />
  );
}

export interface MenuShortcutProps extends Omit<Parameters<typeof UiMenuShortcut>[0], "class"> {
  class?: string;
}

export function MenuShortcut(props: MenuShortcutProps) {
  const rest = omit(props, "class");
  return (
    <UiMenuShortcut
      {...rest}
      class={() => (props.class ? `st-menu-shortcut ${props.class}` : "st-menu-shortcut")}
    />
  );
}

export interface MenuGroupLabelProps extends Omit<Parameters<typeof UiMenuGroupLabel>[0], "class"> {
  class?: string;
}

export function MenuGroupLabel(props: MenuGroupLabelProps) {
  const rest = omit(props, "class");
  return (
    <UiMenuGroupLabel
      {...rest}
      class={() => (props.class ? `st-menu-group-label ${props.class}` : "st-menu-group-label")}
    />
  );
}

export interface MenuSeparatorProps extends Omit<Parameters<typeof UiMenuSeparator>[0], "class"> {
  class?: string;
}

export function MenuSeparator(props: MenuSeparatorProps) {
  const rest = omit(props, "class");
  return (
    <UiMenuSeparator
      {...rest}
      class={() => (props.class ? `st-menu-separator ${props.class}` : "st-menu-separator")}
    />
  );
}

export {
  createMenuController,
  type MenuActionDetails,
  type MenuCheckboxItemState,
  type MenuCheckedChangeReason,
  type MenuContentState,
  type MenuController,
  type MenuData,
  type MenuDataItem,
  type MenuDismissReason,
  type MenuItemState,
  type MenuOpenChangeReason,
  type MenuProps,
  type MenuRadioGroupState,
  type MenuRadioItemState,
  type MenuSubProps,
  type MenuTriggerState,
  type MenuValueChangeReason,
};
