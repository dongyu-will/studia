import { Progress, ProgressIndicator, ProgressTrack } from "@ui-sdk/solid/progress";
import { createMemo, For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { Meter } from "../components/Meter/Meter";
import { Popover, PopoverContent, PopoverTrigger } from "../components/Popover/Popover";
import { TruncatedTextTooltip } from "../components/Tooltip/Tooltip";
import {
  ChatCloseIcon,
  ChatCodeIcon,
  ChatFileIcon,
  ChatImageIcon,
  ChatRefreshIcon,
  ChatWarningCircleIcon,
} from "./icons";

export type ChatAttachmentStatus = "ready" | "uploading" | "error";

export interface ChatAttachmentItem {
  id: string;
  name: string;
  kind?: "image" | "file" | "code" | "audio";
  sizeLabel?: string;
  mimeType?: string;
  previewUrl?: string;
  status?: ChatAttachmentStatus;
  progress?: number;
  errorMessage?: string;
}

export interface ChatAttachmentListProps {
  items: readonly ChatAttachmentItem[];
  variant?: "composer" | "message";
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  onPreview?: (item: ChatAttachmentItem) => void;
  removeLabel?: (name: string) => string;
  retryLabel?: (name: string) => string;
  class?: string;
}

function attachmentIcon(item: ChatAttachmentItem) {
  const kind = item.kind ?? (item.mimeType?.startsWith("image/") ? "image" : "file");
  if (kind === "image") return <ChatImageIcon class="size-4 shrink-0 text-st-muted" />;
  if (kind === "code") return <ChatCodeIcon class="size-4 shrink-0 text-st-muted" />;
  return <ChatFileIcon class="size-4 shrink-0 text-st-muted" />;
}

export function ChatAttachmentList(props: ChatAttachmentListProps) {
  const isMessage = () => props.variant === "message";

  return (
    <Show when={props.items.length > 0}>
      <ul
        class={[
          "st-chat-attachments",
          isMessage() ? "st-chat-attachments--message" : "st-chat-attachments--composer",
          props.class,
        ]}
      >
        <For each={props.items}>
          {(item) => {
            const status = () => item.status ?? "ready";
            const isUploading = () => status() === "uploading";
            const isError = () => status() === "error";
            const progressValue = () =>
              typeof item.progress === "number" ? Math.min(100, Math.max(0, item.progress)) : null;
            const thumb = () => (
              <Show
                when={item.previewUrl}
                fallback={<span class="st-chat-attachment-icon">{attachmentIcon(item)}</span>}
              >
                {(src) => (
                  <img
                    src={src()}
                    alt={item.name}
                    class="st-chat-attachment-thumb"
                    loading="lazy"
                  />
                )}
              </Show>
            );

            return (
              <li
                data-status={status()}
                class={[
                  "st-chat-attachment-tile",
                  isError() ? "st-chat-attachment-tile--error" : "",
                ]}
              >
                <Show
                  when={props.onPreview}
                  fallback={<div class="st-chat-attachment-preview">{thumb()}</div>}
                >
                  <button
                    type="button"
                    aria-label={item.name}
                    onClick={() => props.onPreview?.(item)}
                    class="st-plain-button st-focus-ring st-chat-attachment-preview cursor-pointer"
                  >
                    {thumb()}
                  </button>
                </Show>

                <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                  <TruncatedTextTooltip
                    as="span"
                    label={item.name}
                    side="top"
                    class="block min-w-0 truncate text-xs font-medium text-st-foreground"
                  />
                  <Show
                    when={isError()}
                    fallback={
                      <span class="truncate text-[11px] text-st-subtle-foreground tabular-nums">
                        {isUploading() && typeof item.progress === "number"
                          ? `${Math.round(progressValue() ?? 0)}%`
                          : (item.sizeLabel ?? item.mimeType ?? (isUploading() ? "上传中…" : ""))}
                      </span>
                    }
                  >
                    <span class="st-chat-tone-danger inline-flex items-center gap-1 truncate text-[11px]">
                      <ChatWarningCircleIcon class="size-3 shrink-0" />
                      <span class="truncate">{item.errorMessage ?? "上传失败"}</span>
                    </span>
                  </Show>

                  <Show when={isUploading()}>
                    <Progress
                      value={progressValue()}
                      aria-label={`${item.name} 上传进度`}
                      class="st-chat-attachment-progress"
                    >
                      <ProgressTrack class="st-chat-attachment-progress-track">
                        <ProgressIndicator class="st-chat-attachment-progress-indicator" />
                      </ProgressTrack>
                    </Progress>
                  </Show>
                </div>

                <div class="flex shrink-0 items-center gap-0.5">
                  <Show when={isError() && props.onRetry}>
                    <Button
                      variant="ghost"
                      size="xs"
                      iconOnly
                      aria-label={
                        props.retryLabel ? props.retryLabel(item.name) : `重试上传 ${item.name}`
                      }
                      onClick={() => props.onRetry?.(item.id)}
                      class="st-chat-attachment-action"
                    >
                      <ChatRefreshIcon class="size-3.5 shrink-0" />
                    </Button>
                  </Show>
                  <Show when={props.onRemove}>
                    <Button
                      variant="ghost"
                      size="xs"
                      iconOnly
                      aria-label={
                        props.removeLabel ? props.removeLabel(item.name) : `移除附件 ${item.name}`
                      }
                      onClick={() => props.onRemove?.(item.id)}
                      class="st-chat-attachment-action"
                    >
                      <ChatCloseIcon class="size-3.5 shrink-0" />
                    </Button>
                  </Show>
                </div>
              </li>
            );
          }}
        </For>
      </ul>
    </Show>
  );
}

export type ChatContextMeterTone = "accent" | "indigo" | "teal" | "warning" | "muted";
export type ChatContextMeterVariant = "ring" | "bar" | "text";

export interface ChatContextSegment {
  id?: string;
  label: string;
  tokens: number;
  tone?: ChatContextMeterTone;
}

export interface ChatContextMeterProps {
  usedTokens: number;
  maxTokens: number;
  variant?: ChatContextMeterVariant;
  breakdown?: readonly ChatContextSegment[];
  label?: string;
  remainingLabel?: string;
  warningThreshold?: number;
  dangerThreshold?: number;
  formatTokens?: (tokens: number) => string;
  class?: string;
}

function defaultFormatTokens(tokens: number): string {
  const safe = Math.max(0, Math.round(tokens));
  if (safe >= 1000) {
    const k = safe / 1000;
    return k >= 100 ? `${Math.round(k)}k` : `${k.toFixed(k % 1 === 0 ? 0 : 1)}k`;
  }
  return String(safe);
}

const RING_RADIUS = 7;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function ChatContextMeter(props: ChatContextMeterProps) {
  const max = () => Math.max(1, props.maxTokens);
  const used = () => Math.max(0, props.usedTokens);
  const ratio = createMemo(() => Math.min(1, Math.max(0, used() / max())));
  const percent = createMemo(() => Math.round(ratio() * 100));
  const remaining = createMemo(() => Math.max(0, max() - used()));
  const fmt = (val: number) =>
    props.formatTokens ? props.formatTokens(val) : defaultFormatTokens(val);
  const level = createMemo<"normal" | "warning" | "danger">(() => {
    const warn = props.warningThreshold ?? 0.75;
    const danger = props.dangerThreshold ?? 0.9;
    if (ratio() >= danger) return "danger";
    if (ratio() >= warn) return "warning";
    return "normal";
  });
  const meterTone = () => {
    const l = level();
    if (l === "danger") return "destructive" as const;
    if (l === "warning") return "warning" as const;
    return "accent" as const;
  };
  const dashOffset = createMemo(() => RING_CIRCUMFERENCE * (1 - ratio()));
  const variant = () => props.variant ?? "ring";
  const ariaLabel = () =>
    `${props.label ?? "上下文用量"}：${fmt(used())} / ${fmt(max())}（${percent()}%）`;

  const dotToneClass = (tone?: ChatContextMeterTone) => {
    switch (tone) {
      case "indigo":
        return "st-chat-context-dot--indigo";
      case "teal":
        return "st-chat-context-dot--teal";
      case "warning":
        return "st-chat-context-dot--warning";
      case "muted":
        return "st-chat-context-dot--muted";
      default:
        return "st-chat-context-dot--accent";
    }
  };

  return (
    <Popover>
      <PopoverTrigger
        aria-label={ariaLabel()}
        data-level={level()}
        class={["st-focus-ring st-chat-context-trigger", props.class]}
      >
        <Show when={variant() === "ring"}>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            class="st-chat-context-ring size-4 shrink-0 -rotate-90"
          >
            <circle cx="10" cy="10" r={RING_RADIUS} class="st-chat-context-ring-track" />
            <circle
              cx="10"
              cy="10"
              r={RING_RADIUS}
              stroke-dasharray={String(RING_CIRCUMFERENCE)}
              stroke-dashoffset={String(dashOffset())}
              class="st-chat-context-ring-fill"
            />
          </svg>
        </Show>

        <Show when={variant() === "bar"}>
          <span class="st-chat-context-mini-track" aria-hidden="true">
            <span
              class="st-chat-context-mini-fill"
              style={{ width: `${Math.max(4, percent())}%` }}
            />
          </span>
        </Show>

        <span class="st-chat-context-value tabular-nums">
          {variant() === "text" ? `${fmt(used())} / ${fmt(max())}` : `${percent()}%`}
        </span>
      </PopoverTrigger>

      <PopoverContent side="top" align="end" sideOffset={8} class="st-chat-context-popover">
        <div class="flex flex-col gap-3">
          <div class="flex items-baseline justify-between gap-3">
            <span class="text-xs font-semibold text-st-foreground">
              {props.label ?? "上下文用量"}
            </span>
            <span class="text-xs font-medium text-st-muted tabular-nums">
              {fmt(used())} / {fmt(max())} · {percent()}%
            </span>
          </div>

          <Meter
            value={Math.min(used(), max())}
            max={max()}
            size="sm"
            tone={meterTone()}
            aria-label={props.label ?? "上下文用量"}
          />

          <Show when={props.breakdown && props.breakdown.length > 0}>
            <ul class="flex flex-col gap-1.5 text-xs">
              <For each={props.breakdown}>
                {(seg) => (
                  <li class="flex items-center justify-between gap-3">
                    <span class="flex min-w-0 items-center gap-1.5 text-st-muted">
                      <span
                        class={["size-2 shrink-0 rounded-full", dotToneClass(seg.tone)]}
                        aria-hidden="true"
                      />
                      <span class="truncate">{seg.label}</span>
                    </span>
                    <span class="shrink-0 font-mono text-[11px] text-st-foreground tabular-nums">
                      {fmt(seg.tokens)}
                    </span>
                  </li>
                )}
              </For>
              <li class="flex items-center justify-between gap-3 border-t border-st-separator pt-1.5 text-st-subtle-foreground">
                <span>{props.remainingLabel ?? "剩余可用"}</span>
                <span class="font-mono text-[11px] tabular-nums">{fmt(remaining())}</span>
              </li>
            </ul>
          </Show>
        </div>
      </PopoverContent>
    </Popover>
  );
}
