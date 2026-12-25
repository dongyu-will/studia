import { Button as UiButton } from "@ui-sdk/solid/button";
import type { JSX } from "@solidjs/web";
import { createMemo, For, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { liquidGlass } from "../optics";
import { useStudia } from "../provider";
import type { ReviewRatingOption } from "./state";

function ChevronLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      class="st-review-arrow"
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
      class="st-review-arrow"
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
  ratingsLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  suggestedRating?: T | null;
  blind?: boolean;
  completed?: boolean;
  completedLabel?: JSX.Element;
  completedActionLabel?: JSX.Element;
  onCompletedAction?: () => void;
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
  const isRatingSelected = (value: T) => !props.blind && props.selectedRating === value;
  const isRatingSuggested = (value: T) =>
    !isRatingSelected(value) && props.suggestedRating === value;

  const glassRef = liquidGlass({
    get enabled() {
      return isFloating() && !isMobile() && props.optics !== false;
    },
    bezelWidth: 16,
    strength: 1.05,
    blur: 1.6,
    dispersion: 0.08,
    radius: 14,
  });

  function MobileCompleted() {
    const completedRef = liquidGlass({
      get enabled() {
        return isFloating() && props.optics !== false;
      },
      bezelWidth: 16,
      strength: 1.06,
      blur: 4.5,
      dispersion: 0.09,
      saturation: 1.22,
    });
    return (
      <div
        ref={completedRef}
        class={[
          "st-review-completed st-review-mobile-completed",
          isFloating() ? "st-glass" : "st-surface",
        ]}
      >
        <span
          class="st-review-completed-label"
          lang={props.completedLabel === undefined ? "zh-CN" : undefined}
        >
          {props.completedLabel ?? "已完成本次练习"}
        </span>
        <Show when={props.completedActionLabel !== undefined}>
          <Button
            variant="primary"
            size="sm"
            shape="capsule"
            onClick={() => props.onCompletedAction?.()}
          >
            {props.completedActionLabel}
          </Button>
        </Show>
      </div>
    );
  }

  function MobileRatings() {
    const ratingRef = liquidGlass({
      get enabled() {
        return isFloating() && props.optics !== false;
      },
      bezelWidth: 16,
      strength: 1.06,
      blur: 4.5,
      dispersion: 0.09,
      saturation: 1.22,
    });
    return (
      <div
        ref={ratingRef}
        class={["st-review-mobile-ratings", isFloating() ? "st-glass" : "st-surface"]}
        role="group"
        aria-label={props.ratingsLabel ?? "掌握度评分"}
        lang={props.ratingsLabel === undefined ? "zh-CN" : undefined}
      >
        <For each={props.ratings}>
          {(item) => (
            <UiButton
              disabled={item.disabled}
              data-tone={item.tone ?? "neutral"}
              data-selected={isRatingSelected(item.value) ? "true" : undefined}
              data-suggested={isRatingSuggested(item.value) ? "true" : undefined}
              aria-pressed={isRatingSelected(item.value) ? "true" : "false"}
              onClick={() => props.onRate?.(item.value)}
              class="st-review-mobile-rate-btn st-focus-ring"
            >
              <span class="st-review-rate-label" lang={item.lang}>
                {item.label}
              </span>
              <Show when={item.hint}>
                <span class="st-review-rate-hint">{item.hint}</span>
              </Show>
            </UiButton>
          )}
        </For>
      </div>
    );
  }

  return (
    <div
      ref={glassRef}
      role="toolbar"
      aria-label={props["aria-label"] ?? "学习操作栏"}
      lang={props["aria-label"] === undefined ? "zh-CN" : undefined}
      data-slot="review-bar"
      data-floating={isFloating() ? "true" : "false"}
      data-revealed={props.revealed ? "true" : "false"}
      data-completed={props.completed ? "true" : undefined}
      class={[
        "st-review-bar",
        !isMobile() && (isFloating() ? "st-glass" : "st-surface"),
        props.class,
      ]}
    >
      <Show
        when={isMobile()}
        fallback={
          <>
            <div class="st-review-bar-nav">
              <Show when={props.onPrev !== undefined}>
                <UiButton
                  aria-label={props.prevLabel ?? "上一题"}
                  lang={props.prevLabel === undefined ? "zh-CN" : undefined}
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
                  lang={props.nextLabel === undefined ? "zh-CN" : undefined}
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
                when={!props.completed}
                fallback={
                  <div class="st-review-completed">
                    <span
                      class="st-review-completed-label"
                      lang={props.completedLabel === undefined ? "zh-CN" : undefined}
                    >
                      {props.completedLabel ?? "已完成本次练习"}
                    </span>
                    <Show when={props.completedActionLabel !== undefined}>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => props.onCompletedAction?.()}
                      >
                        {props.completedActionLabel}
                      </Button>
                    </Show>
                  </div>
                }
              >
                <Show
                  when={props.revealed}
                  fallback={
                    <UiButton
                      onClick={() => props.onReveal?.()}
                      class="st-review-reveal-btn st-focus-ring"
                    >
                      <span lang={props.revealLabel === undefined ? "zh-CN" : undefined}>
                        {props.revealLabel ?? "查看解析"}
                      </span>
                      <Show when={props.revealShortcut}>
                        <kbd class="st-study-kbd st-study-kbd-on-accent">
                          {props.revealShortcut}
                        </kbd>
                      </Show>
                    </UiButton>
                  }
                >
                  <div
                    class="st-review-ratings"
                    role="group"
                    aria-label={props.ratingsLabel ?? "掌握度评分"}
                    lang={props.ratingsLabel === undefined ? "zh-CN" : undefined}
                  >
                    <For each={props.ratings}>
                      {(item) => (
                        <UiButton
                          disabled={item.disabled}
                          data-tone={item.tone ?? "neutral"}
                          data-selected={isRatingSelected(item.value) ? "true" : undefined}
                          data-suggested={isRatingSuggested(item.value) ? "true" : undefined}
                          aria-pressed={isRatingSelected(item.value) ? "true" : "false"}
                          onClick={() => props.onRate?.(item.value)}
                          class="st-review-rate-btn st-focus-ring"
                        >
                          <span class="st-review-rate-label" lang={item.lang}>
                            {item.label}
                          </span>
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
              </Show>
            </div>

            <Show when={props.actions !== undefined}>
              <div class="st-review-bar-actions">{props.actions}</div>
            </Show>
          </>
        }
      >
        <div class="st-review-mobile-row">
          <Show when={props.onPrev !== undefined}>
            <Button
              variant={isFloating() ? "glass" : "secondary"}
              iconOnly
              size="lg"
              shape="capsule"
              optics={props.optics}
              aria-label={props.prevLabel ?? "上一题"}
              lang={props.prevLabel === undefined ? "zh-CN" : undefined}
              disabled={props.canPrev === false}
              onClick={() => props.onPrev?.()}
            >
              <ChevronLeftIcon />
            </Button>
          </Show>
          <Show when={!props.completed} fallback={<MobileCompleted />}>
            <Show
              when={props.revealed}
              fallback={
                <Button
                  variant="primary"
                  shape="capsule"
                  lang={props.revealLabel === undefined ? "zh-CN" : undefined}
                  class="st-review-mobile-reveal"
                  onClick={() => props.onReveal?.()}
                >
                  {props.revealLabel ?? "查看解析"}
                </Button>
              }
            >
              <MobileRatings />
            </Show>
          </Show>
          <Show when={props.onNext !== undefined}>
            <Button
              variant={isFloating() ? "glass" : "secondary"}
              iconOnly
              size="lg"
              shape="capsule"
              optics={props.optics}
              aria-label={props.nextLabel ?? "下一题"}
              lang={props.nextLabel === undefined ? "zh-CN" : undefined}
              disabled={props.canNext === false}
              onClick={() => props.onNext?.()}
            >
              <ChevronRightIcon />
            </Button>
          </Show>
          <Show when={props.actions !== undefined}>
            <div class="st-review-bar-actions">{props.actions}</div>
          </Show>
        </div>
      </Show>
    </div>
  );
}
