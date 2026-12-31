import {
  Avatar as UiAvatar,
  AvatarFallback as UiAvatarFallback,
  AvatarImage as UiAvatarImage,
  type AvatarLoadingStatus,
  type AvatarLoadingStatusChangeReason,
  type AvatarOptions,
  type AvatarState,
} from "@ui-sdk/solid/avatar";
import { Toggle, ToggleGroup } from "@ui-sdk/solid/toggle";
import type { JSX } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";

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

export interface AvatarColorPreset<ID extends string = string> {
  id: ID;
  label: string;
  /** Optional class for swatch and fallback background (for example a host token class). */
  bgClass?: string;
  /** Optional class for fallback foreground text. */
  fgClass?: string;
  /** Optional inline background color when not styling via `bgClass`. */
  color?: string;
}

export interface AvatarImagePreset<ID extends string = string> {
  id: ID;
  label: string;
  /** Image source URL; omit to render a text / initials avatar choice. */
  src?: string;
  /** Optional text shown for text-only presets or if the preset image fails to load. */
  fallbackText?: string;
  /** Optional class applied to AvatarFallback (for example host background/foreground tokens). */
  fallbackClass?: string;
  /** Optional AvatarFallback tone used when `fallbackClass` is omitted. */
  tone?: AvatarTone;
}

export interface AvatarPresetPickerProps<ID extends string = string> {
  value: ID;
  onValueChange: (next: ID) => void;
  /** Curated image presets rendered as circular thumbnail choices. */
  imagePresets?: readonly AvatarImagePreset<ID>[];
  /** Solid color / initials presets rendered as compact circular swatches. */
  colorPresets?: readonly AvatarColorPreset<ID>[];
  /** Fallback text used when an image preset fails to load and provides no `fallbackText`. */
  imageFallbackText?: string;
  ariaLabel?: string;
  imageLabel?: string;
  colorLabel?: string;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

/** Accessible single-selection picker combining optional image avatar presets and solid color swatches. */
export function AvatarPresetPicker<ID extends string = string>(props: AvatarPresetPickerProps<ID>) {
  const knownIds = createMemo(() => {
    const ids = new Set<string>();
    for (const item of props.imagePresets ?? []) ids.add(item.id);
    for (const item of props.colorPresets ?? []) ids.add(item.id);
    return ids;
  });

  const hasImages = () => (props.imagePresets?.length ?? 0) > 0;
  const hasColors = () => (props.colorPresets?.length ?? 0) > 0;

  return (
    <ToggleGroup<string>
      aria-label={props.ariaLabel ?? "选择头像"}
      deselectable={false}
      value={[props.value]}
      onValueChange={(next) => {
        const picked = next[0];
        if (picked && knownIds().has(picked)) {
          props.onValueChange(picked as ID);
        }
      }}
      class={["st-avatar-preset-picker", props.class] as unknown as string}
    >
      <Show when={hasImages()}>
        <div class="st-avatar-preset-section">
          <Show when={props.imageLabel}>
            <span class="st-avatar-preset-label">{props.imageLabel}</span>
          </Show>
          <div class="st-avatar-preset-row">
            <For each={props.imagePresets}>
              {(preset) => (
                <Toggle
                  value={preset.id}
                  aria-label={preset.label}
                  class="st-avatar-preset-image st-focus-ring"
                >
                  <Avatar size="md" class="pointer-events-none">
                    <Show when={preset.src}>{(src) => <AvatarImage src={src()} alt="" />}</Show>
                    <AvatarFallback
                      delay={preset.src ? 250 : 0}
                      tone={preset.tone ?? "neutral"}
                      class={preset.fallbackClass}
                    >
                      <span aria-hidden="true">
                        {preset.fallbackText ??
                          props.imageFallbackText ??
                          Array.from(preset.label)[0] ??
                          "?"}
                      </span>
                    </AvatarFallback>
                  </Avatar>
                </Toggle>
              )}
            </For>
          </div>
        </div>
      </Show>

      <Show when={hasColors()}>
        <div class="st-avatar-preset-section">
          <Show when={props.colorLabel}>
            <span class="st-avatar-preset-label">{props.colorLabel}</span>
          </Show>
          <div class="st-avatar-preset-row">
            <For each={props.colorPresets}>
              {(preset) => (
                <Toggle
                  value={preset.id}
                  aria-label={preset.label}
                  class="st-avatar-preset-swatch st-focus-ring"
                >
                  <span
                    aria-hidden="true"
                    style={preset.color ? { "background-color": preset.color } : undefined}
                    class={
                      preset.bgClass
                        ? `st-avatar-preset-swatch-fill ${preset.bgClass}`
                        : "st-avatar-preset-swatch-fill"
                    }
                  />
                </Toggle>
              )}
            </For>
          </div>
        </div>
      </Show>
    </ToggleGroup>
  );
}

export { UserAvatar, type UserAvatarProps, type UserAvatarSize } from "./UserAvatar";
export {
  type AvatarLoadingStatus,
  type AvatarLoadingStatusChangeReason,
  type AvatarOptions,
  type AvatarState,
};
