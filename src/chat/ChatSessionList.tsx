import type { JSX } from "@solidjs/web";
import { Input, InputClear, InputGroup } from "@ui-sdk/solid/input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/solid/menu";
import { Tooltip, TooltipTrigger } from "@ui-sdk/solid/tooltip";
import { createMemo, createSignal, For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import {
  createInlineEditableController,
  InlineEditableText,
} from "../components/InlineEditableText/InlineEditableText";
import { TooltipContent } from "../components/Tooltip/Tooltip";
import {
  ChatCloseIcon,
  ChatEditIcon,
  ChatHistoryIcon,
  ChatMoreVerticalIcon,
  ChatPinIcon,
  ChatPlusIcon,
  ChatSearchIcon,
  ChatTrashIcon,
} from "./icons";

export interface ChatSessionListItem {
  id: string;
  title: string;
  pinned?: boolean;
  updatedAt?: number;
  searchText?: string;
}

export interface ChatSessionListProps<TSession extends ChatSessionListItem = ChatSessionListItem> {
  sessions: readonly TSession[];
  activeId: string | null;
  onSelect: (session: TSession) => void;
  onNew?: () => void;
  onRename?: (id: string, nextTitle: string) => boolean | void;
  onTogglePin?: (id: string) => void;
  onDelete?: (id: string) => void;
  /** An empty title places the new-session action beside search. */
  headerTitle?: string;
  newLabel?: JSX.Element;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  clearSearchLabel?: string;
  emptyLabel?: string;
  noMatchLabel?: string;
  renameLabel?: string;
  pinLabel?: string;
  unpinLabel?: string;
  deleteLabel?: string;
  actionsAriaLabel?: (title: string) => string;
  renameAriaLabel?: (title: string) => string;
  searchIcon?: JSX.Element;
  clearIcon?: JSX.Element;
  emptyIcon?: JSX.Element;
  pinIcon?: JSX.Element;
  moreIcon?: JSX.Element;
  editIcon?: JSX.Element;
  deleteIcon?: JSX.Element;
  class?: string;
}

/**
 * Searchable, pinnable chat session sidebar with inline rename and overflow action menu.
 */
export function ChatSessionList<TSession extends ChatSessionListItem = ChatSessionListItem>(
  props: ChatSessionListProps<TSession>,
) {
  const [query, setQuery] = createSignal("");

  const filteredSessions = createMemo(() => {
    const q = query().trim().toLowerCase();
    const matched = q
      ? props.sessions.filter(
          (s) =>
            s.title.toLowerCase().includes(q) || (s.searchText ?? "").toLowerCase().includes(q),
        )
      : [...props.sessions];

    return matched.sort(
      (a, b) =>
        Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
        (b.updatedAt ?? 0) - (a.updatedAt ?? 0),
    );
  });

  const hasRowMenu = () => Boolean(props.onRename || props.onTogglePin || props.onDelete);
  const newSessionLabel = () => (typeof props.newLabel === "string" ? props.newLabel : "新对话");

  return (
    <div class={["flex min-h-0 flex-1 flex-col", props.class]}>
      <Show when={props.headerTitle !== "" && (props.headerTitle || props.onNew)}>
        <div class="flex shrink-0 items-center justify-between gap-2 pb-2">
          <span class="pl-1 text-xs font-semibold text-st-muted">
            {props.headerTitle ?? "对话历史"}
          </span>
          <Show when={props.onNew}>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => props.onNew?.()}
              class="st-chat-msg-action text-st-accent-text!"
            >
              {props.newLabel ?? "+ 新对话"}
            </Button>
          </Show>
        </div>
      </Show>

      <div class="flex shrink-0 items-center gap-1.5">
        <InputGroup class="st-chat-search flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-xl px-2.5 shadow-none!">
          <Show
            when={props.searchIcon}
            fallback={<ChatSearchIcon class="size-3.5 shrink-0 text-st-subtle-foreground" />}
          >
            {props.searchIcon}
          </Show>
          <Input
            value={query()}
            onValueChange={(next) => setQuery(next)}
            aria-label={props.searchAriaLabel ?? "搜索对话历史"}
            placeholder={props.searchPlaceholder ?? "搜索标题或关键词…"}
            class="h-full min-w-0 flex-1 px-0! text-xs"
          />
          <InputClear aria-label={props.clearSearchLabel ?? "清空搜索"}>
            <Show when={props.clearIcon} fallback={<ChatCloseIcon class="size-3.5 shrink-0" />}>
              {props.clearIcon}
            </Show>
          </InputClear>
        </InputGroup>
        <Show when={props.headerTitle === "" && props.onNew}>
          <Tooltip type="label">
            <TooltipTrigger
              type="button"
              class="st-button-ghost st-focus-ring inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg p-0!"
              onClick={() => props.onNew?.()}
            >
              <ChatPlusIcon class="size-4 shrink-0" />
              <span class="sr-only">{newSessionLabel()}</span>
            </TooltipTrigger>
            <TooltipContent side="bottom">{newSessionLabel()}</TooltipContent>
          </Tooltip>
        </Show>
      </div>

      <div class="st-chat-session-list">
        <Show
          when={filteredSessions().length > 0}
          fallback={
            <div class="flex flex-col items-center gap-2 py-8 text-center text-xs text-st-subtle-foreground">
              <Show when={props.emptyIcon} fallback={<ChatHistoryIcon class="size-5 shrink-0" />}>
                {props.emptyIcon}
              </Show>
              <span>
                {props.sessions.length === 0
                  ? (props.emptyLabel ?? "暂无历史对话")
                  : (props.noMatchLabel ?? "暂无匹配的对话")}
              </span>
            </div>
          }
        >
          <div class="flex flex-col gap-0.5">
            <For each={filteredSessions()}>
              {(session) => {
                let titleEl: HTMLSpanElement | undefined;
                const isCurrent = () => props.activeId === session.id;
                const editController = createInlineEditableController();
                return (
                  <InlineEditableText
                    id={session.id}
                    value={session.title}
                    disabled={!props.onRename}
                    controller={editController}
                    trigger="manual"
                    editAriaLabel={
                      props.renameAriaLabel
                        ? props.renameAriaLabel(session.title)
                        : `重命名对话：${session.title}`
                    }
                    class="st-chat-session-row group relative"
                    inputClass="st-chat-session-input"
                    onCommit={(next) => (props.onRename ? props.onRename(session.id, next) : false)}
                    renderDisplay={() => (
                      <>
                        <Tooltip
                          type="label"
                          onOpenChange={(open, details) => {
                            if (open && (!titleEl || titleEl.scrollWidth <= titleEl.clientWidth)) {
                              details.cancel();
                            }
                          }}
                        >
                          <TooltipTrigger
                            type="button"
                            data-active={isCurrent() ? "true" : undefined}
                            aria-current={isCurrent() ? "true" : undefined}
                            onClick={() => props.onSelect(session)}
                            class={[
                              "st-plain-button st-nav-item st-chat-session-btn flex! w-full cursor-pointer items-center! gap-1.5 rounded-lg px-2.5! text-left text-[13px]",
                              isCurrent() ? "font-semibold text-st-foreground" : "font-medium",
                            ]}
                          >
                            <Show when={session.pinned}>
                              <Show
                                when={props.pinIcon}
                                fallback={
                                  <ChatPinIcon class="st-chat-tone-orange size-3 shrink-0" />
                                }
                              >
                                {props.pinIcon}
                              </Show>
                            </Show>
                            <span
                              ref={titleEl}
                              class="st-chat-session-title block min-w-0 flex-1 truncate"
                            >
                              {session.title}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="right">{session.title}</TooltipContent>
                        </Tooltip>

                        <Show when={hasRowMenu()}>
                          <Menu>
                            <MenuTrigger
                              aria-label={
                                props.actionsAriaLabel
                                  ? props.actionsAriaLabel(session.title)
                                  : `对话操作：${session.title}`
                              }
                              class="st-button-ghost st-chat-session-menu-trigger absolute top-1/2 right-1 inline-flex size-6.5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md p-0"
                            >
                              <Show
                                when={props.moreIcon}
                                fallback={<ChatMoreVerticalIcon class="size-3.5 shrink-0" />}
                              >
                                {props.moreIcon}
                              </Show>
                            </MenuTrigger>
                            <MenuContent side="right" align="start" sideOffset={6}>
                              <Show when={props.onRename}>
                                <MenuItem
                                  value="rename"
                                  onSelect={() => {
                                    editController.start();
                                  }}
                                  class="gap-2"
                                >
                                  <Show
                                    when={props.editIcon}
                                    fallback={
                                      <ChatEditIcon class="size-3.5 shrink-0 text-st-muted" />
                                    }
                                  >
                                    {props.editIcon}
                                  </Show>
                                  <span>{props.renameLabel ?? "重命名"}</span>
                                </MenuItem>
                              </Show>
                              <Show when={props.onTogglePin}>
                                <MenuItem
                                  value="pin"
                                  onSelect={() => props.onTogglePin?.(session.id)}
                                  class="gap-2"
                                >
                                  <Show
                                    when={props.pinIcon}
                                    fallback={
                                      <ChatPinIcon class="st-chat-tone-orange size-3.5 shrink-0" />
                                    }
                                  >
                                    {props.pinIcon}
                                  </Show>
                                  <span>
                                    {session.pinned
                                      ? (props.unpinLabel ?? "取消置顶")
                                      : (props.pinLabel ?? "置顶对话")}
                                  </span>
                                </MenuItem>
                              </Show>
                              <Show when={props.onDelete}>
                                <MenuItem
                                  value="delete"
                                  onSelect={() => props.onDelete?.(session.id)}
                                  class="st-chat-item-danger gap-2"
                                >
                                  <Show
                                    when={props.deleteIcon}
                                    fallback={<ChatTrashIcon class="size-3.5 shrink-0" />}
                                  >
                                    {props.deleteIcon}
                                  </Show>
                                  <span>{props.deleteLabel ?? "删除对话"}</span>
                                </MenuItem>
                              </Show>
                            </MenuContent>
                          </Menu>
                        </Show>
                      </>
                    )}
                  />
                );
              }}
            </For>
          </div>
        </Show>
      </div>
    </div>
  );
}
