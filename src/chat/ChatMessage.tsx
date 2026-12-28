import type { JSX } from "@solidjs/web";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/solid/collapsible";
import { Textarea } from "@ui-sdk/solid/textarea";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { CopyButton } from "../components/CopyButton/CopyButton";
import { LikeButton } from "../components/LikeButton/LikeButton";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import { useOptionalStudia } from "../provider/StudiaProvider";
import {
  ChatBrainIcon,
  ChatCheckCircleIcon,
  ChatChevronDownIcon,
  ChatEditIcon,
  ChatRefreshIcon,
  ChatUndoIcon,
  ChatWarningCircleIcon,
} from "./icons";

export type ChatMessageVariant = "page" | "dock" | "inline";

export interface ChatToolActionItem {
  label: string;
  detail?: string;
  ok: boolean;
}

export interface ChatUserMessageProps {
  variant?: ChatMessageVariant;
  resetKey?: unknown;
  content: string;
  contextLabel?: string;
  quote?: JSX.Element;
  attachments?: JSX.Element;
  copied?: boolean;
  onCopy?: () => void;
  copyLabel?: string;
  copiedLabel?: string;
  copyIcon?: (copied: boolean) => JSX.Element;
  onEdit?: (nextContent: string) => void | Promise<unknown>;
  editLabel?: string;
  editAriaLabel?: string;
  editPlaceholder?: string;
  editHint?: string;
  cancelLabel?: string;
  saveAndResendLabel?: string;
  onRollback?: () => void;
  rollbackLabel?: string;
  editIcon?: JSX.Element;
  rollbackIcon?: JSX.Element;
  branchPicker?: JSX.Element;
  extraActions?: JSX.Element;
  isMobile?: boolean;
  class?: string;
}

/** User chat bubble with optional context tag, quote/attachments, inline edit-and-resend, and rollback actions. */
export function ChatUserMessage(props: ChatUserMessageProps) {
  const studia = useOptionalStudia();
  const isPage = () => (props.variant ?? "dock") === "page";
  const isMobile = () =>
    props.isMobile !== undefined ? props.isMobile : studia?.platform() === "mobile";
  const [isEditing, setIsEditing] = createSignal(false);
  const [editDraft, setEditDraft] = createSignal("");
  let editTextareaRef: HTMLTextAreaElement | undefined;

  createEffect(
    () => props.resetKey ?? props.content,
    () => {
      setIsEditing(false);
    },
    { defer: true },
  );

  function startEdit() {
    setEditDraft(props.content);
    setIsEditing(true);
    globalThis.requestAnimationFrame?.(() => {
      if (!editTextareaRef) return;
      editTextareaRef.focus();
      const len = editTextareaRef.value.length;
      editTextareaRef.setSelectionRange(len, len);
    });
  }

  function cancelEdit() {
    setIsEditing(false);
  }

  function submitEdit() {
    const trimmed = editDraft().trim();
    if (!trimmed) return;
    setIsEditing(false);
    void props.onEdit?.(trimmed);
  }

  return (
    <div class={["flex flex-col items-end gap-1", props.class]}>
      <Show when={props.contextLabel}>
        <span class={isPage() ? "st-chat-page-context-label" : "st-chat-context-label"}>
          {props.contextLabel}
        </span>
      </Show>

      <Show
        when={isEditing()}
        fallback={
          <>
            <div class={isPage() ? "st-chat-bubble-user--page" : "st-chat-bubble-user--dock"}>
              {props.quote}
              {props.attachments}
              <p class="whitespace-pre-wrap break-words">{props.content}</p>
            </div>

            <div class="st-chat-msg-actions flex flex-wrap items-center justify-end gap-0.5 pt-0.5">
              {props.branchPicker}
              <Show when={props.onCopy}>
                <CopyButton
                  size="xs"
                  variant="ghost"
                  iconOnly
                  copied={props.copied}
                  icon={props.copyIcon}
                  copyAriaLabel={props.copyLabel ?? "复制提问"}
                  copiedAriaLabel={props.copiedLabel ?? "已复制"}
                  tooltip={props.copyLabel ?? "复制提问"}
                  copiedTooltip={props.copiedLabel ?? "已复制"}
                  onClick={() => props.onCopy?.()}
                  class="st-chat-msg-action size-6"
                />
              </Show>
              <Show when={props.onEdit}>
                <HintTooltip
                  label={props.editLabel ?? "编辑并重发"}
                  onPress={startEdit}
                  render={(tp) => (
                    <Button
                      {...tp}
                      variant="ghost"
                      size="xs"
                      iconOnly
                      aria-label={props.editLabel ?? "编辑并重发"}
                      class="st-chat-msg-action size-6"
                    >
                      <Show
                        when={props.editIcon}
                        fallback={<ChatEditIcon class="size-3.5 shrink-0" />}
                      >
                        {props.editIcon}
                      </Show>
                    </Button>
                  )}
                />
              </Show>
              <Show when={props.onRollback}>
                <HintTooltip
                  label={props.rollbackLabel ?? "撤回此轮"}
                  onPress={() => props.onRollback?.()}
                  render={(tp) => (
                    <Button
                      {...tp}
                      variant="ghost"
                      size="xs"
                      iconOnly
                      aria-label={props.rollbackLabel ?? "撤回此轮"}
                      class="st-chat-msg-action size-6"
                    >
                      <Show
                        when={props.rollbackIcon}
                        fallback={<ChatUndoIcon class="size-3.5 shrink-0" />}
                      >
                        {props.rollbackIcon}
                      </Show>
                    </Button>
                  )}
                />
              </Show>
              {props.extraActions}
            </div>
          </>
        }
      >
        <div
          class={[
            "st-chat-bubble-edit",
            isPage() ? "st-chat-bubble-edit--page" : "st-chat-bubble-edit--dock",
          ]}
        >
          {props.quote}
          {props.attachments}
          <Textarea
            ref={(el) => {
              editTextareaRef = el;
            }}
            value={editDraft()}
            onValueChange={setEditDraft}
            submitShortcut={isMobile() ? "mod+enter" : "enter"}
            onSubmit={submitEdit}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                cancelEdit();
              }
            }}
            rows={2}
            autoResize
            aria-label={props.editAriaLabel ?? "编辑提问内容"}
            placeholder={props.editPlaceholder ?? "修改提问内容…"}
            class="st-chat-edit-textarea"
          />
          <div class="mt-2.5 flex items-center justify-between gap-2">
            <span class="st-chat-edit-hint">{props.editHint ?? "Enter 发送 · Esc 取消"}</span>
            <div class="ms-auto flex items-center gap-1.5">
              <Button variant="tinted" size="xs" onClick={cancelEdit} class="h-7 px-2.5 text-xs">
                {props.cancelLabel ?? "取消"}
              </Button>
              <Button
                variant="primary"
                size="xs"
                disabled={!editDraft().trim()}
                onClick={submitEdit}
                class="h-7 px-3 text-xs"
              >
                {props.saveAndResendLabel ?? "保存并重发"}
              </Button>
            </div>
          </div>
        </div>
      </Show>
    </div>
  );
}

export interface ChatAssistantMessageProps {
  variant?: ChatMessageVariant;
  messageId?: string;
  resetKey?: unknown;
  streaming?: boolean;
  hasContent?: boolean;
  hasBlocks?: boolean;
  pendingBlockLabel?: string;
  avatar?: JSX.Element;
  reasoning?: string;
  renderReasoning?: (reasoning: () => string, streaming: () => boolean) => JSX.Element;
  reasoningLabel?: string;
  thinkingLabel?: string;
  thinkingSlowHint?: string;
  thinkingHintAfterSec?: number;
  toolActions?: readonly ChatToolActionItem[];
  toolSuccessLabel?: (count: number) => string;
  toolFailureLabel?: (total: number, failed: number) => string;
  toolSuccessIcon?: JSX.Element;
  toolFailureIcon?: JSX.Element;
  reasoningIcon?: JSX.Element;
  chevronIcon?: JSX.Element;
  tools?: JSX.Element;
  children?: JSX.Element;
  blocks?: JSX.Element;
  sources?: JSX.Element;
  followUps?: JSX.Element;
  error?: JSX.Element;
  showActions?: boolean;
  copied?: boolean;
  onCopy?: () => void;
  copyLabel?: string;
  copiedLabel?: string;
  copyIcon?: (copied: boolean) => JSX.Element;
  likeIcon?: (liked: boolean) => JSX.Element;
  liked?: boolean;
  onLikeChange?: (next: boolean) => void;
  likeLabel?: string;
  likedLabel?: string;
  onRetry?: () => void;
  retryLabel?: string;
  retryIcon?: JSX.Element;
  branchPicker?: JSX.Element;
  extraActions?: JSX.Element;
  class?: string;
}

/** Assistant chat bubble with collapsible tool steps/reasoning, elapsed thinking timer, error slot, and action bar. */
export function ChatAssistantMessage(props: ChatAssistantMessageProps) {
  const isPage = () => (props.variant ?? "dock") === "page";
  const isInline = () => (props.variant ?? "dock") === "inline";
  const [reasoningOverride, setReasoningOverride] = createSignal<boolean | null>(null);
  const [actionsOverride, setActionsOverride] = createSignal<boolean | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = createSignal(0);

  const reasoningText = createMemo(() => props.reasoning?.trim() ?? "");
  const isThinkingPhase = () => Boolean(props.streaming && !props.hasContent);
  const failedActionsCount = createMemo(
    () => (props.toolActions ?? []).filter((a) => !a.ok).length,
  );
  const isReasoningOpen = () => {
    const manual = reasoningOverride();
    return manual !== null ? manual : isThinkingPhase();
  };
  const isActionsOpen = () => {
    const manual = actionsOverride();
    return manual !== null ? manual : failedActionsCount() > 0;
  };
  const selectHostId = () => (!props.streaming && props.messageId ? props.messageId : undefined);

  createEffect(
    () => props.resetKey ?? props.messageId ?? "",
    () => {
      setReasoningOverride(null);
      setActionsOverride(null);
    },
    { defer: true },
  );

  createEffect(
    () => (isThinkingPhase() ? (props.messageId ?? "streaming") : null),
    (activeId) => {
      if (!activeId) {
        setElapsedSeconds(0);
        return;
      }
      const startedAt = Date.now();
      setElapsedSeconds(0);
      const timer = setInterval(() => {
        setElapsedSeconds(Math.max(1, Math.floor((Date.now() - startedAt) / 1000)));
      }, 1000);
      return () => clearInterval(timer);
    },
  );

  const hasToolActions = () => (props.toolActions?.length ?? 0) > 0;
  const shouldShowActions = () =>
    props.showActions !== undefined
      ? props.showActions
      : Boolean(!props.streaming && (props.hasContent || props.hasBlocks));

  return (
    <div class={["flex flex-col items-start gap-2", isPage() ? "w-full" : "", props.class]}>
      <div
        class={
          isPage()
            ? "st-chat-bubble-assistant--page"
            : isInline()
              ? "st-chat-bubble-assistant--inline"
              : "st-chat-bubble-assistant--dock"
        }
      >
        <Show when={props.avatar}>{props.avatar}</Show>

        <div class={isPage() ? "min-w-0 flex-1" : "min-w-0"}>
          <Show when={hasToolActions() || reasoningText().length > 0 || props.tools}>
            <div class={["flex flex-col gap-1.5", isPage() ? "mb-2.5" : "mb-2"]}>
              {props.tools}
              <Show when={hasToolActions() || reasoningText().length > 0}>
                <div class="flex flex-wrap items-center gap-1.5">
                  <Show when={hasToolActions()}>
                    <Collapsible
                      open={isActionsOpen()}
                      onOpenChange={(next) => setActionsOverride(next)}
                    >
                      <CollapsibleTrigger
                        render={(tp) => (
                          <Button {...tp} variant="ghost" size="xs" class="st-chat-chip-trigger">
                            <Show
                              when={failedActionsCount() === 0}
                              fallback={
                                <Show
                                  when={props.toolFailureIcon}
                                  fallback={
                                    <ChatWarningCircleIcon class="st-chat-tone-danger size-3.5 shrink-0" />
                                  }
                                >
                                  {props.toolFailureIcon}
                                </Show>
                              }
                            >
                              <Show
                                when={props.toolSuccessIcon}
                                fallback={
                                  <ChatCheckCircleIcon class="st-chat-tone-success size-3.5 shrink-0" />
                                }
                              >
                                {props.toolSuccessIcon}
                              </Show>
                            </Show>
                            <span class="tabular-nums">
                              {failedActionsCount() > 0
                                ? props.toolFailureLabel
                                  ? props.toolFailureLabel(
                                      props.toolActions!.length,
                                      failedActionsCount(),
                                    )
                                  : `已执行 ${props.toolActions!.length} 项（${failedActionsCount()} 项失败）`
                                : props.toolSuccessLabel
                                  ? props.toolSuccessLabel(props.toolActions!.length)
                                  : `已调用 ${props.toolActions!.length} 项工具`}
                            </span>
                            <span
                              class={[
                                "st-chat-chevron inline-flex shrink-0 text-st-subtle-foreground",
                                isActionsOpen() ? "rotate-180" : "",
                              ]}
                            >
                              <Show
                                when={props.chevronIcon}
                                fallback={<ChatChevronDownIcon class="size-3 shrink-0" />}
                              >
                                {props.chevronIcon}
                              </Show>
                            </span>
                          </Button>
                        )}
                      />
                      <CollapsiblePanel class="st-chat-tool-panel mt-1.5 flex flex-col gap-1 rounded-xl px-3 py-2 text-xs">
                        <For each={props.toolActions}>
                          {(act) => (
                            <div class="flex items-start gap-1.5">
                              <span
                                class={
                                  act.ok
                                    ? "st-chat-tone-success shrink-0 font-semibold"
                                    : "st-chat-tone-danger shrink-0 font-semibold"
                                }
                              >
                                {act.ok ? "✓" : "✕"}
                              </span>
                              <span class="min-w-0 flex-1 text-st-muted">
                                {act.label}
                                <Show when={act.detail}>
                                  <span class="text-st-subtle-foreground"> · {act.detail}</span>
                                </Show>
                              </span>
                            </div>
                          )}
                        </For>
                      </CollapsiblePanel>
                    </Collapsible>
                  </Show>

                  <Show when={reasoningText().length > 0}>
                    <Collapsible
                      open={isReasoningOpen()}
                      onOpenChange={(next) => setReasoningOverride(next)}
                    >
                      <CollapsibleTrigger
                        render={(tp) => (
                          <Button {...tp} variant="ghost" size="xs" class="st-chat-chip-trigger">
                            <Show
                              when={isThinkingPhase()}
                              fallback={
                                <Show
                                  when={props.reasoningIcon}
                                  fallback={
                                    <ChatBrainIcon class="st-chat-tone-indigo size-3.5 shrink-0" />
                                  }
                                >
                                  {props.reasoningIcon}
                                </Show>
                              }
                            >
                              <span
                                class="st-chat-dot-indigo size-1.5 shrink-0 motion-safe:animate-pulse rounded-full"
                                aria-hidden="true"
                              />
                            </Show>
                            <span>
                              {isThinkingPhase()
                                ? elapsedSeconds() > 0
                                  ? `${props.thinkingLabel ?? "深度思考中…"} ${elapsedSeconds()}s`
                                  : (props.thinkingLabel ?? "深度思考中…")
                                : (props.reasoningLabel ?? "思考过程")}
                            </span>
                            <span
                              class={[
                                "st-chat-chevron inline-flex shrink-0 text-st-subtle-foreground",
                                isReasoningOpen() ? "rotate-180" : "",
                              ]}
                            >
                              <Show
                                when={props.chevronIcon}
                                fallback={<ChatChevronDownIcon class="size-3 shrink-0" />}
                              >
                                {props.chevronIcon}
                              </Show>
                            </span>
                          </Button>
                        )}
                      />
                      <CollapsiblePanel
                        data-st-chat-select={selectHostId()}
                        class="st-chat-reasoning-panel st-scrollbar-gutter-stable mt-1.5 rounded-xl px-3 py-2 text-xs leading-relaxed text-st-muted"
                      >
                        <Show
                          when={props.renderReasoning !== undefined}
                          fallback={
                            <p class="whitespace-pre-wrap break-words">{reasoningText()}</p>
                          }
                        >
                          {props.renderReasoning?.(reasoningText, isThinkingPhase)}
                        </Show>
                      </CollapsiblePanel>
                    </Collapsible>
                  </Show>
                </div>
              </Show>
            </div>
          </Show>

          <Show
            when={props.hasContent}
            fallback={
              <Show
                when={
                  props.streaming &&
                  !reasoningText().length &&
                  !props.hasBlocks &&
                  !props.pendingBlockLabel
                }
              >
                <span class="st-chat-thinking-row">
                  <span class="inline-flex items-center gap-1.5">
                    <span class="st-chat-pulse-dot motion-safe:animate-pulse" />
                    {elapsedSeconds() > 0
                      ? `${props.thinkingLabel ?? "思考推导中…"} ${elapsedSeconds()}s`
                      : (props.thinkingLabel ?? "思考推导中…")}
                  </span>
                  <Show
                    when={
                      props.thinkingSlowHint &&
                      elapsedSeconds() >= (props.thinkingHintAfterSec ?? 5)
                    }
                  >
                    <span class="st-chat-slow-hint">{props.thinkingSlowHint}</span>
                  </Show>
                </span>
              </Show>
            }
          >
            <div data-st-chat-select={selectHostId()}>{props.children}</div>
            <Show when={props.streaming && !props.pendingBlockLabel}>
              <span class="st-chat-stream-cursor motion-safe:animate-pulse" aria-hidden="true" />
            </Show>
          </Show>

          <Show when={props.pendingBlockLabel}>
            <div class="st-chat-pending-pill mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-st-subtle-foreground">
              <span class="st-chat-pulse-dot motion-safe:animate-pulse" />
              <span>{props.pendingBlockLabel}</span>
            </div>
          </Show>

          {props.blocks}
          <Show when={props.sources}>
            <div class="mt-2.5">{props.sources}</div>
          </Show>
          {props.error}

          <Show when={shouldShowActions()}>
            <div
              class={[
                "st-chat-msg-actions st-chat-msg-actions-row",
                isPage() ? "" : "st-chat-msg-actions--dock",
              ]}
            >
              {props.branchPicker}
              <Show when={props.onCopy}>
                <CopyButton
                  size="xs"
                  variant="ghost"
                  iconOnly
                  copied={props.copied}
                  icon={props.copyIcon}
                  copyAriaLabel={props.copyLabel ?? "复制回复"}
                  copiedAriaLabel={props.copiedLabel ?? "已复制"}
                  tooltip={props.copyLabel ?? "复制回复"}
                  copiedTooltip={props.copiedLabel ?? "已复制"}
                  onClick={() => props.onCopy?.()}
                  class="st-chat-msg-action size-6"
                />
              </Show>

              <Show when={props.onLikeChange}>
                <LikeButton
                  size="xs"
                  liked={Boolean(props.liked)}
                  icon={props.likeIcon}
                  label={props.likeLabel ?? "赞同这条回复"}
                  likedLabel={props.likedLabel ?? "取消赞同"}
                  tooltip
                  onLikedChange={(next) => props.onLikeChange?.(next)}
                />
              </Show>

              <Show when={props.onRetry}>
                <HintTooltip
                  label={props.retryLabel ?? "重新生成"}
                  onPress={() => props.onRetry?.()}
                  render={(tp) => (
                    <Button
                      {...tp}
                      variant="ghost"
                      size="xs"
                      iconOnly
                      aria-label={props.retryLabel ?? "重新生成"}
                      class="st-chat-msg-action size-6"
                    >
                      <Show
                        when={props.retryIcon}
                        fallback={<ChatRefreshIcon class="size-3.5 shrink-0" />}
                      >
                        {props.retryIcon}
                      </Show>
                    </Button>
                  )}
                />
              </Show>

              {props.extraActions}
            </div>
          </Show>

          <Show when={props.followUps}>
            <div class="mt-2.5">{props.followUps}</div>
          </Show>
        </div>
      </div>
    </div>
  );
}
