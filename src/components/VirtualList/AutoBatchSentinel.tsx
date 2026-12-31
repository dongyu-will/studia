import { createEffect, createSignal, Show } from "solid-js";

export interface AutoBatchOptions {
  initial: number;
  step: number;
  resetKey?: () => unknown;
}

export interface AutoBatchController {
  visibleCount: () => number;
  hasMore: () => boolean;
  loadMore: () => void;
  reset: () => void;
}

/** Reactive incremental batching state paired with `<AutoBatchSentinel />`. */
export function createAutoBatch(
  total: () => number,
  options: AutoBatchOptions,
): AutoBatchController {
  const [limit, setLimit] = createSignal(options.initial);

  if (options.resetKey) {
    createEffect(options.resetKey, () => {
      setLimit(options.initial);
    });
  }

  const visibleCount = () => Math.min(limit(), total());
  const hasMore = () => visibleCount() < total();
  const loadMore = () => {
    setLimit((n) => Math.min(total(), n + options.step));
  };
  const reset = () => {
    setLimit(options.initial);
  };

  return { visibleCount, hasMore, loadMore, reset };
}

export interface AutoBatchSentinelProps {
  hasMore: boolean;
  onLoadMore: () => void;
  class?: string;
  rootMargin?: string;
}

/** Invisible IntersectionObserver sentinel that triggers incremental list batch loading. */
export function AutoBatchSentinel(props: AutoBatchSentinelProps) {
  const [el, setEl] = createSignal<HTMLDivElement | undefined>(undefined, {
    ownedWrite: true,
  });

  createEffect(
    () => ({ node: el(), more: props.hasMore }),
    ({ node, more }) => {
      if (!node || !more || typeof IntersectionObserver === "undefined") return;
      let rafId = 0;
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          props.onLoadMore();
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            observer.unobserve(node);
            observer.observe(node);
          });
        },
        { rootMargin: props.rootMargin ?? "600px 0px" },
      );
      observer.observe(node);
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
        observer.disconnect();
      };
    },
  );

  return (
    <Show when={props.hasMore}>
      <div
        ref={setEl}
        aria-hidden="true"
        class={props.class ? `h-px w-full ${props.class}` : "h-px w-full"}
      />
    </Show>
  );
}
