import type { JSX } from "@solidjs/web";
import { Toggle as UiToggle } from "@ui-sdk/solid/toggle";
import { createSignal, omit, Show } from "solid-js";
import { HintTooltip, type TooltipSide } from "../Tooltip/Tooltip";

export type LikeButtonSize = "xs" | "sm" | "md";

export interface LikeButtonProps extends Omit<
  Parameters<typeof UiToggle>[0],
  "class" | "children" | "pressed" | "defaultPressed" | "onPressedChange"
> {
  liked?: boolean;
  defaultLiked?: boolean;
  onLikedChange?: (next: boolean) => void;
  count?: number;
  label?: string;
  likedLabel?: string;
  size?: LikeButtonSize;
  tooltip?: boolean;
  tooltipSide?: TooltipSide;
  icon?: JSX.Element | ((liked: boolean) => JSX.Element);
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
}

function DefaultThumbIcon(props: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      class="st-like-button-icon"
      viewBox="0 0 24 24"
      fill={props.active ? "currentColor" : "none"}
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M7 10v12" />
      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    </svg>
  );
}

export function LikeButton(props: LikeButtonProps) {
  const [internalLiked, setInternalLiked] = createSignal(Boolean(props.defaultLiked));
  const rest = omit(
    props,
    "liked",
    "defaultLiked",
    "onLikedChange",
    "count",
    "label",
    "likedLabel",
    "size",
    "tooltip",
    "tooltipSide",
    "icon",
    "class",
  );

  const isControlled = () => props.liked !== undefined;
  const isLiked = () => (isControlled() ? Boolean(props.liked) : internalLiked());
  const hasCount = () => props.count !== undefined;
  const currentLabel = () => (isLiked() ? (props.likedLabel ?? "Unlike") : (props.label ?? "Like"));

  const renderIcon = () => {
    const liked = isLiked();
    if (typeof props.icon === "function") return props.icon(liked);
    return props.icon ?? <DefaultThumbIcon active={liked} />;
  };

  const renderToggle = (tp?: Record<string, unknown>) => (
    <UiToggle
      {...rest}
      {...(tp ?? {})}
      pressed={isLiked()}
      onPressedChange={(next) => {
        if (props.disabled) return;
        if (!isControlled()) setInternalLiked(next);
        props.onLikedChange?.(next);
      }}
      focusableWhenDisabled={props.focusableWhenDisabled ?? true}
      disabled={props.disabled}
      aria-label={props["aria-label"] ?? currentLabel()}
      data-size={props.size ?? "sm"}
      data-has-count={hasCount() ? "true" : undefined}
      class={() => {
        const extra = typeof props.class === "string" ? props.class : "";
        return extra ? `st-like-button st-focus-ring ${extra}` : "st-like-button st-focus-ring";
      }}
    >
      {renderIcon()}
      <Show when={hasCount()}>
        <span class="st-like-button-count">{props.count}</span>
      </Show>
    </UiToggle>
  );

  return (
    <Show when={props.tooltip !== false} fallback={renderToggle()}>
      <HintTooltip
        closeOnPress={false}
        label={currentLabel()}
        side={props.tooltipSide}
        disabled={props.disabled}
        render={(tp) => renderToggle(tp)}
      />
    </Show>
  );
}
