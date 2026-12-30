import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { ChevronDownIcon, ChevronRightIcon, UserIcon } from "../../icons";
import { Button } from "../Button/Button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "../Menu/Menu";
import { HintTooltip } from "../Tooltip/Tooltip";

export interface SidebarAccountProfileHeader {
  avatar: JSX.Element;
  name: string;
  subtitle?: string;
  href?: string;
  ariaLabel?: string;
  onSelect?: () => void;
  class?: string;
}

export interface SidebarAccountControlProps {
  collapsed: boolean;
  authenticated: boolean;
  guestLabel?: string;
  guestSubtitle?: string;
  guestTooltipLabel?: string;
  guestIcon?: JSX.Element;
  onGuestAction: () => void;
  name?: string;
  avatar?: JSX.Element;
  active?: boolean;
  tooltipLabel?: string;
  showChevron?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  menuSideOffset?: number;
  menuClass?: string;
  profileHeader?: SidebarAccountProfileHeader;
  children?: JSX.Element;
}

/** Shared sidebar account trigger with guest sign-in button and authenticated profile menu. */
export function SidebarAccountControl(props: SidebarAccountControlProps) {
  const guestLabel = () => props.guestLabel ?? "登录账号";
  const guestSubtitle = () => props.guestSubtitle ?? "未登录";
  const guestTooltip = () => props.guestTooltipLabel ?? guestLabel();
  const displayName = () => props.name ?? "";
  const accountTooltip = () => props.tooltipLabel ?? `${displayName()} · 账号菜单`;

  const navClass = () =>
    props.collapsed
      ? "st-nav-item h-10 min-w-0 flex-1 justify-start gap-[7px]! overflow-hidden pl-[6px]! pr-0! text-left"
      : "st-nav-item h-10 min-w-0 flex-1 justify-start gap-[7px]! overflow-hidden pl-[6px]! pr-1.5! text-left";

  const triggerClass = () =>
    props.collapsed
      ? "st-nav-item group/account inline-flex h-10 min-w-0 flex-1 cursor-pointer items-center justify-start gap-[7px] overflow-hidden pl-[6px]! pr-0! text-left"
      : "st-nav-item group/account inline-flex h-10 min-w-0 flex-1 cursor-pointer items-center justify-start gap-[7px] overflow-hidden pl-[6px]! pr-1.5! text-left";

  const headerClass = (extra?: string) =>
    extra
      ? `h-auto! gap-2.5! py-1.5! no-underline! ${extra}`
      : "h-auto! gap-2.5! py-1.5! no-underline!";

  return (
    <Show
      when={props.authenticated}
      fallback={
        <HintTooltip
          label={guestTooltip()}
          side="right"
          disabled={!props.collapsed}
          onPress={() => props.onGuestAction()}
          render={(tp) => (
            <Button
              {...tp}
              type="button"
              variant="ghost"
              size="sm"
              aria-label={guestTooltip()}
              class={navClass()}
            >
              <span class="flex size-6.5 shrink-0 items-center justify-center rounded-full bg-st-surface-subtle text-st-muted ring-1 ring-st-border">
                <Show
                  when={props.guestIcon}
                  fallback={<UserIcon variant="duotone" class="size-3.5 shrink-0" />}
                >
                  {props.guestIcon}
                </Show>
              </span>
              <span
                aria-hidden={props.collapsed ? "true" : undefined}
                class="st-sidebar-caption min-w-0 flex-1"
              >
                <span class="block truncate text-[13px] font-semibold leading-tight text-st-foreground">
                  {guestLabel()}
                </span>
                <span class="block truncate text-xs leading-tight text-st-subtle-foreground">
                  {guestSubtitle()}
                </span>
              </span>
            </Button>
          )}
        />
      }
    >
      <Menu onOpenChange={(open) => props.onMenuOpenChange?.(open)}>
        <HintTooltip
          label={accountTooltip()}
          side="right"
          disabled={!props.collapsed}
          render={(tp) => (
            <MenuTrigger
              {...tp}
              aria-label={`账号菜单：${displayName()}`}
              data-active={props.active ? "true" : undefined}
              class={triggerClass()}
            >
              {props.avatar}
              <span
                aria-hidden={props.collapsed ? "true" : undefined}
                class="st-sidebar-caption min-w-0 flex-1 truncate text-[13px] font-semibold leading-tight text-st-foreground"
              >
                {displayName()}
              </span>
              <Show when={props.showChevron && !props.collapsed}>
                <ChevronDownIcon
                  aria-hidden="true"
                  class="size-3.5 shrink-0 rotate-180 text-st-muted [@media(hover:hover)]:group-hover/account:text-st-foreground group-aria-expanded/account:rotate-0 motion-safe:transition-transform"
                />
              </Show>
            </MenuTrigger>
          )}
        />

        <MenuContent
          side={props.collapsed ? "right" : "top"}
          align={props.collapsed ? "end" : "start"}
          sideOffset={props.menuSideOffset ?? 6}
          class={props.menuClass ?? "w-56! max-w-[calc(100vw-2rem)]!"}
        >
          <Show when={props.profileHeader}>
            {(header) => (
              <>
                <Show
                  when={header().href}
                  fallback={
                    <MenuItem
                      value="profile"
                      class={headerClass(header().class)}
                      onSelect={() => header().onSelect?.()}
                    >
                      {header().avatar}
                      <span class="min-w-0 flex-1">
                        <span class="block truncate text-xs font-semibold leading-tight text-st-foreground">
                          {header().name}
                        </span>
                        <Show when={header().subtitle}>
                          <span class="mt-0.5 block truncate text-[11px] leading-tight text-st-subtle-foreground">
                            {header().subtitle}
                          </span>
                        </Show>
                      </span>
                      <ChevronRightIcon
                        variant="duotone"
                        class="size-3.5 shrink-0 text-st-subtle-foreground"
                      />
                    </MenuItem>
                  }
                >
                  {(href) => (
                    <MenuItem
                      value="profile"
                      class={headerClass(header().class)}
                      render={(itemProps) => (
                        <a
                          {...itemProps}
                          href={href()}
                          aria-label={header().ariaLabel ?? `${header().name} · 个人主页`}
                        >
                          {header().avatar}
                          <span class="min-w-0 flex-1">
                            <span class="block truncate text-xs font-semibold leading-tight text-st-foreground">
                              {header().name}
                            </span>
                            <Show when={header().subtitle}>
                              <span class="mt-0.5 block truncate text-[11px] leading-tight text-st-subtle-foreground">
                                {header().subtitle}
                              </span>
                            </Show>
                          </span>
                          <ChevronRightIcon
                            variant="duotone"
                            class="size-3.5 shrink-0 text-st-subtle-foreground"
                          />
                        </a>
                      )}
                    />
                  )}
                </Show>

                <Show when={props.children}>
                  <MenuSeparator />
                </Show>
              </>
            )}
          </Show>

          {props.children}
        </MenuContent>
      </Menu>
    </Show>
  );
}
