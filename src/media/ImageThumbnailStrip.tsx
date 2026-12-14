import { For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import type { MediaImageItem, MediaImageRenderer } from "./types";

export interface ImageThumbnailStripProps {
  images: readonly MediaImageItem[];
  title?: string;
  size?: "sm" | "md";
  editable?: boolean;
  onSelect?: (index: number) => void;
  onRemove?: (id: string) => void;
  renderImage?: MediaImageRenderer;
  viewAriaLabel?: (index: number) => string;
  removeLabel?: string;
  class?: string;
}

/** Thumbnail strip supporting click-to-preview and optional editable remove action. */
export function ImageThumbnailStrip(props: ImageThumbnailStripProps) {
  const thumbClass = () => (props.size === "sm" ? "h-14 w-18" : "h-18 w-24");

  return (
    <Show when={props.images.length > 0}>
      <div class={["flex flex-wrap gap-2", props.class]}>
        <For each={props.images}>
          {(img, idx) => {
            const alt = () => img.name ?? `Image ${idx() + 1}`;
            return (
              <div
                class={[
                  "group relative shrink-0 overflow-hidden rounded-lg border border-st-separator bg-st-surface shadow-2xs transition-colors hover:border-st-border",
                  thumbClass(),
                ]}
              >
                <Button
                  unstyled
                  type="button"
                  aria-label={props.viewAriaLabel?.(idx()) ?? `View full image (${idx() + 1})`}
                  onClick={() => props.onSelect?.(idx())}
                  class="st-plain-button block! h-full w-full overflow-hidden rounded-lg!"
                >
                  <Show
                    when={props.renderImage}
                    fallback={
                      <img
                        src={img.url}
                        alt={alt()}
                        class="h-full w-full object-cover outline-1 -outline-offset-1 outline-black/10 transition-transform duration-150 group-hover:scale-[1.03] dark:outline-white/10"
                      />
                    }
                  >
                    {(render) =>
                      render()({
                        item: img,
                        index: idx(),
                        alt: alt(),
                        class:
                          "h-full w-full object-cover outline-1 -outline-offset-1 outline-black/10 transition-transform duration-150 group-hover:scale-[1.03] dark:outline-white/10",
                      })
                    }
                  </Show>
                </Button>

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
                        aria-label={props.removeLabel ?? "Remove image"}
                        class="st-plain-button absolute! top-1 right-1 inline-flex! h-6 w-6 items-center! justify-center! rounded-full bg-black/65 text-xs leading-none text-white opacity-90 shadow-xs transition-opacity hover:bg-black/85! focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(pointer:coarse)]:size-7"
                      >
                        ×
                      </Button>
                    )}
                  />
                </Show>
              </div>
            );
          }}
        </For>
      </div>
    </Show>
  );
}
