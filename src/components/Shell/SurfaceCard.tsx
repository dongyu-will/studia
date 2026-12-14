import type { JSX } from "@solidjs/web";

export type SurfaceCardPadding = "none" | "sm" | "md" | "lg";
export type SurfaceCardRadius = "xl" | "2xl" | "mobile";

const PADDING_CLASS: Record<SurfaceCardPadding, string> = {
  none: "",
  sm: "p-3.5",
  md: "p-5",
  lg: "p-6",
};

const RADIUS_CLASS: Record<SurfaceCardRadius, string> = {
  xl: "rounded-xl",
  "2xl": "rounded-2xl",
  mobile: "rounded-[20px]",
};

export interface SurfaceCardProps {
  padded?: SurfaceCardPadding;
  radius?: SurfaceCardRadius;
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
  style?: JSX.HTMLAttributes<HTMLElement>["style"];
  children: JSX.Element;
}

/** Standard opaque elevated card container backed by `--st-surface`. */
export function SurfaceCard(props: SurfaceCardProps) {
  return (
    <section
      style={props.style}
      class={[
        "st-surface bg-st-surface",
        RADIUS_CLASS[props.radius ?? "2xl"],
        PADDING_CLASS[props.padded ?? "md"],
        props.class,
      ]}
    >
      {props.children}
    </section>
  );
}
