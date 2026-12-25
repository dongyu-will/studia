import type { JSX } from "@solidjs/web";
import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/solid/carousel";
import { Toggle } from "@ui-sdk/solid/toggle";
import { createEffect, createSignal, For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "../components/Dialog/Dialog";
import { useShortcut } from "@ui-sdk/solid/shortcuts";
import type { MediaImageItem, MediaImageRenderer } from "./types";

function CloseSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function ChevronLeftSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m15 5-7 7 7 7" />
    </svg>
  );
}

function ChevronRightSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

export interface ImageLightboxLabels {
  defaultTitle?: string;
  close?: string;
  prev?: string;
  next?: string;
  carouselAriaLabel?: string;
  carouselRoleDescription?: string;
  slideRoleDescription?: string;
  slideAriaLabel?: (index: number, total?: number) => string;
  slideItemAriaLabel?: (index: number, total: number) => string;
  thumbAriaLabel?: (index: number) => string;
  darkAdaptOn?: string;
  darkAdaptOff?: string;
  actualSize?: string;
  fitWindow?: string;
}

export interface ImageLightboxProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  images: readonly MediaImageItem[];
  index: number;
  onIndexChange: (nextIndex: number) => void;
  title?: string;
  renderImage?: MediaImageRenderer;
  closeButton?: JSX.Element;
  closeIcon?: JSX.Element;
  prevIcon?: JSX.Element;
  nextIcon?: JSX.Element;
  labels?: ImageLightboxLabels;
}

/** Controlled multi-image lightbox modal with carousel, zoom toggle, keyboard arrows, and dark-mode document adaptation. */
export function ImageLightbox(props: ImageLightboxProps) {
  const [actualSize, setActualSize] = createSignal(false);
  const [darkAdapt, setDarkAdapt] = createSignal(true);
  let contentEl: HTMLDivElement | undefined;

  createEffect(
    () => props.open,
    (open) => {
      if (open) {
        setActualSize(false);
        setDarkAdapt(true);
      }
    },
  );

  const safeIndex = () => {
    if (props.images.length === 0) return 0;
    return Math.max(0, Math.min(props.images.length - 1, props.index));
  };
  const currentImage = () => props.images[safeIndex()];
  const totalCount = () => props.images.length;

  const stepIndex = (delta: number) => {
    const count = totalCount();
    if (count <= 1) return;
    const next = (safeIndex() + delta + count) % count;
    props.onIndexChange(next);
  };

  useShortcut("arrowleft", () => stepIndex(-1), {
    layer: () => contentEl,
    repeat: true,
    when: () => props.open,
  });

  useShortcut("arrowright", () => stepIndex(1), {
    layer: () => contentEl,
    repeat: true,
    when: () => props.open,
  });

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogBackdrop class="st-lightbox-backdrop" />
      <DialogContent
        ref={(el) => {
          contentEl = el;
        }}
        class="st-lightbox-content flex flex-col overflow-hidden"
      >
        <div class="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
          <div class="flex min-w-0 items-center gap-2.5">
            <DialogTitle class="truncate text-sm font-medium text-white/95">
              {props.title || currentImage()?.name || props.labels?.defaultTitle || "Image preview"}
            </DialogTitle>
            <Show when={totalCount() > 1}>
              <span class="shrink-0 rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium text-white/80 tabular-nums">
                {safeIndex() + 1} / {totalCount()}
              </span>
            </Show>
            <Show when={currentImage()?.width && currentImage()?.height}>
              <span class="hidden shrink-0 text-xs text-white/65 tabular-nums sm:inline">
                {currentImage()!.width} × {currentImage()!.height}
              </span>
            </Show>
          </div>

          <div class="flex shrink-0 items-center gap-1.5">
            <Show when={currentImage()?.documentTone}>
              <Toggle
                pressed={!darkAdapt()}
                onPressedChange={(pressed) => setDarkAdapt(!pressed)}
                data-size="sm"
                lang={
                  (
                    darkAdapt()
                      ? props.labels?.darkAdaptOn === undefined
                      : props.labels?.darkAdaptOff === undefined
                  )
                    ? "en"
                    : undefined
                }
                class="st-toggle st-focus-ring hidden border-white/15 bg-white/8 text-white/85 shadow-none hover:bg-white/16 data-pressed:border-white/30 data-pressed:bg-white/20 data-pressed:text-white dark:inline-flex"
              >
                {darkAdapt()
                  ? (props.labels?.darkAdaptOn ?? "Dark invert")
                  : (props.labels?.darkAdaptOff ?? "Original white")}
              </Toggle>
            </Show>
            <Toggle
              pressed={actualSize()}
              onPressedChange={setActualSize}
              data-size="sm"
              lang={
                (
                  actualSize()
                    ? props.labels?.fitWindow === undefined
                    : props.labels?.actualSize === undefined
                )
                  ? "en"
                  : undefined
              }
              class="st-toggle st-focus-ring border-white/15 bg-white/8 text-white/85 shadow-none hover:bg-white/16 data-pressed:border-white/30 data-pressed:bg-white/20 data-pressed:text-white"
            >
              {actualSize()
                ? (props.labels?.fitWindow ?? "Fit window")
                : (props.labels?.actualSize ?? "Actual size")}
            </Toggle>
            <Show
              when={props.closeButton}
              fallback={
                <DialogClose
                  aria-label={props.labels?.close ?? "Close image preview"}
                  lang={props.labels?.close === undefined ? "en" : undefined}
                  data-icon-only="true"
                  class="st-button st-button-sm st-focus-ring bg-transparent text-white/70 hover:bg-white/12 hover:text-white"
                >
                  <Show when={props.closeIcon} fallback={<CloseSvg />}>
                    {props.closeIcon}
                  </Show>
                </DialogClose>
              }
            >
              {props.closeButton}
            </Show>
          </div>
        </div>

        <Carousel
          aria-label={props.labels?.carouselAriaLabel ?? "Image preview carousel"}
          lang={props.labels?.carouselAriaLabel === undefined ? "en" : undefined}
          aria-roledescription={props.labels?.carouselRoleDescription}
          page={safeIndex() + 1}
          onPageChange={(nextPage) => {
            if (nextPage >= 1 && nextPage <= totalCount()) {
              props.onIndexChange(nextPage - 1);
            }
          }}
          class="st-lightbox-carousel relative flex min-h-[320px] w-full max-w-none! flex-1 flex-col gap-0! overflow-hidden bg-black/45"
        >
          <CarouselViewport class="flex min-h-0 w-full flex-1">
            <CarouselContent class="h-full w-full gap-0!">
              <For each={props.images}>
                {(img, idx) => {
                  const alt = () =>
                    img.name ?? props.title ?? props.labels?.defaultTitle ?? "Preview image";
                  const imgClass = () => [
                    "m-auto rounded-lg shadow-2xl select-none",
                    img.documentTone ? "st-scan-image" : "",
                    actualSize()
                      ? "max-w-none cursor-zoom-out"
                      : [
                          "max-w-full cursor-zoom-in object-contain",
                          totalCount() > 1 ? "max-h-[76dvh]" : "max-h-[82dvh]",
                        ],
                  ];
                  const isDarkAdapt = () => Boolean(img.documentTone && darkAdapt());
                  return (
                    <CarouselItem
                      aria-roledescription={props.labels?.slideRoleDescription}
                      aria-label={
                        props.labels?.slideItemAriaLabel?.(idx(), totalCount()) ??
                        props.labels?.slideAriaLabel?.(idx(), totalCount())
                      }
                      class="flex h-full min-w-full overflow-auto p-4"
                    >
                      {props.renderImage ? (
                        props.renderImage({
                          item: img,
                          index: idx(),
                          alt: alt(),
                          darkAdapt: isDarkAdapt(),
                          class: imgClass(),
                          onClick: () => setActualSize((prev) => !prev),
                        })
                      ) : (
                        <img
                          src={img.url}
                          alt={alt()}
                          data-dark-adapt={isDarkAdapt() ? "true" : "false"}
                          class={imgClass()}
                          onClick={() => setActualSize((prev) => !prev)}
                        />
                      )}
                    </CarouselItem>
                  );
                }}
              </For>
            </CarouselContent>
          </CarouselViewport>

          <Show when={totalCount() > 1}>
            <CarouselPrevious
              aria-label={props.labels?.prev ?? "Previous image"}
              lang={props.labels?.prev === undefined ? "en" : undefined}
              data-icon-only="true"
              class="st-button st-button-capsule st-focus-ring absolute top-1/2 left-4 z-10 -translate-y-1/2 border-white/15 bg-black/60 text-white/90 backdrop-blur-sm hover:bg-black/80 disabled:opacity-25"
            >
              <Show when={props.prevIcon} fallback={<ChevronLeftSvg />}>
                {props.prevIcon}
              </Show>
            </CarouselPrevious>
            <CarouselNext
              aria-label={props.labels?.next ?? "Next image"}
              lang={props.labels?.next === undefined ? "en" : undefined}
              data-icon-only="true"
              class="st-button st-button-capsule st-focus-ring absolute top-1/2 right-4 z-10 -translate-y-1/2 border-white/15 bg-black/60 text-white/90 backdrop-blur-sm hover:bg-black/80 disabled:opacity-25"
            >
              <Show when={props.nextIcon} fallback={<ChevronRightSvg />}>
                {props.nextIcon}
              </Show>
            </CarouselNext>
            <CarouselIndicatorGroup class="flex justify-center gap-0 bg-black/35 py-0.5">
              <For each={props.images}>
                {(_, idx) => (
                  <CarouselIndicator
                    page={idx() + 1}
                    aria-label={
                      props.labels?.slideAriaLabel?.(idx(), totalCount()) ?? `Slide ${idx() + 1}`
                    }
                    lang={props.labels?.slideAriaLabel === undefined ? "en" : undefined}
                    class="st-focus-ring inline-flex min-h-6 min-w-6 cursor-pointer items-center justify-center rounded-full after:block after:h-1.5 after:w-4 after:rounded-full after:bg-white/50 after:transition-colors data-current:after:bg-white/95!"
                  />
                )}
              </For>
            </CarouselIndicatorGroup>
          </Show>
        </Carousel>

        <Show when={totalCount() > 1}>
          <div class="flex shrink-0 items-center justify-center gap-2 overflow-x-auto border-t border-white/10 bg-black/35 px-4 py-2.5">
            <For each={props.images}>
              {(img, idx) => {
                const isActive = () => idx() === safeIndex();
                const alt = () =>
                  img.name ?? props.labels?.thumbAriaLabel?.(idx()) ?? `Thumbnail ${idx() + 1}`;
                return (
                  <Button
                    unstyled
                    type="button"
                    aria-label={props.labels?.thumbAriaLabel?.(idx()) ?? `View image ${idx() + 1}`}
                    lang={props.labels?.thumbAriaLabel === undefined ? "en" : undefined}
                    onClick={() => props.onIndexChange(idx())}
                    class={[
                      "st-plain-button relative h-11 w-14 shrink-0 overflow-hidden rounded-md border transition-all",
                      isActive()
                        ? "border-st-accent opacity-100 ring-2 ring-st-accent/60"
                        : "border-white/15 opacity-55 hover:opacity-90",
                    ]}
                  >
                    {props.renderImage ? (
                      props.renderImage({
                        item: img,
                        index: idx(),
                        alt: alt(),
                        class: "h-full w-full object-cover",
                      })
                    ) : (
                      <img src={img.url} alt={alt()} class="h-full w-full object-cover" />
                    )}
                  </Button>
                );
              }}
            </For>
          </div>
        </Show>
      </DialogContent>
    </Dialog>
  );
}
