import type { JSX } from "@solidjs/web";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/solid/collapsible";
import { Progress, ProgressIndicator, ProgressTrack } from "@ui-sdk/solid/progress";
import { createMemo, createSignal, For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import {
  ChatCheckCircleIcon,
  ChatChevronDownIcon,
  ChatCircleDotIcon,
  ChatListChecksIcon,
  ChatMinusCircleIcon,
  ChatShieldIcon,
  ChatTerminalIcon,
  ChatWarningCircleIcon,
} from "./icons";

export type ChatToolCallStatus =
  | "running"
  | "complete"
  | "error"
  | "requires-approval"
  | "cancelled";

export interface ChatToolCallItem {
  id?: string;
  name: string;
  title?: string;
  status: ChatToolCallStatus;
  summary?: string;
  durationMs?: number;
  args?: unknown;
  result?: unknown;
  error?: string;
}

export interface ChatToolCallProps {
  tool: ChatToolCallItem;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  argsLabel?: string;
  resultLabel?: string;
  errorLabel?: string;
  footer?: JSX.Element;
  class?: string;
}

function formatDuration(ms?: number): string | undefined {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) return undefined;
  if (ms >= 1000) return `${(ms / 1000).toFixed(ms >= 10000 ? 0 : 1)} s`;
  return `${Math.round(ms)} ms`;
}

function formatPayload(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function ToolStatusIcon(props: { status: ChatToolCallStatus }) {
  return (
    <Show
      when={props.status === "running"}
      fallback={
        <Show
          when={props.status === "complete"}
          fallback={
            <Show
              when={props.status === "error"}
              fallback={
                <Show
                  when={props.status === "requires-approval"}
                  fallback={
                    <ChatMinusCircleIcon class="size-3.5 shrink-0 text-st-subtle-foreground" />
                  }
                >
                  <ChatShieldIcon class="st-chat-tone-orange size-3.5 shrink-0" />
                </Show>
              }
            >
              <ChatWarningCircleIcon class="st-chat-tone-danger size-3.5 shrink-0" />
            </Show>
          }
        >
          <ChatCheckCircleIcon class="st-chat-tone-success size-3.5 shrink-0" />
        </Show>
      }
    >
      <span class="st-chat-pulse-dot shrink-0 motion-safe:animate-pulse" aria-hidden="true" />
    </Show>
  );
}

function statusText(status: ChatToolCallStatus): string {
  switch (status) {
    case "running":
      return "执行中";
    case "complete":
      return "已完成";
    case "error":
      return "失败";
    case "requires-approval":
      return "待确认";
    case "cancelled":
      return "已取消";
  }
}

export function ChatToolCall(props: ChatToolCallProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = createSignal<boolean>((prev) =>
    prev === undefined
      ? Boolean(
          props.defaultOpen ??
          (props.tool.status === "error" || props.tool.status === "requires-approval"),
        )
      : prev,
  );
  const isOpen = () => (props.open !== undefined ? props.open : uncontrolledOpen());
  const setOpen = (next: boolean) => {
    if (props.open === undefined) setUncontrolledOpen(next);
    props.onOpenChange?.(next);
  };
  const hasDetail = () =>
    props.tool.args !== undefined ||
    props.tool.result !== undefined ||
    props.tool.error !== undefined ||
    props.footer !== undefined;
  const durationLabel = () => formatDuration(props.tool.durationMs);

  return (
    <div data-status={props.tool.status} class={["st-chat-tool-card", props.class]}>
      <Collapsible open={isOpen()} onOpenChange={setOpen}>
        <CollapsibleTrigger
          render={(tp) => (
            <button
              {...tp}
              type="button"
              disabled={!hasDetail()}
              class="st-plain-button st-focus-ring st-chat-tool-card-trigger"
            >
              <ToolStatusIcon status={props.tool.status} />
              <span class="min-w-0 flex-1 truncate text-left text-xs font-medium text-st-foreground">
                {props.tool.title ?? props.tool.name}
              </span>
              <Show when={props.tool.summary}>
                <span class="hidden min-w-0 max-w-44 truncate text-[11px] text-st-subtle-foreground sm:inline">
                  {props.tool.summary}
                </span>
              </Show>
              <span
                class={[
                  "st-chat-tool-status-label shrink-0",
                  props.tool.status === "error"
                    ? "st-chat-tone-danger"
                    : props.tool.status === "requires-approval"
                      ? "st-chat-tone-orange"
                      : props.tool.status === "complete"
                        ? "st-chat-tone-success"
                        : "text-st-subtle-foreground",
                ]}
              >
                {statusText(props.tool.status)}
              </span>
              <Show when={durationLabel()}>
                {(dur) => (
                  <span class="shrink-0 font-mono text-[11px] text-st-subtle-foreground tabular-nums">
                    {dur()}
                  </span>
                )}
              </Show>
              <Show when={hasDetail()}>
                <span
                  class={[
                    "st-chat-chevron inline-flex shrink-0 text-st-subtle-foreground",
                    isOpen() ? "rotate-180" : "",
                  ]}
                >
                  <ChatChevronDownIcon class="size-3 shrink-0" />
                </span>
              </Show>
            </button>
          )}
        />
        <Show when={hasDetail()}>
          <CollapsiblePanel class="st-chat-tool-card-body">
            <Show when={props.tool.args !== undefined}>
              <div class="flex flex-col gap-1">
                <span class="st-chat-code-label">{props.argsLabel ?? "参数"}</span>
                <pre class="st-chat-code-block">{formatPayload(props.tool.args)}</pre>
              </div>
            </Show>
            <Show when={props.tool.error !== undefined}>
              <div class="flex flex-col gap-1">
                <span class="st-chat-code-label st-chat-tone-danger">
                  {props.errorLabel ?? "错误"}
                </span>
                <pre class="st-chat-code-block st-chat-code-block--error">{props.tool.error}</pre>
              </div>
            </Show>
            <Show when={props.tool.result !== undefined}>
              <div class="flex flex-col gap-1">
                <span class="st-chat-code-label">{props.resultLabel ?? "输出"}</span>
                <pre class="st-chat-code-block">{formatPayload(props.tool.result)}</pre>
              </div>
            </Show>
            {props.footer}
          </CollapsiblePanel>
        </Show>
      </Collapsible>
    </div>
  );
}

export interface ChatToolGroupStats {
  total: number;
  running: number;
  completed: number;
  failed: number;
  awaitingApproval: number;
}

export interface ChatToolGroupProps {
  tools: readonly ChatToolCallItem[];
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  label?: (stats: ChatToolGroupStats) => string;
  renderItem?: (tool: ChatToolCallItem) => JSX.Element;
  class?: string;
}

export function ChatToolGroup(props: ChatToolGroupProps) {
  const stats = createMemo<ChatToolGroupStats>(() => {
    let running = 0;
    let completed = 0;
    let failed = 0;
    let awaitingApproval = 0;
    for (const tool of props.tools) {
      if (tool.status === "running") running += 1;
      else if (tool.status === "complete") completed += 1;
      else if (tool.status === "error") failed += 1;
      else if (tool.status === "requires-approval") awaitingApproval += 1;
    }
    return { total: props.tools.length, running, completed, failed, awaitingApproval };
  });

  const [manualOpen, setManualOpen] = createSignal<boolean | null>(null);
  const isOpen = () => {
    if (props.open !== undefined) return props.open;
    const manual = manualOpen();
    if (manual !== null) return manual;
    if (props.defaultOpen !== undefined) return props.defaultOpen;
    return stats().failed > 0 || stats().awaitingApproval > 0;
  };
  const setOpen = (next: boolean) => {
    if (props.open === undefined) setManualOpen(next);
    props.onOpenChange?.(next);
  };

  const summaryText = () => {
    const s = stats();
    if (props.label) return props.label(s);
    if (s.running > 0) return `正在执行 ${s.running} / ${s.total} 项工具…`;
    if (s.failed > 0) return `已执行 ${s.total} 项工具（${s.failed} 项失败）`;
    if (s.awaitingApproval > 0) return `${s.awaitingApproval} 项工具等待确认`;
    return `已调用 ${s.total} 项工具`;
  };

  return (
    <Show when={props.tools.length > 0}>
      <div class={["st-chat-tool-group", props.class]}>
        <Collapsible open={isOpen()} onOpenChange={setOpen}>
          <CollapsibleTrigger
            render={(tp) => (
              <Button {...tp} variant="ghost" size="xs" class="st-chat-chip-trigger">
                <Show
                  when={stats().running > 0}
                  fallback={
                    <Show
                      when={stats().failed > 0}
                      fallback={
                        <Show
                          when={stats().awaitingApproval > 0}
                          fallback={
                            <ChatTerminalIcon class="st-chat-tone-success size-3.5 shrink-0" />
                          }
                        >
                          <ChatShieldIcon class="st-chat-tone-orange size-3.5 shrink-0" />
                        </Show>
                      }
                    >
                      <ChatWarningCircleIcon class="st-chat-tone-danger size-3.5 shrink-0" />
                    </Show>
                  }
                >
                  <span
                    class="st-chat-pulse-dot shrink-0 motion-safe:animate-pulse"
                    aria-hidden="true"
                  />
                </Show>
                <span class="tabular-nums">{summaryText()}</span>
                <span
                  class={[
                    "st-chat-chevron inline-flex shrink-0 text-st-subtle-foreground",
                    isOpen() ? "rotate-180" : "",
                  ]}
                >
                  <ChatChevronDownIcon class="size-3 shrink-0" />
                </span>
              </Button>
            )}
          />
          <CollapsiblePanel class="mt-2">
            <div class="flex flex-col gap-1.5">
              <For each={props.tools}>
                {(tool) =>
                  props.renderItem ? props.renderItem(tool) : <ChatToolCall tool={tool} />
                }
              </For>
            </div>
          </CollapsiblePanel>
        </Collapsible>
      </div>
    </Show>
  );
}

export type ChatPlanStepStatus = "pending" | "in_progress" | "completed" | "error" | "skipped";

export interface ChatPlanStep {
  id: string;
  title: string;
  detail?: string;
  status: ChatPlanStepStatus;
}

export interface ChatAgentPlanProps {
  title: string;
  description?: string;
  steps: readonly ChatPlanStep[];
  collapsible?: boolean;
  defaultOpen?: boolean;
  class?: string;
}

function PlanStepIcon(props: { status: ChatPlanStepStatus }) {
  return (
    <Show
      when={props.status === "completed"}
      fallback={
        <Show
          when={props.status === "in_progress"}
          fallback={
            <Show
              when={props.status === "error"}
              fallback={
                <Show
                  when={props.status === "skipped"}
                  fallback={<span class="st-chat-plan-dot" aria-hidden="true" />}
                >
                  <ChatMinusCircleIcon class="size-3.5 shrink-0 text-st-subtle-foreground" />
                </Show>
              }
            >
              <ChatWarningCircleIcon class="st-chat-tone-danger size-3.5 shrink-0" />
            </Show>
          }
        >
          <ChatCircleDotIcon class="st-chat-tone-indigo size-3.5 shrink-0 motion-safe:animate-pulse" />
        </Show>
      }
    >
      <ChatCheckCircleIcon class="st-chat-tone-success size-3.5 shrink-0" />
    </Show>
  );
}

export function ChatAgentPlan(props: ChatAgentPlanProps) {
  const [isOpen, setIsOpen] = createSignal<boolean>((prev) =>
    prev === undefined ? (props.defaultOpen ?? true) : prev,
  );
  const completedCount = createMemo(
    () => props.steps.filter((s) => s.status === "completed").length,
  );
  const percent = createMemo(() =>
    props.steps.length > 0 ? Math.round((completedCount() / props.steps.length) * 100) : 0,
  );

  const stepList = () => (
    <ol class="st-chat-plan-list">
      <For each={props.steps}>
        {(step) => (
          <li data-status={step.status} class="st-chat-plan-step">
            <span class="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center">
              <PlanStepIcon status={step.status} />
            </span>
            <div class="min-w-0 flex-1">
              <div
                class={[
                  "text-xs font-medium leading-snug",
                  step.status === "skipped"
                    ? "text-st-subtle-foreground line-through"
                    : step.status === "pending"
                      ? "text-st-muted"
                      : "text-st-foreground",
                ]}
              >
                {step.title}
              </div>
              <Show when={step.detail}>
                <p class="mt-0.5 text-[11px] leading-relaxed text-st-subtle-foreground">
                  {step.detail}
                </p>
              </Show>
            </div>
          </li>
        )}
      </For>
    </ol>
  );

  return (
    <section class={["st-chat-plan-card", props.class]}>
      <Show
        when={props.collapsible ?? true}
        fallback={
          <>
            <div class="st-chat-plan-header">
              <ChatListChecksIcon class="st-chat-tone-indigo size-4 shrink-0" />
              <div class="min-w-0 flex-1">
                <div class="truncate text-xs font-semibold text-st-foreground">{props.title}</div>
                <Show when={props.description}>
                  <p class="truncate text-[11px] text-st-subtle-foreground">{props.description}</p>
                </Show>
              </div>
              <span class="shrink-0 font-mono text-[11px] font-medium text-st-muted tabular-nums">
                {completedCount()} / {props.steps.length}
              </span>
            </div>
            <Progress
              value={percent()}
              max={100}
              aria-label={props.title}
              class="st-chat-plan-progress"
            >
              <ProgressTrack class="st-chat-plan-progress-track">
                <ProgressIndicator class="st-chat-plan-progress-indicator" />
              </ProgressTrack>
            </Progress>
            {stepList()}
          </>
        }
      >
        <Collapsible open={isOpen()} onOpenChange={setIsOpen}>
          <CollapsibleTrigger
            render={(tp) => (
              <button
                {...tp}
                type="button"
                class="st-plain-button st-focus-ring st-chat-plan-header w-full"
              >
                <ChatListChecksIcon class="st-chat-tone-indigo size-4 shrink-0" />
                <div class="min-w-0 flex-1 text-left">
                  <div class="truncate text-xs font-semibold text-st-foreground">{props.title}</div>
                  <Show when={props.description}>
                    <p class="truncate text-[11px] text-st-subtle-foreground">
                      {props.description}
                    </p>
                  </Show>
                </div>
                <span class="shrink-0 font-mono text-[11px] font-medium text-st-muted tabular-nums">
                  {completedCount()} / {props.steps.length}
                </span>
                <span
                  class={[
                    "st-chat-chevron inline-flex shrink-0 text-st-subtle-foreground",
                    isOpen() ? "rotate-180" : "",
                  ]}
                >
                  <ChatChevronDownIcon class="size-3.5 shrink-0" />
                </span>
              </button>
            )}
          />
          <Progress
            value={percent()}
            max={100}
            aria-label={props.title}
            class="st-chat-plan-progress"
          >
            <ProgressTrack class="st-chat-plan-progress-track">
              <ProgressIndicator class="st-chat-plan-progress-indicator" />
            </ProgressTrack>
          </Progress>
          <CollapsiblePanel>{stepList()}</CollapsiblePanel>
        </Collapsible>
      </Show>
    </section>
  );
}
