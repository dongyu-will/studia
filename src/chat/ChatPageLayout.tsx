import type { JSX } from "@solidjs/web";
import { Button as UiButton } from "@ui-sdk/solid/button";
import { For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { ChatChevronRightIcon } from "./icons";

export interface ChatStarterItem {
  id?: string;
  label: string;
  hint?: string;
  icon?: JSX.Element;
  iconToneClass?: string;
  onSelect: () => void;
}

export interface ChatStarterGridProps {
  items: readonly ChatStarterItem[];
  layout?: "grid" | "stack";
  chevronIcon?: JSX.Element;
  class?: string;
}

/** Quick-prompt starter cards in either a 2-column hero grid (`page`) or vertical stack (`dock`). */
export function ChatStarterGrid(props: ChatStarterGridProps) {
  const isStack = () => props.layout === "stack";

  return (
    <div class={[isStack() ? "grid grid-cols-1 gap-2" : "st-chat-starter-grid", props.class]}>
      <For each={props.items}>
        {(item) => (
          <UiButton
            type="button"
            onClick={() => item.onSelect()}
            class={[
              "st-plain-button flex! cursor-pointer items-center! text-left",
              isStack()
                ? "st-chat-starter--stack"
                : "st-surface st-surface-interactive st-chat-starter--grid",
            ]}
          >
            <Show when={item.icon}>
              <span
                class={[
                  "flex shrink-0 items-center justify-center",
                  isStack()
                    ? "size-7 rounded-lg bg-st-surface text-st-system-indigo"
                    : "st-chat-starter-icon--grid",
                  item.iconToneClass,
                ]}
              >
                {item.icon}
              </span>
            </Show>
            <span class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span
                class={
                  isStack()
                    ? "st-chat-starter-title--stack"
                    : "truncate text-[13px] font-medium text-st-foreground"
                }
              >
                {item.label}
              </span>
              <Show when={item.hint}>
                <span class="text-[11px] leading-snug text-st-subtle-foreground">{item.hint}</span>
              </Show>
            </span>
            <span
              class={[
                "inline-flex shrink-0 text-st-subtle-foreground",
                isStack() ? "st-chat-starter-chevron--stack" : "st-chat-starter-chevron--grid",
              ]}
            >
              <Show
                when={props.chevronIcon}
                fallback={<ChatChevronRightIcon class="size-3.5 shrink-0" />}
              >
                {props.chevronIcon}
              </Show>
            </span>
          </UiButton>
        )}
      </For>
    </div>
  );
}

export interface ChatPageLayoutProps {
  empty: boolean;
  headerTitle?: string;
  headerActions?: JSX.Element;
  newSessionLabel?: JSX.Element;
  onNewSession?: () => void;
  heroIcon?: JSX.Element;
  heroTitle?: string;
  heroSubtitle?: string;
  attachedContext?: JSX.Element;
  starterGrid?: JSX.Element;
  composer: JSX.Element;
  thread: JSX.Element;
  maxWidthClass?: string;
  class?: string;
  activeClass?: string;
  emptyClass?: string;
  dataViewportLock?: string;
  agentHidden?: boolean;
}

/**
 * Full-page two-state AI chat shell: centered hero + composer + starters when empty,
 * and viewport-locked header + scrollable thread + sticky composer when active.
 */
export function ChatPageLayout(props: ChatPageLayoutProps) {
  const maxWidth = () => props.maxWidthClass ?? "st-chat-page-container";

  return (
    <div
      data-agent-hidden={props.agentHidden ? "" : undefined}
      data-viewport-lock={!props.empty ? (props.dataViewportLock ?? "all") : undefined}
      class={[
        "flex flex-col",
        !props.empty
          ? (props.activeClass ?? "st-chat-page-layout-active")
          : (props.emptyClass ?? "st-chat-page-layout-empty"),
        props.class,
      ]}
    >
      <Show when={!props.empty}>
        <div class="st-chat-page-band st-chat-page-header">
          <Show when={props.headerTitle} fallback={<span />}>
            {(title) => (
              <span class="min-w-0 flex-1 truncate text-xs font-medium text-st-muted">
                {title()}
              </span>
            )}
          </Show>
          <div class="flex shrink-0 items-center gap-1.5">
            {props.headerActions}
            <Show when={props.onNewSession}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => props.onNewSession?.()}
                class="st-chat-page-new-btn shrink-0 rounded-full! border-0! px-3.5 text-xs"
              >
                {props.newSessionLabel ?? "新对话"}
              </Button>
            </Show>
          </div>
        </div>
      </Show>

      <Show
        when={!props.empty}
        fallback={
          <div class={["st-chat-page-hero", maxWidth()]}>
            <div class="flex flex-col items-center text-center">
              <Show when={props.heroIcon}>{props.heroIcon}</Show>
              <Show when={props.heroTitle}>
                <h1 class="st-chat-hero-title">{props.heroTitle}</h1>
              </Show>
              <Show when={props.heroSubtitle}>
                <p class="st-chat-page-hero-sub">{props.heroSubtitle}</p>
              </Show>
            </div>

            <Show when={props.attachedContext}>
              <div class="st-chat-page-attached">{props.attachedContext}</div>
            </Show>

            <div class="st-chat-page-composer-slot">{props.composer}</div>

            <Show when={props.starterGrid}>
              <div class="st-chat-starters-wrap">{props.starterGrid}</div>
            </Show>
          </div>
        }
      >
        <Show when={props.attachedContext}>
          <div class="st-chat-page-band shrink-0 pt-2">
            <div class={["mx-auto w-full", maxWidth()]}>{props.attachedContext}</div>
          </div>
        </Show>

        {props.thread}

        <div class="st-chat-page-footer st-chat-page-band w-full shrink-0 pt-2.5 pb-4">
          <div class={["mx-auto w-full", maxWidth()]}>{props.composer}</div>
        </div>
      </Show>
    </div>
  );
}
