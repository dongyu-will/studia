import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import { FileDropzone, type FileDropzoneRejectItem } from "../media/FileDropzone";
import { ChatArrowUpIcon, ChatCloseIcon, ChatStopIcon } from "./icons";

export type ChatComposerVariant = "page" | "dock" | "inline";

export const CHAT_COMPOSER_SURFACE_CLASSES: Record<ChatComposerVariant, string> = {
  page: "st-chat-surface st-chat-surface--page",
  dock: "st-chat-surface st-chat-surface--dock",
  inline: "st-chat-surface st-chat-surface--inline",
};

export const CHAT_COMPOSER_TOOLBAR_CLASS = "st-chat-toolbar";

export interface ChatQuotePreviewProps {
  quote: string;
  renderQuote?: (quote: string) => JSX.Element;
  label?: string;
  clearLabel?: string;
  clearIcon?: JSX.Element;
  onClear?: () => void;
  variant?: "page" | "dock" | "inline" | "mobile";
  class?: string;
}

/** Displays a pending quoted excerpt above the chat input with a clear action. */
export function ChatQuotePreview(props: ChatQuotePreviewProps) {
  const clearAria = () => props.clearLabel ?? "移除引用";
  const prefixLabel = () => props.label ?? "引用：";

  return (
    <Show
      when={props.variant === "mobile"}
      fallback={
        <div
          class={[
            "flex w-full items-start gap-2 rounded-xl px-2.5 py-1.5 text-xs",
            props.variant === "inline" ? "st-chat-quote-box--inline" : "st-chat-quote-box",
            props.class,
          ]}
        >
          <span
            class="st-chat-quote-bar mt-0.5 h-3.5 w-0.5 shrink-0 rounded-full"
            aria-hidden="true"
          />
          <div class="st-chat-quote-clamp min-w-0 flex-1 leading-snug text-st-muted">
            <span class="mr-1 font-medium text-st-subtle-foreground">{prefixLabel()}</span>
            <Show
              when={props.renderQuote !== undefined}
              fallback={<span class="text-st-foreground">{props.quote}</span>}
            >
              {props.renderQuote?.(props.quote)}
            </Show>
          </div>
          <Show when={Boolean(props.onClear)}>
            <HintTooltip
              label={clearAria()}
              side="top"
              onPress={() => props.onClear?.()}
              render={(tp) => (
                <Button
                  {...tp}
                  variant="ghost"
                  size="xs"
                  iconOnly
                  aria-label={clearAria()}
                  class="st-chat-msg-action size-5 shrink-0"
                >
                  <Show when={props.clearIcon} fallback={<ChatCloseIcon class="size-3 shrink-0" />}>
                    {props.clearIcon}
                  </Show>
                </Button>
              )}
            />
          </Show>
        </div>
      }
    >
      <div
        class={[
          "st-chat-quote-box--mobile pointer-events-auto flex w-full max-w-sm items-center gap-2 rounded-2xl border border-st-separator",
          props.class,
        ]}
      >
        <span class="st-chat-quote-bar h-4 w-0.5 shrink-0 rounded-full" aria-hidden="true" />
        <div class="st-chat-quote-clamp min-w-0 flex-1 text-xs leading-snug text-st-muted">
          <span class="mr-1 font-medium text-st-subtle-foreground">{prefixLabel()}</span>
          <Show
            when={props.renderQuote !== undefined}
            fallback={<span class="text-st-foreground">{props.quote}</span>}
          >
            {props.renderQuote?.(props.quote)}
          </Show>
        </div>
        <Show when={Boolean(props.onClear)}>
          <Button
            type="button"
            unstyled
            aria-label={clearAria()}
            onClick={() => props.onClear?.()}
            class="st-chat-msg-action st-chat-quote-mobile-clear inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full"
          >
            <Show when={props.clearIcon} fallback={<ChatCloseIcon class="size-4 shrink-0" />}>
              {props.clearIcon}
            </Show>
          </Button>
        </Show>
      </div>
    </Show>
  );
}

export interface ChatComposerProps {
  variant?: ChatComposerVariant;
  banner?: JSX.Element;
  aboveBox?: JSX.Element;
  header?: JSX.Element;
  children: JSX.Element;
  toolbarStart?: JSX.Element;
  toolbarEnd?: JSX.Element;
  isStreaming?: boolean;
  canSubmit?: boolean;
  onSend?: () => void;
  onStop?: () => void;
  sendLabel?: string;
  stopLabel?: string;
  sendIcon?: JSX.Element;
  stopIcon?: JSX.Element;
  hideSubmitAction?: boolean;
  accept?: string[];
  maxSize?: number;
  onFiles?: (files: File[]) => void;
  onReject?: (rejected: readonly FileDropzoneRejectItem[]) => void;
  onSurfaceClick?: (event: MouseEvent) => void;
  containerClass?: string;
  surfaceClass?: string;
  toolbarClass?: string;
}

/**
 * File-drop-enabled chat composer shell supporting `page`, `dock`, and `inline` densities.
 */
export function ChatComposer(props: ChatComposerProps) {
  const variant = (): ChatComposerVariant => props.variant ?? "dock";
  const isPage = () => variant() === "page";
  const isInline = () => variant() === "inline";

  const surfaceBody = () => (
    <FileDropzone
      variant="plain"
      accept={props.accept}
      maxSize={props.maxSize}
      onFiles={(files) => props.onFiles?.(files)}
      onReject={props.onReject}
      onClick={(e: MouseEvent) => props.onSurfaceClick?.(e)}
      class={[CHAT_COMPOSER_SURFACE_CLASSES[variant()], "w-full", props.surfaceClass]}
    >
      {props.header}
      {props.children}
      <div class={[CHAT_COMPOSER_TOOLBAR_CLASS, "justify-between", props.toolbarClass]}>
        <div
          class={
            isPage() ? "st-chat-toolbar-start--page flex items-center" : "flex items-center gap-1"
          }
        >
          {props.toolbarStart}
        </div>
        <div
          class={isPage() ? "st-chat-toolbar-end st-chat-toolbar-end--page" : "st-chat-toolbar-end"}
        >
          {props.toolbarEnd}
          <Show when={!props.hideSubmitAction}>
            <Show
              when={props.isStreaming}
              fallback={
                <HintTooltip
                  label={props.sendLabel ?? "发送消息"}
                  onPress={() => {
                    if (!props.canSubmit) return;
                    props.onSend?.();
                  }}
                  render={(tp) => (
                    <Button
                      {...tp}
                      variant="primary"
                      size={isPage() ? "sm" : "xs"}
                      iconOnly
                      focusableWhenDisabled
                      disabled={!props.canSubmit}
                      aria-label={props.sendLabel ?? "发送消息"}
                      class={isPage() ? "size-8! rounded-full!" : "size-7! rounded-full!"}
                    >
                      <Show
                        when={props.sendIcon}
                        fallback={
                          <ChatArrowUpIcon
                            class={isPage() ? "size-4 shrink-0" : "size-3.5 shrink-0"}
                          />
                        }
                      >
                        {props.sendIcon}
                      </Show>
                    </Button>
                  )}
                />
              }
            >
              <HintTooltip
                label={props.stopLabel ?? "停止生成"}
                onPress={() => props.onStop?.()}
                render={(tp) => (
                  <Button
                    {...tp}
                    variant="secondary"
                    size={isPage() ? "sm" : "xs"}
                    iconOnly
                    aria-label={props.stopLabel ?? "停止生成"}
                    class={isPage() ? "size-8! rounded-full!" : "size-7! rounded-full!"}
                  >
                    <Show
                      when={props.stopIcon}
                      fallback={
                        <ChatStopIcon class={isPage() ? "size-3.5 shrink-0" : "size-3 shrink-0"} />
                      }
                    >
                      {props.stopIcon}
                    </Show>
                  </Button>
                )}
              />
            </Show>
          </Show>
        </div>
      </div>
    </FileDropzone>
  );

  return (
    <Show
      when={!isInline() && !isPage()}
      fallback={
        <Show
          when={props.banner || props.aboveBox || props.containerClass}
          fallback={surfaceBody()}
        >
          <div class={props.containerClass ?? "min-w-0"}>
            {props.banner}
            {props.aboveBox}
            {surfaceBody()}
          </div>
        </Show>
      }
    >
      <div class={props.containerClass ?? "st-chat-composer-dock-wrap"}>
        {props.banner}
        {props.aboveBox}
        {surfaceBody()}
      </div>
    </Show>
  );
}
