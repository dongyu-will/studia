import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import { ChatExternalLinkIcon, ChatTrashIcon } from "./icons";

export interface ChatInlinePresetItem {
  id?: string;
  label: string;
  icon?: JSX.Element;
  disabled?: boolean;
  onSelect: () => void;
}

export interface ChatInlinePanelProps {
  presets?: readonly ChatInlinePresetItem[];
  presetsDisabled?: boolean;
  presetsTrailing?: JSX.Element;
  onClear?: () => void;
  clearLabel?: string;
  clearIcon?: JSX.Element;
  onHandoff?: () => void;
  handoffLabel?: string;
  handoffIcon?: JSX.Element;
  headerActions?: JSX.Element;
  thread?: JSX.Element;
  composer: JSX.Element;
  children?: JSX.Element;
  class?: string;
}

export function ChatInlinePanel(props: ChatInlinePanelProps) {
  const hasPresets = () => (props.presets?.length ?? 0) > 0 || Boolean(props.presetsTrailing);
  const hasActions = () => Boolean(props.onClear || props.onHandoff || props.headerActions);
  const hasHeader = () => hasPresets() || hasActions();

  return (
    <div data-inline-ai-panel="" class={["st-chat-inline-panel", props.class]}>
      <Show when={hasHeader()}>
        <div class="flex items-center justify-between gap-1.5">
          <div class="st-no-scrollbar st-chat-inline-presets flex flex-1 items-center">
            <For each={props.presets ?? []}>
              {(preset) => (
                <Button
                  variant="secondary"
                  size="xs"
                  disabled={props.presetsDisabled || preset.disabled}
                  onClick={() => preset.onSelect()}
                  class="st-chat-inline-preset shrink-0 gap-1"
                >
                  <Show when={preset.icon}>{preset.icon}</Show>
                  <span>{preset.label}</span>
                </Button>
              )}
            </For>
            {props.presetsTrailing}
          </div>

          <Show when={hasActions()}>
            <div class="ml-auto flex shrink-0 items-center gap-1">
              {props.headerActions}
              <Show when={props.onClear}>
                <HintTooltip
                  label={props.clearLabel ?? "清空对话"}
                  onPress={() => props.onClear?.()}
                  render={(tp) => (
                    <Button
                      {...tp}
                      variant="ghost"
                      size="xs"
                      iconOnly
                      aria-label={props.clearLabel ?? "清空对话"}
                      class="st-chat-msg-action st-chat-inline-clear size-7"
                    >
                      <Show
                        when={props.clearIcon}
                        fallback={<ChatTrashIcon class="size-3.5 shrink-0" />}
                      >
                        {props.clearIcon}
                      </Show>
                    </Button>
                  )}
                />
              </Show>
              <Show when={props.onHandoff}>
                <HintTooltip
                  label={props.handoffLabel ?? "在 AI 面板继续"}
                  onPress={() => props.onHandoff?.()}
                  render={(tp) => (
                    <Button
                      {...tp}
                      variant="ghost"
                      size="xs"
                      iconOnly
                      aria-label={props.handoffLabel ?? "在 AI 面板继续"}
                      class="st-chat-msg-action size-7"
                    >
                      <Show
                        when={props.handoffIcon}
                        fallback={<ChatExternalLinkIcon class="size-3.5 shrink-0" />}
                      >
                        {props.handoffIcon}
                      </Show>
                    </Button>
                  )}
                />
              </Show>
            </div>
          </Show>
        </div>
      </Show>

      <Show when={props.thread}>{props.thread}</Show>

      {props.composer}
      {props.children}
    </div>
  );
}
