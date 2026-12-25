import {
  Avatar as UiAvatar,
  AvatarFallback as UiAvatarFallback,
  AvatarImage as UiAvatarImage,
  type AvatarLoadingStatus,
  type AvatarLoadingStatusChangeReason,
  type AvatarOptions,
  type AvatarState,
} from "@ui-sdk/solid/avatar";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "rounded";
export type AvatarTone = "neutral" | "accent" | "success" | "warning" | "destructive";

export interface AvatarProps extends Omit<Parameters<typeof UiAvatar>[0], "class"> {
  size?: AvatarSize;
  shape?: AvatarShape;
  class?: string;
}

export function Avatar(props: AvatarProps) {
  const rest = omit(props, "size", "shape", "class");

  return (
    <UiAvatar
      {...rest}
      data-size={props.size ?? "md"}
      data-shape={props.shape ?? "circle"}
      class={() => (props.class ? `st-avatar ${props.class}` : "st-avatar")}
    />
  );
}

export interface AvatarImageProps extends Omit<Parameters<typeof UiAvatarImage>[0], "class"> {
  class?: string;
}

export function AvatarImage(props: AvatarImageProps) {
  const rest = omit(props, "class");

  return (
    <UiAvatarImage
      {...rest}
      class={() => (props.class ? `st-avatar-image ${props.class}` : "st-avatar-image")}
    />
  );
}

export interface AvatarFallbackProps extends Omit<
  Parameters<typeof UiAvatarFallback>[0],
  "class" | "children"
> {
  tone?: AvatarTone;
  class?: string;
  children?: JSX.Element | ((state: AvatarState) => JSX.Element);
}

/** @deprecated Use `AvatarFallbackProps` instead. */
export type StudiaAvatarFallbackProps = AvatarFallbackProps;

export function AvatarFallback(props: AvatarFallbackProps) {
  const rest = omit(props, "tone", "class");

  return (
    <UiAvatarFallback
      {...rest}
      data-tone={props.tone ?? "neutral"}
      class={() => (props.class ? `st-avatar-fallback ${props.class}` : "st-avatar-fallback")}
    />
  );
}

export {
  type AvatarLoadingStatus,
  type AvatarLoadingStatusChangeReason,
  type AvatarOptions,
  type AvatarState,
};
