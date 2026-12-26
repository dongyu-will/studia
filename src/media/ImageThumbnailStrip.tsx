import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import type { MediaImageItem, MediaImageRenderer } from "./types";

export interface ImageThumbnailStripProps<T extends MediaImageItem = MediaImageItem> {
  images: readonly T[];
  title?: string;
  size?: "sm" | "md" | "lg";
  editable?: boolean;
  onSelect?: (index: number) => void;
  onRemove?: (id: string) => void;
  renderImage?: MediaImageRenderer;
  viewAriaLabel?: (index: number) => string;
  removeLabel?: string;
  removeIcon?: JSX.Element;
  itemBadge?: (item: T, index: number) => JSX.Element;
  itemAction?: (item: T, index: number) => JSX.Element;
  itemClass?: string;
  class?: string;
}

/** Thumbnail strip supporting click-to-preview, optional remove action, badges, and per-item actions. */
export function ImageThumbnailStrip<T extends MediaImageItem = MediaImageItem>(
  props: ImageThumbnailStripProps<T>,
) {
  const thumbClass = () =>
    props.size === "sm" ? "h-14 w-18" : props.size === "lg" ? "h-24 w-32" : "h-18 w-24";

  const renderThumbBox = (img: T, idx: () => number, wrapped: boolean) => {
    const alt = () => img.name ?? `Image ${idx() + 1}`;
    const removeAriaLabel = () =>
      props.removeLabel ? `${props.removeLabel}: ${alt()}` : `Remove ${alt()}`;
    return (
      <div
        class={[
          wrapped
            ? "relative shrink-0 overflow-hidden rounded-lg bg-st-surface-subtle"
            : "group relative shrink-0 overflow-hidden rounded-lg border border-st-separator bg-st-surface shadow-2xs transition-colors hover:border-st-border",
          thumbClass(),
          wrapped ? undefined : props.itemClass,
        ]}
      >
        <Button
          unstyled
          type="button"
          aria-label={props.viewAriaLabel?.(idx()) ?? `View full image (${idx() + 1})`}
          lang={props.viewAriaLabel === undefined ? "en" : undefined}
          onClick={() => props.onSelect?.(idx())}
          class="st-plain-button block! h-full w-full overflow-hidden rounded-lg!"
        >
          {props.renderImage ? (
            props.renderImage({
              item: img,
              index: idx(),
              alt: alt(),
              class:
                "h-full w-full object-cover outline-1 -outline-offset-1 outline-black/10 transition-transform duration-150 group-hover:scale-[1.03] dark:outline-white/10",
            })
          ) : (
            <img
              src={img.url}
              alt={alt()}
              class="h-full w-full object-cover outline-1 -outline-offset-1 outline-black/10 transition-transform duration-150 group-hover:scale-[1.03] dark:outline-white/10"
            />
          )}
        </Button>

        <Show when={props.itemBadge}>{(badge) => badge()(img, idx())}</Show>

        <Show when={props.editable && props.onRemove}>
          <HintTooltip
            label={props.removeLabel ?? "Remove image"}
            onPress={(event: MouseEvent) => {
              event.stopPropagation();
              props.onRemove?.(img.id);
            }}
            render={(tp) => (
              <Button
                {...tp}
                unstyled
                type="button"
                aria-label={removeAriaLabel()}
                lang={props.removeLabel === undefined ? "en" : undefined}
                class="st-plain-button absolute! top-1 right-1 inline-flex! h-6 w-6 items-center! justify-center! rounded-full bg-black/65 text-xs leading-none text-white opacity-90 shadow-xs transition-opacity hover:bg-black/85! focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(pointer:coarse)]:size-7"
              >
                {props.removeIcon ?? "×"}
              </Button>
            )}
          />
        </Show>
      </div>
    );
  };

  return (
    <Show when={props.images.length > 0}>
      <div class={["flex flex-wrap gap-2", props.class]}>
        <For each={props.images}>
          {(img, idx) => (
            <Show when={props.itemAction} fallback={renderThumbBox(img, idx, false)}>
              {(renderAction) => (
                <div
                  class={[
                    "group relative flex flex-col gap-1 rounded-xl border border-st-separator bg-st-surface p-1.5 shadow-2xs",
                    props.itemClass,
                  ]}
                >
                  {renderThumbBox(img, idx, true)}
                  {renderAction()(img, idx())}
                </div>
              )}
            </Show>
          )}
        </For>
      </div>
    </Show>
  );
}
