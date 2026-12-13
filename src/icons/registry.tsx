import { Dynamic } from "@solidjs/web";
import { omit } from "solid-js";
import { AiIcon, BellIcon, CopyIcon, HomeIcon, KnowledgeIcon, StarIcon } from "./core";
import { BankIcon, FilterIcon, ListIcon, ReviewIcon, SearchIcon, SettingsIcon } from "./navigation";
import {
  LightbulbIcon,
  MicIcon,
  NoteIcon,
  ScratchpadIcon,
  SnapScanIcon,
  ThumbsUpIcon,
} from "./practice";
import {
  CalculusIcon,
  FlameIcon,
  LinearAlgebraIcon,
  ProbabilityIcon,
  StudyHistoryIcon,
  TargetIcon,
} from "./study";
import type { StudiaIconMeta, StudiaIconName, StudiaIconProps } from "./types";

export const STUDIA_ICONS: readonly StudiaIconMeta[] = [
  // Core & Knowledge
  { name: "home", category: "core", tone: "accent", component: HomeIcon },
  { name: "star", category: "core", tone: "orange", component: StarIcon },
  { name: "ai", category: "core", tone: "accent", supportsLoading: true, component: AiIcon },
  { name: "bell", category: "core", tone: "red", component: BellIcon },
  { name: "copy", category: "core", tone: "green", component: CopyIcon },
  { name: "knowledge", category: "core", tone: "accent", component: KnowledgeIcon },

  // Navigation & Organization
  { name: "bank", category: "navigation", tone: "accent", component: BankIcon },
  {
    name: "review",
    category: "navigation",
    tone: "accent",
    supportsLoading: true,
    component: ReviewIcon,
  },
  { name: "list", category: "navigation", tone: "indigo", component: ListIcon },
  { name: "settings", category: "navigation", tone: "accent", component: SettingsIcon },
  { name: "search", category: "navigation", tone: "accent", component: SearchIcon },
  { name: "filter", category: "navigation", tone: "accent", component: FilterIcon },

  // Practice & Capture
  { name: "thumbs-up", category: "practice", tone: "accent", component: ThumbsUpIcon },
  { name: "note", category: "practice", tone: "accent", component: NoteIcon },
  { name: "scratchpad", category: "practice", tone: "accent", component: ScratchpadIcon },
  { name: "lightbulb", category: "practice", tone: "orange", component: LightbulbIcon },
  { name: "snap-scan", category: "practice", tone: "accent", component: SnapScanIcon },
  { name: "mic", category: "practice", tone: "red", component: MicIcon },

  // Math Syllabus & Signals
  { name: "calculus", category: "study", tone: "indigo", component: CalculusIcon },
  { name: "probability", category: "study", tone: "teal", component: ProbabilityIcon },
  { name: "linear-algebra", category: "study", tone: "accent", component: LinearAlgebraIcon },
  {
    name: "study-history",
    category: "study",
    tone: "green",
    supportsLoading: true,
    component: StudyHistoryIcon,
  },
  { name: "target", category: "study", tone: "accent", component: TargetIcon },
  { name: "flame", category: "study", tone: "orange", component: FlameIcon },
];

const ICON_MAP: Record<StudiaIconName, StudiaIconMeta["component"]> = Object.fromEntries(
  STUDIA_ICONS.map((entry) => [entry.name, entry.component]),
) as Record<StudiaIconName, StudiaIconMeta["component"]>;

export interface StudiaIconDynamicProps extends StudiaIconProps {
  name: StudiaIconName;
}

/** Dynamic icon dispatcher by canonical StudiaIconName. Prefer named imports for optimal tree-shaking. */
export function StudiaIcon(props: StudiaIconDynamicProps) {
  const rest = omit(props, "name");
  return <Dynamic component={ICON_MAP[props.name]} {...rest} />;
}
