import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, Show } from "solid-js";
import { ArrowLeftIcon, BellIcon, CheckDoubleIcon, ChevronRightIcon } from "../../icons";
import { Button } from "../Button/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { Toggle, ToggleGroup } from "../Toggle/Toggle";
import { HintTooltip } from "../Tooltip/Tooltip";

export type NotificationInboxFilter = "all" | "unread";

export interface NotificationInboxItem {
  id: string;
  title: string;
  previewBody?: string;
  body?: string;
  categoryLabel: string;
  tagLabel?: string;
  timeLabel: string;
  fullTimeLabel?: string;
  read: boolean;
  icon?: JSX.Element;
  actionLabel?: string;
}

export interface NotificationInboxPopoverProps<
  TItem extends NotificationInboxItem = NotificationInboxItem,
> {
  items: readonly TItem[];
  unreadCount?: number;
  hasReadItems?: boolean;
  collapsed?: boolean;
  placement?: "sidebar" | "header";
  badgeStyle?: "count" | "dot";
  hideWhenEmpty?: boolean;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  selectedId?: string | null;
  onSelectedIdChange?: (id: string | null) => void;
  onItemClick?: (item: TItem) => void;
  onMarkAllRead?: () => void;
  onClearRead?: () => void;
  onDetailAction?: (item: TItem) => void;
  renderDetailBody?: (item: TItem) => JSX.Element;
  renderDetailFooter?: (item: TItem) => JSX.Element;
  contentClass?: string;
  title?: string;
  emptyText?: string;
  emptyUnreadText?: string;
}

/** Formats unread notification counts as a compact numeric pill label (`1`–`9+`). */
export function formatNotificationBadge(count: number): string {
  const safe = Math.max(0, Math.floor(count));
  return safe > 9 ? "9+" : String(safe);
}

/** Shared notification inbox popover with unread filter, inline detail view, and mark/clear actions. */
export function NotificationInboxPopover<
  TItem extends NotificationInboxItem = NotificationInboxItem,
>(props: NotificationInboxPopoverProps<TItem>) {
  const [internalOpen, setInternalOpen] = createSignal(false);
  const [filterTab, setFilterTab] = createSignal<NotificationInboxFilter>("all");
  const [internalSelectedId, setInternalSelectedId] = createSignal<string | null>(null);

  const isOpen = () => props.open ?? internalOpen();
  const activeSelectedId = () =>
    props.selectedId !== undefined ? props.selectedId : internalSelectedId();

  function setOpen(next: boolean) {
    if (props.open === undefined) setInternalOpen(next);
    props.onOpenChange?.(next);
  }

  function setSelectedId(id: string | null) {
    if (props.selectedId === undefined) setInternalSelectedId(id);
    props.onSelectedIdChange?.(id);
  }

  const unreadCount = createMemo(
    () => props.unreadCount ?? props.items.filter((item) => !item.read).length,
  );
  const hasReadStored = createMemo(
    () => props.hasReadItems ?? props.items.some((item) => item.read),
  );
  const visibleItems = createMemo(() =>
    filterTab() === "unread" ? props.items.filter((item) => !item.read) : props.items,
  );
  const selectedItem = createMemo<TItem | undefined>(() => {
    const id = activeSelectedId();
    if (!id) return undefined;
    return props.items.find((item) => item.id === id);
  });

  const isHeader = () => props.placement === "header";
  const badgeStyle = () => props.badgeStyle ?? "count";
  const title = () => props.title ?? "通知";
  const showTrigger = () => !props.hideWhenEmpty || unreadCount() > 0 || isOpen();

  const triggerClass = () => {
    const base = isHeader()
      ? "st-button-secondary st-focus-ring relative inline-flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-lg p-0 [@media(hover:hover)]:hover:text-st-foreground [@media(pointer:coarse)]:size-9"
      : "st-button-ghost relative inline-flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-lg p-0 [@media(hover:hover)]:hover:text-st-foreground [@media(pointer:coarse)]:size-9";
    const tone = isOpen() || unreadCount() > 0 ? "text-st-foreground" : "text-st-muted";
    const active = isHeader()
      ? isOpen()
        ? "bg-st-surface-subtle"
        : ""
      : [isOpen() ? "bg-st-sidebar-hover" : "", props.collapsed ? "rounded-full" : ""].join(" ");
    return [base, tone, active].filter(Boolean).join(" ");
  };

  const contentClass = () => {
    const width = props.items.length === 0 && !selectedItem() ? "w-[208px]" : "w-[320px]";
    const base = `flex ${width} min-w-0 max-w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden rounded-2xl p-0`;
    return props.contentClass ? `${base} ${props.contentClass}` : base;
  };

  const badgeClass = () => {
    const ring = isHeader() ? "ring-2 ring-st-surface" : "ring-2 ring-st-sidebar";
    return badgeStyle() === "dot"
      ? `pointer-events-none absolute top-1.5 right-1.5 size-1.5 rounded-full bg-st-system-red ${ring}`
      : `pointer-events-none absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-st-system-red px-1 text-[10px] font-semibold leading-none text-st-on-accent tabular-nums ${ring}`;
  };

  function handleItemClick(item: TItem) {
    if (props.onItemClick) {
      props.onItemClick(item);
      return;
    }
    setSelectedId(item.id);
  }

  function handleDetailAction(item: TItem) {
    setSelectedId(null);
    setOpen(false);
    props.onDetailAction?.(item);
  }

  return (
    <Show when={showTrigger()}>
      <Popover
        open={isOpen()}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setSelectedId(null);
          }
        }}
      >
        <HintTooltip
          label={unreadCount() > 0 ? `${title()}（${unreadCount()} 条未读）` : title()}
          side={isHeader() ? "bottom" : "right"}
          disabled={isOpen()}
          render={(tp) => (
            <PopoverTrigger
              {...tp}
              data-active={isOpen() ? "true" : undefined}
              aria-label={unreadCount() > 0 ? `${title()}，${unreadCount()} 条未读` : title()}
              class={triggerClass()}
            >
              <BellIcon active={isOpen()} class="size-4 shrink-0" />
              <Show when={unreadCount() > 0}>
                <span aria-hidden="true" class={badgeClass()}>
                  <Show when={badgeStyle() === "count"}>
                    {formatNotificationBadge(unreadCount())}
                  </Show>
                </span>
              </Show>
            </PopoverTrigger>
          )}
        />

        <PopoverContent
          side={isHeader() ? "bottom" : "right"}
          align="end"
          sideOffset={isHeader() ? 6 : 16}
          class={contentClass()}
        >
          <Show
            when={selectedItem()}
            fallback={
              <>
                <div class="flex items-center justify-between gap-2 border-b border-st-separator px-3.5 py-2.5">
                  <div class="flex items-center gap-1.5">
                    <span class="text-[13px] font-semibold tracking-[-0.015em] text-st-foreground">
                      {title()}
                    </span>
                    <Show when={unreadCount() > 0}>
                      <span class="rounded-full bg-st-accent-bg px-1.5 py-0.5 tabular-nums text-[10.5px] font-semibold leading-none text-st-accent-text">
                        {unreadCount()}
                      </span>
                    </Show>
                  </div>

                  <div class="flex items-center gap-1.5">
                    <Show when={unreadCount() > 0 || filterTab() === "unread"}>
                      <ToggleGroup
                        aria-label="通知筛选"
                        variant="subtle"
                        size="sm"
                        deselectable
                        value={filterTab() === "unread" ? ["unread"] : []}
                        onValueChange={(vals) =>
                          setFilterTab(vals[0] === "unread" ? "unread" : "all")
                        }
                        class="flex items-center"
                      >
                        <Toggle
                          value="unread"
                          variant="subtle"
                          size="sm"
                          class="h-6.5 min-h-0 rounded-md px-2 py-0 text-[11px] font-medium data-pressed:font-semibold"
                        >
                          仅看未读
                        </Toggle>
                      </ToggleGroup>
                    </Show>

                    <Show when={unreadCount() > 0 && props.onMarkAllRead}>
                      <HintTooltip
                        label="全部标为已读"
                        side="bottom"
                        onPress={() => props.onMarkAllRead?.()}
                        render={(tp) => (
                          <Button
                            {...tp}
                            type="button"
                            variant="ghost"
                            size="xs"
                            iconOnly
                            aria-label="全部标为已读"
                            class="size-6.5 text-st-muted [@media(hover:hover)]:hover:text-st-foreground"
                          >
                            <CheckDoubleIcon variant="duotone" class="size-3.5 shrink-0" />
                          </Button>
                        )}
                      />
                    </Show>
                  </div>
                </div>

                <div class="st-scroll-gutter-balanced max-h-[400px] overflow-y-auto overscroll-contain py-1.5 [--st-scroll-px:0.75rem]">
                  <Show
                    when={visibleItems().length > 0}
                    fallback={
                      <div
                        class={[
                          "text-center text-xs text-st-subtle-foreground",
                          props.items.length === 0 ? "py-6" : "py-10",
                        ]}
                      >
                        {filterTab() === "unread"
                          ? (props.emptyUnreadText ?? "暂无未读通知")
                          : (props.emptyText ?? "暂无通知")}
                      </div>
                    }
                  >
                    <div class="flex flex-col gap-0.5">
                      <For each={visibleItems()}>
                        {(item) => (
                          <Button
                            type="button"
                            unstyled
                            onClick={() => handleItemClick(item)}
                            class="st-plain-button group flex w-full cursor-pointer items-start gap-2.5 rounded-[10px] px-2 py-2 text-left transition-colors [@media(hover:hover)]:hover:bg-st-surface-hover/70"
                          >
                            <Show when={item.icon}>
                              <span
                                class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-st-surface-subtle/85"
                                aria-hidden="true"
                              >
                                {item.icon}
                              </span>
                            </Show>

                            <span class="min-w-0 flex-1">
                              <span class="flex items-center justify-between gap-2">
                                <span
                                  class={[
                                    "truncate text-[12.5px] leading-snug",
                                    item.read
                                      ? "font-normal text-st-muted"
                                      : "font-semibold text-st-foreground",
                                  ]}
                                >
                                  {item.title}
                                </span>
                                <Show when={!item.read}>
                                  <span
                                    class="size-1.5 shrink-0 rounded-full bg-st-accent"
                                    aria-label="未读"
                                  />
                                </Show>
                              </span>

                              <Show when={item.previewBody}>
                                <span class="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-st-subtle-foreground">
                                  {item.previewBody}
                                </span>
                              </Show>

                              <span class="mt-1 flex items-center gap-1.5 text-[11px] text-st-subtle-foreground">
                                <span>{item.categoryLabel}</span>
                                <Show when={item.tagLabel}>
                                  <span class="rounded-full bg-st-surface-subtle/85 px-1.5 py-0.5 text-[10px] font-medium leading-none text-st-muted">
                                    {item.tagLabel}
                                  </span>
                                </Show>
                                <span aria-hidden="true">·</span>
                                <span class="tabular-nums">{item.timeLabel}</span>
                              </span>
                            </span>

                            <ChevronRightIcon
                              variant="duotone"
                              class="size-3.5 shrink-0 self-center text-st-subtle-foreground/60 transition-colors [@media(hover:hover)]:group-hover:text-st-muted"
                            />
                          </Button>
                        )}
                      </For>
                    </div>
                  </Show>
                </div>

                <Show when={hasReadStored() && props.onClearRead}>
                  <div class="flex justify-end border-t border-st-separator px-3 py-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => props.onClearRead?.()}
                      class="h-6 px-2 text-[11px] text-st-subtle-foreground [@media(hover:hover)]:hover:text-st-foreground"
                    >
                      清空已读
                    </Button>
                  </div>
                </Show>
              </>
            }
          >
            {(detail) => (
              <>
                <div class="flex items-center justify-between gap-2 border-b border-st-separator px-3.5 py-2.5">
                  <HintTooltip
                    label="返回通知列表"
                    side="bottom"
                    onPress={() => setSelectedId(null)}
                    render={(tp) => (
                      <Button
                        {...tp}
                        type="button"
                        variant="ghost"
                        size="xs"
                        iconOnly
                        aria-label="返回通知列表"
                        class="-ml-1 size-6.5 text-st-muted [@media(hover:hover)]:hover:text-st-foreground"
                      >
                        <ArrowLeftIcon variant="duotone" class="size-3.5 shrink-0" />
                      </Button>
                    )}
                  />
                  <span class="text-[11px] text-st-subtle-foreground">
                    {detail().categoryLabel}
                  </span>
                </div>

                <div class="st-scroll-gutter-balanced max-h-[400px] overflow-y-auto overscroll-contain py-3.5 [--st-scroll-px:1rem]">
                  <div class="flex items-center gap-2.5">
                    <Show when={detail().icon}>
                      <span
                        class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-st-surface-subtle/85"
                        aria-hidden="true"
                      >
                        {detail().icon}
                      </span>
                    </Show>
                    <div class="min-w-0 flex-1">
                      <div class="text-[11px] font-medium text-st-muted">
                        {detail().categoryLabel}
                      </div>
                      <div class="text-[11px] text-st-subtle-foreground tabular-nums">
                        {detail().fullTimeLabel ?? detail().timeLabel}
                      </div>
                    </div>
                  </div>

                  <h3 class="mt-3 break-words text-[13px] font-semibold leading-snug text-st-foreground select-text">
                    {detail().title}
                  </h3>

                  <Show
                    when={props.renderDetailBody}
                    fallback={
                      <Show when={detail().body}>
                        <p class="mt-2 whitespace-pre-line text-xs leading-relaxed text-st-muted select-text">
                          {detail().body}
                        </p>
                      </Show>
                    }
                  >
                    {(renderBody) => renderBody()(detail())}
                  </Show>
                </div>

                <Show
                  when={props.renderDetailFooter}
                  fallback={
                    <Show when={detail().actionLabel && props.onDetailAction}>
                      <div class="flex items-center justify-end border-t border-st-separator px-4 py-2.5">
                        <Button
                          type="button"
                          variant="primary"
                          size="xs"
                          onClick={() => handleDetailAction(detail())}
                        >
                          {detail().actionLabel}
                        </Button>
                      </div>
                    </Show>
                  }
                >
                  {(renderFooter) => renderFooter()(detail())}
                </Show>
              </>
            )}
          </Show>
        </PopoverContent>
      </Popover>
    </Show>
  );
}
