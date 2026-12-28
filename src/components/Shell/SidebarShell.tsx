import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";
import { callEventHandler } from "../../internal/compose";
import { useOptionalStudia } from "../../provider";
import { Button } from "../Button/Button";
import { HintTooltip, nonButtonTooltipProps, type TooltipSide } from "../Tooltip/Tooltip";

function DefaultSidebarToggleIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M9 4v16" />
    </svg>
  );
}

function DefaultChevronRightIcon(props: { open?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      class={[
        "size-3.5 shrink-0 motion-safe:transition-[rotate] motion-safe:duration-240 motion-safe:ease-[cubic-bezier(0.2,0,0,1)]",
        props.open ? "rotate-180" : "rotate-0",
      ]}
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

export interface SidebarShellProps {
  collapsed: boolean;
  onCollapsedChange: (next: boolean) => void;
  brand: JSX.Element;
  title: string;
  brandBadge?: JSX.Element;
  expandLabel?: string;
  collapseLabel?: string;
  headerExtra?: JSX.Element;
  children: JSX.Element;
  secondary?: JSX.Element;
  footer?: JSX.Element;
  footerActions?: JSX.Element;
  footerActionsCount?: 0 | 1 | 2;
  panel?: JSX.Element;
  panelOpen?: boolean;
  onPanelOpenChange?: (next: boolean) => void;
  panelFloating?: boolean;
  panelWidth?: number;
  panelToggleLabel?: string;
  panelToggleHighlight?: boolean;
  expandedWidth?: number;
  railWidth?: number;
  navAriaLabel?: string;
  /** Suppress initial-mount width and caption transitions when `false`. */
  animated?: boolean;
  /** Anchor the desktop sidebar fixed to the viewport with a flow spacer (default `true`). Set `false` for inline previews. */
  fixed?: boolean;
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
}

/** Floating macOS-style collapsible sidebar shell with optional rail mode and contextual sub-panel. */
export function SidebarShell(props: SidebarShellProps) {
  const studia = useOptionalStudia();
  const platform = () => studia?.platform();
  const expandedWidth = () => props.expandedWidth ?? 224;
  const railWidth = () => props.railWidth ?? 56;
  const panelWidth = () => props.panelWidth ?? 256;
  const isFixed = () => props.fixed !== false;
  const hasPanel = () => props.panel !== undefined && props.panel !== null;
  const isPanelActive = () => hasPanel() && Boolean(props.panelOpen);
  const isRailMode = () => props.collapsed || isPanelActive();
  const isFloatingPanel = () => isPanelActive() && Boolean(props.panelFloating);

  const sidebarWidth = () => {
    if (isPanelActive() && !isFloatingPanel()) {
      return railWidth() + panelWidth();
    }
    return isRailMode() ? railWidth() : expandedWidth();
  };

  const sidebarVisualWidth = () =>
    isPanelActive() ? railWidth() + panelWidth() : isRailMode() ? railWidth() : expandedWidth();

  const toggleLabel = () =>
    isRailMode() ? (props.expandLabel ?? "展开侧栏") : (props.collapseLabel ?? "收起侧栏");

  const toggleUsesDefaultLang = () =>
    isRailMode() ? props.expandLabel === undefined : props.collapseLabel === undefined;

  const panelToggleAria = () =>
    props.panelToggleLabel ?? (isPanelActive() ? "收起副面板" : "展开副面板");

  function handleToggleCollapsed() {
    if (isPanelActive()) {
      props.onPanelOpenChange?.(false);
    }
    props.onCollapsedChange(!isRailMode());
  }

  return (
    <>
      <Show when={isFixed()}>
        <div
          aria-hidden="true"
          data-animated={props.animated === false ? "false" : undefined}
          style={{ "--st-sidebar-width": `${sidebarWidth()}px` }}
          class={[
            "st-sidebar-spacer pointer-events-none shrink-0",
            platform() === "desktop"
              ? "ml-2.5 block w-[var(--st-sidebar-width)]"
              : platform() === "mobile"
                ? "hidden"
                : "hidden md:ml-2.5 md:block md:w-[var(--st-sidebar-width)]",
          ]}
        />
      </Show>
      <aside
        data-animated={props.animated === false ? "false" : undefined}
        data-panel={isPanelActive() ? "" : undefined}
        data-floating-panel={isFloatingPanel() ? "" : undefined}
        data-collapsed={props.collapsed ? "" : undefined}
        data-rail={isRailMode() ? "" : undefined}
        style={{
          "--st-sidebar-width": `${sidebarWidth()}px`,
          "--st-sidebar-rail-width": `${railWidth()}px`,
          "--st-sidebar-panel-width": `${panelWidth()}px`,
          "--st-sidebar-visual-width": `${sidebarVisualWidth()}px`,
        }}
        class={[
          "st-sidebar-floating flex shrink-0 flex-col",
          platform() === "desktop"
            ? "w-[var(--st-sidebar-width)] rounded-2xl border-0"
            : platform() === "mobile"
              ? "w-full border-b border-st-separator"
              : "w-full border-b border-st-separator md:w-[var(--st-sidebar-width)] md:rounded-2xl md:border-0",
          platform() === "desktop"
            ? isFixed()
              ? "fixed inset-y-2.5 left-2.5 z-[25]"
              : "my-2 ml-2.5"
            : platform() === "mobile"
              ? ""
              : isFixed()
                ? "md:fixed md:inset-y-2.5 md:left-2.5 md:z-[25]"
                : "md:my-2 md:ml-2.5",
          props.class,
        ]}
      >
        <div class="st-sidebar-shell relative flex min-h-0 flex-1 overflow-clip rounded-[inherit]">
          <div class="st-sidebar-nav-pane flex min-h-0 shrink-0 flex-col overflow-x-hidden">
            <div class="st-sidebar-main flex min-h-0 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto overscroll-contain pt-3 pb-2">
              <div class="relative flex h-8 shrink-0 items-center pl-[7px] [@media(pointer:coarse)]:h-11">
                <div
                  class="mr-9 flex min-w-0 items-center gap-[7px] overflow-hidden [@media(pointer:coarse)]:mr-11"
                  aria-hidden={isRailMode() ? "true" : "false"}
                >
                  <div
                    class={[
                      "st-app-icon flex size-6.5 shrink-0 items-center justify-center rounded-[7px] text-st-on-accent",
                      isRailMode() ? "invisible" : "",
                    ]}
                    aria-hidden="true"
                  >
                    {props.brand}
                  </div>
                  <span class="st-sidebar-caption whitespace-nowrap text-sm font-semibold tracking-[-0.015em] text-st-foreground">
                    {props.title}
                  </span>
                  <Show when={props.brandBadge}>
                    <span class="st-sidebar-caption shrink-0">{props.brandBadge}</span>
                  </Show>
                </div>

                <HintTooltip
                  label={toggleLabel()}
                  side="right"
                  onPress={handleToggleCollapsed}
                  render={(tp) => (
                    <Button
                      {...tp}
                      variant="ghost"
                      size="sm"
                      iconOnly
                      aria-label={toggleLabel()}
                      lang={toggleUsesDefaultLang() ? "zh-CN" : undefined}
                      aria-expanded={isRailMode() ? "false" : "true"}
                      class={[
                        "absolute! shrink-0 rounded-lg text-st-subtle-foreground hover:text-st-foreground",
                        isRailMode()
                          ? "st-brand-toggle left-0 w-10! [@media(pointer:coarse)]:h-11"
                          : "right-1 size-8! [@media(pointer:coarse)]:right-0 [@media(pointer:coarse)]:size-10!",
                      ]}
                    >
                      <Show when={isRailMode()} fallback={<DefaultSidebarToggleIcon />}>
                        <span
                          class="st-brand-icon st-app-icon flex size-6.5 shrink-0 items-center justify-center rounded-[7px] text-st-on-accent"
                          aria-hidden="true"
                        >
                          {props.brand}
                        </span>
                        <span
                          class="st-brand-expand-icon pointer-events-none absolute inset-0 flex items-center justify-center text-st-muted"
                          aria-hidden="true"
                        >
                          <DefaultSidebarToggleIcon />
                        </span>
                      </Show>
                    </Button>
                  )}
                />
              </div>

              <Show when={props.headerExtra}>
                <div
                  aria-hidden={isRailMode() ? "true" : undefined}
                  class={["st-sidebar-caption shrink-0 px-0.5", isRailMode() ? "hidden" : ""]}
                >
                  {props.headerExtra}
                </div>
              </Show>

              <nav aria-label={props.navAriaLabel ?? "主导航"} class="flex flex-col gap-3">
                <div class="flex flex-col gap-0.5">{props.children}</div>
                <Show when={props.secondary}>
                  <div class="flex flex-col gap-0.5 border-t border-st-separator/75 pt-2.5">
                    {props.secondary}
                  </div>
                </Show>
              </nav>
            </div>

            <Show when={props.footer || props.footerActions}>
              <div
                class="st-sidebar-footer relative flex shrink-0 items-center pb-3 pl-2"
                data-actions={String(props.footerActionsCount ?? 0)}
              >
                {props.footer}
                <Show when={props.footerActions}>
                  <div class="st-sidebar-actions absolute flex items-center">
                    {props.footerActions}
                  </div>
                </Show>
              </div>
            </Show>
          </div>
        </div>

        <Show when={hasPanel()}>
          <div class="st-sidebar-panel-stage">
            <div
              class="st-sidebar-panel-pane flex min-h-0 flex-col overflow-clip"
              inert={!isPanelActive()}
              aria-hidden={!isPanelActive() ? "true" : undefined}
            >
              {props.panel}
            </div>
          </div>
        </Show>

        <Show when={hasPanel() && props.onPanelOpenChange}>
          <div class="st-sidebar-panel-toggle absolute top-1/2 z-10 flex">
            <HintTooltip
              label={panelToggleAria()}
              side="right"
              onPress={() => props.onPanelOpenChange?.(!isPanelActive())}
              render={(tp) => (
                <Button
                  {...tp}
                  variant={props.panelToggleHighlight ? "primary" : "secondary"}
                  size="xs"
                  iconOnly
                  aria-label={panelToggleAria()}
                  lang={props.panelToggleLabel === undefined ? "zh-CN" : undefined}
                  aria-expanded={isPanelActive() ? "true" : "false"}
                  class={[
                    "size-6.5! min-w-0! rounded-full! p-0! [@media(pointer:coarse)]:size-8!",
                    props.panelToggleHighlight ? "" : "text-st-muted hover:text-st-foreground",
                  ]}
                >
                  <DefaultChevronRightIcon open={isPanelActive()} />
                </Button>
              )}
            />
          </div>
        </Show>
      </aside>
    </>
  );
}

export type SidebarNavBadgeVariant = "plain" | "subtle" | "accent";

export interface SidebarNavActionProps {
  /** Accessible name and default tooltip label. */
  label: string;
  /** Custom tooltip text, or `false` to omit the tooltip. Defaults to `label`. */
  tooltip?: string | false;
  tooltipSide?: TooltipSide;
  icon: JSX.Element;
  onClick?: (event: MouseEvent) => void;
  disabled?: boolean;
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
}

/** Compact icon-only action button sized to align on `SidebarNavItem`'s trailing column axis. */
export function SidebarNavAction(props: SidebarNavActionProps) {
  const tooltipText = () => (props.tooltip === false ? "" : (props.tooltip ?? props.label));

  const renderButton = (tp?: Record<string, unknown>) => {
    const triggerProps = tp ?? { onClick: props.onClick };
    return (
      <Button
        {...triggerProps}
        variant="ghost"
        size="sm"
        iconOnly
        disabled={props.disabled}
        aria-label={props.label}
        class={[
          "size-7! shrink-0 rounded-lg p-0! text-st-muted [@media(hover:hover)]:hover:text-st-foreground [@media(pointer:coarse)]:size-10!",
          props.class,
        ]}
      >
        {props.icon}
      </Button>
    );
  };

  return (
    <Show when={props.tooltip !== false} fallback={renderButton()}>
      <HintTooltip
        label={tooltipText()}
        side={props.tooltipSide ?? "right"}
        disabled={props.disabled}
        onPress={props.onClick}
        render={(tp) => renderButton(tp)}
      />
    </Show>
  );
}

export interface SidebarNavItemProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  "children" | "class" | "onClick" | "aria-label" | "aria-description"
> {
  href?: string;
  onClick?: (event: MouseEvent) => void;
  active?: boolean;
  rail?: boolean;
  label: string;
  labelContent?: JSX.Element;
  tooltip?: string;
  tooltipDisabled?: boolean;
  ariaLabel?: string;
  icon: JSX.Element;
  badgeCount?: number;
  badgeVariant?: SidebarNavBadgeVariant;
  badgeMax?: number | null;
  trailing?: JSX.Element;
  badge?: JSX.Element;
  badgeDot?: boolean;
  trailingAction?: JSX.Element;
  ariaDescription?: string;
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
  containerClass?: JSX.HTMLAttributes<HTMLDivElement>["class"];
  captionClass?: JSX.HTMLAttributes<HTMLSpanElement>["class"];
}

/** Standard sidebar navigation link or button with aligned trailing icons, counts, actions, and rail-mode dot collapse. */
export function SidebarNavItem(props: SidebarNavItemProps) {
  const rest = omit(
    props,
    "href",
    "onClick",
    "active",
    "rail",
    "label",
    "labelContent",
    "tooltip",
    "tooltipDisabled",
    "ariaLabel",
    "icon",
    "badgeCount",
    "badgeVariant",
    "badgeMax",
    "trailing",
    "badge",
    "badgeDot",
    "trailingAction",
    "ariaDescription",
    "class",
    "containerClass",
    "captionClass",
  );

  const hasCount = () => typeof props.badgeCount === "number" && props.badgeCount > 0;
  const formattedCount = () => {
    const count = props.badgeCount ?? 0;
    const max = props.badgeMax === undefined ? 99 : props.badgeMax;
    if (max === null || !Number.isFinite(max) || count <= max) {
      return String(count);
    }
    return `${max}+`;
  };
  const showCount = () => !props.rail && hasCount();
  const hasStaticTrailing = () => props.trailing !== undefined && props.trailing !== null;
  const hasBadge = () => props.badge !== undefined && props.badge !== null;
  const showTrailingDisplay = () =>
    !props.rail && (showCount() || hasStaticTrailing() || hasBadge());
  const showTrailingAction = () =>
    !props.rail && props.trailingAction !== undefined && props.trailingAction !== null;
  const showDot = () => Boolean(props.rail) && (Boolean(props.badgeDot) || hasCount());

  const countClass = () => {
    const variant = props.badgeVariant ?? "plain";
    if (variant === "subtle") {
      return "inline-flex min-w-5 items-center justify-center rounded-full bg-st-surface-subtle px-1.5 py-0.5 tabular-nums text-[length:var(--st-sidebar-item-badge-font-size,0.6875rem)] font-semibold leading-none text-st-muted";
    }
    if (variant === "accent") {
      return "inline-flex min-w-5 items-center justify-center rounded-full bg-st-accent-bg px-1.5 py-0.5 tabular-nums text-[length:var(--st-sidebar-item-badge-font-size,0.6875rem)] font-semibold leading-none text-st-accent-text";
    }
    return "px-1 tabular-nums text-[length:var(--st-sidebar-item-count-font-size,0.75rem)] font-semibold leading-none text-st-muted";
  };

  const baseClass = (isButton: boolean): JSX.HTMLAttributes<HTMLElement>["class"] => [
    "st-nav-item relative inline-flex h-[var(--st-sidebar-item-height,2.125rem)] w-full items-center justify-between gap-1 overflow-hidden pl-[9px] text-left text-[length:var(--st-sidebar-item-font-size,0.875rem)] font-medium no-underline! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-st-focus [@media(pointer:coarse)]:h-11",
    isButton ? "cursor-pointer" : "",
    props.rail
      ? "pr-0!"
      : showTrailingAction()
        ? "pr-10 [@media(pointer:coarse)]:pr-11"
        : showTrailingDisplay()
          ? "pr-[3px]"
          : "pr-2.5",
    props.class,
  ];

  const resolvedAriaLabel = () => props.ariaLabel ?? (props.rail ? props.label : undefined);
  const resolvedAriaCurrent = () =>
    props.active === undefined ? undefined : props.active ? "page" : undefined;
  const resolvedDataActive = () =>
    props.active !== undefined
      ? props.active
        ? "true"
        : undefined
      : (rest as Record<string, unknown>)["data-active"];

  const content = () => (
    <>
      <span class={["flex items-center gap-2.5", props.rail ? "shrink-0" : "min-w-0 flex-1"]}>
        <span class="st-nav-item-icon flex shrink-0 items-center justify-center">{props.icon}</span>
        <span
          aria-hidden={props.rail ? "true" : undefined}
          class={[
            "st-sidebar-caption",
            props.rail ? "shrink-0 whitespace-nowrap" : "min-w-0 flex-1 truncate whitespace-nowrap",
            props.captionClass,
          ]}
        >
          {props.labelContent ?? props.label}
        </span>
      </span>
      <Show when={showTrailingDisplay()}>
        <span class="st-nav-item-trailing st-sidebar-caption inline-flex min-w-8 shrink-0 items-center justify-center gap-1">
          <Show when={showCount()}>
            <span class={countClass()}>{formattedCount()}</span>
          </Show>
          <Show when={hasStaticTrailing()}>{props.trailing}</Show>
          <Show when={hasBadge()}>{props.badge}</Show>
        </span>
      </Show>
      <Show when={showDot()}>
        <span
          class="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-st-accent"
          aria-hidden="true"
        />
      </Show>
    </>
  );

  return (
    <div class={["st-nav-item-row relative w-full min-w-0 shrink-0", props.containerClass]}>
      <HintTooltip
        label={props.tooltip ?? props.label}
        side="right"
        disabled={!props.rail || Boolean(props.tooltipDisabled)}
        onPress={props.href ? undefined : (e) => props.onClick?.(e)}
        render={(tp) => (
          <Show
            when={props.href}
            fallback={
              <button
                {...(rest as JSX.ButtonHTMLAttributes<HTMLButtonElement>)}
                {...nonButtonTooltipProps(tp)}
                type="button"
                aria-label={resolvedAriaLabel()}
                aria-description={props.ariaDescription}
                aria-current={resolvedAriaCurrent()}
                data-active={resolvedDataActive() as string | undefined}
                class={baseClass(true) as JSX.HTMLAttributes<HTMLButtonElement>["class"]}
              >
                {content()}
              </button>
            }
          >
            {(href) => (
              <a
                {...(rest as JSX.AnchorHTMLAttributes<HTMLAnchorElement>)}
                {...nonButtonTooltipProps(tp)}
                href={href()}
                aria-label={resolvedAriaLabel()}
                aria-description={props.ariaDescription}
                aria-current={resolvedAriaCurrent()}
                data-active={resolvedDataActive() as string | undefined}
                onClick={(e) => {
                  callEventHandler(props.onClick, e);
                  callEventHandler(
                    tp.onClick as JSX.EventHandlerUnion<HTMLAnchorElement, MouseEvent> | undefined,
                    e,
                  );
                }}
                class={baseClass(false) as JSX.HTMLAttributes<HTMLAnchorElement>["class"]}
              >
                {content()}
              </a>
            )}
          </Show>
        )}
      />
      <Show when={showTrailingAction()}>
        <div class="st-nav-item-action st-sidebar-caption absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center [@media(pointer:coarse)]:right-0">
          {props.trailingAction}
        </div>
      </Show>
    </div>
  );
}
