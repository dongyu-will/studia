import { createMemo, createSignal, For, Match, onCleanup, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  Button,
  Input,
  SegmentedControl,
  SegmentedControlItem,
  Switch as StSwitch,
  Toggle,
  ToggleGroup,
} from "studia-ui";
import { PgBadge } from "./PlaygroundPrimitives";
import {
  ACTION_LIST_LAYOUTS,
  ActionListCard,
  ACTIVITY_HEATMAP_LAYOUTS,
  ActivityHeatmapCard,
  BentoWidgetDock,
  CalloutCard,
  CardLayoutCustomizer,
  CardLayoutCustomizerDialog,
  CardSettingsDialog,
  CardSettingsField,
  ChecklistCard,
  computeCountdownDays,
  createBentoGridEditor,
  createPomodoroTimer,
  DEFAULT_POMODORO_PRESETS,
  MetricCard,
  nudgeBentoItem,
  parseActionListLayout,
  PomodoroCard,
  ProgressBreakdownCard,
  QuickNoteCard,
  QuickSearchCard,
  reorderBentoItem,
  TrendCard,
  type ActionListLayout,
  type ActivityHeatmapDay,
  type ActivityHeatmapLayout,
  type ActivityHeatmapTone,
  type BentoGridConfig,
  type BentoGridItem,
  type BentoWidgetCategory,
  type BentoWidgetSpec,
  type CalloutTone,
  type CardGridSize,
  type CardLayoutField,
  type CardLayoutLabels,
  type CardLayoutPreset,
  type CardSlotLayout,
  type ChecklistItem,
  type MetricLayout,
  type MetricTone,
  type PomodoroPhase,
  type ProgressBreakdownLayout,
  type TrendChartKind,
  type TrendLayout,
  type TrendTone,
} from "studia-ui/cards";
import {
  AiIcon,
  CalendarIcon,
  CalculusIcon,
  CheckCircleIcon,
  CopyIcon,
  FlameIcon,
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
  SparkleIcon,
  TargetIcon,
  TimerIcon,
} from "studia-ui/icons";
import { t } from "./language";

const GRID_SIZE_LABEL: Record<CardGridSize, string> = {
  "1x1": "1×1",
  "1x2": "1×2",
  "2x1": "2×1",
  "2x2": "2×2",
};

function parseGridSize(size: string): { rows: number; cols: number } {
  return parseActionListLayout(size) ?? { rows: 1, cols: 1 };
}

function gridSizeLabel(size: string): string {
  return size in GRID_SIZE_LABEL ? GRID_SIZE_LABEL[size as CardGridSize] : size.replace("x", "×");
}

function gridSizeTitle(size: string): string {
  const { rows, cols } = parseGridSize(size);
  return t(`${rows} row × ${cols} col`, `${rows} 行 × ${cols} 列`);
}

function CardSizeControl<TSize extends string>(props: {
  ariaLabel: string;
  sizes: readonly TSize[];
  value: TSize;
  onChange: (next: TSize) => void;
}) {
  return (
    <SegmentedControl<TSize>
      aria-label={props.ariaLabel}
      value={props.value}
      onValueChange={(next) => {
        if (next) props.onChange(next);
      }}
    >
      <For each={props.sizes}>
        {(size) => (
          <SegmentedControlItem value={size} title={gridSizeTitle(size)}>
            {gridSizeLabel(size)}
          </SegmentedControlItem>
        )}
      </For>
    </SegmentedControl>
  );
}

function BentoPreviewGrid(props: { layout: string; ghost?: boolean; children: JSX.Element }) {
  const parsed = () => parseGridSize(props.layout);
  const showGhost = () => Boolean(props.ghost) && parsed().cols === 1;

  return (
    <div class="pg-bento-grid">
      {props.children}
      <Show when={showGhost()}>
        <div class="pg-bento-ghost" data-rows={parsed().rows} aria-hidden="true" />
      </Show>
    </div>
  );
}

function BentoPreviewSlot(props: { layout: string; children: JSX.Element }) {
  const customStyle = () => {
    const { rows, cols } = parseGridSize(props.layout);
    return rows > 4 || cols > 2
      ? { "grid-row": `span ${rows}`, "grid-column": `span ${cols}` }
      : undefined;
  };
  return (
    <div class="pg-bento-slot" data-size={props.layout} style={customStyle()}>
      {props.children}
    </div>
  );
}

export function ProgressBreakdownCardExample() {
  const [progressLayout, setProgressLayout] = createSignal<ProgressBreakdownLayout>("2x2");
  const [subjectCount, setSubjectCount] = createSignal<"2" | "3">("3");
  const [bonus, setBonus] = createSignal(0);
  const [clickedItem, setClickedItem] = createSignal<string | null>(null);

  const activeSubjects = createMemo(() => {
    const shift = Math.min(bonus(), 10);
    const all = [
      {
        id: "calc",
        label: t("Calculus", "高等数学"),
        mastered: 40 + shift,
        fuzzy: 10 - shift,
        unfamiliar: 6,
        max: 56,
        icon: <CalculusIcon size={14} />,
      },
      {
        id: "la",
        label: t("Linear Algebra", "线性代数"),
        mastered: 14,
        fuzzy: 6,
        unfamiliar: 4,
        max: 24,
        icon: <LinearAlgebraIcon size={14} />,
      },
      {
        id: "prob",
        label: t("Probability", "概率统计"),
        mastered: 10,
        fuzzy: 6,
        unfamiliar: 4,
        max: 20,
        icon: <ProbabilityIcon size={14} />,
      },
    ];
    return all.slice(0, Number(subjectCount()));
  });

  const mastered = createMemo(() => activeSubjects().reduce((sum, item) => sum + item.mastered, 0));
  const fuzzy = createMemo(() => activeSubjects().reduce((sum, item) => sum + item.fuzzy, 0));
  const unfamiliar = createMemo(() =>
    activeSubjects().reduce((sum, item) => sum + item.unfamiliar, 0),
  );
  const totalPracticed = () => mastered() + fuzzy() + unfamiliar();
  const overallPercent = () =>
    totalPracticed() === 0 ? 0 : Math.round((mastered() / totalPracticed()) * 100);

  return (
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "ProgressBreakdownCard — 1×2 overview, 2×2 expands per-subject breakdown",
            "ProgressBreakdownCard — 1×2 看总览，2×2 展开各科掌握进度",
          )}
        </span>
        <div class="flex flex-wrap items-center gap-2">
          <SegmentedControl<"2" | "3">
            aria-label={t("Subject count", "科目数量")}
            value={subjectCount()}
            onValueChange={(next) => {
              if (next) setSubjectCount(next);
            }}
          >
            <SegmentedControlItem value="2">{t("2", "2 科")}</SegmentedControlItem>
            <SegmentedControlItem value="3">{t("3", "3 科")}</SegmentedControlItem>
          </SegmentedControl>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setBonus((v) => Math.min(10, v + 1))}
          >
            {t("+1 Mastered", "+1 已掌握")}
          </Button>
          <CardSizeControl
            ariaLabel={t("Progress card layout", "统计卡布局")}
            sizes={["1x2", "2x1", "2x2"] as const}
            value={progressLayout()}
            onChange={(next) => {
              setProgressLayout(next);
              if (next === "1x2") setClickedItem(null);
            }}
          />
        </div>
      </div>

      <BentoPreviewGrid layout={progressLayout()}>
        <BentoPreviewSlot layout={progressLayout()}>
          <ProgressBreakdownCard
            layout={progressLayout()}
            icon={<TargetIcon variant="luminous" size={16} />}
            title={t("Mastery progress", "学习进度")}
            summary={`${mastered()}/${totalPracticed()}`}
            value={`${overallPercent()}%`}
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
                value: unfamiliar(),
                tone: "destructive",
              },
            ]}
            items={activeSubjects().map((subject) => ({
              id: subject.id,
              label: subject.label,
              value: subject.mastered,
              max: subject.max,
              icon: subject.icon,
              onClick: () => setClickedItem(subject.label),
            }))}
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

function formatOffsetDate(daysFromToday: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysFromToday);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function MetricCardExample() {
  const defaultTargetDate = formatOffsetDate(42);
  const [metricLayout, setMetricLayout] = createSignal<MetricLayout>("1x1");
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  const [targetTitle, setTargetTitle] = createSignal("");
  const [targetDate, setTargetDate] = createSignal(defaultTargetDate);
  const [dailyPace, setDailyPace] = createSignal("18");
  const [countdownTone, setCountdownTone] = createSignal<MetricTone>("destructive");

  const resolvedTitle = () => targetTitle().trim() || t("Exam countdown", "目标倒计时");
  const daysLeft = () => computeCountdownDays(targetDate()) ?? 42;
  const weeksBadge = () => {
    const days = Math.max(0, daysLeft());
    const weeks = Math.max(1, Math.round(days / 7));
    return t(`${weeks}w`, `约 ${weeks} 周`);
  };

  return (
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "MetricCard — countdown & KPI tiles (click countdown card to edit)",
            "MetricCard — 倒计时与核心指标卡（直接点击倒计时卡可修改目标日期）",
          )}
        </span>
        <CardSizeControl
          ariaLabel={t("Metric card layout", "指标卡布局")}
          sizes={["1x1", "1x2", "2x1", "2x2"] as const}
          value={metricLayout()}
          onChange={(next) => setMetricLayout(next)}
        />
      </div>

      <BentoPreviewGrid layout={metricLayout()}>
        <BentoPreviewSlot layout={metricLayout()}>
          <MetricCard
            layout={metricLayout()}
            tone={countdownTone()}
            icon={<CalendarIcon variant="luminous" size={16} />}
            title={resolvedTitle()}
            value={daysLeft()}
            unit={t("days", "天")}
            badge={weeksBadge()}
            onCardClick={() => setSettingsOpen(true)}
            cardClickAriaLabel={t("Open countdown settings", "打开倒计时设置")}
            details={[
              { label: t("Date", "日期"), value: targetDate() },
              {
                label: t("Daily", "每日"),
                value: t(`${dailyPace() || "18"} items`, `${dailyPace() || "18"} 题`),
              },
            ]}
          />
        </BentoPreviewSlot>

        <BentoPreviewSlot layout={metricLayout()}>
          <MetricCard
            layout={metricLayout()}
            tone="accent"
            icon={<TargetIcon variant="duotone" size={16} />}
            title={t("Accuracy", "正确率")}
            value="86.4%"
            badge="+4.2%"
            caption={t("128 items", "128 题")}
            details={[
              { label: t("Streak", "连胜"), value: t("12d", "12 天") },
              { label: t("Avg", "均时"), value: "3m 10s" },
            ]}
          />
        </BentoPreviewSlot>
      </BentoPreviewGrid>

      <CardSettingsDialog
        trigger={null}
        open={settingsOpen()}
        onOpenChange={setSettingsOpen}
        title={t("Countdown settings", "倒计时设置")}
        closeLabel={t("Close", "关闭")}
        doneLabel={t("Done", "完成")}
        resetLabel={t("Reset", "重置")}
        onReset={() => {
          setTargetTitle("");
          setTargetDate(defaultTargetDate);
          setDailyPace("18");
          setCountdownTone("destructive");
        }}
      >
        <div class="flex flex-col gap-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-semibold text-st-subtle-foreground">
              {t("Study goal", "学习目标")}
            </span>
            <PgBadge variant="outline" size="sm">
              {t("Synced", "已同步")}
            </PgBadge>
          </div>
          <CardSettingsField label={t("Target date", "目标日期")}>
            <Input type="date" size="sm" value={targetDate()} onValueChange={setTargetDate} />
          </CardSettingsField>
          <CardSettingsField label={t("Daily pace", "每日题量")}>
            <Input type="number" size="sm" value={dailyPace()} onValueChange={setDailyPace} />
          </CardSettingsField>
        </div>

        <div class="flex flex-col gap-2 border-t border-st-separator pt-2">
          <span class="text-[11px] font-semibold text-st-subtle-foreground">
            {t("Display", "展示")}
          </span>
          <CardSettingsField label={t("Title", "标题")}>
            <Input
              size="sm"
              value={targetTitle()}
              onValueChange={setTargetTitle}
              placeholder={t("Exam countdown", "目标倒计时")}
            />
          </CardSettingsField>
          <CardSettingsField label={t("Color", "颜色")}>
            <SegmentedControl<MetricTone>
              aria-label={t("Countdown tone", "倒计时强调色")}
              value={countdownTone()}
              onValueChange={(next) => {
                if (next) setCountdownTone(next);
              }}
            >
              <SegmentedControlItem value="destructive">{t("Red", "红")}</SegmentedControlItem>
              <SegmentedControlItem value="accent">{t("Blue", "蓝")}</SegmentedControlItem>
              <SegmentedControlItem value="warning">{t("Amber", "橙")}</SegmentedControlItem>
              <SegmentedControlItem value="success">{t("Green", "绿")}</SegmentedControlItem>
            </SegmentedControl>
          </CardSettingsField>
        </div>
      </CardSettingsDialog>
    </div>
  );
}

export function ActionListCardExample() {
  const [actionLayout, setActionLayout] = createSignal<ActionListLayout>("2x1");
  const [lastAction, setLastAction] = createSignal<string | null>(null);
  const maxVisibleItems = () => {
    const parsed = parseActionListLayout(actionLayout());
    if (!parsed) return 2;
    return parsed.cols === 1 ? Math.max(2, (parsed.rows - 1) * 2) : Math.max(4, parsed.rows * 2);
  };

  return (
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "ActionListCard — supports 2×1, 3×1, 4×1, 2×2… and any RxC bento size",
            "ActionListCard — 支持 2×1、3×1、4×1、2×2 等任意 RxC 尺寸",
          )}
        </span>
        <CardSizeControl
          ariaLabel={t("Action list card size", "行动列表卡尺寸")}
          sizes={ACTION_LIST_LAYOUTS}
          value={actionLayout()}
          onChange={(next) => setActionLayout(next)}
        />
      </div>

      <BentoPreviewGrid layout={actionLayout()}>
        <BentoPreviewSlot layout={actionLayout()}>
          <ActionListCard
            layout={actionLayout()}
            maxItems={maxVisibleItems()}
            icon={<ListIcon variant="luminous" size={16} />}
            title={t("Continue learning", "继续学习")}
            meta="42 / 120"
            heading={t("Calculus 120", "高数核心 120 题")}
            progress={{
              value: 42,
              max: 120,
              ariaLabel: t("Deck completion", "题单完成进度"),
            }}
            items={[
              {
                id: "q-1",
                title: t("Limits — Squeeze Theorem", "数列极限 · 夹逼准则"),
                subtitle: t("Limits", "函数与极限"),
                meta: "15m",
                onClick: () =>
                  setLastAction(t("Opened Limits — Squeeze Theorem", "打开：数列极限 · 夹逼准则")),
              },
              {
                id: "q-2",
                title: t("Rolle & Lagrange Mean Value", "罗尔与拉格朗日中值定理"),
                subtitle: t("Differential", "微分中值定理"),
                meta: "2h",
                onClick: () => setLastAction(t("Opened Mean Value Theorems", "打开：中值定理")),
              },
              {
                id: "q-3",
                title: t("Taylor Expansion", "泰勒展开与余项"),
                subtitle: t("Differential", "微分中值定理"),
                meta: "5h",
                onClick: () => setLastAction(t("Opened Taylor Expansion", "打开：泰勒展开")),
              },
              {
                id: "q-4",
                title: t("Definite Integral Symmetry", "定积分对称换元"),
                subtitle: t("Integrals", "定积分"),
                meta: "1d",
                onClick: () =>
                  setLastAction(t("Opened Definite Integral Symmetry", "打开：定积分对称性")),
              },
              {
                id: "q-5",
                title: t("Power Series Convergence", "幂级数收敛域"),
                subtitle: t("Series", "无穷级数"),
                meta: "2d",
                onClick: () => setLastAction(t("Opened Power Series", "打开：幂级数收敛域")),
              },
              {
                id: "q-6",
                title: t("Green & Stokes Formula", "格林与斯托克斯公式"),
                subtitle: t("Line Integrals", "曲线积分"),
                meta: "3d",
                onClick: () => setLastAction(t("Opened Green's Formula", "打开：格林公式")),
              },
            ]}
          />
        </BentoPreviewSlot>

        <BentoPreviewSlot layout={actionLayout()}>
          <ActionListCard
            layout={actionLayout()}
            maxItems={maxVisibleItems()}
            icon={<ReviewIcon variant="luminous" size={16} />}
            title={t("Due today", "今日复习")}
            metric={{ value: 8, label: t("due", "题") }}
            items={[
              {
                id: "r-1",
                title: t("Integration by Parts", "分部积分法"),
                subtitle: t("Fuzzy", "模糊"),
                meta: "2d",
                onClick: () => setLastAction(t("Launched review #1", "开始复习：分部积分法")),
              },
              {
                id: "r-2",
                title: t("Matrix Diagonalization", "相似矩阵对角化"),
                subtitle: t("Unfamiliar", "不会"),
                meta: "1d",
                onClick: () => setLastAction(t("Launched review #2", "开始复习：相似矩阵对角化")),
              },
              {
                id: "r-3",
                title: t("Eigenvalue Multiplicities", "特征值与几何重数"),
                subtitle: t("Fuzzy", "模糊"),
                meta: "3d",
                onClick: () => setLastAction(t("Launched review #3", "开始复习：特征值重数")),
              },
              {
                id: "r-4",
                title: t("Conditional Expectation", "条件期望"),
                subtitle: t("Unfamiliar", "不会"),
                meta: "2d",
                onClick: () => setLastAction(t("Launched review #4", "开始复习：条件期望")),
              },
              {
                id: "r-5",
                title: t("Maximum Likelihood Est.", "最大似然估计"),
                subtitle: t("Fuzzy", "模糊"),
                meta: "4d",
                onClick: () => setLastAction(t("Launched review #5", "开始复习：最大似然估计")),
              },
              {
                id: "r-6",
                title: t("Quadratic Form Signature", "二次型惯性指数"),
                subtitle: t("Fuzzy", "模糊"),
                meta: "5d",
                onClick: () => setLastAction(t("Launched review #6", "开始复习：二次型惯性指数")),
              },
            ]}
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
  const [searchLayout, setSearchLayout] = createSignal<"1x1" | "1x2" | "2x1" | "2x2">("1x2");
  const [searchValue, setSearchValue] = createSignal("");
  const [submittedQuery, setSubmittedQuery] = createSignal<string | null>(null);

  return (
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t("QuickSearchCard — adaptive instant search", "QuickSearchCard — 自适应快捷搜题")}
        </span>
        <CardSizeControl
          ariaLabel={t("Quick search card size", "快捷搜题卡尺寸")}
          sizes={["1x1", "1x2", "2x1", "2x2"] as const}
          value={searchLayout()}
          onChange={(next) => setSearchLayout(next)}
        />
      </div>

      <BentoPreviewGrid layout={searchLayout()}>
        <BentoPreviewSlot layout={searchLayout()}>
          <QuickSearchCard
            data-layout={searchLayout()}
            icon={<SearchIcon variant="luminous" size={16} />}
            title={t("Quick search", "快捷搜题")}
            value={searchValue()}
            onValueChange={setSearchValue}
            placeholder={t("Search topics or chapters…", "搜考点或章节…")}
            clearLabel={t("Clear query", "清空搜索")}
            submitLabel={t("Search", "查找")}
            onSubmit={(q) => setSubmittedQuery(q)}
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
    <div class="flex flex-col gap-2">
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
          title={t("Sign in to sync", "登录同步进度")}
          description={t("Sync progress across devices", "双端同步练习记录")}
          actionLabel={t("Sign in", "登录")}
          ariaHasPopup="dialog"
          onClick={() => setCalloutClicks((c) => c + 1)}
        />

        <CalloutCard
          tone="green"
          icon={<ReviewIcon variant="duotone" size={22} />}
          title={t("All caught up", "今日复习已完成")}
          description={t("No due items left", "暂无待复习题目")}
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

export function PomodoroCardExample() {
  const [pomodoroLayout, setPomodoroLayout] = createSignal<"1x1" | "1x2" | "2x1" | "2x2" | "3x2">(
    "1x2",
  );
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  const [customFocus, setCustomFocus] = createSignal("30");
  const [customBreak, setCustomBreak] = createSignal("5");
  const [lastEvent, setLastEvent] = createSignal<string | null>(null);

  const timer = createPomodoroTimer({
    presets: [
      ...DEFAULT_POMODORO_PRESETS,
      { id: "demo", label: "5s", focusMinutes: 0, breakMinutes: 0, focusSec: 5, breakSec: 3 },
    ],
    initialCompletedCount: 2,
    onPhaseComplete: (ev) => {
      setLastEvent(
        ev.completedPhase === "focus"
          ? t(
              `Focus complete (#${ev.completedCount}) — ready for break`,
              `已完成第 ${ev.completedCount} 个专注番茄，进入休息准备`,
            )
          : t("Break finished — ready for next focus", "休息结束，准备开始下一轮专注"),
      );
    },
  });

  onCleanup(() => timer.dispose());

  function applyCustomDuration() {
    timer.setCustomDuration(Number(customFocus()), Number(customBreak()));
  }

  return (
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "PomodoroCard — adaptive timer (click clock area for presets, custom duration, sound & phase)",
            "PomodoroCard — 自适应专注番茄钟（点计时区管理档位、自定义时长、提示音与阶段）",
          )}
        </span>
        <CardSizeControl
          ariaLabel={t("Pomodoro card size", "番茄钟卡片尺寸")}
          sizes={["1x1", "1x2", "2x1", "2x2", "3x2"] as const}
          value={pomodoroLayout()}
          onChange={(next) => setPomodoroLayout(next)}
        />
      </div>

      <BentoPreviewGrid layout={pomodoroLayout()}>
        <BentoPreviewSlot layout={pomodoroLayout()}>
          <PomodoroCard
            controller={timer}
            icon={<TimerIcon variant="luminous" size={16} />}
            onCardClick={() => setSettingsOpen(true)}
            cardClickAriaLabel={t("Open Pomodoro settings", "打开番茄钟设置")}
            labels={{
              focus: t("Focus", "专注"),
              break: t("Break", "休息"),
              start: t("Start", "开始"),
              resume: t("Resume", "继续"),
              pause: t("Pause", "暂停"),
              reset: t("Reset", "重置"),
              skip: t("Switch phase", "切换阶段"),
              focusing: t("Focusing", "专注中"),
              resting: t("On break", "休息中"),
              paused: t("Paused", "已暂停"),
              readyFocus: t("Focus", "专注"),
              readyBreak: t("Break", "休息"),
              completedPrefix: t("Today", "今日"),
              completedUnit: "",
              soundOn: t("Mute chime", "关闭提示音"),
              soundOff: t("Enable chime", "开启提示音"),
              presetGroupAriaLabel: t("Pomodoro presets", "番茄时长预设"),
            }}
          />
        </BentoPreviewSlot>
      </BentoPreviewGrid>

      <CardSettingsDialog
        trigger={null}
        open={settingsOpen()}
        onOpenChange={setSettingsOpen}
        title={t("Pomodoro settings", "番茄钟设置")}
        closeLabel={t("Close", "关闭")}
        doneLabel={t("Done", "完成")}
        resetLabel={t("Reset count", "清零计数")}
        resetDisabled={timer.completedCount() === 0}
        onReset={() => timer.setCompletedCount(0)}
      >
        <CardSettingsField label={t("Preset", "时长档位")}>
          <div class="flex flex-wrap items-center gap-1.5">
            <For each={timer.presets()}>
              {(preset) => (
                <Button
                  size="xs"
                  variant={timer.activePresetId() === preset.id ? "primary" : "secondary"}
                  onClick={() => timer.selectPreset(preset.id)}
                >
                  {preset.label}
                </Button>
              )}
            </For>
          </div>
        </CardSettingsField>
        <CardSettingsField label={t("Custom (min)", "自定义（分钟）")}>
          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-1.5">
              <span class="text-xs text-st-muted">{t("Focus", "专注")}</span>
              <Input
                type="number"
                size="sm"
                class="w-16"
                aria-label={t("Custom focus minutes", "自定义专注分钟")}
                value={customFocus()}
                onValueChange={setCustomFocus}
              />
            </div>
            <div class="flex items-center gap-1.5">
              <span class="text-xs text-st-muted">{t("Break", "休息")}</span>
              <Input
                type="number"
                size="sm"
                class="w-16"
                aria-label={t("Custom break minutes", "自定义休息分钟")}
                value={customBreak()}
                onValueChange={setCustomBreak}
              />
            </div>
            <Button size="xs" variant="secondary" onClick={applyCustomDuration}>
              {t("Apply", "应用")}
            </Button>
          </div>
        </CardSettingsField>
        <div class="flex flex-col gap-2 border-t border-st-separator pt-2">
          <CardSettingsField label={t("Phase", "阶段")} inline>
            <SegmentedControl<PomodoroPhase>
              aria-label={t("Phase", "阶段")}
              value={timer.phase()}
              onValueChange={(next) => {
                if (next) timer.setPhase(next);
              }}
            >
              <SegmentedControlItem value="focus">{t("Focus", "专注")}</SegmentedControlItem>
              <SegmentedControlItem value="break">{t("Break", "休息")}</SegmentedControlItem>
            </SegmentedControl>
          </CardSettingsField>
          <CardSettingsField label={t("Chime", "提示音")} inline>
            <StSwitch
              checked={timer.soundEnabled()}
              onCheckedChange={(checked) => timer.setSoundEnabled(checked)}
              aria-label={t("Chime", "提示音")}
            />
          </CardSettingsField>
          <CardSettingsField label={t("Auto break", "自动休息")} inline>
            <StSwitch
              checked={timer.autoStartBreak()}
              onCheckedChange={(checked) => timer.setAutoStartBreak(checked)}
              aria-label={t("Auto break", "自动休息")}
            />
          </CardSettingsField>
        </div>
      </CardSettingsDialog>

      <Show when={lastEvent()}>
        {(msg) => (
          <div class="flex flex-wrap items-center gap-2 text-xs text-st-muted" role="status">
            <PgBadge tone="success">{msg()}</PgBadge>
          </div>
        )}
      </Show>
    </div>
  );
}

const DEMO_HEATMAP_COUNTS: readonly number[] = [
  0, 4, 8, 2, 12, 6, 0, 5, 14, 10, 0, 9, 16, 4, 3, 7, 11, 18, 6, 2, 0, 8, 12, 15, 9, 4, 1, 0, 6, 13,
  17, 20, 11, 5, 2, 0, 9, 14, 12, 7, 3, 6, 10, 16, 22, 14, 8, 5, 0, 4, 11, 15, 19, 12, 7, 3, 6, 12,
  18, 24, 16, 9, 5, 8, 14, 20, 15, 11, 6, 4, 10, 18, 21, 17, 13, 9, 7, 12, 16, 23, 19, 14, 11, 15,
];

function buildDemoHeatmapDays(totalDays = 3 * 51 * 7): readonly ActivityHeatmapDay[] {
  const base = new Date(2026, 11, 20);
  const seedLen = DEMO_HEATMAP_COUNTS.length;
  return Array.from({ length: totalDays }, (_, index) => {
    const dt = new Date(base);
    dt.setDate(base.getDate() - (totalDays - 1 - index));
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    const baseCount = DEMO_HEATMAP_COUNTS[(index + Math.floor(index / seedLen) * 13) % seedLen]!;
    const count = index % 17 === 0 ? 0 : baseCount;
    return {
      date: `${m}-${d}`,
      count,
    };
  });
}

const DEMO_HEATMAP_DAYS = buildDemoHeatmapDays();

export function ActivityHeatmapCardExample() {
  const [heatmapLayout, setHeatmapLayout] = createSignal<ActivityHeatmapLayout>("1x2");
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  const [days, setDays] = createSignal<ActivityHeatmapDay[]>([...DEMO_HEATMAP_DAYS]);
  const [tone, setTone] = createSignal<ActivityHeatmapTone>("success");
  const [showLegend, setShowLegend] = createSignal(false);
  const [selectedDay, setSelectedDay] = createSignal<ActivityHeatmapDay | null>(null);

  function logTodayQuestions(delta: number) {
    setDays((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1]!;
      return [...prev.slice(0, -1), { ...last, count: last.count + delta }];
    });
  }

  return (
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "ActivityHeatmapCard — adaptive square cells across sizes; click card for quick log & colors",
            "ActivityHeatmapCard — 自适应正方形格子，卡片越大展示越多天数；点击卡片可快捷打卡与换色",
          )}
        </span>
        <CardSizeControl
          ariaLabel={t("Activity heatmap card size", "学习热力卡尺寸")}
          sizes={ACTIVITY_HEATMAP_LAYOUTS}
          value={heatmapLayout()}
          onChange={(next) => setHeatmapLayout(next)}
        />
      </div>

      <BentoPreviewGrid layout={heatmapLayout()}>
        <BentoPreviewSlot layout={heatmapLayout()}>
          <ActivityHeatmapCard
            layout={heatmapLayout()}
            fitWidth
            icon={<FlameIcon variant="luminous" size={16} />}
            title={t("Activity", "学习热力")}
            summary={t("14d streak", "连胜 14 天")}
            days={days()}
            tone={tone()}
            showLegend={showLegend()}
            onCardClick={() => setSettingsOpen(true)}
            cardClickAriaLabel={t("Open heatmap settings", "打开热力图设置")}
            legendLowLabel={t("Less", "少")}
            legendHighLabel={t("More", "多")}
            formatDaySummary={(day) =>
              t(`${day.date} · ${day.count} Qs`, `${day.date} · ${day.count} 题`)
            }
            formatDayAriaLabel={(day) =>
              t(`${day.date}: ${day.count} questions`, `${day.date} 完成 ${day.count} 题`)
            }
            onSelectDay={(day) => setSelectedDay(day)}
          />
        </BentoPreviewSlot>
      </BentoPreviewGrid>

      <CardSettingsDialog
        trigger={null}
        open={settingsOpen()}
        onOpenChange={setSettingsOpen}
        title={t("Heatmap", "热力图设置")}
        closeLabel={t("Close", "关闭")}
        doneLabel={t("Done", "完成")}
        resetLabel={t("Reset", "重置")}
        onReset={() => {
          setDays([...DEMO_HEATMAP_DAYS]);
          setTone("success");
          setShowLegend(false);
        }}
      >
        <CardSettingsField label={t("Quick log", "快捷打卡")} inline>
          <Button size="xs" variant="secondary" onClick={() => logTodayQuestions(5)}>
            {t("+5 Qs", "+5 题")}
          </Button>
        </CardSettingsField>
        <div class="flex flex-col gap-2 border-t border-st-separator pt-2">
          <CardSettingsField label={t("Color", "配色")} inline>
            <SegmentedControl<ActivityHeatmapTone>
              aria-label={t("Heatmap tone", "热力图色调")}
              value={tone()}
              onValueChange={(next) => {
                if (next) setTone(next);
              }}
            >
              <SegmentedControlItem value="success">{t("Green", "绿")}</SegmentedControlItem>
              <SegmentedControlItem value="accent">{t("Blue", "蓝")}</SegmentedControlItem>
              <SegmentedControlItem value="warning">{t("Amber", "橙")}</SegmentedControlItem>
            </SegmentedControl>
          </CardSettingsField>
          <CardSettingsField label={t("Legend", "强度图例")} inline>
            <StSwitch
              checked={showLegend()}
              onCheckedChange={setShowLegend}
              aria-label={t("Legend", "强度图例")}
            />
          </CardSettingsField>
        </div>
      </CardSettingsDialog>

      <Show when={selectedDay()}>
        {(day) => (
          <div class="flex items-center gap-2 text-xs text-st-muted" role="status">
            <PgBadge tone="accent">{day().date}</PgBadge>
            <span>{t(`${day().count} questions completed`, `当日完成 ${day().count} 题`)}</span>
          </div>
        )}
      </Show>
    </div>
  );
}

export function TrendCardExample() {
  const [trendLayout, setTrendLayout] = createSignal<TrendLayout>("1x2");
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  const [rangeDays, setRangeDays] = createSignal<"7" | "10" | "14">("10");
  const [chartKind, setChartKind] = createSignal<TrendChartKind>("line");
  const [volumeTone, setVolumeTone] = createSignal<TrendTone>("accent");

  const allVolumePoints = [
    { label: "12-07", value: 11 },
    { label: "12-08", value: 15 },
    { label: "12-09", value: 13 },
    { label: "12-10", value: 16 },
    { label: "12-11", value: 14 },
    { label: "12-12", value: 18 },
    { label: "12-13", value: 12 },
    { label: "12-14", value: 24 },
    { label: "12-15", value: 21 },
    { label: "12-16", value: 29 },
    { label: "12-17", value: 26 },
    { label: "12-18", value: 34 },
    { label: "12-19", value: 31 },
    { label: "12-20", value: 38 },
  ];

  const visibleVolumePoints = createMemo(() => allVolumePoints.slice(-Number(rangeDays())));
  const avgVolume = createMemo(() => {
    const pts = visibleVolumePoints();
    if (pts.length === 0) return "0.0";
    const sum = pts.reduce((acc, p) => acc + p.value, 0);
    return (sum / pts.length).toFixed(1);
  });
  const deltaText = createMemo(() => {
    const pts = visibleVolumePoints();
    if (pts.length < 2) return "0%";
    const first = pts[0]!.value;
    const last = pts[pts.length - 1]!.value;
    if (first === 0) return last === 0 ? "0%" : "+100%";
    const pct = Math.round(((last - first) / first) * 100);
    return pct >= 0 ? `+${pct}%` : `${pct}%`;
  });

  const accuracyPoints = [
    { label: "W1", value: 71 },
    { label: "W2", value: 74 },
    { label: "W3", value: 73 },
    { label: "W4", value: 78 },
    { label: "W5", value: 82 },
    { label: "W6", value: 85 },
    { label: "W7", value: 88 },
  ];

  return (
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "TrendCard — zero-dependency SVG sparklines (click card for window, style & color)",
            "TrendCard — 零依赖 SVG 趋势卡（直接点击卡片切换周期、折线/柱状与色系）",
          )}
        </span>
        <CardSizeControl
          ariaLabel={t("Trend card layout", "趋势卡尺寸")}
          sizes={["1x1", "1x2", "2x1", "2x2"] as const}
          value={trendLayout()}
          onChange={(next) => setTrendLayout(next)}
        />
      </div>

      <BentoPreviewGrid layout={trendLayout()}>
        <BentoPreviewSlot layout={trendLayout()}>
          <TrendCard
            layout={trendLayout()}
            kind={chartKind()}
            tone={volumeTone()}
            icon={<SparkleIcon variant="luminous" size={16} />}
            title={t("Daily practice", "每日刷题")}
            value={38}
            unit={t("Qs", "题")}
            delta={deltaText()}
            deltaTone="success"
            onCardClick={() => setSettingsOpen(true)}
            cardClickAriaLabel={t("Open trend chart settings", "打开趋势图设置")}
            caption={t(`${rangeDays()}d avg ${avgVolume()}`, `${rangeDays()} 日均 ${avgVolume()}`)}
            points={visibleVolumePoints()}
            formatPointValue={(pt) =>
              t(`${pt.label} · ${pt.value} Qs`, `${pt.label} · ${pt.value} 题`)
            }
          />
        </BentoPreviewSlot>

        <BentoPreviewSlot layout={trendLayout()}>
          <TrendCard
            layout={trendLayout()}
            kind={chartKind()}
            tone="success"
            icon={<TargetIcon variant="duotone" size={16} />}
            title={t("Accuracy", "正确率")}
            value="88%"
            delta="+17%"
            deltaTone="success"
            onCardClick={() => setSettingsOpen(true)}
            cardClickAriaLabel={t("Open trend chart settings", "打开趋势图设置")}
            caption={t("7 weeks", "近 7 周")}
            points={accuracyPoints}
            formatPointValue={(pt) => `${pt.label} · ${pt.value}%`}
          />
        </BentoPreviewSlot>
      </BentoPreviewGrid>

      <CardSettingsDialog
        trigger={null}
        open={settingsOpen()}
        onOpenChange={setSettingsOpen}
        title={t("Trend chart settings", "趋势图设置")}
        closeLabel={t("Close", "关闭")}
        doneLabel={t("Done", "完成")}
        resetLabel={t("Reset", "重置")}
        onReset={() => {
          setRangeDays("10");
          setChartKind("line");
          setVolumeTone("accent");
        }}
      >
        <CardSettingsField label={t("Window", "周期")} inline>
          <SegmentedControl<"7" | "10" | "14">
            aria-label={t("Trend time window", "趋势统计周期")}
            value={rangeDays()}
            onValueChange={(next) => {
              if (next) setRangeDays(next);
            }}
          >
            <SegmentedControlItem value="7">{t("7d", "7 天")}</SegmentedControlItem>
            <SegmentedControlItem value="10">{t("10d", "10 天")}</SegmentedControlItem>
            <SegmentedControlItem value="14">{t("14d", "14 天")}</SegmentedControlItem>
          </SegmentedControl>
        </CardSettingsField>
        <CardSettingsField label={t("Style", "样式")} inline>
          <SegmentedControl<TrendChartKind>
            aria-label={t("Trend chart style", "趋势图样式")}
            value={chartKind()}
            onValueChange={(next) => {
              if (next) setChartKind(next);
            }}
          >
            <SegmentedControlItem value="line">{t("Line", "折线")}</SegmentedControlItem>
            <SegmentedControlItem value="bar">{t("Bar", "柱状")}</SegmentedControlItem>
          </SegmentedControl>
        </CardSettingsField>
        <CardSettingsField label={t("Color", "颜色")} inline>
          <SegmentedControl<TrendTone>
            aria-label={t("Trend tone", "趋势色调")}
            value={volumeTone()}
            onValueChange={(next) => {
              if (next) setVolumeTone(next);
            }}
          >
            <SegmentedControlItem value="accent">{t("Blue", "蓝")}</SegmentedControlItem>
            <SegmentedControlItem value="success">{t("Green", "绿")}</SegmentedControlItem>
            <SegmentedControlItem value="warning">{t("Amber", "橙")}</SegmentedControlItem>
          </SegmentedControl>
        </CardSettingsField>
      </CardSettingsDialog>
    </div>
  );
}

export function QuickNoteCardExample() {
  const [noteLayout, setNoteLayout] = createSignal<"1x1" | "1x2" | "2x1" | "2x2">("1x2");
  const [note, setNote] = createSignal(
    t(
      "Taylor remainder + orthogonal diagonalization steps.",
      "泰勒余项 + 实对称矩阵正交对角化步骤。",
    ),
  );

  return (
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "QuickNoteCard — repeatable inline memo widget",
            "QuickNoteCard — 可多放的行内便签备忘卡",
          )}
        </span>
        <CardSizeControl
          ariaLabel={t("Quick note card size", "便签卡尺寸")}
          sizes={["1x1", "1x2", "2x1", "2x2"] as const}
          value={noteLayout()}
          onChange={(next) => setNoteLayout(next)}
        />
      </div>

      <BentoPreviewGrid layout={noteLayout()}>
        <BentoPreviewSlot layout={noteLayout()}>
          <QuickNoteCard
            icon={<NoteIcon variant="luminous" size={16} />}
            title={t("Memo", "便签")}
            value={note()}
            onValueChange={setNote}
            maxLength={140}
            placeholder={t("Write a note…", "记下公式或待办…")}
          />
        </BentoPreviewSlot>
      </BentoPreviewGrid>
    </div>
  );
}

export function ChecklistCardExample() {
  const initialItems = (): ChecklistItem[] => [
    {
      id: "c1",
      label: t("15 limits drills", "数列极限 15 题"),
      checked: true,
      meta: "20m",
    },
    {
      id: "c2",
      label: t("8 due mistakes", "错题复习 8 题"),
      checked: true,
      meta: "15m",
    },
    {
      id: "c3",
      label: t("Rank inequality notes", "线代秩不等式笔记"),
      checked: false,
      meta: "25m",
    },
    {
      id: "c4",
      label: t("Timed probability set", "概率统计限时小题"),
      checked: false,
      meta: "30m",
    },
  ];
  const [checklistLayout, setChecklistLayout] = createSignal<"2x1" | "2x2" | "3x1" | "3x2">("2x2");
  const [items, setItems] = createSignal<ChecklistItem[]>(initialItems());
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  const [columns, setColumns] = createSignal<"auto" | "1" | "2">("auto");
  const [showProgress, setShowProgress] = createSignal(true);
  const [newTaskLabel, setNewTaskLabel] = createSignal("");
  const [newTaskMeta, setNewTaskMeta] = createSignal("");

  function toggleItem(id: string, checked: boolean) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, checked } : item)));
  }

  function handleAddSubmit(event: SubmitEvent) {
    event.preventDefault();
    const label = newTaskLabel().trim();
    if (!label) return;
    const meta = newTaskMeta().trim();
    setItems((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, label, checked: false, ...(meta ? { meta } : {}) },
    ]);
    setNewTaskLabel("");
    setNewTaskMeta("");
  }

  const resolvedColumns = () => (columns() === "auto" ? "auto" : (Number(columns()) as 1 | 2));
  const completedCount = () => items().filter((item) => item.checked).length;

  return (
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-medium text-st-muted">
          {t(
            "ChecklistCard — clean daily checklist (click header/card to add tasks, tune layout & clean up)",
            "ChecklistCard — 纯净今日打卡清单（点击标题栏或空白处添加待办、调整列数与批量清理）",
          )}
        </span>
        <CardSizeControl
          ariaLabel={t("Checklist card size", "打卡清单卡尺寸")}
          sizes={["2x1", "2x2", "3x1", "3x2"] as const}
          value={checklistLayout()}
          onChange={(next) => setChecklistLayout(next)}
        />
      </div>

      <BentoPreviewGrid layout={checklistLayout()}>
        <BentoPreviewSlot layout={checklistLayout()}>
          <ChecklistCard
            icon={<CheckCircleIcon variant="luminous" size={16} />}
            title={t("Today", "今日清单")}
            items={items()}
            columns={resolvedColumns()}
            showProgress={showProgress()}
            onCardClick={() => setSettingsOpen(true)}
            cardClickAriaLabel={t("Open checklist settings", "打开清单管理与设置")}
            onToggleItem={toggleItem}
            emptyText={t("No tasks", "暂无待办")}
          />
        </BentoPreviewSlot>
      </BentoPreviewGrid>

      <CardSettingsDialog
        trigger={null}
        open={settingsOpen()}
        onOpenChange={setSettingsOpen}
        title={t("Checklist", "清单设置")}
        closeLabel={t("Close", "关闭")}
        doneLabel={t("Done", "完成")}
        resetLabel={t("Reset", "重置")}
        onReset={() => {
          setItems(initialItems());
          setColumns("auto");
          setShowProgress(true);
        }}
      >
        <CardSettingsField label={t("Add task", "添加待办")}>
          <form onSubmit={handleAddSubmit} class="flex items-center gap-2">
            <Input
              size="sm"
              class="min-w-0 flex-1"
              value={newTaskLabel()}
              onValueChange={setNewTaskLabel}
              placeholder={t("New task…", "新待办…")}
              aria-label={t("New task title", "新待办标题")}
            />
            <Input
              size="sm"
              class="w-20 shrink-0"
              value={newTaskMeta()}
              onValueChange={setNewTaskMeta}
              placeholder="15m"
              aria-label={t("Estimated duration", "预计耗时")}
            />
            <Button
              type="submit"
              size="sm"
              variant="primary"
              disabled={newTaskLabel().trim().length === 0}
              class="shrink-0"
            >
              {t("Add", "添加")}
            </Button>
          </form>
        </CardSettingsField>

        <div class="flex flex-col gap-2 border-t border-st-separator pt-2">
          <CardSettingsField label={t("Columns", "列数")} inline>
            <SegmentedControl<"auto" | "1" | "2">
              aria-label={t("Checklist columns", "清单列数")}
              value={columns()}
              onValueChange={(next) => {
                if (next) setColumns(next);
              }}
            >
              <SegmentedControlItem value="auto">{t("Auto", "自动")}</SegmentedControlItem>
              <SegmentedControlItem value="1">{t("1 col", "单列")}</SegmentedControlItem>
              <SegmentedControlItem value="2">{t("2 cols", "双列")}</SegmentedControlItem>
            </SegmentedControl>
          </CardSettingsField>
          <CardSettingsField label={t("Progress", "进度条")} inline>
            <StSwitch
              checked={showProgress()}
              onCheckedChange={setShowProgress}
              aria-label={t("Progress", "进度条")}
            />
          </CardSettingsField>
          <CardSettingsField label={t("Actions", "清理")}>
            <div class="flex flex-wrap items-center gap-2">
              <Button
                size="xs"
                variant="secondary"
                disabled={completedCount() === 0}
                onClick={() => setItems((prev) => prev.filter((item) => !item.checked))}
              >
                {t(`Clear completed (${completedCount()})`, `清除已完成 (${completedCount()})`)}
              </Button>
              <Button
                size="xs"
                variant="ghost"
                disabled={completedCount() === 0}
                onClick={() =>
                  setItems((prev) => prev.map((item) => ({ ...item, checked: false })))
                }
              >
                {t("Uncheck all", "全部取消")}
              </Button>
            </div>
          </CardSettingsField>
        </div>
      </CardSettingsDialog>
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
    description: t("Drag or click fields to arrange slots.", "拖动或点选调整位置与显示。"),
    reset: t("Reset", "重置"),
    closeLabel: t("Close", "关闭"),
    presetsAriaLabel: t("Layout presets", "题卡布局预设"),
    slots: {
      topLeft: t("Top Left", "顶栏左"),
      topRight: t("Top Right", "顶栏右"),
      bottomLeft: t("Bottom Left", "底栏左"),
      bottomRight: t("Bottom Right", "底栏右"),
    },
    bodyPlaceholder: t("Content (fixed)", "正文区（固定）"),
    emptySlotPlaceholder: t("Drop here", "拖入此处"),
    bottomEmptyHint: t("Bottom collapses when empty", "底栏为空时自动折叠"),
    pinnedOverflowTooltip: t("Pinned top-right; holds hidden actions", "固定于右上角，收纳隐藏项"),
    hiddenTrayTitle: t("Hidden", "已隐藏"),
    hiddenEmptyHint: t("All fields visible", "已全部显示"),
    hiddenCountLabel: (n) => t(`${n} hidden`, `${n} 项`),
    selectedPrefix: (name) => t(`Selected: ${name}`, `已选「${name}」`),
    moveLeftLabel: t("Left", "左移"),
    moveRightLabel: t("Right", "右移"),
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
