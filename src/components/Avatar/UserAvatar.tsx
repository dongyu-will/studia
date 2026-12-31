import { Show } from "solid-js";
import { Avatar, AvatarFallback, AvatarImage, type AvatarTone } from "./Avatar";

export type UserAvatarSize = "xs" | "sm" | "md" | "lg";

export interface UserAvatarProps {
  size?: UserAvatarSize;
  name?: string;
  fallbackInitial?: string;
  imageSrc?: string;
  bgClass?: string;
  fgClass?: string;
  tone?: AvatarTone;
  ring?: boolean;
  class?: string;
}

/** High-level avatar with unicode-safe initial fallback, optional image, and semantic ring. */
export function UserAvatar(props: UserAvatarProps) {
  const mappedSize = () => {
    const size = props.size ?? "md";
    if (size === "lg") return "xl";
    return size;
  };

  const initial = () => {
    const fallback = props.fallbackInitial ?? "U";
    return (Array.from((props.name ?? "").trim())[0] ?? fallback).toUpperCase();
  };

  const avatarClass = () => {
    const ringClass = props.ring === false ? "" : "ring-1 ring-st-border";
    return [ringClass, props.class].filter(Boolean).join(" ");
  };

  const fallbackClass = () => [props.bgClass, props.fgClass].filter(Boolean).join(" ");

  return (
    <Avatar size={mappedSize()} class={avatarClass()}>
      <Show when={props.imageSrc}>{(src) => <AvatarImage src={src()} alt="" />}</Show>
      <AvatarFallback
        delay={props.imageSrc ? 250 : 0}
        tone={props.tone}
        class={fallbackClass() || undefined}
      >
        <span aria-hidden="true">{initial()}</span>
      </AvatarFallback>
    </Avatar>
  );
}
