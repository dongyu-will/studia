import type { JSX } from "@solidjs/web";
import { Dialog, DialogContent, DialogTitle } from "@ui-sdk/solid/dialog";
import { Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import { ChatChevronDownIcon } from "./icons";

export interface ChatFloatingDockProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  title: string;
  icon?: JSX.Element;
  headerActions?: JSX.Element;
  closeLabel?: string;
  closeAriaLabel?: string;
  closeShortcuts?: string[];
  closeIcon?: JSX.Element;
  rightOffsetPx?: number;
  bottomOffsetPx?: number;
  agentHidden?: boolean;
  class?: string;
  children: JSX.Element;
}

/**
 * Non-modal bottom-right floating chat dock backed by `@ui-sdk/solid/dialog`.
 * Keeps children inside the Dialog Top Layer so inline floating toolbars layer cleanly.
 */
export function ChatFloatingDock(props: ChatFloatingDockProps) {
  return (
    <Dialog modal={false} open={props.open} onOpenChange={(next) => props.onOpenChange(next)}>
      <DialogContent
        initialFocus="none"
        data-agent-hidden={props.agentHidden ? "" : undefined}
        style={{
          "--st-chat-dock-right": `${props.rightOffsetPx ?? 20}px`,
          "--st-chat-dock-bottom": `${props.bottomOffsetPx ?? 20}px`,
        }}
        class={[
          "st-chat-dock-panel flex flex-col overflow-hidden rounded-2xl border border-st-separator bg-st-surface",
          props.class,
        ]}
      >
        <div class="st-chat-dock-header flex shrink-0 items-center justify-between gap-2 border-b border-st-separator bg-st-surface px-3.5">
          <div class="flex min-w-0 items-center gap-2">
            <Show when={props.icon}>{props.icon}</Show>
            <DialogTitle class="st-chat-dock-title truncate">{props.title}</DialogTitle>
          </div>

          <div class="flex shrink-0 items-center gap-0.5">
            {props.headerActions}
            <HintTooltip
              label={props.closeLabel ?? "关闭浮窗"}
              shortcuts={props.closeShortcuts}
              onPress={() => props.onOpenChange(false)}
              render={(tp) => (
                <Button
                  {...tp}
                  variant="ghost"
                  size="xs"
                  iconOnly
                  aria-label={props.closeAriaLabel ?? "收起对话浮窗"}
                  class="st-chat-msg-action size-7 rounded-lg"
                >
                  <Show
                    when={props.closeIcon}
                    fallback={<ChatChevronDownIcon class="size-3.5 shrink-0" />}
                  >
                    {props.closeIcon}
                  </Show>
                </Button>
              )}
            />
          </div>
        </div>

        {props.children}
      </DialogContent>
    </Dialog>
  );
}
