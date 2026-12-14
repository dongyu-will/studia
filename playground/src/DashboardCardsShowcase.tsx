import { createMemo, createSignal, For, Match, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button, SegmentedControl, SegmentedControlItem, Toggle, ToggleGroup } from "studia-ui";
import { PgBadge } from "./PlaygroundPrimitives";
import {
  ActionListCard,
  BentoWidgetDock,
  CARD_GRID_SIZES,
  CalloutCard,
  CardLayoutCustomizer,
  CardLayoutCustomizerDialog,
  computeCountdownDays,
  createBentoGridEditor,
  MetricCard,
  nudgeBentoItem,
  ProgressBreakdownCard,
  QuickSearchCard,
  reorderBentoItem,
  type ActionListLayout,
  type BentoGridConfig,
  type BentoGridItem,
  type BentoWidgetCategory,
  type BentoWidgetSpec,
  type CalloutTone,
  type CardGridSize,
  type CardLayout,
  type CardLayoutField,
  type CardLayoutLabels,
  type CardLayoutPreset,
  type CardSlotLayout,
  type MetricLayout,
  type ProgressBreakdownLayout,
  type QuickSearchLayout,
} from "studia-ui/cards";
import {
  AiIcon,
  CalendarIcon,
  CalculusIcon,
  CopyIcon,
  LightbulbIcon,
  LinearAlgebraIcon,
  ListIcon,
  LockIcon,
  NoteIcon,
  ProbabilityIcon,
  QuestionGraphIcon,
  ReviewIcon,
  ScratchpadIcon,
  SearchIcon,
  TargetIcon,
} from "studia-ui/icons";
import { t } from "./language";

const GRID_SIZE_LABEL: Record<CardGridSize, string> = {
  "1x1": "1×1",
  "1x2": "1×2",
  "2x1": "2×1",
  "2x2": "2×2",
};

function gridSizeTitle(size: CardGridSize): string {
  const [rows, cols] = size.split("x");
  return t(`${rows} row × ${cols} col`, `${rows} 行 × ${cols} 列`);
}

function CardSizeControl(props: {
  ariaLabel: string;
  value: CardLayout;
  onChange: (next: CardLayout) => void;
}) {
  return (
    <SegmentedControl<CardLayout>
      aria-label={props.ariaLabel}
      value={props.value}
      onValueChange={(next) => {
        if (next) props.onChange(next);
      }}
    >
      <SegmentedControlItem value="auto">Auto</SegmentedControlItem>
      <For each={CARD_GRID_SIZES}>
        {(size) => (
          <SegmentedControlItem value={size} title={gridSizeTitle(size)}>
            {GRID_SIZE_LABEL[size]}
          </SegmentedControlItem>
        )}
      </For>
    </SegmentedControl>
  );
}

function BentoPreviewGrid(props: {
  layout: CardLayout;
  autoClass?: string;
  ghost?: boolean;
  children: JSX.Element;
}) {
  const isGrid = () => props.layout !== "auto";
  const rows = () => (props.layout === "2x1" || props.layout === "2x2" ? 2 : 1);
  const showGhost = () =>
    Boolean(props.ghost) && (props.layout === "1x1" || props.layout === "2x1");

  return (
    <div class={isGrid() ? "pg-bento-grid" : props.autoClass}>
      {props.children}
      <Show when={showGhost()}>
        <div class="pg-bento-ghost" data-rows={rows()} aria-hidden="true" />
      </Show>
    </div>
  );
}

function BentoPreviewSlot(props: { layout: CardLayout; children: JSX.Element }) {
  return (
    <div
      class={props.layout === "auto" ? "min-w-0" : "pg-bento-slot"}
      data-size={props.layout === "auto" ? undefined : props.layout}
    >
      {props.children}
    </div>
  );
}

export function ProgressBreakdownCardExample() {
  const [progressLayout, setProgressLayout] = createSignal<ProgressBreakdownLayout>("auto");
  const [mastered, setMastered] = createSignal(64);
  const [fuzzy, setFuzzy] = createSignal(22);
  const unfamiliar = 14;
  const [clickedItem, setClickedItem] = createSignal<string | null>(null);

  const totalPracticed = () => mastered() + fuzzy() + unfamiliar;
  const overallPercent = () =>
    totalPracticed() === 0 ? 0 : Math.round((mastered() / totalPracticed()) * 100);

  return (
    <div class="flex flex-col gap-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "ProgressBreakdownCard — adaptive distribution & breakdown meters",
            "ProgressBreakdownCard — 自适应掌握分布与分项进度条",
          )}
        </span>
        <div class="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="xs"
            onClick={() => {
              setMastered((v) => v + 1);
              setFuzzy((v) => Math.max(0, v - 1));
            }}
          >
            {t("+1 Mastered", "+1 已掌握")}
          </Button>
          <CardSizeControl
            ariaLabel={t("Progress card layout", "统计卡布局")}
            value={progressLayout()}
            onChange={(next) => setProgressLayout(next)}
          />
        </div>
      </div>

      <BentoPreviewGrid layout={progressLayout()} ghost>
        <BentoPreviewSlot layout={progressLayout()}>
          <ProgressBreakdownCard
            layout={progressLayout()}
            icon={<TargetIcon variant="luminous" size={16} />}
            title={t("Mastery progress", "学习进度")}
            summary={`${t("Mastered", "已掌握")} ${mastered()}/${totalPracticed()}`}
            value={`${overallPercent()}%`}
            subtitle={t("Practiced mastery rate", "已练题库掌握率")}
            segments={[
              {
                id: "mastered",
                label: t("Mastered", "掌握"),
                value: mastered(),
                tone: "success",
              },
              { id: "fuzzy", label: t("Fuzzy", "模糊"), value: fuzzy(), tone: "warning" },
              {
                id: "unfamiliar",
                label: t("Unfamiliar", "不会"),
                value: unfamiliar,
                tone: "destructive",
              },
            ]}
            items={[
              {
                id: "calc",
                label: t("Calculus", "高等数学"),
                value: Math.min(mastered(), 40),
                max: 56,
                icon: <CalculusIcon size={14} />,
                onClick: () => setClickedItem(t("Calculus", "高等数学")),
              },
              {
                id: "la",
                label: t("Linear Algebra", "线性代数"),
                value: 14,
                max: 24,
                icon: <LinearAlgebraIcon size={14} />,
                onClick: () => setClickedItem(t("Linear Algebra", "线性代数")),
              },
              {
                id: "prob",
                label: t("Probability", "概率统计"),
                value: 10,
                max: 20,
                icon: <ProbabilityIcon size={14} />,
                onClick: () => setClickedItem(t("Probability", "概率统计")),
              },
            ]}
          />
        </BentoPreviewSlot>
      </BentoPreviewGrid>

      <Show when={clickedItem()}>
        {(name) => (
          <span role="status" class="text-xs text-st-muted">
            {t("Selected breakdown row", "点击分项")}: {name()}
          </span>
        )}
      </Show>
    </div>
  );
}

export function MetricCardExample() {
  const [metricLayout, setMetricLayout] = createSignal<MetricLayout>("auto");
  const targetDateStr = createMemo(() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 42);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  });
  const daysLeft = () => computeCountdownDays(targetDateStr()) ?? 42;

  return (
    <div class="flex flex-col gap-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t("MetricCard — countdown & KPI tiles", "MetricCard — 倒计时与核心指标卡")}
        </span>
        <CardSizeControl
          ariaLabel={t("Metric card layout", "指标卡布局")}
          value={metricLayout()}
          onChange={(next) => setMetricLayout(next)}
        />
      </div>

      <BentoPreviewGrid
        layout={metricLayout()}
        autoClass="grid grid-cols-1 gap-3 @[640px]/catalog:grid-cols-2"
      >
        <BentoPreviewSlot layout={metricLayout()}>
          <MetricCard
            layout={metricLayout()}
            tone="destructive"
            icon={<CalendarIcon variant="luminous" size={16} />}
            title={t("Exam countdown", "目标倒计时")}
            value={daysLeft()}
            unit={t("days", "天")}
            badge={t("6 weeks left", "约 6 周")}
            caption={t("Target schedule on track", "按节奏推进")}
            details={[
              { label: t("Target date", "目标日期"), value: targetDateStr() },
              { label: t("Daily pace", "每日建议"), value: t("18 items", "18 题") },
            ]}
          />
        </BentoPreviewSlot>

        <BentoPreviewSlot layout={metricLayout()}>
          <MetricCard
            layout={metricLayout()}
            tone="accent"
            icon={<TargetIcon variant="duotone" size={16} />}
            title={t("Weekly accuracy", "本周正确率")}
            value="86.4%"
            badge="+4.2%"
            caption={t("128 items completed", "本周已完成 128 题")}
            details={[
              { label: t("Streak", "连续天数"), value: t("12 days", "12 天") },
              { label: t("Avg time", "平均用时"), value: "3m 10s" },
            ]}
          />
        </BentoPreviewSlot>
      </BentoPreviewGrid>
    </div>
  );
}

export function ActionListCardExample() {
  const [actionLayout, setActionLayout] = createSignal<ActionListLayout>("auto");
  const [lastAction, setLastAction] = createSignal<string | null>(null);

  return (
    <div class="flex flex-col gap-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t("ActionListCard — deck resume & due queue", "ActionListCard — 题单续学与今日复习")}
        </span>
        <CardSizeControl
          ariaLabel={t("Action list card size", "行动列表卡尺寸")}
          value={actionLayout()}
          onChange={(next) => setActionLayout(next)}
        />
      </div>

      <BentoPreviewGrid
        layout={actionLayout()}
        autoClass="grid grid-cols-1 gap-3 @[640px]/catalog:grid-cols-2"
      >
        <BentoPreviewSlot layout={actionLayout()}>
          <ActionListCard
            layout={actionLayout()}
            icon={<ListIcon variant="luminous" size={16} />}
            title={t("Continue learning", "继续学习")}
            meta="42 / 120"
            heading={t("Core Calculus 120", "高等数学核心 120 题")}
            progress={{
              value: 42,
              max: 120,
              ariaLabel: t("Deck completion", "题单完成进度"),
            }}
            items={[
              {
                id: "q-1",
                title: t("Limits — Squeeze Theorem", "数列极限 · 夹逼准则"),
                subtitle: t("Chapter 1 · Functions & Limits", "第一章 · 函数与极限"),
                onClick: () =>
                  setLastAction(t("Opened Limits — Squeeze Theorem", "打开：数列极限 · 夹逼准则")),
              },
              {
                id: "q-2",
                title: t("Rolle & Lagrange Mean Value", "罗尔定理与拉格朗日中值定理"),
                subtitle: t("Chapter 3 · Differential Calculus", "第三章 · 微分中值定理"),
                onClick: () => setLastAction(t("Opened Mean Value Theorems", "打开：中值定理")),
              },
            ]}
            actionLabel={t("Continue", "继续练习")}
            actionVariant="secondary"
            onAction={() =>
              setLastAction(t("Resumed Core Calculus 120", "继续练习：高等数学核心 120 题"))
            }
          />
        </BentoPreviewSlot>

        <BentoPreviewSlot layout={actionLayout()}>
          <ActionListCard
            layout={actionLayout()}
            icon={<ReviewIcon variant="luminous" size={16} />}
            title={t("Due today", "今日复习")}
            metric={{ value: 8, label: t("due items", "题待复习") }}
            items={[
              {
                id: "r-1",
                title: t("Integration by Parts", "分部积分法典型错题"),
                subtitle: t("Last rated: Fuzzy", "上次评价：模糊"),
                meta: "2d",
                onClick: () => setLastAction(t("Launched review #1", "开始复习：分部积分法")),
              },
              {
                id: "r-2",
                title: t("Matrix Diagonalization", "相似矩阵与对角化"),
                subtitle: t("Last rated: Unfamiliar", "上次评价：不会"),
                meta: "1d",
                onClick: () => setLastAction(t("Launched review #2", "开始复习：相似矩阵与对角化")),
              },
            ]}
            actionLabel={t("Review 8 items", "开始复习 8 题")}
            actionVariant="primary"
            onAction={() => setLastAction(t("Started full due queue", "开始全部今日复习"))}
          />
        </BentoPreviewSlot>
      </BentoPreviewGrid>

      <Show when={lastAction()}>
        {(msg) => (
          <div role="status" class="flex items-center gap-2 text-xs text-st-muted">
            <PgBadge tone="accent">{t("Action", "触发动作")}</PgBadge>
            <span>{msg()}</span>
          </div>
        )}
      </Show>
    </div>
  );
}

export function QuickSearchCardExample() {
  const [searchLayout, setSearchLayout] = createSignal<QuickSearchLayout>("auto");
  const [searchValue, setSearchValue] = createSignal("");
  const [submittedQuery, setSubmittedQuery] = createSignal<string | null>(null);

  return (
    <div class="flex flex-col gap-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t("QuickSearchCard — grouped chips & instant search", "QuickSearchCard — 快捷搜题")}
        </span>
        <CardSizeControl
          ariaLabel={t("Quick search card size", "快捷搜题卡尺寸")}
          value={searchLayout()}
          onChange={(next) => setSearchLayout(next)}
        />
      </div>

      <BentoPreviewGrid layout={searchLayout()} ghost>
        <BentoPreviewSlot layout={searchLayout()}>
          <QuickSearchCard
            layout={searchLayout()}
            icon={<SearchIcon variant="luminous" size={16} />}
            title={t("Quick search", "快捷搜题")}
            value={searchValue()}
            onValueChange={setSearchValue}
            placeholder={t("Search topics, chapters, or years…", "搜考点、章节或年份…")}
            clearLabel={t("Clear query", "清空搜索")}
            submitLabel={t("Search", "查找")}
            onSubmit={(q) => setSubmittedQuery(q)}
            groups={[
              {
                id: "hot",
                label: t("Popular", "热门考点"),
                items: [
                  t("Limits", "极限"),
                  t("Mean value", "中值定理"),
                  t("Definite integral", "定积分"),
                  t("Eigenvalues", "特征值"),
                ],
              },
              {
                id: "subjects",
                label: t("Subjects", "学科直达"),
                items: [
                  t("Calculus", "高等数学"),
                  t("Linear Algebra", "线性代数"),
                  t("Probability", "概率论与数理统计"),
                ],
              },
            ]}
          />
        </BentoPreviewSlot>
      </BentoPreviewGrid>

      <Show when={submittedQuery() !== null}>
        <div class="flex flex-wrap items-center gap-2 text-xs text-st-muted" role="status">
          <PgBadge variant="outline">
            {t("Submitted", "已检索")}: {submittedQuery() || t("(empty)", "（空）")}
          </PgBadge>
        </div>
      </Show>
    </div>
  );
}

export function CalloutCardExample() {
  const [calloutTone, setCalloutTone] = createSignal<CalloutTone>("blue");
  const [calloutClicks, setCalloutClicks] = createSignal(0);

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "CalloutCard — interactive gate & static empty state",
            "CalloutCard — 居中引导与静态空状态卡",
          )}
        </span>
        <SegmentedControl<CalloutTone>
          aria-label={t("Callout tone", "提示卡片色调")}
          value={calloutTone()}
          onValueChange={(next) => {
            if (next) setCalloutTone(next);
          }}
        >
          <SegmentedControlItem value="blue">{t("Blue", "蓝")}</SegmentedControlItem>
          <SegmentedControlItem value="orange">{t("Orange", "橙")}</SegmentedControlItem>
          <SegmentedControlItem value="green">{t("Green", "绿")}</SegmentedControlItem>
          <SegmentedControlItem value="accent">{t("Accent", "主题")}</SegmentedControlItem>
          <SegmentedControlItem value="neutral">{t("Neutral", "中性")}</SegmentedControlItem>
        </SegmentedControl>
      </div>

      <div class="grid grid-cols-1 gap-3 @[640px]/catalog:grid-cols-2">
        <CalloutCard
          tone={calloutTone()}
          icon={<LockIcon variant="duotone" size={22} />}
          title={t("Sign in to sync progress", "登录以同步学习进度")}
          description={t(
            "Resume from your last question across desktop and mobile",
            "登录后从上次练习的位置继续，双端同步记录",
          )}
          actionLabel={t("Sign in now", "立即登录")}
          ariaHasPopup="dialog"
          onClick={() => setCalloutClicks((c) => c + 1)}
        />

        <CalloutCard
          tone="green"
          icon={<ReviewIcon variant="duotone" size={22} />}
          title={t("All caught up for today", "今日复习已全部清空")}
          description={t(
            "Static surface mode without click handler — suitable for empty-queue milestones.",
            "无点击回调的静态空状态模式，适用于待办清空或阶段完成占位。",
          )}
        />
      </div>

      <Show when={calloutClicks() > 0}>
        <div class="flex flex-wrap items-center gap-2 text-xs text-st-muted" role="status">
          <PgBadge tone="accent">
            {t("Callout clicks", "占位卡点击")}: {calloutClicks()}
          </PgBadge>
        </div>
      </Show>
    </div>
  );
}

type DemoCardFieldId =
  | "index"
  | "source"
  | "chapter"
  | "statusMeta"
  | "reviewSchedule"
  | "graph"
  | "related"
  | "note"
  | "answer"
  | "analysis"
  | "ai"
  | "addToList"
  | "mastery"
  | "copyQuestion";

const INITIAL_DEMO_LAYOUT: CardSlotLayout<DemoCardFieldId> = {
  topLeft: ["index", "source"],
  topRight: [],
  bottomLeft: ["answer", "analysis", "note", "ai"],
  bottomRight: ["mastery"],
};

export function CardLayoutCustomizerExample() {
  const [layout, setLayout] = createSignal<CardSlotLayout<DemoCardFieldId>>(INITIAL_DEMO_LAYOUT);
  const [dialogOpen, setDialogOpen] = createSignal(false);
  const [activePanel, setActivePanel] = createSignal<"answer" | "analysis" | "note" | "ai" | null>(
    null,
  );
  const [mastery, setMastery] = createSignal<"unfamiliar" | "fuzzy" | "mastered">("fuzzy");
  const [savedToList, setSavedToList] = createSignal(false);
  const [copied, setCopied] = createSignal(false);

  const togglePanel = (panel: "answer" | "analysis" | "note" | "ai") =>
    setActivePanel((prev) => (prev === panel ? null : panel));

  const fields = (): readonly CardLayoutField<DemoCardFieldId>[] => [
    { id: "index", label: t("Index", "题号"), defaultSlot: "topLeft" },
    {
      id: "source",
      label: t("Source & videos", "题源与视频"),
      shortLabel: t("Source", "题源与视频"),
      defaultSlot: "topLeft",
    },
    {
      id: "chapter",
      label: t("Chapter", "章节分类"),
      shortLabel: t("Chapter", "章节"),
      defaultSlot: "topLeft",
    },
    {
      id: "statusMeta",
      label: t("Status & date", "状态与日期"),
      shortLabel: t("Status", "状态与日期"),
      defaultSlot: "topRight",
    },
    { id: "reviewSchedule", label: t("Due schedule", "复习排期"), defaultSlot: "topRight" },
    { id: "graph", label: t("Graph", "题网"), defaultSlot: "topRight" },
    { id: "related", label: t("Related", "相关内容"), defaultSlot: "topRight" },
    { id: "note", label: t("Notes", "笔记"), defaultSlot: "bottomLeft" },
    { id: "answer", label: t("Answer", "答案"), defaultSlot: "bottomLeft" },
    { id: "analysis", label: t("Explanation", "解析"), defaultSlot: "bottomLeft" },
    {
      id: "ai",
      label: t("AI Tutor", "AI 快捷辅导"),
      shortLabel: "AI",
      defaultSlot: "bottomLeft",
    },
    { id: "addToList", label: t("Save to list", "加入题单"), defaultSlot: "bottomRight" },
    {
      id: "mastery",
      label: t("Mastery pills", "掌握度三键"),
      shortLabel: t("Again/Fuzzy/Mastered", "不会/模糊/掌握"),
      defaultSlot: "bottomRight",
    },
    { id: "copyQuestion", label: t("Copy question", "复制题目"), defaultSlot: "bottomLeft" },
  ];

  const presets = (): readonly CardLayoutPreset<DemoCardFieldId>[] => [
    {
      id: "standard",
      label: t("Standard", "标准刷题"),
      layout: {
        topLeft: ["index", "source"],
        topRight: [],
        bottomLeft: ["answer", "analysis", "note", "ai"],
        bottomRight: ["mastery"],
      },
    },
    {
      id: "blind",
      label: t("Blind mode", "防剧透盲刷"),
      layout: {
        topLeft: ["index"],
        topRight: [],
        bottomLeft: ["answer", "analysis"],
        bottomRight: ["mastery"],
      },
    },
    {
      id: "minimal",
      label: t("Minimal", "极简看题"),
      layout: {
        topLeft: ["index", "source"],
        topRight: [],
        bottomLeft: [],
        bottomRight: [],
      },
    },
  ];

  const labels = (): CardLayoutLabels => ({
    title: t("Customize card layout", "自定义题卡"),
    description: t(
      "Drag or click fields to move across the 4 card slots, or toggle visibility.",
      "拖动或点选字段即可调整位置与顺序，点击 × / + 快速开关，实时生效。",
    ),
    reset: t("Reset", "恢复默认"),
    closeLabel: t("Close", "关闭"),
    presetsAriaLabel: t("Layout presets", "题卡布局预设"),
    slots: {
      topLeft: t("Top Left", "顶栏左"),
      topRight: t("Top Right", "顶栏右"),
      bottomLeft: t("Bottom Left", "底栏左"),
      bottomRight: t("Bottom Right", "底栏右"),
    },
    bodyPlaceholder: t("Question stem & options (fixed)", "题干与选项（固定）"),
    emptySlotPlaceholder: t("Drop here", "拖入此处"),
    bottomEmptyHint: t(
      "Bottom slots are empty; footer collapses automatically.",
      "底栏已清空，题卡将自动折叠底栏区域",
    ),
    pinnedOverflowTooltip: t(
      "Pinned to top right; hidden actions stay available here.",
      "始终保留在顶栏最右侧，隐藏的操作会自动收纳于此",
    ),
    hiddenTrayTitle: t("Hidden fields", "未显示 · 操作项自动收纳"),
    hiddenEmptyHint: t(
      "All fields are visible. Click × on a chip above to hide it.",
      "所有字段均已显示在题卡上，可点击上方字段的 × 隐藏。",
    ),
    hiddenCountLabel: (n) => t(`${n} hidden`, `${n} 项`),
    selectedPrefix: (name) => t(`Selected: ${name}`, `已选「${name}」`),
    moveLeftLabel: t("Move left", "左移一位"),
    moveRightLabel: t("Move right", "右移一位"),
    hideLabel: t("Hide", "隐藏"),
    hideFieldAriaLabel: (name) => t(`Hide ${name}`, `隐藏${name}`),
    showFieldAriaLabel: (name) => t(`Show ${name}`, `显示${name}`),
  });

  const renderPreviewField = (id: DemoCardFieldId) => (
    <Switch>
      <Match when={id === "index"}>
        <span
          data-preview-field="index"
          class="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-st-surface-subtle text-xs font-semibold text-st-foreground tabular-nums"
        >
          1
        </span>
      </Match>
      <Match when={id === "source"}>
        <span
          data-preview-field="source"
          class="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-st-muted"
        >
          <span class="truncate">{t("2024 Exam I · #11", "2024 考研数一 · 真题")}</span>
          <svg
            aria-hidden="true"
            class="size-3.5 shrink-0 text-st-subtle-foreground"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          >
            <circle cx="8" cy="8" r="6" />
            <path d="M6.75 5.75 10.5 8l-3.75 2.25Z" fill="currentColor" stroke="none" />
          </svg>
        </span>
      </Match>
      <Match when={id === "chapter"}>
        <span
          data-preview-field="chapter"
          class="inline-flex max-w-52 shrink items-center truncate rounded-full bg-st-surface-subtle px-2.5 py-0.5 text-xs font-medium text-st-muted"
        >
          {t("Calculus · Limits", "高数 · 极限与连续")}
        </span>
      </Match>
      <Match when={id === "statusMeta"}>
        <span
          data-preview-field="statusMeta"
          class="inline-flex shrink-0 items-center gap-1 text-xs text-st-subtle-foreground tabular-nums"
        >
          <span class="inline-flex items-center gap-1.5 rounded-full bg-st-surface-subtle px-2.5 py-0.5 font-medium text-st-foreground">
            <span
              class={[
                "size-1.5 rounded-full",
                mastery() === "mastered"
                  ? "bg-st-success"
                  : mastery() === "unfamiliar"
                    ? "bg-st-destructive"
                    : "bg-st-warning",
              ]}
              aria-hidden="true"
            />
            <span>
              {mastery() === "mastered"
                ? t("Mastered", "掌握")
                : mastery() === "unfamiliar"
                  ? t("Again", "不会")
                  : t("Fuzzy", "模糊")}
            </span>
          </span>
          <span>{t("Yesterday", "昨天")}</span>
        </span>
      </Match>
      <Match when={id === "reviewSchedule"}>
        <span
          data-preview-field="reviewSchedule"
          class="shrink-0 whitespace-nowrap rounded-full bg-st-warning-bg px-2 py-0.5 text-[11px] font-medium text-st-warning tabular-nums"
        >
          {t("Due today", "今日待复习")}
        </span>
      </Match>
      <Match when={id === "graph"}>
        <Button
          data-preview-field="graph"
          variant="ghost"
          size="sm"
          class="shrink-0 gap-1 px-2 text-xs text-st-muted"
        >
          <QuestionGraphIcon size="xs" />
          <span>{t("Graph", "题网")}</span>
        </Button>
      </Match>
      <Match when={id === "related"}>
        <Button
          data-preview-field="related"
          variant="ghost"
          size="sm"
          class="shrink-0 px-2 text-xs text-st-muted"
        >
          {t("Related", "相关内容")}
        </Button>
      </Match>
      <Match when={id === "answer"}>
        <Button
          data-preview-field="answer"
          variant="ghost"
          size="sm"
          aria-pressed={activePanel() === "answer" ? "true" : "false"}
          onClick={() => togglePanel("answer")}
          class={[
            "shrink-0 gap-1.5 px-2 text-xs",
            activePanel() === "answer"
              ? "bg-st-surface-subtle font-medium text-st-foreground"
              : "text-st-muted",
          ]}
        >
          <svg
            aria-hidden="true"
            class="size-3.5 shrink-0"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M1.5 8s2.4-4 6.5-4 6.5 4 6.5 4-2.4 4-6.5 4-6.5-4-6.5-4Z" />
            <circle cx="8" cy="8" r="1.75" />
          </svg>
          <span>{t("Answer", "答案")}</span>
        </Button>
      </Match>
      <Match when={id === "analysis"}>
        <Button
          data-preview-field="analysis"
          variant="ghost"
          size="sm"
          aria-pressed={activePanel() === "analysis" ? "true" : "false"}
          onClick={() => togglePanel("analysis")}
          class={[
            "shrink-0 gap-1.5 px-2 text-xs",
            activePanel() === "analysis"
              ? "bg-st-surface-subtle font-medium text-st-foreground"
              : "text-st-muted",
          ]}
        >
          <LightbulbIcon size="sm" active={activePanel() === "analysis"} />
          <span>{t("Explanation", "解析")}</span>
        </Button>
      </Match>
      <Match when={id === "note"}>
        <Button
          data-preview-field="note"
          variant="ghost"
          size="sm"
          aria-pressed={activePanel() === "note" ? "true" : "false"}
          onClick={() => togglePanel("note")}
          class={[
            "shrink-0 gap-1.5 px-2 text-xs",
            activePanel() === "note"
              ? "bg-st-surface-subtle font-medium text-st-foreground"
              : "text-st-muted",
          ]}
        >
          <NoteIcon size="sm" active={activePanel() === "note"} />
          <span>{t("Notes", "笔记")}</span>
          <span class="size-1.5 rounded-full bg-st-accent" aria-hidden="true" />
        </Button>
      </Match>
      <Match when={id === "ai"}>
        <Button
          data-preview-field="ai"
          variant="ghost"
          size="sm"
          aria-pressed={activePanel() === "ai" ? "true" : "false"}
          onClick={() => togglePanel("ai")}
          class={[
            "shrink-0 gap-1.5 px-2 text-xs",
            activePanel() === "ai"
              ? "bg-st-surface-subtle font-medium text-st-foreground"
              : "text-st-muted",
          ]}
        >
          <AiIcon size="sm" active={activePanel() === "ai"} />
          <span>AI</span>
        </Button>
      </Match>
      <Match when={id === "addToList"}>
        <Button
          data-preview-field="addToList"
          variant="ghost"
          size="sm"
          aria-pressed={savedToList() ? "true" : "false"}
          onClick={() => setSavedToList((v) => !v)}
          class={[
            "shrink-0 gap-1 px-2 text-xs",
            savedToList() ? "text-st-accent-text" : "text-st-muted",
          ]}
        >
          <ListIcon size="sm" active={savedToList()} />
          <span>{t("List", "题单")}</span>
          <Show when={savedToList()}>
            <span class="text-[11px] tabular-nums">1</span>
          </Show>
        </Button>
      </Match>
      <Match when={id === "copyQuestion"}>
        <Button
          data-preview-field="copyQuestion"
          variant="ghost"
          size="sm"
          onClick={() => setCopied((v) => !v)}
          class="shrink-0 gap-1 px-2 text-xs text-st-muted"
        >
          <CopyIcon size="xs" />
          <span>{copied() ? t("Copied", "已复制") : t("Copy", "复制题目")}</span>
        </Button>
      </Match>
      <Match when={id === "mastery"}>
        <ToggleGroup
          data-preview-field="mastery"
          aria-label={t("Mastery rating", "标记熟练度")}
          deselectable={false}
          value={[mastery()]}
          onValueChange={(next) => {
            const picked = next[0] as "unfamiliar" | "fuzzy" | "mastered" | undefined;
            if (picked) setMastery(picked);
          }}
          class="pg-mastery-track shrink-0"
        >
          <Toggle
            value="unfamiliar"
            data-active-tone={mastery() === "unfamiliar" ? "unfamiliar" : undefined}
            class="pg-mastery-btn"
          >
            <span class="pg-mastery-dot" data-tone="destructive" aria-hidden="true" />
            <span>{t("Again", "不会")}</span>
          </Toggle>
          <Toggle
            value="fuzzy"
            data-active-tone={mastery() === "fuzzy" ? "fuzzy" : undefined}
            class="pg-mastery-btn"
          >
            <span class="pg-mastery-dot" data-tone="warning" aria-hidden="true" />
            <span>{t("Fuzzy", "模糊")}</span>
          </Toggle>
          <Toggle
            value="mastered"
            data-active-tone={mastery() === "mastered" ? "mastered" : undefined}
            class="pg-mastery-btn"
          >
            <span class="pg-mastery-dot" data-tone="success" aria-hidden="true" />
            <span>{t("Mastered", "掌握")}</span>
          </Toggle>
        </ToggleGroup>
      </Match>
    </Switch>
  );

  const hasBottom = () => layout().bottomLeft.length > 0 || layout().bottomRight.length > 0;

  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "Live card preview synced with CardLayoutCustomizer & Dialog",
            "实时题卡预览（与行内编辑器及弹窗同步）",
          )}
        </span>
        <Button variant="secondary" size="sm" onClick={() => setDialogOpen(true)}>
          {t("Open in dialog", "在弹窗中自定义…")}
        </Button>
      </div>

      <section class="st-surface rounded-2xl px-5 py-5 sm:px-7 sm:py-6">
        <div class="st-no-scrollbar flex flex-nowrap items-center justify-between gap-2.5 overflow-x-auto">
          <div class="flex min-w-0 flex-1 flex-nowrap items-center gap-2">
            <For each={layout().topLeft}>{(id) => renderPreviewField(id)}</For>
          </div>
          <div class="flex shrink-0 flex-nowrap items-center justify-end gap-1.5">
            <For each={layout().topRight}>{(id) => renderPreviewField(id)}</For>
            <Button variant="ghost" size="sm" class="shrink-0 gap-1 px-2 text-xs text-st-muted">
              <ScratchpadIcon size="sm" />
              <span>{t("Scratchpad", "演草")}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              aria-label={t("Customize card layout", "更多题目操作 / 自定义题卡")}
              onClick={() => setDialogOpen(true)}
              class="shrink-0 text-st-subtle-foreground"
            >
              <svg aria-hidden="true" class="size-4" viewBox="0 0 16 16" fill="currentColor">
                <circle cx="8" cy="3.25" r="1.25" />
                <circle cx="8" cy="8" r="1.25" />
                <circle cx="8" cy="12.75" r="1.25" />
              </svg>
            </Button>
          </div>
        </div>

        <p class="mt-4.5 text-[15px] leading-relaxed text-st-foreground">
          {t(
            "Evaluate the limit lim(x→0) (sin x − x) / x³ and verify with Taylor expansion.",
            "求极限 lim(x→0) (sin x − x) / x³，并用泰勒展开验证结果。",
          )}
        </p>

        <Show when={hasBottom()}>
          <div class="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-2 border-t border-st-separator pt-3.5">
            <div class="flex max-w-full flex-wrap items-center gap-1.5 empty:hidden">
              <For each={layout().bottomLeft}>{(id) => renderPreviewField(id)}</For>
            </div>
            <div class="ml-auto flex max-w-full flex-wrap items-center justify-end gap-1.5 empty:hidden">
              <For each={layout().bottomRight}>{(id) => renderPreviewField(id)}</For>
            </div>
          </div>
        </Show>

        <Show when={activePanel() !== null}>
          <div class="mt-3 rounded-xl bg-st-surface-subtle/70 px-4 py-2.5 text-sm leading-relaxed text-st-foreground">
            <Show when={activePanel() === "answer"}>
              <span class="font-medium text-st-muted">{t("Answer: ", "参考答案：")}</span>
              <span class="font-semibold tabular-nums">−1/6</span>
            </Show>
            <Show when={activePanel() === "analysis"}>
              <span>
                {t(
                  "Taylor expansion: sin x = x − x³/6 + o(x³), so (sin x − x) / x³ → −1/6 as x → 0.",
                  "由泰勒展开 sin x = x − x³/6 + o(x³)，代入得 (sin x − x) / x³ = −1/6 + o(1) → −1/6。",
                )}
              </span>
            </Show>
            <Show when={activePanel() === "note"}>
              <span class="text-st-muted">
                {t(
                  "Note: Remember higher-order Peano remainder avoids L'Hôpital repetition.",
                  "笔记：使用三阶佩亚诺余项展开比反复洛必达更快且不易出错。",
                )}
              </span>
            </Show>
            <Show when={activePanel() === "ai"}>
              <span class="text-st-muted">
                {t(
                  "AI Tutor: Try expanding sin x around 0 to x³ — notice the x term cancels cleanly.",
                  "AI 辅导：优先观察分母为 x³，将 sin x 展开至三阶佩亚诺余项即可消去一次项。",
                )}
              </span>
            </Show>
          </div>
        </Show>
      </section>

      <CardLayoutCustomizer
        layout={layout()}
        onLayoutChange={setLayout}
        fields={fields()}
        presets={presets()}
        defaultLayout={INITIAL_DEMO_LAYOUT}
        pinnedTopRight
        labels={labels()}
      />

      <CardLayoutCustomizerDialog
        open={dialogOpen()}
        onOpenChange={setDialogOpen}
        layout={layout()}
        onLayoutChange={setLayout}
        fields={fields()}
        presets={presets()}
        defaultLayout={INITIAL_DEMO_LAYOUT}
        pinnedTopRight
        labels={labels()}
      />
    </div>
  );
}

type DemoWidgetId = "progress" | "countdown" | "focus" | "note";
type DemoWidgetCategory = "overview" | "tools";

const DEMO_WIDGETS: Record<DemoWidgetId, BentoWidgetSpec<DemoWidgetId>> = {
  progress: {
    id: "progress",
    label: "Mastery",
    category: "overview",
    description: "Weekly progress breakdown",
    defaultW: 2,
    defaultH: 2,
    minW: 2,
    minH: 1,
    maxW: 4,
    maxH: 2,
  },
  countdown: {
    id: "countdown",
    label: "Countdown",
    category: "overview",
    description: "Target date milestone",
    defaultW: 1,
    defaultH: 1,
    minW: 1,
    minH: 1,
    maxW: 2,
    maxH: 2,
  },
  focus: {
    id: "focus",
    label: "Focus Block",
    category: "tools",
    description: "Timed session target",
    defaultW: 1,
    defaultH: 1,
    minW: 1,
    minH: 1,
    maxW: 2,
    maxH: 2,
  },
  note: {
    id: "note",
    label: "Quick Memo",
    category: "tools",
    description: "Repeatable reminder card",
    allowMultiple: true,
    defaultW: 2,
    defaultH: 1,
    minW: 1,
    minH: 1,
    maxW: 4,
    maxH: 2,
  },
};

const DEMO_WIDGET_LIST: readonly BentoWidgetSpec<DemoWidgetId>[] = [
  DEMO_WIDGETS.progress,
  DEMO_WIDGETS.countdown,
  DEMO_WIDGETS.focus,
  DEMO_WIDGETS.note,
];

const DEMO_GRID_CONFIG: BentoGridConfig<DemoWidgetId> = {
  cols: 4,
  maxRows: 6,
  minEditRows: 3,
  widgets: DEMO_WIDGETS,
};

const INITIAL_BENTO_ITEMS: readonly BentoGridItem<DemoWidgetId>[] = [
  { instanceId: "progress", widgetId: "progress", col: 0, row: 0, colSpan: 2, rowSpan: 2 },
  { instanceId: "countdown", widgetId: "countdown", col: 2, row: 0, colSpan: 1, rowSpan: 1 },
];

export function BentoGridEditorExample() {
  const [items, setItems] = createSignal<BentoGridItem<DemoWidgetId>[]>([...INITIAL_BENTO_ITEMS]);

  const editor = createBentoGridEditor<DemoWidgetId>({
    items,
    onCommit: (next) => setItems(next),
    widgets: DEMO_WIDGETS,
    cols: 4,
    maxRows: 6,
    minEditRows: 3,
    minCanvasWidth: 320,
  });

  const categories = createMemo<readonly BentoWidgetCategory<DemoWidgetCategory>[]>(() => [
    { id: "overview", label: t("Overview", "概览") },
    { id: "tools", label: t("Tools", "工具") },
  ]);

  function moveSelected(dir: -1 | 1) {
    const id = editor.selectedInstanceId();
    if (!id) return;
    const next = reorderBentoItem(items(), id, dir, DEMO_GRID_CONFIG);
    if (next) setItems(next);
  }

  function nudgeSelected(dCol: number, dRow: number) {
    const id = editor.selectedInstanceId();
    if (!id) return;
    const next = nudgeBentoItem(items(), id, dCol, dRow, DEMO_GRID_CONFIG);
    if (next) setItems(next);
  }

  function removeItem(instanceId: string) {
    setItems((prev) => prev.filter((item) => item.instanceId !== instanceId));
    if (editor.selectedInstanceId() === instanceId) {
      editor.setSelectedInstanceId(null);
    }
  }

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "createBentoGridEditor + BentoWidgetDock — collision-free 4-column Bento arrangement",
            "createBentoGridEditor + BentoWidgetDock — 4 列画布与无挤压碰撞编排",
          )}
        </span>

        <div class="flex flex-wrap items-center gap-1.5">
          <Show when={editor.editMode()}>
            <BentoWidgetDock
              editor={editor}
              widgets={DEMO_WIDGET_LIST}
              categories={categories()}
              labels={{
                triggerLabel: t("Widgets", "组件库"),
                triggerAriaLabel: t("Open widget dock", "打开组件库"),
                addButton: t("+ Add", "+ 添加"),
                addedButton: t("Added", "已添加"),
                allowMultipleBadge: t("Multi", "可多放"),
                noSpaceNotice: t("Canvas full — remove or shrink a card", "画布暂无空位"),
              }}
            />
          </Show>
          <Button
            variant={editor.editMode() ? "primary" : "secondary"}
            size="xs"
            onClick={editor.toggleEditMode}
          >
            {editor.editMode() ? t("Done", "完成") : t("Customize Grid", "编辑画布")}
          </Button>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              setItems([...INITIAL_BENTO_ITEMS]);
              editor.setSelectedInstanceId(null);
            }}
          >
            {t("Reset", "重置")}
          </Button>
        </div>
      </div>

      <Show when={editor.editMode() && editor.selectedInstanceId()}>
        <div class="flex flex-wrap items-center gap-1.5 rounded-xl border border-st-separator bg-st-surface-subtle/70 px-3 py-1.5 text-xs">
          <span class="text-st-muted">
            {t("Selected:", "已选卡片：")} <strong>{editor.selectedInstanceId()}</strong>
          </span>
          <Button variant="ghost" size="xs" onClick={() => nudgeSelected(-1, 0)}>
            ←
          </Button>
          <Button variant="ghost" size="xs" onClick={() => nudgeSelected(1, 0)}>
            →
          </Button>
          <Button variant="ghost" size="xs" onClick={() => moveSelected(-1)}>
            {t("Earlier", "前移")}
          </Button>
          <Button variant="ghost" size="xs" onClick={() => moveSelected(1)}>
            {t("Later", "后移")}
          </Button>
        </div>
      </Show>

      <div
        ref={editor.setGridCanvasEl}
        class="relative grid grid-cols-4 gap-3 rounded-2xl border border-dashed border-st-separator bg-st-surface-subtle/35 p-3"
        style={{
          "grid-template-rows": `repeat(${editor.canvasRows()}, minmax(68px, auto))`,
        }}
      >
        <For each={editor.orderedDisplayedItems()}>
          {(item) => {
            const spec = () => DEMO_WIDGETS[item.widgetId];
            const isSelected = () => editor.selectedInstanceId() === item.instanceId;
            return (
              <div
                tabindex={editor.editMode() ? 0 : undefined}
                data-selected={isSelected() ? "true" : undefined}
                onClick={() => {
                  if (editor.editMode()) editor.setSelectedInstanceId(item.instanceId);
                }}
                onPointerDown={(e) => {
                  if (editor.editMode()) editor.startCardMove(e, item);
                }}
                style={{
                  "grid-column": `${item.col + 1} / span ${item.colSpan}`,
                  "grid-row": `${item.row + 1} / span ${item.rowSpan}`,
                }}
                class={[
                  "st-surface flex flex-col justify-between rounded-xl p-3 transition-colors",
                  editor.editMode() ? "cursor-grab select-none active:cursor-grabbing" : "",
                  isSelected() ? "ring-2 ring-st-accent" : "",
                ]}
              >
                <div class="flex items-start justify-between gap-2">
                  <span class="text-xs font-semibold text-st-foreground">{spec().label}</span>
                  <Show when={editor.editMode()}>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeItem(item.instanceId);
                      }}
                      class="rounded-md px-1.5 py-0.5 text-[11px] text-st-destructive-text hover:bg-st-surface-hover"
                    >
                      ×
                    </button>
                  </Show>
                </div>
                <div class="flex items-center justify-between text-[11px] text-st-subtle-foreground tabular-nums">
                  <span>{spec().description}</span>
                  <span>
                    ({item.col},{item.row}) · {item.colSpan}×{item.rowSpan}
                  </span>
                </div>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
}
