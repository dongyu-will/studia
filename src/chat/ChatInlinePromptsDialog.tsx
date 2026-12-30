import type { JSX } from "@solidjs/web";
import { Field, FieldLabel } from "@ui-sdk/solid/field";
import { Input } from "@ui-sdk/solid/input";
import { Textarea } from "@ui-sdk/solid/textarea";
import { createEffect, createSignal, For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../components/Dialog/Dialog";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import {
  DEFAULT_MAX_INLINE_PROMPT_LABEL,
  DEFAULT_MAX_INLINE_PROMPT_TEXT,
  DEFAULT_MAX_INLINE_PROMPTS,
  type ChatInlinePromptRecord,
} from "./createInlinePromptsStore";
import { ChatEditIcon, ChatSparklesIcon, ChatTrashIcon } from "./icons";

export interface ChatInlinePromptsDialogProps<
  TItem extends ChatInlinePromptRecord = ChatInlinePromptRecord,
> {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  items: readonly TItem[];
  maxItems?: number;
  maxLabelLength?: number;
  maxPromptLength?: number;
  isDefault?: boolean;
  title?: string;
  description?: string;
  emptyText?: string;
  labelPlaceholder?: string;
  promptPlaceholder?: string;
  resetLabel?: string;
  renderIcon?: (item: TItem, cls: string) => JSX.Element;
  onAdd: (input: { label: string; prompt: string }) => TItem | null | boolean;
  onUpdate: (id: string, input: { label: string; prompt: string }) => boolean;
  onRemove: (id: string, item: TItem, index: number) => void;
  onReset: () => void | Promise<void>;
  class?: string;
}

export function ChatInlinePromptsDialog<
  TItem extends ChatInlinePromptRecord = ChatInlinePromptRecord,
>(props: ChatInlinePromptsDialogProps<TItem>) {
  const [editingId, setEditingId] = createSignal<string | null>(null);
  const [labelDraft, setLabelDraft] = createSignal("");
  const [promptDraft, setPromptDraft] = createSignal("");

  const maxItems = () => props.maxItems ?? DEFAULT_MAX_INLINE_PROMPTS;
  const maxLabelLength = () => props.maxLabelLength ?? DEFAULT_MAX_INLINE_PROMPT_LABEL;
  const maxPromptLength = () => props.maxPromptLength ?? DEFAULT_MAX_INLINE_PROMPT_TEXT;

  function clearForm() {
    setEditingId(null);
    setLabelDraft("");
    setPromptDraft("");
  }

  createEffect(
    () => props.open,
    (open) => {
      if (open) clearForm();
    },
  );

  const isAtLimit = () => !editingId() && props.items.length >= maxItems();
  const canSubmit = () =>
    !isAtLimit() && labelDraft().trim().length > 0 && promptDraft().trim().length > 0;

  function startEdit(item: TItem) {
    setEditingId(item.id);
    setLabelDraft(item.label);
    setPromptDraft(item.prompt);
  }

  function handleRemove(item: TItem, index: number) {
    props.onRemove(item.id, item, index);
    if (editingId() === item.id) {
      clearForm();
    }
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!canSubmit()) return;
    const id = editingId();
    if (id) {
      if (props.onUpdate(id, { label: labelDraft(), prompt: promptDraft() })) {
        clearForm();
      }
      return;
    }
    const created = props.onAdd({ label: labelDraft(), prompt: promptDraft() });
    if (created) {
      clearForm();
    }
  }

  return (
    <Dialog open={props.open} onOpenChange={(next) => props.onOpenChange(next)}>
      <DialogBackdrop />
      <DialogContent
        class={
          props.class
            ? `max-h-[calc(var(--shell-height,100dvh)*0.88)] w-[480px] max-w-[calc(100vw-2rem)] overflow-y-auto p-5 ${props.class}`
            : "max-h-[calc(var(--shell-height,100dvh)*0.88)] w-[480px] max-w-[calc(100vw-2rem)] overflow-y-auto p-5"
        }
      >
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <DialogTitle class="text-[15px] font-semibold tracking-[-0.015em] text-st-foreground">
              {props.title ?? "自定义快捷提示词"}
            </DialogTitle>
            <DialogDescription class="mt-0.5 text-xs text-st-muted">
              {props.description ??
                `仅保存在本机，点击题卡 AI 快捷按钮即可一键提问（最多 ${maxItems()} 条）`}
            </DialogDescription>
          </div>
          <Button
            variant="ghost"
            size="xs"
            disabled={props.isDefault}
            onClick={() => void props.onReset()}
            class="shrink-0"
          >
            {props.resetLabel ?? "恢复默认"}
          </Button>
        </div>

        <div class="mt-4 flex max-h-60 flex-col gap-1.5 overflow-y-auto overscroll-contain">
          <Show
            when={props.items.length > 0}
            fallback={
              <div class="rounded-[10px] bg-st-surface-subtle/60 px-3 py-3 text-center text-xs text-st-subtle-foreground">
                {props.emptyText ?? "暂无快捷提示词，可在下方新增或恢复默认"}
              </div>
            }
          >
            <For each={props.items}>
              {(item, index) => (
                <div
                  class={[
                    "flex items-center justify-between gap-2 rounded-[10px] px-3 py-2 transition-colors",
                    editingId() === item.id ? "bg-st-accent-bg/60" : "bg-st-surface-subtle/75",
                  ]}
                >
                  <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div class="flex min-w-0 items-center gap-1.5 text-xs font-medium text-st-foreground">
                      <Show
                        when={props.renderIcon}
                        fallback={<ChatSparklesIcon class="size-3.5 shrink-0 text-st-muted" />}
                      >
                        {props.renderIcon?.(item, "size-3.5 shrink-0 text-st-muted")}
                      </Show>
                      <span class="truncate">{item.label}</span>
                    </div>
                    <div class="truncate text-xs text-st-muted">{item.prompt}</div>
                  </div>
                  <div class="flex shrink-0 items-center gap-0.5">
                    <HintTooltip
                      label="编辑提示词"
                      onPress={() => startEdit(item)}
                      render={(tp) => (
                        <Button
                          {...tp}
                          variant="ghost"
                          size="xs"
                          iconOnly
                          aria-label={`编辑提示词 ${item.label}`}
                          class="size-7 text-st-subtle-foreground [@media(hover:hover)]:hover:text-st-foreground"
                        >
                          <ChatEditIcon class="size-3.5 shrink-0" />
                        </Button>
                      )}
                    />
                    <HintTooltip
                      label="删除提示词"
                      onPress={() => handleRemove(item, index())}
                      render={(tp) => (
                        <Button
                          {...tp}
                          variant="ghost"
                          size="xs"
                          iconOnly
                          aria-label={`删除提示词 ${item.label}`}
                          class="size-7 text-st-subtle-foreground [@media(hover:hover)]:hover:text-st-destructive"
                        >
                          <ChatTrashIcon class="size-3.5 shrink-0" />
                        </Button>
                      )}
                    />
                  </div>
                </div>
              )}
            </For>
          </Show>
        </div>

        <div class="mt-3 flex flex-col gap-2.5 rounded-xl border border-st-separator/80 bg-st-surface p-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-medium text-st-foreground">
              {editingId() ? "编辑提示词" : "新增提示词"}
            </span>
            <span class="tabular-nums text-xs text-st-subtle-foreground">
              {props.items.length} / {maxItems()}
            </span>
          </div>

          <Show
            when={!isAtLimit()}
            fallback={
              <p class="m-0 text-xs text-st-subtle-foreground">
                已达 {maxItems()} 条上限，可编辑或删除已有提示词
              </p>
            }
          >
            <form onSubmit={handleSubmit} class="flex flex-col gap-2">
              <Field>
                <FieldLabel class="sr-only">按钮名称</FieldLabel>
                <Input
                  value={labelDraft()}
                  onValueChange={(next) => setLabelDraft(next)}
                  maxlength={maxLabelLength()}
                  placeholder={props.labelPlaceholder ?? "按钮名称（如：考点拆解、易错避坑）"}
                  class="h-8.5 text-xs"
                />
              </Field>
              <Field>
                <FieldLabel class="sr-only">提示词内容</FieldLabel>
                <Textarea
                  value={promptDraft()}
                  onValueChange={(next) => setPromptDraft(next)}
                  maxlength={maxPromptLength()}
                  rows={2}
                  autoResize
                  placeholder={props.promptPlaceholder ?? "点击后发送给 AI 的完整提示词…"}
                  class="min-h-16 max-h-36 text-xs leading-relaxed"
                />
              </Field>
              <div class="flex items-center justify-end gap-1.5 pt-0.5">
                <Show when={editingId()}>
                  <Button type="button" variant="ghost" size="xs" onClick={clearForm}>
                    取消编辑
                  </Button>
                </Show>
                <Button type="submit" variant="primary" size="xs" disabled={!canSubmit()}>
                  {editingId() ? "保存修改" : "添加"}
                </Button>
              </div>
            </form>
          </Show>
        </div>
      </DialogContent>
    </Dialog>
  );
}
