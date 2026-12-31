import { Dynamic } from "@solidjs/web";
import { omit } from "solid-js";
import {
  CompressIcon,
  EditIcon,
  MergeIcon,
  ParagraphFormatIcon,
  RefreshIcon,
  SendIcon,
  ShareIcon,
  SidebarIcon,
  TrashIcon,
  UploadIcon,
} from "./actions";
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
  PomodoroIcon,
  HeatmapIcon,
  ProgressIcon,
  FlameIcon,
  LinearAlgebraIcon,
  ProbabilityIcon,
  StudyHistoryIcon,
  TargetIcon,
  TranslateIcon,
  VocabIcon,
} from "./study";
import type { StudiaIconMeta, StudiaIconName, StudiaIconProps } from "./types";
import {
  CalculatorIcon,
  ContrastIcon,
  DatabaseIcon,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
  LayersIcon,
  LockIcon,
  MapPinIcon,
  MoonIcon,
  PaletteIcon,
  ShieldIcon,
  ShuffleIcon,
  SlidersIcon,
  SunIcon,
} from "./utility";
import {
  AnnotateIcon,
  ExamPaperIcon,
  FormulaIcon,
  RemoveFromListIcon,
  ReviewMarkIcon,
  MistakesIcon,
  SplitViewIcon,
  StackViewIcon,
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
import {
  CheckCircleIcon,
  CheckDoubleIcon,
  InfoIcon,
  PauseIcon,
  PlayCircleIcon,
  PlayIcon,
  RotateCcwIcon,
  RotateCwIcon,
  StopIcon,
  VolumeIcon,
  VolumeOffIcon,
  WarningCircleIcon,
  WarningIcon,
} from "./status";
import {
  CropIcon,
  EraserIcon,
  HandIcon,
  LassoIcon,
  PenIcon,
  ScissorsIcon,
  StampIcon,
} from "./canvas";
import {
  AwardIcon,
  BrainIcon,
  ChatIcon,
  CoinsIcon,
  CrownIcon,
  CubeIcon,
  DiamondIcon,
  FileImageIcon,
  FileTextIcon,
  FlagIcon,
  FolderIcon,
  ImageIcon,
  LevelUpIcon,
  MailIcon,
  MajorLookupIcon,
  MentorIcon,
  PhoneIcon,
  ResumeIcon,
  SignOutIcon,
  SparkleIcon,
  TocIcon,
  UniversityIcon,
  UserCircleIcon,
  UserIcon,
  WingsShieldIcon,
} from "./content";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CollapseIcon,
  ExpandIcon,
  ExternalLinkIcon,
  GripVerticalIcon,
  LinkIcon,
  MenuIcon,
  MinusIcon,
  MoreVerticalIcon,
  PlusIcon,
  RedoIcon,
  UndoIcon,
} from "./ui";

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
  { name: "progress", category: "study", tone: "teal", component: ProgressIcon },
  { name: "heatmap", category: "study", tone: "green", component: HeatmapIcon },
  { name: "pomodoro", category: "study", tone: "red", component: PomodoroIcon },
  { name: "vocab", category: "study", tone: "teal", component: VocabIcon },
  { name: "translate", category: "study", tone: "accent", component: TranslateIcon },

  // Practice Workflow & Study Modes
  { name: "formula", category: "workflow", tone: "indigo", component: FormulaIcon },
  { name: "mistakes", category: "workflow", tone: "red", component: MistakesIcon },
  { name: "review-mark", category: "workflow", tone: "indigo", component: ReviewMarkIcon },
  { name: "remove-from-list", category: "workflow", tone: "red", component: RemoveFromListIcon },
  { name: "exam-paper", category: "workflow", tone: "accent", component: ExamPaperIcon },
  { name: "split-view", category: "workflow", tone: "teal", component: SplitViewIcon },
  { name: "stack-view", category: "workflow", tone: "teal", component: StackViewIcon },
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
  {
    name: "paragraph-format",
    category: "actions",
    tone: "accent",
    component: ParagraphFormatIcon,
  },
  { name: "send", category: "actions", tone: "accent", component: SendIcon },
  { name: "merge", category: "actions", tone: "teal", component: MergeIcon },
  { name: "compress", category: "actions", tone: "indigo", component: CompressIcon },

  // Utility & Material Controls
  { name: "download", category: "utility", tone: "accent", component: DownloadIcon },
  { name: "shuffle", category: "utility", tone: "indigo", component: ShuffleIcon },
  { name: "eye", category: "utility", tone: "teal", component: EyeIcon },
  { name: "eye-off", category: "utility", tone: "teal", component: EyeOffIcon },
  { name: "lock", category: "utility", tone: "orange", component: LockIcon },
  { name: "sliders", category: "utility", tone: "accent", component: SlidersIcon },
  { name: "layers", category: "utility", tone: "teal", component: LayersIcon },
  { name: "shield", category: "utility", tone: "indigo", component: ShieldIcon },
  { name: "database", category: "utility", tone: "teal", component: DatabaseIcon },
  { name: "sun", category: "utility", tone: "orange", component: SunIcon },
  { name: "moon", category: "utility", tone: "indigo", component: MoonIcon },
  { name: "calculator", category: "utility", tone: "accent", component: CalculatorIcon },
  { name: "map-pin", category: "utility", tone: "accent", component: MapPinIcon },
  { name: "palette", category: "utility", tone: "accent", component: PaletteIcon },
  { name: "contrast", category: "utility", tone: "accent", component: ContrastIcon },

  // Status & Media Playback
  { name: "info", category: "status", tone: "accent", component: InfoIcon },
  { name: "warning", category: "status", tone: "orange", component: WarningIcon },
  { name: "warning-circle", category: "status", tone: "red", component: WarningCircleIcon },
  { name: "check-circle", category: "status", tone: "green", component: CheckCircleIcon },
  { name: "play", category: "status", tone: "accent", component: PlayIcon },
  { name: "pause", category: "status", tone: "accent", component: PauseIcon },
  { name: "stop", category: "status", tone: "red", component: StopIcon },
  { name: "play-circle", category: "status", tone: "accent", component: PlayCircleIcon },
  { name: "rotate-ccw", category: "status", tone: "accent", component: RotateCcwIcon },
  { name: "rotate-cw", category: "status", tone: "accent", component: RotateCwIcon },
  { name: "check-double", category: "status", tone: "green", component: CheckDoubleIcon },
  { name: "volume", category: "status", tone: "accent", component: VolumeIcon },
  { name: "volume-off", category: "status", tone: "red", component: VolumeOffIcon },

  // Scratchpad & Canvas Tools
  { name: "pen", category: "canvas", tone: "accent", component: PenIcon },
  { name: "hand", category: "canvas", tone: "teal", component: HandIcon },
  { name: "eraser", category: "canvas", tone: "orange", component: EraserIcon },
  { name: "lasso", category: "canvas", tone: "indigo", component: LassoIcon },
  { name: "crop", category: "canvas", tone: "accent", component: CropIcon },
  { name: "scissors", category: "canvas", tone: "accent", component: ScissorsIcon },
  { name: "stamp", category: "canvas", tone: "orange", component: StampIcon },

  // Account, Content & List Badges
  { name: "user", category: "content", tone: "accent", component: UserIcon },
  { name: "user-circle", category: "content", tone: "accent", component: UserCircleIcon },
  { name: "sign-out", category: "content", tone: "red", component: SignOutIcon },
  { name: "chat", category: "content", tone: "accent", component: ChatIcon },
  { name: "image", category: "content", tone: "teal", component: ImageIcon },
  { name: "file-image", category: "content", tone: "teal", component: FileImageIcon },
  { name: "file-text", category: "content", tone: "indigo", component: FileTextIcon },
  { name: "folder", category: "content", tone: "orange", component: FolderIcon },
  { name: "toc", category: "content", tone: "indigo", component: TocIcon },
  { name: "brain", category: "content", tone: "indigo", component: BrainIcon },
  { name: "sparkle", category: "content", tone: "orange", component: SparkleIcon },
  { name: "flag", category: "content", tone: "red", component: FlagIcon },
  { name: "diamond", category: "content", tone: "accent", component: DiamondIcon },
  { name: "cube", category: "content", tone: "indigo", component: CubeIcon },
  { name: "crown", category: "content", tone: "orange", component: CrownIcon },
  { name: "coins", category: "content", tone: "orange", component: CoinsIcon },
  { name: "level-up", category: "content", tone: "indigo", component: LevelUpIcon },
  { name: "wings-shield", category: "content", tone: "accent", component: WingsShieldIcon },
  { name: "university", category: "content", tone: "accent", component: UniversityIcon },
  { name: "major-lookup", category: "content", tone: "accent", component: MajorLookupIcon },
  { name: "mentor", category: "content", tone: "accent", component: MentorIcon },
  { name: "resume", category: "content", tone: "accent", component: ResumeIcon },
  { name: "mail", category: "content", tone: "accent", component: MailIcon },
  { name: "phone", category: "content", tone: "accent", component: PhoneIcon },
  { name: "award", category: "content", tone: "orange", component: AwardIcon },

  // UI Navigation & Chrome Symbols
  { name: "chevron-left", category: "ui", tone: "accent", component: ChevronLeftIcon },
  { name: "chevron-right", category: "ui", tone: "accent", component: ChevronRightIcon },
  { name: "chevron-down", category: "ui", tone: "accent", component: ChevronDownIcon },
  { name: "arrow-left", category: "ui", tone: "accent", component: ArrowLeftIcon },
  { name: "arrow-up", category: "ui", tone: "accent", component: ArrowUpIcon },
  { name: "arrow-down", category: "ui", tone: "accent", component: ArrowDownIcon },
  { name: "external-link", category: "ui", tone: "accent", component: ExternalLinkIcon },
  { name: "expand", category: "ui", tone: "teal", component: ExpandIcon },
  { name: "collapse", category: "ui", tone: "teal", component: CollapseIcon },
  { name: "undo", category: "ui", tone: "accent", component: UndoIcon },
  { name: "redo", category: "ui", tone: "accent", component: RedoIcon },
  { name: "close", category: "ui", tone: "red", component: CloseIcon },
  { name: "plus", category: "ui", tone: "accent", component: PlusIcon },
  { name: "minus", category: "ui", tone: "accent", component: MinusIcon },
  { name: "check", category: "ui", tone: "green", component: CheckIcon },
  { name: "more-vertical", category: "ui", tone: "accent", component: MoreVerticalIcon },
  { name: "grip-vertical", category: "ui", tone: "accent", component: GripVerticalIcon },
  { name: "link", category: "ui", tone: "teal", component: LinkIcon },
  { name: "menu", category: "ui", tone: "accent", component: MenuIcon },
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
