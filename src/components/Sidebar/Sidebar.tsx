import type { JSX } from "@solidjs/web";
import { createUniqueId, omit, Show } from "solid-js";

export interface SidebarProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "style"> {
  width?: string;
  collapsed?: boolean;
  floating?: boolean;
  style?: JSX.CSSProperties | string;
  class?: string;
  children?: JSX.Element;
}

export function Sidebar(props: SidebarProps) {
  const rest = omit(props, "width", "collapsed", "floating", "style", "class", "children");

  const mergedStyle = (): JSX.CSSProperties | string | undefined => {
    if (!props.width) return props.style;
    if (typeof props.style === "string") {
      const trimmed = props.style.trim();
      if (!trimmed) return `--st-sidebar-width: ${props.width}`;
      return trimmed.endsWith(";")
        ? `${trimmed} --st-sidebar-width: ${props.width}`
        : `${trimmed}; --st-sidebar-width: ${props.width}`;
    }
    if (typeof props.style === "object" && props.style !== null) {
      return { ...props.style, "--st-sidebar-width": props.width } as JSX.CSSProperties;
    }
    return { "--st-sidebar-width": props.width } as JSX.CSSProperties;
  };

  return (
    <aside
      {...rest}
      data-collapsed={props.collapsed ? "true" : undefined}
      data-floating={props.floating ? "true" : undefined}
      style={mergedStyle()}
      class={["st-sidebar", props.class]}
    >
      {props.children}
    </aside>
  );
}

export interface SidebarSlotProps extends JSX.HTMLAttributes<HTMLDivElement> {
  class?: string;
  children?: JSX.Element;
}

export function SidebarHeader(props: SidebarSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} class={["st-sidebar-header", props.class]}>
      {props.children}
    </div>
  );
}

export function SidebarContent(props: SidebarSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} class={["st-sidebar-content", props.class]}>
      {props.children}
    </div>
  );
}

export function SidebarFooter(props: SidebarSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} class={["st-sidebar-footer", props.class]}>
      {props.children}
    </div>
  );
}

export interface SidebarGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
  label?: JSX.Element;
  class?: string;
  children?: JSX.Element;
}

export function SidebarGroup(props: SidebarGroupProps) {
  const rest = omit(props, "label", "class", "children");
  const labelId = `studia-sidebar-group-${createUniqueId()}`;

  return (
    <div
      {...rest}
      role="group"
      aria-labelledby={props.label !== undefined ? labelId : props["aria-labelledby"]}
      class={["st-sidebar-group", props.class]}
    >
      <Show when={props.label !== undefined}>
        <p id={labelId} class="st-sidebar-group-label">
          {props.label}
        </p>
      </Show>
      {props.children}
    </div>
  );
}

export interface SidebarItemProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "onClick"> {
  active?: boolean;
  leading?: JSX.Element;
  trailing?: JSX.Element;
  href?: string;
  disabled?: boolean;
  onClick?: JSX.EventHandlerUnion<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  class?: string;
  children?: JSX.Element;
}

export function SidebarItem(props: SidebarItemProps) {
  const rest = omit(
    props,
    "active",
    "leading",
    "trailing",
    "href",
    "disabled",
    "onClick",
    "class",
    "children",
  );

  const renderInner = () => (
    <>
      <Show when={props.leading !== undefined}>
        <span class="st-sidebar-item-icon">{props.leading}</span>
      </Show>
      <span class="st-sidebar-item-label">{props.children}</span>
      <Show when={props.trailing !== undefined}>
        <span class="st-sidebar-item-trailing">{props.trailing}</span>
      </Show>
    </>
  );

  return (
    <Show
      when={props.href !== undefined}
      fallback={
        <button
          {...(rest as JSX.ButtonHTMLAttributes<HTMLButtonElement>)}
          type="button"
          disabled={props.disabled}
          aria-current={props.active ? "page" : undefined}
          data-active={props.active ? "true" : undefined}
          data-disabled={props.disabled ? "" : undefined}
          onClick={(event) => {
            if (typeof props.onClick === "function") {
              props.onClick(event);
            }
          }}
          class={["st-sidebar-item", "st-focus-ring", props.class]}
        >
          {renderInner()}
        </button>
      }
    >
      <a
        {...(rest as JSX.AnchorHTMLAttributes<HTMLAnchorElement>)}
        href={props.disabled ? undefined : props.href}
        aria-disabled={props.disabled ? "true" : undefined}
        aria-current={props.active ? "page" : undefined}
        data-active={props.active ? "true" : undefined}
        data-disabled={props.disabled ? "" : undefined}
        tabindex={props.disabled ? -1 : props.tabindex}
        onClick={(event) => {
          if (props.disabled) {
            event.preventDefault();
            return;
          }
          if (typeof props.onClick === "function") {
            props.onClick(event);
          }
        }}
        class={["st-sidebar-item", "st-focus-ring", props.class]}
      >
        {renderInner()}
      </a>
    </Show>
  );
}
