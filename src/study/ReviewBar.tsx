import { Button as UiButton } from "@ui-sdk/solid/button";
import type { JSX } from "@solidjs/web";
import { createMemo, For, Show } from "solid-js";
import { liquidGlass } from "../optics";
import { useStudia } from "../provider";
import type { ReviewRatingOption } from "./state";

function ChevronLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export interface ReviewBarProps<T extends string = string> {
  revealed: boolean;
  onReveal?: () => void;
  revealLabel?: JSX.Element;
  revealShortcut?: string;
  ratings: readonly ReviewRatingOption<T>[];
  selectedRating?: T | null;
  onRate?: (value: T) => void;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
  prevLabel?: string;
  nextLabel?: string;
  actions?: JSX.Element;
  floating?: boolean;
  optics?: boolean;
  "aria-label"?: string;
  class?: string;
}

export function ReviewBar<T extends string = string>(props: ReviewBarProps<T>) {
  const studia = useStudia();

  const isMobile = createMemo(() => studia.platform() === "mobile");
  const isFloating = createMemo(() => (props.floating !== undefined ? props.floating : isMobile()));
  const opticsActive = createMemo(
    () =>
      isFloating() &&
      props.optics !== false &&
      studia.optics() &&
      (studia.material() === "glass" || studia.material() === "expressive"),
  );

  const glassRef = liquidGlass({
    get enabled() {
      return opticsActive();
    },
    bezelWidth: 16,
    strength: 1.05,
    blur: 1.6,
    dispersion: 0.08,
    get radius() {
      return isMobile() ? 9999 : 14;
    },
  });

  return (
    <div
      ref={glassRef}
      role="toolbar"
      aria-label={props["aria-label"] ?? "学习操作栏"}
      data-slot="review-bar"
      data-floating={isFloating() ? "true" : "false"}
      data-revealed={props.revealed ? "true" : "false"}
      class={["st-review-bar", isFloating() ? "st-glass" : "st-surface", props.class]}
    >
      <Show
        when={isMobile()}
        fallback={
          <>
            <div class="st-review-bar-nav">
              <Show when={props.onPrev !== undefined}>
                <UiButton
                  aria-label={props.prevLabel ?? "上一题"}
                  disabled={props.canPrev === false}
                  onClick={() => props.onPrev?.()}
                  class="st-review-nav-btn st-focus-ring"
                >
                  <ChevronLeftIcon />
                  <span>{props.prevLabel ?? "上一题"}</span>
                </UiButton>
              </Show>
              <Show when={props.onNext !== undefined}>
                <UiButton
                  aria-label={props.nextLabel ?? "下一题"}
                  disabled={props.canNext === false}
                  onClick={() => props.onNext?.()}
                  class="st-review-nav-btn st-focus-ring"
                >
                  <span>{props.nextLabel ?? "下一题"}</span>
                  <ChevronRightIcon />
                </UiButton>
              </Show>
            </div>

            <div class="st-review-bar-center">
              <Show
                when={props.revealed}
                fallback={
                  <UiButton
                    onClick={() => props.onReveal?.()}
                    class="st-review-reveal-btn st-focus-ring"
                  >
                    <span>{props.revealLabel ?? "查看解析"}</span>
                    <Show when={props.revealShortcut}>
                      <kbd class="st-study-kbd st-study-kbd-on-accent">{props.revealShortcut}</kbd>
                    </Show>
                  </UiButton>
                }
              >
                <div class="st-review-ratings" role="group" aria-label="掌握度评分">
                  <For each={props.ratings}>
                    {(item) => (
                      <UiButton
                        disabled={item.disabled}
                        data-tone={item.tone ?? "neutral"}
                        data-selected={props.selectedRating === item.value ? "true" : undefined}
                        aria-pressed={props.selectedRating === item.value ? "true" : "false"}
                        onClick={() => props.onRate?.(item.value)}
                        class="st-review-rate-btn st-focus-ring"
                      >
                        <span class="st-review-rate-label">{item.label}</span>
                        <Show when={item.hint}>
                          <span class="st-review-rate-hint">{item.hint}</span>
                        </Show>
                        <Show when={item.shortcut}>
                          <kbd class="st-study-kbd">{item.shortcut}</kbd>
                        </Show>
                      </UiButton>
                    )}
                  </For>
                </div>
              </Show>
            </div>

            <Show when={props.actions !== undefined}>
              <div class="st-review-bar-actions">{props.actions}</div>
            </Show>
          </>
        }
      >
        <Show
          when={props.revealed}
          fallback={
            <div class="st-review-mobile-row">
              <Show when={props.onPrev !== undefined}>
                <UiButton
                  aria-label={props.prevLabel ?? "上一题"}
                  disabled={props.canPrev === false}
                  onClick={() => props.onPrev?.()}
                  class="st-review-mobile-icon-btn st-focus-ring"
                >
                  <ChevronLeftIcon />
                </UiButton>
              </Show>

              <UiButton
                onClick={() => props.onReveal?.()}
                class="st-review-mobile-reveal st-focus-ring"
              >
                {props.revealLabel ?? "查看解析"}
              </UiButton>

              <Show when={props.onNext !== undefined}>
                <UiButton
                  aria-label={props.nextLabel ?? "下一题"}
                  disabled={props.canNext === false}
                  onClick={() => props.onNext?.()}
                  class="st-review-mobile-icon-btn st-focus-ring"
                >
                  <ChevronRightIcon />
                </UiButton>
              </Show>

              <Show when={props.actions !== undefined}>
                <div class="st-review-bar-actions">{props.actions}</div>
              </Show>
            </div>
          }
        >
          <div class="st-review-mobile-ratings" role="group" aria-label="掌握度评分">
            <For each={props.ratings}>
              {(item) => (
                <UiButton
                  disabled={item.disabled}
                  data-tone={item.tone ?? "neutral"}
                  data-selected={props.selectedRating === item.value ? "true" : undefined}
                  aria-pressed={props.selectedRating === item.value ? "true" : "false"}
                  onClick={() => props.onRate?.(item.value)}
                  class="st-review-mobile-rate-btn st-focus-ring"
                >
                  <span class="st-review-rate-label">{item.label}</span>
                  <Show when={item.hint}>
                    <span class="st-review-rate-hint">{item.hint}</span>
                  </Show>
                </UiButton>
              )}
            </For>
          </div>
        </Show>
      </Show>
    </div>
  );
}
