import type { JSX } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";

export type SkeletonVariant = "text" | "circular" | "rectangular" | "rounded";

export interface SkeletonProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "style"> {
  variant?: SkeletonVariant;
  lines?: number;
  width?: string | number;
  height?: string | number;
  animated?: boolean;
  class?: string;
  style?: JSX.CSSProperties | string;
}

function toCssLength(value: string | number | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

export function Skeleton(props: SkeletonProps) {
  const rest = omit(props, "variant", "lines", "width", "height", "animated", "class", "style");

  const variant = () => props.variant ?? "rounded";
  const lineCount = () => Math.max(1, Math.floor(props.lines ?? 1));
  const isMultiLineText = () => variant() === "text" && lineCount() > 1;
  const lineIndices = createMemo(() => Array.from({ length: lineCount() }, (_, i) => i));

  const resolvedStyle = createMemo<JSX.CSSProperties | string | undefined>(() => {
    const w = toCssLength(props.width);
    const h = toCssLength(props.height);
    if (!w && !h) return props.style;
    if (typeof props.style === "string") {
      const parts = [props.style];
      if (w) parts.push(`width:${w}`);
      if (h) parts.push(`height:${h}`);
      return parts.join(";");
    }
    return {
      ...props.style,
      ...(w ? { width: w } : {}),
      ...(h ? { height: h } : {}),
    };
  });

  return (
    <Show
      when={isMultiLineText()}
      fallback={
        <div
          {...rest}
          aria-hidden="true"
          data-variant={variant()}
          data-animated={props.animated !== false ? "true" : "false"}
          class={props.class ? `st-skeleton ${props.class}` : "st-skeleton"}
          style={resolvedStyle()}
        />
      }
    >
      <div
        {...rest}
        aria-hidden="true"
        class={props.class ? `st-skeleton-lines ${props.class}` : "st-skeleton-lines"}
        style={resolvedStyle()}
      >
        <For each={lineIndices()}>
          {(idx) => (
            <div
              data-variant="text"
              data-last-line={idx === lineCount() - 1 ? "true" : undefined}
              data-animated={props.animated !== false ? "true" : "false"}
              class="st-skeleton"
            />
          )}
        </For>
      </div>
    </Show>
  );
}
