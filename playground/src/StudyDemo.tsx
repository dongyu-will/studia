import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  List,
  ListItem,
  ListSection,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  NavigationBar,
  Progress,
  Separator,
  SegmentedOptions,
  Sheet,
  SheetBackdrop,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarItem,
  TabBar,
  TabBarAction,
  Textarea,
  useStudia,
  type TabBarItem,
} from "studia-ui";
import {
  DEFAULT_MASTERY_RATINGS,
  ExplanationContent,
  ExplanationPanel,
  ExplanationSection,
  ExplanationTrigger,
  OptionItem,
  OptionList,
  QuestionCard,
  QuestionCardActions,
  QuestionCardBody,
  QuestionCardHeader,
  QuestionCardMeta,
  QuestionCardStem,
  ReviewBar,
  resolveOptionShortcutIndex,
  toggleOptionSelection,
  type ReviewRatingOption,
} from "studia-ui/study";

import { t } from "./language";

type StudyQueueId = "today" | "all" | "bookmarked" | "mastered";
type MasteryRating = "again" | "fuzzy" | "mastered";
type MobileTabId = "home" | "review" | "bank" | "knowledge";
type MobileScreen = "home" | "practice";

interface StudyOption {
  value: string;
  label: string;
  text: string;
}

interface StudyQuestion {
  id: string;
  subject: string;
  topic: string;
  source: string;
  kind: "single" | "multiple" | "recall";
  stem: string;
  options: readonly StudyOption[];
  correctValues: readonly string[];
  solution: string;
  keyTakeaway: string;
  defaultNote: string;
  dueToday: boolean;
}

const SAMPLE_QUESTIONS: readonly StudyQuestion[] = [
  {
    id: "q-calc-ibp",
    get subject() {
      return t("Calculus", "微积分");
    },
    get topic() {
      return t("Integration by parts", "分部积分与定积分");
    },
    get source() {
      return t("Fundamentals · 01", "基础强化 · 01");
    },
    kind: "single",
    get stem() {
      return t("Evaluate the definite integral ∫₀¹ x · eˣ dx.", "计算定积分 ∫₀¹ x · eˣ dx 的值：");
    },
    options: [
      { value: "a", label: "A", text: "0" },
      { value: "b", label: "B", text: "1" },
      { value: "c", label: "C", text: "e - 1" },
      { value: "d", label: "D", text: "e" },
    ],
    correctValues: ["b"],
    get solution() {
      return t(
        "Let u = x and dv = eˣ dx. Then du = dx and v = eˣ. Integration by parts gives ∫₀¹ x·eˣ dx = [x·eˣ]₀¹ − ∫₀¹ eˣ dx = (1·e − 0) − (e − 1) = 1.",
        "令 u = x，dv = eˣ dx，则 du = dx，v = eˣ。由分部积分公式得 ∫₀¹ x·eˣ dx = [x·eˣ]₀¹ - ∫₀¹ eˣ dx = (1·e - 0) - (e - 1) = 1。",
      );
    },
    get keyTakeaway() {
      return t(
        "For a power of x times an exponential, use the power as u and the exponential as dv. Each step lowers the degree by one.",
        "幂函数乘指数函数优先把幂函数设为 u，指数函数放入 dv 一次降阶。",
      );
    },
    get defaultNote() {
      return t(
        "At x = 0, e⁰ = 1. Remember to distribute the minus sign in −(e − 1).",
        "注意下限 x = 0 时 e⁰ = 1，千万别把 - (e - 1) 的负号漏乘给 -1。",
      );
    },
    dueToday: true,
  },
  {
    id: "q-linalg-orth",
    get subject() {
      return t("Linear algebra", "线性代数");
    },
    get topic() {
      return t("Orthogonal and real symmetric matrices", "正交矩阵与实对称矩阵");
    },
    get source() {
      return t("Core concepts · 04", "概念辨析 · 04");
    },
    kind: "multiple",
    get stem() {
      return t(
        "Let A be a real n × n orthogonal matrix (AᵀA = I). Select all true statements.",
        "设 A 为 n 阶实正交矩阵（AᵀA = E），下列说法正确的有（多选）：",
      );
    },
    options: [
      {
        value: "a",
        label: "A",
        get text() {
          return t("det(A) = 1 or −1", "det(A) = 1 或 -1");
        },
      },
      {
        value: "b",
        label: "B",
        get text() {
          return t("All eigenvalues of A must be real.", "A 的特征值一定全为实数");
        },
      },
      {
        value: "c",
        label: "C",
        get text() {
          return t("A⁻¹ = Aᵀ and Aᵀ is also orthogonal.", "A⁻¹ = Aᵀ 且 Aᵀ 也是正交矩阵");
        },
      },
      {
        value: "d",
        label: "D",
        get text() {
          return t("For every x ∈ ℝⁿ, ‖Ax‖₂ = ‖x‖₂.", "对任意向量 x ∈ ℝⁿ，有 ‖Ax‖₂ = ‖x‖₂");
        },
      },
    ],
    correctValues: ["a", "c", "d"],
    get solution() {
      return t(
        "Taking determinants in AᵀA = I gives (det A)² = 1, so det(A) = ±1 (A). Orthogonal transformations preserve the Euclidean norm since ‖Ax‖₂² = xᵀAᵀAx = ‖x‖₂² (D). The inverse equals the transpose, which is also orthogonal (C). A plane rotation can have complex conjugate eigenvalues e^(±iθ), so B is false.",
        "由 AᵀA = E 两边取行列式得 (det A)² = 1，故 det(A) = ±1（A 正确）；正交变换保持欧氏范数 ‖Ax‖₂² = xᵀAᵀAx = ‖x‖₂²（D 正确）；逆矩阵即转置（C 正确）。平面旋转矩阵属于正交矩阵，但一般存在共轭复特征值 e^(±iθ)，故 B 错误。",
      );
    },
    get keyTakeaway() {
      return t(
        "Orthogonal matrices preserve norms and inner products and have determinant ±1. Their eigenvalues can be complex.",
        "正交矩阵保范数、保内积、行列式为 ±1，但不保证特征值全为实数（实对称矩阵才保证）。",
      );
    },
    get defaultNote() {
      return t(
        "Real symmetric matrices always have real eigenvalues. Orthogonal matrices can have complex ones.",
        "常见陷阱：把「实对称矩阵特征值为实数」记混到「正交矩阵」上。",
      );
    },
    dueToday: true,
  },
  {
    id: "q-prob-bayes",
    get subject() {
      return t("Probability", "概率统计");
    },
    get topic() {
      return t("Total probability and Bayes’ theorem", "全概率与贝叶斯回忆");
    },
    get source() {
      return t("Free response · 07", "主观精解 · 07");
    },
    kind: "recall",
    get stem() {
      return t(
        "Without looking at the formula, explain what the numerator and denominator of P(Bᵢ | A) represent in Bayes’ theorem. When would you use it?",
        "不看公式，口述贝叶斯公式 P(Bᵢ | A) 的分子与分母各自代表什么概率含义，并说明何种场景适用。",
      );
    },
    options: [],
    correctValues: [],
    get solution() {
      return t(
        "The numerator P(Bᵢ)P(A | Bᵢ) is the joint probability of Bᵢ and A. The denominator ∑ P(Bⱼ)P(A | Bⱼ) is the total probability P(A) across all mutually exclusive and exhaustive causes. Use it to update the probability of each cause after observing A.",
        "分子 P(Bᵢ)P(A | Bᵢ) 表示「原因 Bᵢ 发生且导致结果 A」的联合概率；分母 ∑ P(Bⱼ)P(A | Bⱼ) 是所有互斥原因引发结果 A 的全概率 P(A)。用于「已知结果反推各原因后验概率」。",
      );
    },
    get keyTakeaway() {
      return t(
        "Prior P(Bᵢ) × likelihood P(A|Bᵢ) ÷ evidence P(A) = posterior P(Bᵢ|A).",
        "先验 P(Bᵢ) × 似然 P(A|Bᵢ) ÷ 证据 P(A) = 后验 P(Bᵢ|A)。",
      );
    },
    get defaultNote() {
      return t(
        "Draw a tree. Follow the branches forward for total probability and backward for Bayes’ theorem.",
        "先画树状图区分「由因推果（全概率）」和「执果索因（贝叶斯）」。",
      );
    },
    dueToday: true,
  },
  {
    id: "q-cs-amortized",
    get subject() {
      return t("Data structures", "数据结构");
    },
    get topic() {
      return t("Amortized analysis of dynamic arrays", "动态数组均摊分析");
    },
    get source() {
      return t("Algorithms · 11", "算法基础 · 11");
    },
    kind: "single",
    get stem() {
      return t(
        "A dynamic array doubles its capacity when full. What is the amortized time per push over n consecutive pushes?",
        "向容量按 2 倍扩容的动态数组连续执行 n 次末尾插入（push），单次插入的均摊时间复杂度为：",
      );
    },
    options: [
      { value: "a", label: "A", text: "O(1)" },
      { value: "b", label: "B", text: "O(log n)" },
      { value: "c", label: "C", text: "O(n)" },
      { value: "d", label: "D", text: "O(n log n)" },
    ],
    correctValues: ["a"],
    get solution() {
      return t(
        "Resizing at capacities 1, 2, 4, …, 2ᵏ copies 1 + 2 + 4 + … + 2ᵏ < 2n elements in total. Including n pushes, the average cost is at most three constant-time operations per push, or O(1).",
        "设在容量 1, 2, 4, …, 2ᵏ 处发生扩容，复制总代价为 1 + 2 + 4 + … + 2ᵏ < 2n。将总代价均摊到 n 次插入上，每次均摊代价不超过 3 个常数操作，即 O(1)。",
      );
    },
    get keyTakeaway() {
      return t(
        "Growing by a fixed factor such as 2 gives amortized O(1) pushes. Adding a fixed number of slots each time gives amortized O(n).",
        "按固定比例（如 2×）扩容才能保证均摊 O(1)；若每次固定增加常数空间，均摊会退化为 O(n)。",
      );
    },
    defaultNote: "",
    dueToday: false,
  },
];

const FORMULA_CARDS = [
  {
    get title() {
      return t("Integration by parts", "分部积分公式");
    },
    formula: "∫ u dv = u·v - ∫ v du",
    get hint() {
      return t(
        "ILATE orders inverse trig, logarithmic, algebraic, trig and exponential functions. Use the later one for dv.",
        "反对幂指三：排在后面的优先凑进 dv",
      );
    },
  },
  {
    get title() {
      return t("Equivalent conditions for orthogonality", "正交矩阵等价条件");
    },
    formula: "AᵀA = E  ⟺  A⁻¹ = Aᵀ  ⟺  ‖Ax‖₂ = ‖x‖₂",
    get hint() {
      return t("The columns are mutually orthogonal unit vectors.", "列向量组两两正交且为单位向量");
    },
  },
  {
    get title() {
      return t("Bayes’ theorem", "贝叶斯后验公式");
    },
    formula: "P(Bᵢ | A) = P(Bᵢ)P(A | Bᵢ) / ∑ⱼ P(Bⱼ)P(A | Bⱼ)",
    get hint() {
      return t(
        "Infer the probability of each cause from the observed outcome.",
        "已知结果发生，反推原因分布",
      );
    },
  },
];

const MOBILE_TABS: readonly TabBarItem<MobileTabId>[] = [
  {
    value: "home",
    get label() {
      return t("Home", "首页");
    },
    icon: <HomeIcon />,
  },
  {
    value: "review",
    get label() {
      return t("Review", "复习");
    },
    icon: <ReviewIcon />,
  },
  {
    value: "bank",
    get label() {
      return t("Bank", "题库");
    },
    icon: <BankIcon />,
  },
  {
    value: "knowledge",
    get label() {
      return t("Library", "知识");
    },
    icon: <BookIcon />,
  },
];

const RATING_WITH_HINTS: readonly ReviewRatingOption<MasteryRating>[] = DEFAULT_MASTERY_RATINGS.map(
  (item) => ({
    ...item,
    get label() {
      return t({ again: "Again", fuzzy: "Unsure", mastered: "Mastered" }[item.value], item.label);
    },
    get hint() {
      return item.value === "again"
        ? t("10m", "10 分钟")
        : item.value === "fuzzy"
          ? t("1d", "1 天")
          : t("4d", "4 天");
    },
  }),
);

const MOBILE_RATINGS: readonly ReviewRatingOption<MasteryRating>[] = DEFAULT_MASTERY_RATINGS.map(
  (item) => ({
    ...item,
    get label() {
      return t({ again: "Again", fuzzy: "Unsure", mastered: "Got it" }[item.value], item.label);
    },
  }),
);

function HomeIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
    </svg>
  );
}

function ReviewIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 6v6l4 2" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

function BankIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M8 9h8M8 13h8M8 17h5" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" />
    </svg>
  );
}

function BookmarkIcon(props: { filled?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      class="size-4"
      viewBox="0 0 24 24"
      fill={props.filled ? "currentColor" : "none"}
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function MoreDotsIcon() {
  return (
    <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="12" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="19" cy="12" r="1.75" />
    </svg>
  );
}

function BackIcon() {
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

function ChevronDownMiniIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export interface StudyDemoProps {
  autoAdvance: boolean;
}

export function StudyDemo(props: StudyDemoProps) {
  const studia = useStudia();

  const [queue, setQueue] = createSignal<StudyQueueId>("all");
  const [selectedById, setSelectedById] = createSignal<Record<string, string[]>>({});
  const [revealedById, setRevealedById] = createSignal<Record<string, boolean>>({});
  const [ratingsById, setRatingsById] = createSignal<Record<string, MasteryRating>>({});
  const [bookmarks, setBookmarks] = createSignal<Record<string, boolean>>({
    "q-linalg-orth": true,
  });
  const [suspendedIds, setSuspendedIds] = createSignal<Record<string, boolean>>({});
  const [notesById, setNotesById] = createSignal<Record<string, string>>({});

  const [activeIndex, setActiveIndex] = createSignal(0);
  const [formulaSheetOpen, setFormulaSheetOpen] = createSignal(false);
  const [jumpSheetOpen, setJumpSheetOpen] = createSignal(false);
  const [mobileScreen, setMobileScreen] = createSignal<MobileScreen>("practice");
  const [mobileTab, setMobileTab] = createSignal<MobileTabId>("review");
  const [aiTipOpen, setAiTipOpen] = createSignal(false);

  const isMobile = createMemo(() => studia.platform() === "mobile");

  const visibleQuestions = createMemo(() => {
    const activeSuspended = suspendedIds();
    const activeBookmarks = bookmarks();
    const activeRatings = ratingsById();
    const currentQueue = queue();

    return SAMPLE_QUESTIONS.filter((q) => {
      if (activeSuspended[q.id]) return false;
      if (currentQueue === "today") return q.dueToday;
      if (currentQueue === "bookmarked") return Boolean(activeBookmarks[q.id]);
      if (currentQueue === "mastered") return activeRatings[q.id] === "mastered";
      return true;
    });
  });

  const [jumpFilter, setJumpFilter] = createSignal<"all" | "saved" | "mastered">("all");
  const openJumpSheet = () => {
    setJumpFilter("all");
    setJumpSheetOpen(true);
  };
  const jumpOptions = createMemo(() => {
    const items = visibleQuestions().map((question, index) => ({ question, index }));
    return [
      { value: "all", label: t("All", "全部"), items },
      {
        value: "saved",
        label: t("Saved", "收藏"),
        items: items.filter(({ question }) => bookmarks()[question.id]),
      },
      {
        value: "mastered",
        label: t("Mastered", "已掌握"),
        items: items.filter(({ question }) => ratingsById()[question.id] === "mastered"),
      },
    ] as const;
  });
  const jumpItems = createMemo(
    () => jumpOptions().find((option) => option.value === jumpFilter())?.items ?? [],
  );

  const safeIndex = createMemo(() => {
    const list = visibleQuestions();
    if (list.length === 0) return 0;
    return Math.min(activeIndex(), list.length - 1);
  });

  const currentQuestion = createMemo<StudyQuestion | undefined>(
    () => visibleQuestions()[safeIndex()],
  );

  const masteredCount = createMemo(
    () =>
      SAMPLE_QUESTIONS.filter((q) => !suspendedIds()[q.id] && ratingsById()[q.id] === "mastered")
        .length,
  );
  const suspendedCount = createMemo(() => Object.values(suspendedIds()).filter(Boolean).length);

  const currentSelected = createMemo(() => {
    const q = currentQuestion();
    return q ? (selectedById()[q.id] ?? []) : [];
  });

  const currentRevealed = createMemo(() => {
    const q = currentQuestion();
    return q ? Boolean(revealedById()[q.id]) : false;
  });

  const currentRating = createMemo(() => {
    const q = currentQuestion();
    return q ? (ratingsById()[q.id] ?? null) : null;
  });

  const setQuestionSelection = (id: string, next: string[]) => {
    setSelectedById((prev) => ({ ...prev, [id]: next }));
  };

  const setQuestionRevealed = (id: string, open: boolean) => {
    setRevealedById((prev) => ({ ...prev, [id]: open }));
  };

  const goPrev = () => setActiveIndex(() => Math.max(0, safeIndex() - 1));
  const goNext = () =>
    setActiveIndex(() => Math.min(Math.max(0, visibleQuestions().length - 1), safeIndex() + 1));

  const rateQuestion = (rating: MasteryRating) => {
    const q = currentQuestion();
    if (!q) return;
    setRatingsById((prev) => ({ ...prev, [q.id]: rating }));
    if (props.autoAdvance && safeIndex() < visibleQuestions().length - 1) {
      goNext();
    }
  };

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const suspendQuestion = (id: string) => {
    setSuspendedIds((prev) => ({ ...prev, [id]: true }));
  };

  const restoreSuspended = () => {
    setSuspendedIds({});
  };

  const quickMaster = (id: string) => {
    setRatingsById((prev) => ({ ...prev, [id]: "mastered" }));
    setQuestionRevealed(id, true);
  };

  createEffect(
    () => !isMobile() && !formulaSheetOpen() && !jumpSheetOpen(),
    (active) => {
      if (!active || typeof window === "undefined") return;

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.defaultPrevented) return;
        const target = event.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable)
        ) {
          return;
        }
        if (
          event.key === " " &&
          target?.closest(
            'button, a[href], [role="button"], [role="radio"], [role="checkbox"], [role="menuitem"], [role="tab"], [role="switch"]',
          )
        ) {
          return;
        }

        const q = currentQuestion();
        if (!q) return;

        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goPrev();
          return;
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          goNext();
          return;
        }
        if (event.key === " " && !currentRevealed()) {
          event.preventDefault();
          setQuestionRevealed(q.id, true);
          return;
        }

        if (currentRevealed()) {
          const rateIdx = resolveOptionShortcutIndex(event.key, RATING_WITH_HINTS.length);
          if (rateIdx !== null && /^[1-3]$/.test(event.key)) {
            const option = RATING_WITH_HINTS[rateIdx];
            if (option) {
              event.preventDefault();
              rateQuestion(option.value);
            }
          }
        } else if (q.options.length > 0) {
          const optIdx = resolveOptionShortcutIndex(event.key, q.options.length);
          if (optIdx !== null) {
            const opt = q.options[optIdx];
            if (opt) {
              event.preventDefault();
              const next = toggleOptionSelection(
                currentSelected(),
                opt.value,
                q.kind === "multiple" ? "multiple" : "single",
              );
              setQuestionSelection(q.id, next);
            }
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    },
  );

  const kindLabel = (kind: StudyQuestion["kind"]) => {
    switch (kind) {
      case "single":
        return t("Single choice", "单选题");
      case "multiple":
        return t("Multiple choice", "多选题");
      case "recall":
        return t("Recall", "概念回忆");
    }
  };

  const ratingLabel = (rating: MasteryRating | null) => {
    switch (rating) {
      case "again":
        return t("Again", "不会");
      case "fuzzy":
        return t("Unsure", "模糊");
      case "mastered":
        return t("Mastered", "已掌握");
      default:
        return undefined;
    }
  };

  const ratingTone = (rating: MasteryRating | null) => {
    switch (rating) {
      case "again":
        return "destructive" as const;
      case "fuzzy":
        return "warning" as const;
      case "mastered":
        return "success" as const;
      default:
        return "neutral" as const;
    }
  };

  function QuestionActionsMenu(menuProps: { question: StudyQuestion }) {
    return (
      <Menu>
        <MenuTrigger
          render={(p) => (
            <Button
              {...p}
              size="sm"
              variant="ghost"
              aria-label={t("More question actions", "更多题目操作")}
              class="st-study-hit-44"
            >
              <MoreDotsIcon />
            </Button>
          )}
        />
        <MenuContent align="end">
          <Show when={isMobile()}>
            <MenuItem onSelect={() => setFormulaSheetOpen(true)}>
              {t("Formula cards", "公式快查")}
            </MenuItem>
          </Show>
          <MenuItem onSelect={() => quickMaster(menuProps.question.id)}>
            {t("Mark as mastered", "秒杀（直接掌握）")}
          </MenuItem>
          <MenuItem destructive onSelect={() => suspendQuestion(menuProps.question.id)}>
            {t("Hide from practice", "拉黑（暂不出现）")}
          </MenuItem>
        </MenuContent>
      </Menu>
    );
  }

  function ActiveQuestionView() {
    return (
      <Show
        when={currentQuestion()}
        fallback={
          <QuestionCard>
            <QuestionCardStem>
              <div class="flex flex-col items-center gap-3 py-6 text-center">
                <p class="text-base font-semibold text-st-foreground">
                  {t("No questions in this group", "当前分组暂无可练题目")}
                </p>
                <p class="text-sm text-st-muted">
                  {t(
                    "Switch to All questions or restore hidden questions to continue.",
                    "你可以切换回「全部练习」，或恢复已拉黑的题目继续研习。",
                  )}
                </p>
                <div class="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setQueue("all");
                      setActiveIndex(0);
                    }}
                  >
                    {t("See all questions", "查看全部练习")}
                  </Button>
                  <Show when={suspendedCount() > 0}>
                    <Button variant="secondary" onClick={restoreSuspended}>
                      {t("Restore hidden (", "恢复已拉黑 (")}
                      {suspendedCount()})
                    </Button>
                  </Show>
                </div>
              </div>
            </QuestionCardStem>
          </QuestionCard>
        }
      >
        {(q) => {
          const revealed = () => Boolean(revealedById()[q().id]);
          const rating = () => ratingsById()[q().id] ?? null;
          const note = () => notesById()[q().id] ?? q().defaultNote;
          const isBookmarked = () => Boolean(bookmarks()[q().id]);

          return (
            <QuestionCard>
              <QuestionCardHeader>
                <QuestionCardMeta
                  index={
                    isMobile() ? undefined : `${safeIndex() + 1} / ${visibleQuestions().length}`
                  }
                >
                  <Badge tone="neutral">{q().subject}</Badge>
                  <span>{q().topic}</span>
                  <span class="hidden sm:inline">· {q().source}</span>
                  <Badge tone="neutral" size="sm">
                    {kindLabel(q().kind)}
                  </Badge>
                  <Show when={rating()}>
                    {(r) => (
                      <Badge tone={ratingTone(r())} size="sm" dot>
                        {ratingLabel(r())}
                      </Badge>
                    )}
                  </Show>
                </QuestionCardMeta>

                <QuestionCardActions>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={
                      isBookmarked()
                        ? t("Remove bookmark", "取消收藏")
                        : t("Bookmark question", "收藏本题")
                    }
                    aria-pressed={isBookmarked() ? "true" : "false"}
                    onClick={() => toggleBookmark(q().id)}
                    class={
                      isBookmarked() ? "st-study-hit-44 text-st-accent-text" : "st-study-hit-44"
                    }
                  >
                    <BookmarkIcon filled={isBookmarked()} />
                  </Button>
                  <Show when={!isMobile()}>
                    <QuestionActionsMenu question={q()} />
                  </Show>
                </QuestionCardActions>
              </QuestionCardHeader>

              <QuestionCardStem>{q().stem}</QuestionCardStem>

              <QuestionCardBody>
                <Show
                  when={q().options.length > 0}
                  fallback={
                    <div class="rounded-[var(--st-field-radius)] bg-st-surface-subtle px-3.5 py-3 text-xs text-st-muted">
                      {t(
                        "Recall the steps or explain the answer aloud. Then select Show solution to check your work and rate yourself.",
                        "无选项回忆模式：先在脑海中组织完整推导或口述结论，再点击「查看解析」核对并评分。",
                      )}
                    </div>
                  }
                >
                  <OptionList
                    mode={q().kind === "multiple" ? "multiple" : "single"}
                    columns={q().options.length === 4 ? 2 : 1}
                    value={selectedById()[q().id] ?? []}
                    onValueChange={(next) => setQuestionSelection(q().id, next)}
                    revealed={revealed()}
                    correctValues={q().correctValues}
                    deselectable={q().kind === "single"}
                    aria-label={q().topic}
                  >
                    <For each={q().options}>
                      {(opt, idx) => (
                        <OptionItem
                          value={opt.value}
                          statusLabels={{
                            correct: t("Correct", "正确"),
                            incorrect: t("Incorrect", "错选"),
                            missed: t("Missed", "漏选"),
                          }}
                          label={opt.label}
                          shortcut={String(idx() + 1)}
                        >
                          {opt.text}
                        </OptionItem>
                      )}
                    </For>
                  </OptionList>
                </Show>

                <ExplanationPanel
                  open={revealed()}
                  onOpenChange={(open) => setQuestionRevealed(q().id, open)}
                >
                  <ExplanationTrigger
                    title={t("Solution", "解析与要点")}
                    badge={
                      revealed() && q().correctValues.length > 0 ? (
                        <Badge tone="success" size="sm">
                          {t("Answer", "答案")}{" "}
                          {q()
                            .correctValues.map((v) => v.toUpperCase())
                            .join(t(", ", "、"))}
                        </Badge>
                      ) : undefined
                    }
                  />
                  <ExplanationContent keepMounted>
                    <ExplanationSection label={t("Worked solution", "标准解析")}>
                      {q().solution}
                    </ExplanationSection>
                    <ExplanationSection label={t("Key takeaway", "核心考点")}>
                      {q().keyTakeaway}
                    </ExplanationSection>
                    <ExplanationSection
                      label={t("My review notes", "我的错题笔记")}
                      trailing={
                        <span class="text-[11px] text-st-muted">
                          {isMobile()
                            ? t("Read-only on mobile", "伴侣模式只读")
                            : t("Autosaved", "自动保存")}
                        </span>
                      }
                    >
                      <Show
                        when={!isMobile()}
                        fallback={
                          <div class="rounded-[var(--st-field-radius)] bg-st-surface px-3 py-2 text-sm text-st-foreground">
                            {note() ||
                              t(
                                "No notes yet. Add notes on a desktop or tablet.",
                                "暂无笔记（桌面或平板端可补充手写/长笔记）",
                              )}
                          </div>
                        }
                      >
                        <Textarea
                          aria-label={t("My review notes", "我的错题笔记")}
                          rows={2}
                          placeholder={t(
                            "Note a common mistake or a useful idea…",
                            "记录易错点或解题直觉…",
                          )}
                          value={note()}
                          onValueChange={(value) =>
                            setNotesById((prev) => ({ ...prev, [q().id]: value }))
                          }
                        />
                      </Show>
                    </ExplanationSection>
                  </ExplanationContent>
                </ExplanationPanel>
              </QuestionCardBody>
            </QuestionCard>
          );
        }}
      </Show>
    );
  }

  return (
    <div class="flex flex-col gap-3">
      <Show
        when={isMobile()}
        fallback={
          /* Desktop Study Workbench (open de-boxed canvas with floating white sidebar) */
          <div class="flex min-h-[38rem] flex-col gap-3 bg-st-background md:flex-row md:items-start md:gap-5">
            <Sidebar floating width="14rem" class="max-md:w-full md:sticky md:top-20">
              <SidebarContent class="study-queues max-md:gap-1 md:pt-3">
                <SidebarGroup label={t("Practice queues", "练习队列")}>
                  <SidebarItem
                    active={queue() === "all"}
                    onClick={() => {
                      setQueue("all");
                      setActiveIndex(0);
                    }}
                    trailing={
                      <span class="text-xs text-st-muted tabular-nums">
                        {SAMPLE_QUESTIONS.length - suspendedCount()}
                      </span>
                    }
                  >
                    {t("All questions", "全部练习")}
                  </SidebarItem>
                  <SidebarItem
                    active={queue() === "today"}
                    onClick={() => {
                      setQueue("today");
                      setActiveIndex(0);
                    }}
                    trailing={
                      <span class="text-xs text-st-muted tabular-nums">
                        {SAMPLE_QUESTIONS.filter((q) => q.dueToday && !suspendedIds()[q.id]).length}
                      </span>
                    }
                  >
                    {t("Due today", "今日到期复习")}
                  </SidebarItem>
                  <SidebarItem
                    active={queue() === "bookmarked"}
                    onClick={() => {
                      setQueue("bookmarked");
                      setActiveIndex(0);
                    }}
                    trailing={
                      <span class="text-xs text-st-muted tabular-nums">
                        {Object.values(bookmarks()).filter(Boolean).length}
                      </span>
                    }
                  >
                    {t("Bookmarks", "我的收藏")}
                  </SidebarItem>
                  <SidebarItem
                    active={queue() === "mastered"}
                    onClick={() => {
                      setQueue("mastered");
                      setActiveIndex(0);
                    }}
                    trailing={
                      <span class="text-xs text-st-muted tabular-nums">{masteredCount()}</span>
                    }
                  >
                    {t("Mastered", "已掌握")}
                  </SidebarItem>
                </SidebarGroup>

                <Separator />

                <SidebarGroup label={t("Quick tools", "快捷工具")}>
                  <SidebarItem onClick={() => setFormulaSheetOpen(true)}>
                    {t("Formula cards", "公式快查卡片")}
                  </SidebarItem>
                  <SidebarItem onClick={openJumpSheet}>
                    {t("Jump to question", "题目列表跳转")}
                  </SidebarItem>
                </SidebarGroup>
              </SidebarContent>

              <SidebarFooter class="max-md:hidden">
                <div class="flex items-center justify-between text-[11px] text-st-muted">
                  <span>{t("Shortcuts", "快捷键")}</span>
                  <span class="tabular-nums">1–4 · Space · ←→</span>
                </div>
              </SidebarFooter>
            </Sidebar>

            <main class="@container/workbench flex min-w-0 flex-1 flex-col justify-between gap-5">
              <div class="mx-auto flex w-full max-w-4xl flex-col gap-4">
                <Show when={suspendedCount() > 0 && currentQuestion()}>
                  <Button class="self-start" size="sm" variant="ghost" onClick={restoreSuspended}>
                    {t("Restore hidden (", "恢复已拉黑 (")}
                    {suspendedCount()})
                  </Button>
                </Show>
                <ActiveQuestionView />
              </div>

              <div class="mx-auto w-full max-w-4xl">
                <ReviewBar
                  aria-label={t("Review controls", "学习操作栏")}
                  ratingsLabel={t("Mastery rating", "掌握度评分")}
                  prevLabel={t("Previous", "上一题")}
                  nextLabel={t("Next", "下一题")}
                  revealLabel={t("Show solution", "查看解析")}
                  revealed={currentRevealed()}
                  onReveal={() => {
                    const q = currentQuestion();
                    if (q) setQuestionRevealed(q.id, true);
                  }}
                  revealShortcut="Space"
                  ratings={RATING_WITH_HINTS}
                  selectedRating={currentRating()}
                  onRate={rateQuestion}
                  onPrev={goPrev}
                  onNext={goNext}
                  canPrev={safeIndex() > 0}
                  canNext={safeIndex() < visibleQuestions().length - 1}
                  floating={false}
                />
              </div>
            </main>
          </div>
        }
      >
        {/* Mobile Lightweight Companion */}
        <div class="relative mx-auto flex h-[calc(100dvh-5rem)] min-h-[34rem] w-full max-w-md flex-col overflow-hidden bg-st-background sm:h-[40rem] sm:rounded-[var(--st-panel-radius)] sm:border sm:border-st-border">
          <Show
            when={mobileScreen() === "practice"}
            fallback={
              /* Mobile Companion Home / Overview with 4+1 Floating TabBar */
              <>
                <div class="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pb-24">
                  <h3 class="text-lg font-semibold tracking-tight text-st-foreground">
                    {t("Today’s study", "今日研习")}
                  </h3>

                  <Card>
                    <CardHeader>
                      <CardTitle>{t("Due for review", "到期复习队列")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div class="flex flex-col gap-3">
                        <Progress
                          label={t("Session progress", "本轮进度")}
                          showValue
                          value={masteredCount()}
                          max={SAMPLE_QUESTIONS.length}
                          tone="accent"
                        />
                        <Button
                          variant="primary"
                          onClick={() => {
                            setMobileScreen("practice");
                            setMobileTab("review");
                          }}
                        >
                          {t("Start practice", "开始练习")}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Show when={aiTipOpen()}>
                    <Card padding="sm">
                      <CardHeader>
                        <CardTitle>{t("AI companion slot", "AI 伴侣入口（占位插槽）")}</CardTitle>
                        <CardDescription>
                          {t(
                            "The host app can add photo search or guided explanations to the floating action button beside the four tabs.",
                            "由宿主业务注入拍照搜题 / 讲解流；Studia 仅提供 4+1 悬浮球原语",
                          )}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Show>

                  <ListSection title={t("Questions", "题目列表")}>
                    <List variant="inset">
                      <For each={visibleQuestions()}>
                        {(q, idx) => (
                          <ListItem
                            description={`${q.subject} · ${kindLabel(q.kind)}`}
                            chevron
                            onClick={() => {
                              setActiveIndex(idx());
                              setMobileScreen("practice");
                              setMobileTab("review");
                            }}
                          >
                            {idx() + 1}. {q.topic}
                          </ListItem>
                        )}
                      </For>
                    </List>
                  </ListSection>
                </div>

                {/* Single bottom bar: 4+1 TabBar */}
                <div class="pointer-events-none absolute inset-x-3 bottom-3 z-20">
                  <div class="pointer-events-auto">
                    <TabBar
                      items={MOBILE_TABS}
                      value={mobileTab()}
                      onValueChange={(next) => {
                        setMobileTab(next);
                        if (next === "review") setMobileScreen("practice");
                      }}
                      action={
                        <TabBarAction
                          aria-label={t("AI companion", "AI 伴侣")}
                          active={aiTipOpen()}
                          onClick={() => setAiTipOpen((v) => !v)}
                        >
                          <SparkleIcon />
                        </TabBarAction>
                      }
                    />
                  </div>
                </div>
              </>
            }
          >
            {/* Mobile Immersive Practice: TabBar hidden, single-row floating ReviewBar */}
            <NavigationBar
              sticky
              variant={studia.material()}
              leading={
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={t("Back to companion home", "返回伴侣首页")}
                  onClick={() => {
                    setMobileScreen("home");
                    setMobileTab("home");
                  }}
                >
                  <BackIcon />
                  <span>{t("Home", "首页")}</span>
                </Button>
              }
              center={
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={t("Switch question", "切换题目")}
                  onClick={openJumpSheet}
                  class="tabular-nums"
                >
                  <span>
                    {visibleQuestions().length > 0
                      ? `${safeIndex() + 1} / ${visibleQuestions().length}`
                      : "0 / 0"}
                  </span>
                  <ChevronDownMiniIcon />
                </Button>
              }
              trailing={
                <Show when={currentQuestion()}>
                  {(q) => <QuestionActionsMenu question={q()} />}
                </Show>
              }
            />

            <div class="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pb-24">
              <ActiveQuestionView />
            </div>

            {/* Strictly ONE row in thumb zone inside practice */}
            <div class="pointer-events-none absolute inset-x-3 bottom-3 z-20">
              <div class="pointer-events-auto">
                <ReviewBar
                  aria-label={t("Review controls", "学习操作栏")}
                  ratingsLabel={t("Mastery rating", "掌握度评分")}
                  prevLabel={t("Previous", "上一题")}
                  nextLabel={t("Next", "下一题")}
                  revealLabel={t("Show solution", "查看解析")}
                  revealed={currentRevealed()}
                  onReveal={() => {
                    const q = currentQuestion();
                    if (q) setQuestionRevealed(q.id, true);
                  }}
                  ratings={MOBILE_RATINGS}
                  selectedRating={currentRating()}
                  onRate={rateQuestion}
                  onPrev={goPrev}
                  onNext={goNext}
                  canPrev={safeIndex() > 0}
                  canNext={safeIndex() < visibleQuestions().length - 1}
                  floating
                />
              </div>
            </div>
          </Show>
        </div>
      </Show>

      {/* Formula Quick-Reference Sheet */}
      <Sheet open={formulaSheetOpen()} onOpenChange={(open) => setFormulaSheetOpen(open)}>
        <SheetBackdrop />
        <SheetContent>
          <div class="st-sheet-header">
            <div>
              <SheetTitle>{t("Formula cards", "公式快查卡")}</SheetTitle>
              <SheetDescription>
                {t("Key formulas and common mistakes", "高频公式与易错提醒")}
              </SheetDescription>
            </div>
            <SheetClose icon aria-label={t("Close sheet", "关闭面板")} />
          </div>

          <div class="flex flex-col gap-3">
            <For each={FORMULA_CARDS}>
              {(item) => (
                <Card padding="sm">
                  <CardHeader>
                    <CardTitle>{item.title}</CardTitle>
                    <CardDescription>{item.hint}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div class="rounded-[var(--st-field-radius)] bg-st-surface-subtle px-3 py-2 text-sm font-medium text-st-foreground">
                      {item.formula}
                    </div>
                  </CardContent>
                </Card>
              )}
            </For>
          </div>

          <div class="st-sheet-footer">
            <SheetClose
              render={(p) => (
                <Button {...p} variant="primary">
                  {t("Done", "完成")}
                </Button>
              )}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Question Jump Sheet */}
      <Sheet expandable open={jumpSheetOpen()} onOpenChange={(open) => setJumpSheetOpen(open)}>
        <SheetBackdrop />
        <SheetContent>
          <div class="st-sheet-header">
            <div>
              <SheetTitle>{t("Switch question", "切换题目")}</SheetTitle>
              <SheetDescription>
                {t(
                  "Choose any question in this queue to continue.",
                  "选择当前队列中的任意题目继续练习",
                )}
              </SheetDescription>
            </div>
            <SheetClose icon aria-label={t("Close sheet", "关闭面板")} />
          </div>

          <SegmentedOptions
            aria-label={t("Filter questions", "筛选题目")}
            options={jumpOptions().map(({ value, label, items }) => ({
              value,
              label,
              count: items.length,
            }))}
            value={jumpFilter()}
            onValueChange={setJumpFilter}
            class="shrink-0"
          />
          <div class="min-h-0 flex-1 overflow-y-auto">
            <Show
              when={jumpItems().length > 0}
              fallback={
                <p role="status" class="py-6 text-center text-sm text-st-muted">
                  {t("No matching questions", "暂无符合条件的题目")}
                </p>
              }
            >
              <ListSection>
                <List variant="inset">
                  <For each={jumpItems()}>
                    {({ question: q, index }) => (
                      <ListItem
                        description={`${q.subject} · ${kindLabel(q.kind)}`}
                        trailing={
                          ratingsById()[q.id] ? (
                            <Badge tone={ratingTone(ratingsById()[q.id] ?? null)} size="sm">
                              {ratingLabel(ratingsById()[q.id] ?? null)}
                            </Badge>
                          ) : undefined
                        }
                        onClick={() => {
                          setActiveIndex(index);
                          setJumpSheetOpen(false);
                        }}
                      >
                        {index + 1}. {q.topic}
                      </ListItem>
                    )}
                  </For>
                </List>
              </ListSection>
            </Show>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
