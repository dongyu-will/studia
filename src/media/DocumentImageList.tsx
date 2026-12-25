import type { JSX } from "@solidjs/web";
import { Toggle } from "@ui-sdk/solid/toggle";
import { createSignal, For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import type { MediaImageItem, MediaImageRenderer } from "./types";

function EyeSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M2.6 12C4.8 7.4 8.2 5.3 12 5.3s7.2 2.1 9.4 6.7c-2.2 4.6-5.6 6.7-9.4 6.7S4.8 16.6 2.6 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  );
}

export interface DocumentImageListProps {
  images: readonly MediaImageItem[];
  compact?: boolean;
  onSelect?: (index: number) => void;
  renderImage?: MediaImageRenderer;
  toggleIcon?: JSX.Element;
  labels?: {
    viewAriaLabel?: (index: number) => string;
    darkAdaptOn?: string;
    darkAdaptOff?: string;
  };
  class?: string;
}

/** Stacked document image list with click-to-zoom trigger and dark-mode white-paper invert toggle. */
export function DocumentImageList(props: DocumentImageListProps) {
  const [darkAdapt, setDarkAdapt] = createSignal(true);
  const hasDocumentTone = () => props.images.some((img) => Boolean(img.documentTone));

  return (
    <Show when={props.images.length > 0}>
      <div class={["flex flex-col gap-2", props.class]}>
        <div class="flex flex-col gap-2.5">
          <For each={props.images}>
            {(img, idx) => {
              const alt = () => img.name ?? `Attachment ${idx() + 1}`;
              const isDarkAdapt = () => Boolean(img.documentTone && darkAdapt());
              const imgClass = () => [
                "block w-auto max-w-full rounded-xl object-contain",
                props.compact ? "max-h-[360px]" : "max-h-[480px]",
                img.documentTone ? "st-scan-image" : "",
              ];
              const renderContent = () =>
                props.renderImage ? (
                  props.renderImage({
                    item: img,
                    index: idx(),
                    alt: alt(),
                    darkAdapt: isDarkAdapt(),
                    class: imgClass(),
                  })
                ) : (
                  <img
                    src={img.url}
                    alt={alt()}
                    lang={img.name === undefined ? "en" : undefined}
                    data-dark-adapt={isDarkAdapt() ? "true" : "false"}
                    class={imgClass()}
                  />
                );
              return (
                <Show
                  when={props.onSelect !== undefined}
                  fallback={
                    <div class="relative block w-fit max-w-full overflow-hidden rounded-xl bg-st-surface-subtle shadow-2xs">
                      {renderContent()}
                    </div>
                  }
                >
                  <Button
                    unstyled
                    type="button"
                    aria-label={
                      props.labels?.viewAriaLabel?.(idx()) ?? `View full image (${idx() + 1})`
                    }
                    lang={props.labels?.viewAriaLabel === undefined ? "en" : undefined}
                    onClick={() => props.onSelect?.(idx())}
                    class="st-plain-button group relative block! w-fit max-w-full overflow-hidden rounded-xl bg-st-surface-subtle p-0! text-left shadow-2xs"
                  >
                    {renderContent()}
                  </Button>
                </Show>
              );
            }}
          </For>
        </div>

        <Show when={hasDocumentTone()}>
          <div class="hidden items-center gap-2 dark:flex print:hidden">
            <Toggle
              pressed={!darkAdapt()}
              onPressedChange={(pressed) => setDarkAdapt(!pressed)}
              data-size="sm"
              class="st-toggle st-focus-ring bg-st-surface-subtle"
            >
              <Show when={props.toggleIcon} fallback={<EyeSvg />}>
                {props.toggleIcon}
              </Show>
              <span
                lang={
                  (
                    darkAdapt()
                      ? props.labels?.darkAdaptOn === undefined
                      : props.labels?.darkAdaptOff === undefined
                  )
                    ? "en"
                    : undefined
                }
              >
                {darkAdapt()
                  ? (props.labels?.darkAdaptOn ?? "Night invert")
                  : (props.labels?.darkAdaptOff ?? "Original white")}
              </span>
            </Toggle>
          </div>
        </Show>
      </div>
    </Show>
  );
}
