import type { JSX } from "@solidjs/web";
import { Button as UiButton } from "@ui-sdk/solid/button";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/solid/collapsible";
import { createMemo, createSignal, For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import {
  ChatBookOpenIcon,
  ChatChevronDownIcon,
  ChatChevronLeftIcon,
  ChatChevronRightIcon,
  ChatExternalLinkIcon,
  ChatSparklesIcon,
} from "./icons";

export interface ChatBranchPickerProps {
  index: number;
  count: number;
  onChange: (nextIndex: number) => void;
  disabled?: boolean;
  hideWhenSingle?: boolean;
  previousLabel?: string;
  nextLabel?: string;
  ariaLabel?: string;
  prevIcon?: JSX.Element;
  nextIcon?: JSX.Element;
  class?: string;
}

export function ChatBranchPicker(props: ChatBranchPickerProps) {
  const count = () => Math.max(0, Math.floor(props.count));
  const clampedIndex = () => {
    const total = count();
    if (total <= 0) return 0;
    return Math.min(Math.max(0, Math.floor(props.index)), total - 1);
  };
  const visible = () => ((props.hideWhenSingle ?? true) ? count() > 1 : count() > 0);
  const canPrev = () => !props.disabled && clampedIndex() > 0;
  const canNext = () => !props.disabled && clampedIndex() < count() - 1;

  return (
    <Show when={visible()}>
      <div
        role="group"
        aria-label={props.ariaLabel ?? "切换回复版本"}
        class={["st-chat-branch-picker", props.class]}
      >
        <HintTooltip
          label={props.previousLabel ?? "上一版本"}
          onPress={() => {
            if (canPrev()) props.onChange(clampedIndex() - 1);
          }}
          render={(tp) => (
            <Button
              {...tp}
              variant="ghost"
              size="xs"
              iconOnly
              focusableWhenDisabled
              disabled={!canPrev()}
              aria-label={props.previousLabel ?? "上一版本"}
              class="st-chat-msg-action st-chat-branch-btn"
            >
              <Show
                when={props.prevIcon}
                fallback={<ChatChevronLeftIcon class="size-3.5 shrink-0" />}
              >
                {props.prevIcon}
              </Show>
            </Button>
          )}
        />
        <span class="st-chat-branch-count tabular-nums">
          {clampedIndex() + 1} / {count()}
        </span>
        <HintTooltip
          label={props.nextLabel ?? "下一版本"}
          onPress={() => {
            if (canNext()) props.onChange(clampedIndex() + 1);
          }}
          render={(tp) => (
            <Button
              {...tp}
              variant="ghost"
              size="xs"
              iconOnly
              focusableWhenDisabled
              disabled={!canNext()}
              aria-label={props.nextLabel ?? "下一版本"}
              class="st-chat-msg-action st-chat-branch-btn"
            >
              <Show
                when={props.nextIcon}
                fallback={<ChatChevronRightIcon class="size-3.5 shrink-0" />}
              >
                {props.nextIcon}
              </Show>
            </Button>
          )}
        />
      </div>
    </Show>
  );
}

export interface ChatFollowUpItem {
  id?: string;
  label: string;
  prompt?: string;
  icon?: JSX.Element;
}

export interface ChatFollowUpSuggestionsProps {
  items: readonly (string | ChatFollowUpItem)[];
  onSelect: (prompt: string, item?: ChatFollowUpItem) => void;
  label?: string;
  disabled?: boolean;
  icon?: JSX.Element;
  class?: string;
}

export function ChatFollowUpSuggestions(props: ChatFollowUpSuggestionsProps) {
  const normalized = createMemo<ChatFollowUpItem[]>(() =>
    props.items.map((item, idx) =>
      typeof item === "string" ? { id: `followup-${idx}`, label: item, prompt: item } : item,
    ),
  );

  return (
    <Show when={normalized().length > 0}>
      <div
        role="group"
        aria-label={props.label ?? "后续追问建议"}
        class={["st-chat-followups", props.class]}
      >
        <For each={normalized()}>
          {(item) => (
            <UiButton
              type="button"
              disabled={props.disabled}
              onClick={() => props.onSelect(item.prompt ?? item.label, item)}
              class="st-plain-button st-focus-ring st-chat-followup-chip"
            >
              <Show
                when={item.icon ?? props.icon}
                fallback={<ChatSparklesIcon class="size-3 shrink-0 text-st-subtle-foreground" />}
              >
                <span class="inline-flex shrink-0">{item.icon ?? props.icon}</span>
              </Show>
              <span>{item.label}</span>
            </UiButton>
          )}
        </For>
      </div>
    </Show>
  );
}

export interface ChatSourceItem {
  id?: string;
  title: string;
  url?: string;
  domain?: string;
  snippet?: string;
  badge?: string;
}

export interface ChatSourcesProps {
  sources: readonly ChatSourceItem[];
  variant?: "collapsible" | "chips";
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  label?: string | ((count: number) => string);
  onSelectSource?: (source: ChatSourceItem) => void;
  icon?: JSX.Element;
  chevronIcon?: JSX.Element;
  class?: string;
}

export function isSafeChatHref(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("#")) return true;
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.startsWith("/\\");
  }
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "mailto:"
    );
  } catch {
    return false;
  }
}

export function ChatSources(props: ChatSourcesProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = createSignal<boolean>((prev) =>
    prev === undefined ? Boolean(props.defaultOpen) : prev,
  );
  const isOpen = () => (props.open !== undefined ? props.open : uncontrolledOpen());
  const setOpen = (next: boolean) => {
    if (props.open === undefined) setUncontrolledOpen(next);
    props.onOpenChange?.(next);
  };
  const headerLabel = () => {
    if (typeof props.label === "function") return props.label(props.sources.length);
    if (props.label) return props.label;
    return `引用来源 · ${props.sources.length}`;
  };

  function sourceHost(source: ChatSourceItem): string | undefined {
    if (source.domain) return source.domain;
    if (!source.url || !isSafeChatHref(source.url)) return undefined;
    try {
      return new URL(source.url).hostname.replace(/^www\./, "");
    } catch {
      return undefined;
    }
  }

  return (
    <Show when={props.sources.length > 0}>
      <Show
        when={(props.variant ?? "collapsible") === "collapsible"}
        fallback={
          <div class={["st-chat-source-chips", props.class]} role="list" aria-label={headerLabel()}>
            <For each={props.sources}>
              {(source, idx) => {
                const safeHref = () =>
                  isSafeChatHref(source.url) ? source.url!.trim() : undefined;
                const chipContent = () => (
                  <>
                    <span class="st-chat-source-index tabular-nums">
                      {source.badge ?? String(idx() + 1)}
                    </span>
                    <span class="truncate">{sourceHost(source) ?? source.title}</span>
                    <Show when={safeHref()}>
                      <ChatExternalLinkIcon class="size-3 shrink-0 text-st-subtle-foreground" />
                    </Show>
                  </>
                );
                return (
                  <div role="listitem" class="min-w-0">
                    <Show
                      when={safeHref()}
                      fallback={
                        <Show
                          when={props.onSelectSource}
                          fallback={
                            <span class="st-chat-source-chip st-chat-source-chip--static">
                              {chipContent()}
                            </span>
                          }
                        >
                          <UiButton
                            type="button"
                            onClick={() => props.onSelectSource?.(source)}
                            class="st-plain-button st-focus-ring st-chat-source-chip"
                          >
                            {chipContent()}
                          </UiButton>
                        </Show>
                      }
                    >
                      {(href) => (
                        <a
                          href={href()}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => props.onSelectSource?.(source)}
                          class="st-focus-ring st-chat-source-chip"
                        >
                          {chipContent()}
                        </a>
                      )}
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>
        }
      >
        <div class={["st-chat-sources", props.class]}>
          <Collapsible open={isOpen()} onOpenChange={setOpen}>
            <CollapsibleTrigger
              render={(tp) => (
                <Button {...tp} variant="ghost" size="xs" class="st-chat-chip-trigger">
                  <Show
                    when={props.icon}
                    fallback={<ChatBookOpenIcon class="st-chat-tone-indigo size-3.5 shrink-0" />}
                  >
                    {props.icon}
                  </Show>
                  <span class="tabular-nums">{headerLabel()}</span>
                  <span
                    class={[
                      "st-chat-chevron inline-flex shrink-0 text-st-subtle-foreground",
                      isOpen() ? "rotate-180" : "",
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
            <CollapsiblePanel class="st-chat-sources-panel mt-2">
              <div class="st-chat-source-grid" role="list">
                <For each={props.sources}>
                  {(source, idx) => {
                    const safeHref = () =>
                      isSafeChatHref(source.url) ? source.url!.trim() : undefined;
                    const cardInner = () => (
                      <>
                        <div class="flex items-start justify-between gap-2">
                          <div class="flex min-w-0 items-center gap-1.5">
                            <span class="st-chat-source-index tabular-nums">
                              {source.badge ?? String(idx() + 1)}
                            </span>
                            <span class="truncate text-xs font-medium text-st-foreground">
                              {source.title}
                            </span>
                          </div>
                          <Show when={safeHref()}>
                            <ChatExternalLinkIcon class="size-3 shrink-0 text-st-subtle-foreground" />
                          </Show>
                        </div>
                        <Show when={source.snippet}>
                          <p class="st-chat-source-snippet">{source.snippet}</p>
                        </Show>
                        <Show when={sourceHost(source)}>
                          {(host) => (
                            <span class="truncate text-[11px] text-st-subtle-foreground">
                              {host()}
                            </span>
                          )}
                        </Show>
                      </>
                    );

                    return (
                      <div role="listitem" class="min-w-0">
                        <Show
                          when={safeHref()}
                          fallback={
                            <Show
                              when={props.onSelectSource}
                              fallback={<div class="st-chat-source-card">{cardInner()}</div>}
                            >
                              <UiButton
                                type="button"
                                onClick={() => props.onSelectSource?.(source)}
                                class="st-plain-button st-focus-ring st-chat-source-card st-chat-source-card--interactive w-full text-left"
                              >
                                {cardInner()}
                              </UiButton>
                            </Show>
                          }
                        >
                          {(href) => (
                            <a
                              href={href()}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => props.onSelectSource?.(source)}
                              class="st-focus-ring st-chat-source-card st-chat-source-card--interactive"
                            >
                              {cardInner()}
                            </a>
                          )}
                        </Show>
                      </div>
                    );
                  }}
                </For>
              </div>
            </CollapsiblePanel>
          </Collapsible>
        </div>
      </Show>
    </Show>
  );
}
