import type { JSX } from "@solidjs/web";
import { ToolbarButton } from "@ui-sdk/solid/toolbar";
import { Show } from "solid-js";
import { Button } from "../components/Button/Button";
import {
  clearBrowserSelection,
  createSelectionAnchor,
  SelectionFloatingToolbar,
} from "../components/SelectionFloatingToolbar/SelectionFloatingToolbar";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import { ChatArrowDownIcon, ChatQuoteIcon } from "./icons";
import type { ChatMessageVariant } from "./ChatMessage";

interface ChatSelectionPayload {
  messageId: string;
  excerpt: string;
}

export interface ChatThreadProps {
  variant?: ChatMessageVariant;
  empty?: boolean;
  emptyState?: JSX.Element;
  setViewportEl?: (el: HTMLElement) => void;
  showJumpToBottom?: boolean;
  hasUnseen?: boolean;
  onJumpToBottom?: () => void;
  jumpToBottomLabel?: string;
  jumpToBottomIcon?: JSX.Element;
  onQuoteSelection?: (excerpt: string) => void;
  quoteSelectionLabel?: string;
  quoteSelectionAriaLabel?: string;
  quoteSelectionIcon?: JSX.Element;
  quoteSelectionResetKey?: unknown;
  quoteSelectionDisabled?: boolean;
  quoteExtractText?: (range: Range) => string;
  quoteMeasureLength?: (excerpt: string) => number;
  class?: string;
  contentClass?: string;
  style?: JSX.CSSProperties;
  children: JSX.Element;
}

/**
 * Scrollable chat message thread with optional inline selection-to-quote toolbar
 * (kept non-portaled so it stays inside floating dialog top layers) and jump-to-bottom control.
 */
export function ChatThread(props: ChatThreadProps) {
  let threadEl: HTMLDivElement | undefined;
  const isPage = () => (props.variant ?? "dock") === "page";
  const isInline = () => (props.variant ?? "dock") === "inline";

  const { selection, clearSelection, setToolbarEl } = createSelectionAnchor<ChatSelectionPayload>({
    hostSelector: "[data-st-chat-select], [data-ai-reply-select]",
    ignoreSelector: "button, a, .st-chat-msg-actions, .ai-msg-actions",
    minLength: 2,
    maxLength: 240,
    maxRawLength: 2400,
    extractText: (range) =>
      props.quoteExtractText ? props.quoteExtractText(range) : range.toString().trim(),
    measureLength: (excerpt) =>
      props.quoteMeasureLength ? props.quoteMeasureLength(excerpt) : excerpt.length,
    disabled: () => Boolean(props.quoteSelectionDisabled || !props.onQuoteSelection),
    resetKey: () => props.quoteSelectionResetKey,
    resolve: ({ host, excerpt }) => {
      if (!threadEl || !threadEl.contains(host)) return null;
      const messageId = host.dataset.stChatSelect ?? host.dataset.aiReplySelect;
      if (!messageId) return null;
      return { messageId, excerpt };
    },
  });

  const scrollViewport = () => (
    <div
      ref={(el) => {
        threadEl = el;
        props.setViewportEl?.(el);
      }}
      style={props.style}
      class={[
        isPage()
          ? "st-scrollbar-gutter-stable st-chat-scroll-area"
          : isInline()
            ? "st-scrollbar-gutter-stable st-chat-scroll-area st-chat-inline-thread"
            : "st-scrollbar-gutter-stable st-chat-scroll-area flex flex-col gap-3 px-4 py-3.5",
        props.class,
      ]}
    >
      <Show when={!props.empty} fallback={props.emptyState}>
        <Show when={isPage() || props.contentClass} fallback={props.children}>
          <div class={props.contentClass ?? "st-chat-page-container st-chat-page-thread-inner"}>
            {props.children}
          </div>
        </Show>
      </Show>

      {/* Keep inline (no Portal) so the toolbar stays inside DialogContent's CSS Top Layer. */}
      <Show when={props.onQuoteSelection}>
        <SelectionFloatingToolbar
          ariaLabel={props.quoteSelectionAriaLabel ?? "引用消息"}
          selection={selection()}
          onToolbarRef={setToolbarEl}
        >
          {(snap) => (
            <ToolbarButton
              type="button"
              onClick={() => {
                props.onQuoteSelection?.(snap().excerpt);
                clearBrowserSelection();
                clearSelection();
              }}
              class="st-button-primary st-chat-quote-btn inline-flex! cursor-pointer items-center! gap-1 whitespace-nowrap"
            >
              <Show
                when={props.quoteSelectionIcon}
                fallback={<ChatQuoteIcon class="size-3.5 shrink-0" />}
              >
                {props.quoteSelectionIcon}
              </Show>
              <span>{props.quoteSelectionLabel ?? "引用追问"}</span>
            </ToolbarButton>
          )}
        </SelectionFloatingToolbar>
      </Show>
    </div>
  );

  return (
    <Show when={props.onJumpToBottom} fallback={scrollViewport()}>
      <div class="relative flex min-h-0 flex-1 flex-col">
        {scrollViewport()}
        <Show when={props.showJumpToBottom}>
          <div class="st-chat-jump-wrap">
            <HintTooltip
              label={props.jumpToBottomLabel ?? "回到底部"}
              side="top"
              onPress={() => props.onJumpToBottom?.()}
              render={(tp) => (
                <Button
                  {...tp}
                  variant="secondary"
                  size="sm"
                  iconOnly
                  aria-label={props.jumpToBottomLabel ?? "回到底部"}
                  class="st-floating st-chat-jump-btn pointer-events-auto relative"
                >
                  <Show
                    when={props.jumpToBottomIcon}
                    fallback={<ChatArrowDownIcon class="size-4 shrink-0" />}
                  >
                    {props.jumpToBottomIcon}
                  </Show>
                  <Show when={props.hasUnseen}>
                    <span
                      class="st-chat-unseen-dot absolute -top-0.5 -right-0.5 size-2 rounded-full"
                      aria-hidden="true"
                    />
                  </Show>
                </Button>
              )}
            />
          </div>
        </Show>
      </div>
    </Show>
  );
}
