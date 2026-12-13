import { Dynamic } from "@solidjs/web";
import { omit } from "solid-js";
import { EditIcon, RefreshIcon, ShareIcon, SidebarIcon, TrashIcon, UploadIcon } from "./actions";
import { AiIcon, BellIcon, CopyIcon, HomeIcon, KnowledgeIcon, StarIcon } from "./core";
import {
  AiHistoryIcon,
  CalendarIcon,
  DiagnosticsIcon,
  QuestionGraphIcon,
  SolutionCompareIcon,
  TimerIcon,
} from "./insights";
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
import { DownloadIcon, EyeIcon, LayersIcon, LockIcon, ShuffleIcon, SlidersIcon } from "./utility";
import {
  AnnotateIcon,
  ExamPaperIcon,
  FormulaIcon,
  MistakesIcon,
  SplitViewIcon,
  SuspendIcon,
} from "./workflow";
import {
  CommunityIcon,
  ImportCodeIcon,
  LayoutGridIcon,
  PinIcon,
  PrintIcon,
  ShortcutIcon,
} from "./workspace";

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

  // Practice Workflow & Study Modes
  { name: "formula", category: "workflow", tone: "indigo", component: FormulaIcon },
  { name: "mistakes", category: "workflow", tone: "red", component: MistakesIcon },
  { name: "exam-paper", category: "workflow", tone: "accent", component: ExamPaperIcon },
  { name: "split-view", category: "workflow", tone: "teal", component: SplitViewIcon },
  { name: "annotate", category: "workflow", tone: "orange", component: AnnotateIcon },
  { name: "suspend", category: "workflow", tone: "red", component: SuspendIcon },

  // Question Lists, Community & Workspace
  { name: "community", category: "workspace", tone: "teal", component: CommunityIcon },
  { name: "import-code", category: "workspace", tone: "indigo", component: ImportCodeIcon },
  { name: "print", category: "workspace", tone: "accent", component: PrintIcon },
  { name: "pin", category: "workspace", tone: "orange", component: PinIcon },
  { name: "layout-grid", category: "workspace", tone: "indigo", component: LayoutGridIcon },
  { name: "shortcut", category: "workspace", tone: "accent", component: ShortcutIcon },

  // Diagnostics & Deep Solutions
  { name: "diagnostics", category: "insights", tone: "green", component: DiagnosticsIcon },
  { name: "question-graph", category: "insights", tone: "teal", component: QuestionGraphIcon },
  {
    name: "solution-compare",
    category: "insights",
    tone: "accent",
    component: SolutionCompareIcon,
  },
  { name: "ai-history", category: "insights", tone: "indigo", component: AiHistoryIcon },
  { name: "calendar", category: "insights", tone: "red", component: CalendarIcon },
  {
    name: "timer",
    category: "insights",
    tone: "orange",
    supportsLoading: true,
    component: TimerIcon,
  },

  // Actions & Controls
  { name: "edit", category: "actions", tone: "accent", component: EditIcon },
  { name: "trash", category: "actions", tone: "red", component: TrashIcon },
  {
    name: "refresh",
    category: "actions",
    tone: "accent",
    supportsLoading: true,
    component: RefreshIcon,
  },
  { name: "share", category: "actions", tone: "teal", component: ShareIcon },
  { name: "upload", category: "actions", tone: "accent", component: UploadIcon },
  { name: "sidebar", category: "actions", tone: "indigo", component: SidebarIcon },

  // Utility & Material Controls
  { name: "download", category: "utility", tone: "accent", component: DownloadIcon },
  { name: "shuffle", category: "utility", tone: "indigo", component: ShuffleIcon },
  { name: "eye", category: "utility", tone: "teal", component: EyeIcon },
  { name: "lock", category: "utility", tone: "orange", component: LockIcon },
  { name: "sliders", category: "utility", tone: "accent", component: SlidersIcon },
  { name: "layers", category: "utility", tone: "teal", component: LayersIcon },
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
