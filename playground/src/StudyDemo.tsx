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
  MenuSeparator,
  MenuTrigger,
  NavigationBar,
  Progress,
  Separator,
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
  SidebarHeader,
  SidebarItem,
  Switch,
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
    subject: "微积分",
    topic: "分部积分与定积分",
    source: "基础强化 · 01",
    kind: "single",
    stem: "计算定积分 ∫₀¹ x · eˣ dx 的值：",
    options: [
      { value: "a", label: "A", text: "0" },
      { value: "b", label: "B", text: "1" },
      { value: "c", label: "C", text: "e - 1" },
      { value: "d", label: "D", text: "e" },
    ],
    correctValues: ["b"],
    solution:
      "令 u = x，dv = eˣ dx，则 du = dx，v = eˣ。由分部积分公式得 ∫₀¹ x·eˣ dx = [x·eˣ]₀¹ - ∫₀¹ eˣ dx = (1·e - 0) - (e - 1) = 1。",
    keyTakeaway: "幂函数乘指数函数优先把幂函数设为 u，指数函数放入 dv 一次降阶。",
    defaultNote: "注意下限 x = 0 时 e⁰ = 1，千万别把 - (e - 1) 的负号漏乘给 -1。",
    dueToday: true,
  },
  {
    id: "q-linalg-orth",
    subject: "线性代数",
    topic: "正交矩阵与实对称矩阵",
    source: "概念辨析 · 04",
    kind: "multiple",
    stem: "设 A 为 n 阶实正交矩阵（AᵀA = E），下列说法正确的有（多选）：",
    options: [
      { value: "a", label: "A", text: "det(A) = 1 或 -1" },
      { value: "b", label: "B", text: "A 的特征值一定全为实数" },
      { value: "c", label: "C", text: "A⁻¹ = Aᵀ 且 Aᵀ 也是正交矩阵" },
      { value: "d", label: "D", text: "对任意向量 x ∈ ℝⁿ，有 ‖Ax‖₂ = ‖x‖₂" },
    ],
    correctValues: ["a", "c", "d"],
    solution:
      "由 AᵀA = E 两边取行列式得 (det A)² = 1，故 det(A) = ±1（A 正确）；正交变换保持欧氏范数 ‖Ax‖₂² = xᵀAᵀAx = ‖x‖₂²（D 正确）；逆矩阵即转置（C 正确）。平面旋转矩阵属于正交矩阵，但一般存在共轭复特征值 e^(±iθ)，故 B 错误。",
    keyTakeaway:
      "正交矩阵保范数、保内积、行列式为 ±1，但不保证特征值全为实数（实对称矩阵才保证）。",
    defaultNote: "常见陷阱：把「实对称矩阵特征值为实数」记混到「正交矩阵」上。",
    dueToday: true,
  },
  {
    id: "q-prob-bayes",
    subject: "概率统计",
    topic: "全概率与贝叶斯回忆",
    source: "主观精解 · 07",
    kind: "recall",
    stem: "不看公式，口述贝叶斯公式 P(Bᵢ | A) 的分子与分母各自代表什么概率含义，并说明何种场景适用。",
    options: [],
    correctValues: [],
    solution:
      "分子 P(Bᵢ)P(A | Bᵢ) 表示「原因 Bᵢ 发生且导致结果 A」的联合概率；分母 ∑ P(Bⱼ)P(A | Bⱼ) 是所有互斥原因引发结果 A 的全概率 P(A)。用于「已知结果反推各原因后验概率」。",
    keyTakeaway: "先验 P(Bᵢ) × 似然 P(A|Bᵢ) ÷ 证据 P(A) = 后验 P(Bᵢ|A)。",
    defaultNote: "先画树状图区分「由因推果（全概率）」和「执果索因（贝叶斯）」。",
    dueToday: true,
  },
  {
    id: "q-cs-amortized",
    subject: "数据结构",
    topic: "动态数组均摊分析",
    source: "算法基础 · 11",
    kind: "single",
    stem: "向容量按 2 倍扩容的动态数组连续执行 n 次末尾插入（push），单次插入的均摊时间复杂度为：",
    options: [
      { value: "a", label: "A", text: "O(1)" },
      { value: "b", label: "B", text: "O(log n)" },
      { value: "c", label: "C", text: "O(n)" },
      { value: "d", label: "D", text: "O(n log n)" },
    ],
    correctValues: ["a"],
    solution:
      "设在容量 1, 2, 4, …, 2ᵏ 处发生扩容，复制总代价为 1 + 2 + 4 + … + 2ᵏ < 2n。将总代价均摊到 n 次插入上，每次均摊代价不超过 3 个常数操作，即 O(1)。",
    keyTakeaway:
      "按固定比例（如 2×）扩容才能保证均摊 O(1)；若每次固定增加常数空间，均摊会退化为 O(n)。",
    defaultNote: "",
    dueToday: false,
  },
];

const FORMULA_CARDS = [
  {
    title: "分部积分公式",
    formula: "∫ u dv = u·v - ∫ v du",
    hint: "反对幂指三：排在后面的优先凑进 dv",
  },
  {
    title: "正交矩阵等价条件",
    formula: "AᵀA = E  ⟺  A⁻¹ = Aᵀ  ⟺  ‖Ax‖₂ = ‖x‖₂",
    hint: "列向量组两两正交且为单位向量",
  },
  {
    title: "贝叶斯后验公式",
    formula: "P(Bᵢ | A) = P(Bᵢ)P(A | Bᵢ) / ∑ⱼ P(Bⱼ)P(A | Bⱼ)",
    hint: "已知结果发生，反推原因分布",
  },
];

const MOBILE_TABS: readonly TabBarItem<MobileTabId>[] = [
  { value: "home", label: "首页", icon: <HomeIcon /> },
  { value: "review", label: "复习", icon: <ReviewIcon /> },
  { value: "bank", label: "题库", icon: <BankIcon /> },
  { value: "knowledge", label: "知识", icon: <BookIcon /> },
];

const RATING_WITH_HINTS: readonly ReviewRatingOption<MasteryRating>[] = DEFAULT_MASTERY_RATINGS.map(
  (item) => ({
    ...item,
    hint: item.value === "again" ? "10 分钟" : item.value === "fuzzy" ? "1 天" : "4 天",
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
  title?: string;
  compact?: boolean;
  enableKeyboard?: boolean;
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
  const [notesById, setNotesById] = createSignal<Record<string, string>>(
    Object.fromEntries(SAMPLE_QUESTIONS.map((q) => [q.id, q.defaultNote])),
  );

  const [activeIndex, setActiveIndex] = createSignal(0);
  const [autoAdvance, setAutoAdvance] = createSignal(true);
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
    if (autoAdvance() && safeIndex() < visibleQuestions().length - 1) {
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
    () => props.enableKeyboard !== false && !isMobile() && !formulaSheetOpen() && !jumpSheetOpen(),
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
        return "单选题";
      case "multiple":
        return "多选题";
      case "recall":
        return "概念回忆";
    }
  };

  const ratingLabel = (rating: MasteryRating | null) => {
    switch (rating) {
      case "again":
        return "不会";
      case "fuzzy":
        return "模糊";
      case "mastered":
        return "已掌握";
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
              aria-label="更多题目操作"
              class="st-study-hit-44"
            >
              <MoreDotsIcon />
            </Button>
          )}
        />
        <MenuContent align="end">
          <MenuItem onSelect={() => toggleBookmark(menuProps.question.id)}>
            {bookmarks()[menuProps.question.id] ? "取消收藏" : "加入收藏"}
          </MenuItem>
          <MenuItem onSelect={() => setFormulaSheetOpen(true)}>查公式卡片</MenuItem>
          <MenuSeparator />
          <MenuItem onSelect={() => quickMaster(menuProps.question.id)}>秒杀（直接掌握）</MenuItem>
          <MenuItem destructive onSelect={() => suspendQuestion(menuProps.question.id)}>
            拉黑（暂不出现）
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
                <p class="text-base font-semibold text-st-foreground">当前分组暂无可练题目</p>
                <p class="text-sm text-st-muted">
                  你可以切换回「全部练习」，或恢复已拉黑的题目继续研习。
                </p>
                <div class="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setQueue("all");
                      setActiveIndex(0);
                    }}
                  >
                    查看全部练习
                  </Button>
                  <Show when={suspendedCount() > 0}>
                    <Button variant="secondary" onClick={restoreSuspended}>
                      恢复已拉黑（{suspendedCount()}）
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
          const note = () => notesById()[q().id] ?? "";
          const isBookmarked = () => Boolean(bookmarks()[q().id]);

          return (
            <QuestionCard>
              <QuestionCardHeader>
                <QuestionCardMeta index={`${safeIndex() + 1} / ${visibleQuestions().length}`}>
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
                    aria-label={isBookmarked() ? "取消收藏" : "收藏本题"}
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
                      无选项回忆模式：先在脑海中组织完整推导或口述结论，再点击「查看解析」核对并评分。
                    </div>
                  }
                >
                  <OptionList
                    mode={q().kind === "multiple" ? "multiple" : "single"}
                    columns={q().options.length === 4 && !props.compact ? 2 : 1}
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
                    title="解析与要点"
                    summary={
                      revealed() ? "已展开" : isMobile() ? "点击展开" : "点击或按 Space 展开"
                    }
                    badge={
                      revealed() && q().correctValues.length > 0 ? (
                        <Badge tone="success" size="sm">
                          答案{" "}
                          {q()
                            .correctValues.map((v) => v.toUpperCase())
                            .join("、")}
                        </Badge>
                      ) : undefined
                    }
                  />
                  <ExplanationContent keepMounted>
                    <ExplanationSection label="标准解析">{q().solution}</ExplanationSection>
                    <ExplanationSection label="核心考点">{q().keyTakeaway}</ExplanationSection>
                    <ExplanationSection
                      label="我的错题笔记"
                      trailing={
                        <span class="text-[11px] text-st-muted">
                          {isMobile() ? "伴侣模式只读" : "自动保存"}
                        </span>
                      }
                    >
                      <Show
                        when={!isMobile()}
                        fallback={
                          <div class="rounded-[var(--st-field-radius)] bg-st-surface px-3 py-2 text-sm text-st-foreground">
                            {note() || "暂无笔记（桌面或平板端可补充手写/长笔记）"}
                          </div>
                        }
                      >
                        <Textarea
                          aria-label="我的错题笔记"
                          rows={2}
                          placeholder="记录易错点或解题直觉…"
                          value={note()}
                          onInput={(ev) =>
                            setNotesById((prev) => ({ ...prev, [q().id]: ev.currentTarget.value }))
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
      <Show when={props.title}>
        <div class="flex items-center justify-between px-1">
          <h2 class="text-xs font-semibold tracking-wide text-st-muted">{props.title}</h2>
          <span class="text-xs text-st-muted">
            {isMobile() ? "Mobile Companion" : "Desktop Workbench"}
          </span>
        </div>
      </Show>

      <Show
        when={isMobile()}
        fallback={
          /* Desktop Study Workbench (open de-boxed canvas with floating white sidebar) */
          <div class="flex min-h-[38rem] items-start gap-5 bg-st-background">
            <Show when={!props.compact}>
              <Sidebar floating width="14rem" class="sticky top-20">
                <SidebarHeader>
                  <div class="flex flex-col">
                    <span class="text-sm font-semibold text-st-foreground">Studia 研习台</span>
                    <span class="text-[11px] text-st-muted tabular-nums">
                      已掌握 {masteredCount()} / {SAMPLE_QUESTIONS.length} 题
                    </span>
                  </div>
                </SidebarHeader>

                <SidebarContent>
                  <SidebarGroup label="练习队列">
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
                      全部练习
                    </SidebarItem>
                    <SidebarItem
                      active={queue() === "today"}
                      onClick={() => {
                        setQueue("today");
                        setActiveIndex(0);
                      }}
                      trailing={
                        <span class="text-xs text-st-muted tabular-nums">
                          {
                            SAMPLE_QUESTIONS.filter((q) => q.dueToday && !suspendedIds()[q.id])
                              .length
                          }
                        </span>
                      }
                    >
                      今日到期复习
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
                      我的收藏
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
                      已掌握
                    </SidebarItem>
                  </SidebarGroup>

                  <Separator />

                  <SidebarGroup label="快捷工具">
                    <SidebarItem onClick={() => setFormulaSheetOpen(true)}>
                      公式快查卡片
                    </SidebarItem>
                    <SidebarItem onClick={() => setJumpSheetOpen(true)}>题目列表跳转</SidebarItem>
                  </SidebarGroup>
                </SidebarContent>

                <SidebarFooter>
                  <div class="flex flex-col gap-2 px-1 py-0.5">
                    <Progress
                      label="今日目标"
                      showValue
                      size="sm"
                      value={masteredCount()}
                      max={SAMPLE_QUESTIONS.length}
                      tone={masteredCount() === SAMPLE_QUESTIONS.length ? "success" : "accent"}
                    />
                    <div class="flex items-center justify-between text-[11px] text-st-muted">
                      <span>快捷键</span>
                      <span class="tabular-nums">1–4 · Space · ←→</span>
                    </div>
                  </div>
                </SidebarFooter>
              </Sidebar>
            </Show>

            <main class="flex min-w-0 flex-1 flex-col justify-between gap-5">
              <div class="mx-auto flex w-full max-w-4xl flex-col gap-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <Show when={props.compact}>
                      <Button size="sm" variant="secondary" onClick={() => setJumpSheetOpen(true)}>
                        题目列表
                      </Button>
                    </Show>
                    <span class="text-xs font-medium text-st-muted tabular-nums">
                      会话进度 · {masteredCount()} / {SAMPLE_QUESTIONS.length} 已掌握
                    </span>
                    <Show when={suspendedCount() > 0}>
                      <Button size="sm" variant="ghost" onClick={restoreSuspended}>
                        恢复已拉黑 ({suspendedCount()})
                      </Button>
                    </Show>
                  </div>

                  <div class="flex items-center gap-3">
                    <Switch
                      checked={autoAdvance()}
                      onCheckedChange={(checked) => setAutoAdvance(checked)}
                    >
                      <span class="text-xs text-st-muted">评分后自动切题</span>
                    </Switch>
                    <Button size="sm" variant="secondary" onClick={() => setFormulaSheetOpen(true)}>
                      查公式
                    </Button>
                  </div>
                </div>

                <ActiveQuestionView />
              </div>

              <div class="mx-auto w-full max-w-4xl">
                <ReviewBar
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
        <div
          class={
            props.compact
              ? "relative mx-auto flex h-[38rem] w-full max-w-md flex-col overflow-hidden rounded-[var(--st-panel-radius)] border border-st-border bg-st-background"
              : "relative mx-auto flex h-[calc(100dvh-5rem)] min-h-[34rem] w-full max-w-md flex-col overflow-hidden bg-st-background sm:h-[40rem] sm:rounded-[var(--st-panel-radius)] sm:border sm:border-st-border"
          }
        >
          <Show
            when={mobileScreen() === "practice"}
            fallback={
              /* Mobile Companion Home / Overview with 4+1 Floating TabBar */
              <>
                <div class="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pb-24">
                  <div class="flex items-center justify-between">
                    <div>
                      <h3 class="text-lg font-semibold tracking-tight text-st-foreground">
                        今日研习
                      </h3>
                      <p class="text-xs text-st-muted tabular-nums">
                        连续 12 天 · 已掌握 {masteredCount()} / {SAMPLE_QUESTIONS.length} 题
                      </p>
                    </div>
                    <Badge tone="accent" dot>
                      伴侣模式
                    </Badge>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>到期复习队列</CardTitle>
                      <CardDescription>单列轻阅读，底部单行拇指区快速评定掌握度</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div class="flex flex-col gap-3">
                        <Progress
                          label="本轮进度"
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
                          进入沉浸刷题
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Show when={aiTipOpen()}>
                    <Card padding="sm">
                      <CardHeader>
                        <CardTitle>AI 伴侣入口（占位插槽）</CardTitle>
                        <CardDescription>
                          由宿主业务注入拍照搜题 / 讲解流；Studia 仅提供 4+1 悬浮球原语
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Show>

                  <ListSection title="队列题目（只点直达）">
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
                          aria-label="AI 伴侣"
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
              variant={studia.material() === "classic" ? "frosted" : "glass"}
              leading={
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="返回伴侣首页"
                  onClick={() => {
                    setMobileScreen("home");
                    setMobileTab("home");
                  }}
                >
                  <BackIcon />
                  <span>首页</span>
                </Button>
              }
              center={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setJumpSheetOpen(true)}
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
                  revealed={currentRevealed()}
                  onReveal={() => {
                    const q = currentQuestion();
                    if (q) setQuestionRevealed(q.id, true);
                  }}
                  ratings={RATING_WITH_HINTS}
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
              <SheetTitle>公式快查卡</SheetTitle>
              <SheetDescription>高频核心公式与易错提醒（实色高对比排版）</SheetDescription>
            </div>
            <SheetClose icon />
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
                  完成
                </Button>
              )}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Question Jump Sheet */}
      <Sheet open={jumpSheetOpen()} onOpenChange={(open) => setJumpSheetOpen(open)}>
        <SheetBackdrop />
        <SheetContent>
          <div class="st-sheet-header">
            <div>
              <SheetTitle>切换题目</SheetTitle>
              <SheetDescription>选择当前队列中的任意题目继续练习</SheetDescription>
            </div>
            <SheetClose icon />
          </div>

          <ListSection>
            <List variant="inset">
              <For each={visibleQuestions()}>
                {(q, idx) => (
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
                      setActiveIndex(idx());
                      setJumpSheetOpen(false);
                    }}
                  >
                    {idx() + 1}. {q.topic}
                  </ListItem>
                )}
              </For>
            </List>
          </ListSection>
        </SheetContent>
      </Sheet>
    </div>
  );
}
