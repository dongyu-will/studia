import type { JSX } from "@solidjs/web";

export type StudiaIconVariant = "hybrid" | "duotone" | "luminous";
export type StudiaIconMode = "duotone" | "luminous";
export type StudiaIconSize = "xs" | "sm" | "md" | "lg" | number;
export type StudiaIconCategory = "core" | "navigation" | "practice" | "study";
export type StudiaIconTone = "accent" | "orange" | "red" | "green" | "indigo" | "teal";

export type StudiaIconName =
  | "home"
  | "star"
  | "ai"
  | "bell"
  | "copy"
  | "knowledge"
  | "bank"
  | "review"
  | "list"
  | "settings"
  | "search"
  | "filter"
  | "thumbs-up"
  | "note"
  | "scratchpad"
  | "lightbulb"
  | "snap-scan"
  | "mic"
  | "calculus"
  | "probability"
  | "linear-algebra"
  | "study-history"
  | "target"
  | "flame";

export interface StudiaIconProps {
  /** Whether the icon represents an active / selected state. */
  active?: boolean;
  /** Visual mode: hybrid switches duotone -> luminous on active; duotone or luminous locks the mode. */
  variant?: StudiaIconVariant;
  /** Size preset (xs=14, sm=16, md=20, lg=24) or explicit pixel size. */
  size?: StudiaIconSize;
  /** Incrementing number or boolean toggle that triggers a one-shot micro-animation. */
  trigger?: number | boolean;
  /** Enables continuous ambient loading motion where supported (ai, review, study-history). */
  loading?: boolean;
  /** Set false to suppress one-shot trigger and state-change animations. */
  animated?: boolean;
  /** Accessible label. Omit for decorative icons (sets aria-hidden="true"). */
  label?: string;
  class?: JSX.SVGAttributes<SVGSVGElement>["class"];
  style?: JSX.CSSProperties;
}

export interface StudiaIconMeta {
  name: StudiaIconName;
  category: StudiaIconCategory;
  tone: StudiaIconTone;
  supportsLoading?: boolean;
  component: (props: StudiaIconProps) => JSX.Element;
}
