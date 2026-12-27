import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Button } from "../Button/Button";
import { HintTooltip, type TooltipSide } from "../Tooltip/Tooltip";

export const TOOLBAR_ICON_TRIGGER_CLASS =
  "st-button-secondary st-focus-ring inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg p-0 text-st-muted [@media(hover:hover)]:hover:text-st-foreground [@media(pointer:coarse)]:size-10";

export const SPLIT_PRIMARY_TRIGGER_CLASS =
  "st-button-primary st-focus-ring inline-flex h-full w-8 shrink-0 cursor-pointer items-center justify-center rounded-l-none! rounded-r-lg border-l border-l-st-on-accent/25! p-0 text-st-on-accent focus-visible:z-10 [@media(pointer:coarse)]:w-9";

export const SPLIT_SECONDARY_TRIGGER_CLASS =
  "st-button-secondary st-focus-ring inline-flex h-full w-8 shrink-0 cursor-pointer items-center justify-center rounded-l-none! rounded-r-lg border-l border-l-st-separator! p-0 text-st-muted [@media(hover:hover)]:hover:text-st-foreground focus-visible:z-10 [@media(pointer:coarse)]:w-9";

export interface StageToolbarProps {
  leading?: JSX.Element;
  actions?: JSX.Element;
  divider?: boolean;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

/** Non-sticky single-row functional stage toolbar paired with flat segmented controls and right-aligned actions. */
export function StageToolbar(props: StageToolbarProps) {
  return (
    <div
      data-stage-toolbar=""
      class={[
        "flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2",
        props.divider && "border-b border-st-separator/70 pb-2.5",
        props.class,
      ]}
    >
      <Show when={props.leading}>
        <div class="flex min-w-0 flex-wrap items-center gap-2">{props.leading}</div>
      </Show>
      <Show when={props.actions}>
        <div class="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2">
          {props.actions}
        </div>
      </Show>
    </div>
  );
}

export interface ToolbarIconButtonProps {
  label: string;
  shortcut?: string;
  side?: TooltipSide;
  disabled?: boolean;
  focusableWhenDisabled?: boolean;
  active?: boolean;
  onClick?: () => void;
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
  children: JSX.Element;
}

/** Uniform 36px icon-only toolbar action button with delayed hover tooltip and optional pressed state. */
export function ToolbarIconButton(props: ToolbarIconButtonProps) {
  return (
    <HintTooltip
      label={props.label}
      shortcut={props.shortcut}
      side={props.side ?? "bottom"}
      disabled={props.disabled && !props.focusableWhenDisabled}
      onPress={() => {
        if (!props.disabled) props.onClick?.();
      }}
      render={(tp) => (
        <Button
          {...tp}
          variant="secondary"
          size="sm"
          iconOnly
          aria-label={props.label}
          aria-pressed={props.active !== undefined ? (props.active ? "true" : "false") : undefined}
          disabled={props.disabled}
          focusableWhenDisabled={props.focusableWhenDisabled}
          class={[
            "size-9 shrink-0 rounded-lg [@media(pointer:coarse)]:size-10",
            props.active
              ? "bg-st-accent-bg! text-st-accent-text shadow-none!"
              : "text-st-muted [@media(hover:hover)]:hover:text-st-foreground",
            props.class,
          ]}
        >
          {props.children}
        </Button>
      )}
    />
  );
}

export interface SplitPrimaryActionProps {
  label: JSX.Element;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  onClick: () => void;
  trailing?: JSX.Element;
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
}

/** Single-height primary/secondary stage CTA with optional joined trailing menu trigger. */
export function SplitPrimaryAction(props: SplitPrimaryActionProps) {
  return (
    <Show
      when={props.trailing}
      fallback={
        <Button
          variant={props.variant ?? "primary"}
          size="sm"
          disabled={props.disabled}
          onClick={props.onClick}
          class={["h-9 shrink-0 px-3.5 [@media(pointer:coarse)]:h-10", props.class]}
        >
          {props.label}
        </Button>
      }
    >
      <div
        class={[
          "inline-flex h-9 shrink-0 items-stretch rounded-lg [@media(pointer:coarse)]:h-10",
          props.class,
        ]}
      >
        <Button
          variant={props.variant ?? "primary"}
          size="sm"
          disabled={props.disabled}
          onClick={props.onClick}
          class="h-full rounded-r-none! px-3.5 focus-visible:z-10 [@media(pointer:coarse)]:h-full"
        >
          {props.label}
        </Button>
        {props.trailing}
      </div>
    </Show>
  );
}
