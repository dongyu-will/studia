import type { JSX } from "@solidjs/web";

export type StudiaIconVariant = "hybrid" | "duotone" | "luminous";
export type StudiaIconMode = "duotone" | "luminous";
export type StudiaIconSize = "xs" | "sm" | "md" | "lg" | number;
export type StudiaIconCategory =
  | "core"
  | "navigation"
  | "practice"
  | "study"
  | "workflow"
  | "workspace"
  | "insights"
  | "actions"
  | "utility"
  | "status"
  | "canvas"
  | "content"
  | "ui";
export type StudiaIconTone = "accent" | "orange" | "red" | "green" | "indigo" | "teal";

export const STUDIA_ICON_NAMES = [
  "home",
  "star",
  "ai",
  "bell",
  "copy",
  "knowledge",
  "bank",
  "review",
  "list",
  "settings",
  "search",
  "filter",
  "thumbs-up",
  "note",
  "scratchpad",
  "lightbulb",
  "snap-scan",
  "mic",
  "calculus",
  "probability",
  "linear-algebra",
  "study-history",
  "target",
  "flame",
  "progress",
  "heatmap",
  "pomodoro",
  "vocab",
  "translate",
  "formula",
  "mistakes",
  "review-mark",
  "remove-from-list",
  "exam-paper",
  "split-view",
  "stack-view",
  "annotate",
  "suspend",
  "community",
  "import-code",
  "print",
  "pin",
  "layout-grid",
  "shortcut",
  "diagnostics",
  "question-graph",
  "solution-compare",
  "ai-history",
  "calendar",
  "timer",
  "edit",
  "trash",
  "refresh",
  "share",
  "upload",
  "sidebar",
  "paragraph-format",
  "send",
  "merge",
  "compress",
  "download",
  "shuffle",
  "eye",
  "eye-off",
  "lock",
  "sliders",
  "layers",
  "shield",
  "database",
  "sun",
  "moon",
  "calculator",
  "map-pin",
  "palette",
  "contrast",
  "info",
  "warning",
  "warning-circle",
  "check-circle",
  "play",
  "pause",
  "stop",
  "play-circle",
  "rotate-ccw",
  "rotate-cw",
  "check-double",
  "volume",
  "volume-off",
  "pen",
  "hand",
  "eraser",
  "lasso",
  "crop",
  "scissors",
  "stamp",
  "user",
  "user-circle",
  "sign-out",
  "chat",
  "image",
  "file-image",
  "file-text",
  "folder",
  "toc",
  "brain",
  "sparkle",
  "flag",
  "diamond",
  "cube",
  "crown",
  "coins",
  "level-up",
  "wings-shield",
  "university",
  "major-lookup",
  "mentor",
  "resume",
  "mail",
  "phone",
  "award",
  "chevron-left",
  "chevron-right",
  "chevron-down",
  "arrow-left",
  "arrow-up",
  "arrow-down",
  "external-link",
  "expand",
  "collapse",
  "undo",
  "redo",
  "close",
  "plus",
  "minus",
  "check",
  "more-vertical",
  "grip-vertical",
  "link",
  "menu",
] as const;

export type StudiaIconName = (typeof STUDIA_ICON_NAMES)[number];
export const STUDIA_ICON_COUNT = STUDIA_ICON_NAMES.length;

export interface StudiaIconProps {
  /** Whether the icon represents an active / selected state. */
  active?: boolean;
  /** Visual mode: hybrid switches duotone -> luminous on active; duotone or luminous locks the mode. */
  variant?: StudiaIconVariant;
  /** Size preset (xs=14, sm=16, md=20, lg=24) or explicit pixel size. */
  size?: StudiaIconSize;
  /** Incrementing number or boolean toggle that triggers a one-shot micro-animation. */
  trigger?: number | boolean;
  /** Enables continuous ambient loading motion where supported (ai, review, study-history, refresh, timer). */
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
