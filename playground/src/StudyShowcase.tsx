import { createEffect, createSignal, For, onCleanup, onSettled, Show } from "solid-js";
import { Button, SegmentedControl, SegmentedControlItem, Switch } from "studia-ui";
import { ListIcon, PauseIcon, PlayIcon, RotateCcwIcon, TimerIcon } from "studia-ui/icons";
import { PgBadge } from "./PlaygroundPrimitives";
import {
  AttemptBarcode,
  createOptionEliminateGesture,
  InlineTimerControl,
  OptionItem,
  OptionList,
  QuestionCard,
  QuestionCardActions,
  QuestionCardBody,
  QuestionCardFooter,
  QuestionCardHeader,
  QuestionCardMeta,
  QuestionCardStem,
  ReviewBar,
  type AttemptBarcodeEntry,
  type OptionColumnsMode,
  type QuestionCardPadding,
  type ReviewRatingOption,
} from "studia-ui/study";
import { t } from "./language";

export function QuestionCardExample() {
  const [padding, setPadding] = createSignal<QuestionCardPadding>("md");
  const [compact, setCompact] = createSignal(false);
  const [bookmarked, setBookmarked] = createSignal(false);

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl<QuestionCardPadding>
          aria-label={t("Card padding", "卡片内边距")}
          value={padding()}
          onValueChange={(next) => {
            if (next) setPadding(next);
          }}
        >
          <SegmentedControlItem value="sm">sm</SegmentedControlItem>
          <SegmentedControlItem value="md">md</SegmentedControlItem>
          <SegmentedControlItem value="lg">lg</SegmentedControlItem>
        </SegmentedControl>

        <Switch checked={compact()} onCheckedChange={setCompact}>
          <span class="text-xs text-st-muted">{t("Compact density", "紧凑模式")}</span>
        </Switch>
      </div>

      <QuestionCard padding={padding()} compact={compact()}>
        <QuestionCardHeader>
          <QuestionCardMeta index="12">
            <PgBadge variant="subtle" size="sm">
              {t("2024 Exam I · Calculus", "2024 考研数一 · 高等数学")}
            </PgBadge>
            <PgBadge tone="warning" size="sm">
              {t("Fuzzy", "模糊")}
            </PgBadge>
          </QuestionCardMeta>
          <QuestionCardActions>
            <Button
              variant={bookmarked() ? "tinted" : "ghost"}
              size="xs"
              aria-pressed={bookmarked() ? "true" : "false"}
              onClick={() => setBookmarked((v) => !v)}
            >
              <ListIcon size={14} active={bookmarked()} />
              <span>{bookmarked() ? t("Saved", "已收藏") : t("Save", "收藏")}</span>
            </Button>
          </QuestionCardActions>
        </QuestionCardHeader>

        <QuestionCardStem>
          <p class="m-0 text-sm leading-relaxed text-st-foreground">
            {t(
              "Let f(x) be continuous on [0, 1] and differentiable on (0, 1) with f(0) = 0 and f(1) = 1. Which condition guarantees a point c in (0, 1) where f'(c) = 1?",
              "设函数 f(x) 在 [0, 1] 上连续，在 (0, 1) 内可导，且 f(0) = 0，f(1) = 1。下列关于必存在一点 c ∈ (0, 1) 使得 f'(c) = 1 的依据中，正确的是？",
            )}
          </p>
        </QuestionCardStem>

        <QuestionCardBody>
          <div class="rounded-lg bg-st-surface-subtle/75 px-3 py-2 text-xs text-st-muted">
            {t(
              "Body slot — host apps mount OptionList, blank inputs, or solution editors here.",
              "正文插槽（QuestionCardBody）— 宿主在此挂载选项列表、填空输入或解答区。",
            )}
          </div>
        </QuestionCardBody>

        <QuestionCardFooter>
          <span class="text-xs text-st-subtle-foreground">
            {t("Chapter 3 · Mean Value Theorems", "第三章 · 微分中值定理")}
          </span>
          <span class="text-xs text-st-subtle-foreground tabular-nums">
            {t("Last reviewed: 2d ago", "上次复习：2 天前")}
          </span>
        </QuestionCardFooter>
      </QuestionCard>
    </div>
  );
}

export function OptionListExample() {
  const [mode, setMode] = createSignal<"single" | "multiple">("single");
  const [columns, setColumns] = createSignal<OptionColumnsMode>("auto");
  const [shortOptions, setShortOptions] = createSignal(false);
  const [selectOnArrow, setSelectOnArrow] = createSignal(true);
  const [selected, setSelected] = createSignal<string[]>(["b"]);
  const [eliminated, setEliminated] = createSignal<string[]>([]);
  const [revealed, setRevealed] = createSignal(false);

  const toggleEliminate = (id: string) => {
    setEliminated((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };
  const eliminateGesture = createOptionEliminateGesture({
    canEliminate: () => !revealed(),
    isEliminated: (id) => eliminated().includes(id),
    onToggle: toggleEliminate,
  });
  onCleanup(() => eliminateGesture.cancel());

  const correctValues = () => (mode() === "single" ? ["a"] : ["a", "c"]);

  const options = () =>
    shortOptions()
      ? [
          { value: "a", label: "A", shortcut: "1", text: "f'(ξ) = 0" },
          { value: "b", label: "B", shortcut: "2", text: "f(ξ) = 0" },
          { value: "c", label: "C", shortcut: "3", text: "g'(ξ) = 1" },
          { value: "d", label: "D", shortcut: "4", text: "f''(ξ) = 0" },
        ]
      : [
          {
            value: "a",
            label: "A",
            shortcut: "1",
            text: t(
              "Lagrange Mean Value Theorem directly on [0, 1]",
              "直接对 [0, 1] 应用拉格朗日中值定理",
            ),
          },
          {
            value: "b",
            label: "B",
            shortcut: "2",
            text: t("Intermediate Value Theorem on f'(x)", "对导函数 f'(x) 直接应用介值定理"),
          },
          {
            value: "c",
            label: "C",
            shortcut: "3",
            text: t(
              "Rolle's Theorem applied to g(x) = f(x) - x",
              "构造辅助函数 g(x) = f(x) - x 并用罗尔定理",
            ),
          },
          {
            value: "d",
            label: "D",
            shortcut: "4",
            text: t("Monotonicity of f(x) on [0, 1]", "假设 f(x) 在 [0, 1] 上单调递增"),
          },
        ];

  const handleModeChange = (next: "single" | "multiple") => {
    setMode(next);
    setRevealed(false);
    setSelected(next === "single" ? ["b"] : ["a", "b"]);
  };

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <SegmentedControl<"single" | "multiple">
            aria-label={t("Selection mode", "题型模式")}
            value={mode()}
            onValueChange={(next) => {
              if (next) handleModeChange(next);
            }}
          >
            <SegmentedControlItem value="single">{t("Single", "单选")}</SegmentedControlItem>
            <SegmentedControlItem value="multiple">{t("Multiple", "多选")}</SegmentedControlItem>
          </SegmentedControl>

          <SegmentedControl<"1" | "2" | "auto">
            aria-label={t("Option columns", "选项列数")}
            value={String(columns()) as "1" | "2" | "auto"}
            onValueChange={(next) => {
              if (next === "auto") setColumns("auto");
              else if (next === "1" || next === "2") setColumns(Number(next) as 1 | 2);
            }}
          >
            <SegmentedControlItem value="auto">{t("Auto", "自适应")}</SegmentedControlItem>
            <SegmentedControlItem value="1">{t("1 col", "单列")}</SegmentedControlItem>
            <SegmentedControlItem value="2">{t("2 cols", "双列")}</SegmentedControlItem>
          </SegmentedControl>

          <Switch checked={shortOptions()} onCheckedChange={setShortOptions}>
            <span class="text-xs text-st-muted">{t("Short labels", "短选项")}</span>
          </Switch>
          <Switch checked={selectOnArrow()} onCheckedChange={setSelectOnArrow}>
            <span class="text-xs text-st-muted">{t("Arrow selects", "方向键选中")}</span>
          </Switch>
        </div>

        <div class="flex items-center gap-1.5">
          <Button
            variant={revealed() ? "secondary" : "primary"}
            size="xs"
            onClick={() => setRevealed((v) => !v)}
          >
            {revealed() ? t("Hide answer", "隐藏判题") : t("Check answer", "交卷判题")}
          </Button>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              setRevealed(false);
              setSelected([]);
            }}
          >
            {t("Reset", "清空")}
          </Button>
        </div>
      </div>

      <OptionList
        mode={mode()}
        columns={columns()}
        cacheKey={`demo-${shortOptions() ? "short" : "long"}-${t("en", "zh")}`}
        value={selected()}
        onValueChange={setSelected}
        selectOnArrowNavigation={selectOnArrow()}
        revealed={revealed()}
        correctValues={correctValues()}
      >
        <For each={options()}>
          {(opt) => {
            const isEliminated = () => !revealed() && eliminated().includes(opt.value);
            return (
              <OptionItem
                value={opt.value}
                label={opt.label}
                shortcut={opt.shortcut}
                data-eliminated={isEliminated() ? "" : undefined}
                class={isEliminated() ? "opacity-55 line-through" : undefined}
                {...eliminateGesture.getItemProps(opt.value)}
                statusLabels={{
                  correct: t("Correct", "正确"),
                  incorrect: t("Wrong", "错选"),
                  missed: t("Missed", "漏选"),
                }}
              >
                {opt.text}
              </OptionItem>
            );
          }}
        </For>
      </OptionList>

      <div class="flex flex-wrap items-center gap-2 text-xs text-st-muted" role="status">
        <span>
          {t("Selected", "已选")}:{" "}
          {selected().length > 0 ? selected().join(", ").toUpperCase() : t("None", "无")}
        </span>
        <Show when={eliminated().length > 0 && !revealed()}>
          <span>
            · {t("Eliminated", "已排除")}: {eliminated().join(", ").toUpperCase()}
          </span>
        </Show>
        <Show when={revealed()}>
          <PgBadge tone="success">
            {t("Answer", "正确答案")}: {correctValues().join(", ").toUpperCase()}
          </PgBadge>
        </Show>
      </div>
    </div>
  );
}

export function ReviewBarExample() {
  const [preset, setPreset] = createSignal<"mastery" | "fsrs">("mastery");
  const [revealed, setRevealed] = createSignal(false);
  const [selectedRating, setSelectedRating] = createSignal<string | null>(null);
  const [blind, setBlind] = createSignal(false);
  const [completed, setCompleted] = createSignal(false);
  const [index, setIndex] = createSignal(1);
  const [floating, setFloating] = createSignal(false);

  const ratings = (): readonly ReviewRatingOption[] =>
    preset() === "mastery"
      ? [
          { value: "again", label: t("Again", "不会"), tone: "destructive", shortcut: "1" },
          { value: "fuzzy", label: t("Fuzzy", "模糊"), tone: "warning", shortcut: "2" },
          { value: "mastered", label: t("Mastered", "掌握"), tone: "success", shortcut: "3" },
        ]
      : [
          { value: "again", label: t("Again", "重来"), hint: "1d", tone: "destructive" },
          { value: "hard", label: t("Hard", "困难"), hint: "2d", tone: "warning" },
          { value: "good", label: t("Good", "良好"), hint: "6d", tone: "success" },
          { value: "easy", label: t("Easy", "简单"), hint: "14d", tone: "accent" },
        ];

  const moveQuestion = (delta: -1 | 1) => {
    setIndex((v) => Math.max(1, Math.min(5, v + delta)));
    setRevealed(false);
    setSelectedRating(null);
  };

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl<"mastery" | "fsrs">
          aria-label={t("Rating scale", "评分方案")}
          value={preset()}
          onValueChange={(next) => {
            if (next) {
              setPreset(next);
              setSelectedRating(null);
            }
          }}
        >
          <SegmentedControlItem value="mastery">
            {t("3-tier Mastery", "掌握度三键")}
          </SegmentedControlItem>
          <SegmentedControlItem value="fsrs">{t("4-tier FSRS", "FSRS 四档")}</SegmentedControlItem>
        </SegmentedControl>

        <div class="flex flex-wrap items-center gap-3">
          <Switch checked={blind()} onCheckedChange={setBlind}>
            <span class="text-xs text-st-muted">{t("Blind", "盲测态")}</span>
          </Switch>
          <Switch checked={completed()} onCheckedChange={setCompleted}>
            <span class="text-xs text-st-muted">{t("Completed", "完成态")}</span>
          </Switch>
          <Switch checked={floating()} onCheckedChange={setFloating}>
            <span class="text-xs text-st-muted">{t("Floating glass", "浮动玻璃态")}</span>
          </Switch>
          <span class="text-xs text-st-subtle-foreground tabular-nums">
            {t("Question", "第")} {index()} / 5 {t("", "题")}
          </span>
        </div>
      </div>

      <ReviewBar
        revealed={revealed()}
        onReveal={() => setRevealed(true)}
        revealLabel={t("Show answer", "查看解析")}
        revealShortcut="Space"
        ratings={ratings()}
        selectedRating={selectedRating()}
        suggestedRating={preset() === "mastery" ? "mastered" : "good"}
        blind={blind()}
        completed={completed()}
        completedLabel={t("Session complete", "已完成本次练习")}
        completedActionLabel={t("Restart", "再练一轮")}
        onCompletedAction={() => {
          setCompleted(false);
          setRevealed(false);
          setSelectedRating(null);
          setIndex(1);
        }}
        onRate={(val) => setSelectedRating(val)}
        onPrev={() => moveQuestion(-1)}
        onNext={() => moveQuestion(1)}
        canPrev={index() > 1}
        canNext={index() < 5}
        prevLabel={t("Prev", "上一题")}
        nextLabel={t("Next", "下一题")}
        ratingsLabel={t("Mastery rating", "掌握度评分")}
        floating={floating()}
        actions={
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              setRevealed(false);
              setSelectedRating(null);
              setCompleted(false);
            }}
          >
            {t("Reset", "重置")}
          </Button>
        }
      />

      <div class="flex flex-wrap items-center gap-2 text-xs text-st-muted" role="status">
        <span>
          {revealed()
            ? t("State: Rated / Revealed", "状态：已展开解析")
            : t("State: Answering", "状态：作答中")}
        </span>
        <Show when={selectedRating()}>
          {(rating) => (
            <PgBadge tone="accent">
              {t("Rated", "已评")}: {rating()}
            </PgBadge>
          )}
        </Show>
      </div>
    </div>
  );
}

const SAMPLE_ATTEMPTS: readonly AttemptBarcodeEntry[] = [
  { id: "a1", dateKey: "2026-12-01", tone: "danger", durationSec: 38, statusLabel: "Again" },
  { id: "a2", dateKey: "2026-12-02", tone: "warning", durationSec: 94, statusLabel: "Hard" },
  { id: "a3", dateKey: "2026-12-02", tone: "warning", durationSec: null, statusLabel: "Hard" },
  { id: "a4", dateKey: "2026-12-05", tone: "success", durationSec: 132, statusLabel: "Good" },
  { id: "a5", dateKey: "2026-12-09", tone: "success", durationSec: 76, statusLabel: "Good" },
  { id: "a6", dateKey: "2026-12-14", tone: "accent", durationSec: 45, statusLabel: "Reviewed" },
];

export function StudyTimerBarcodeExample() {
  const [elapsedSec, setElapsedSec] = createSignal(42);
  const [paused, setPaused] = createSignal(true);
  const [compact, setCompact] = createSignal(false);

  let timerId: ReturnType<typeof setInterval> | undefined;
  function stopTimer() {
    if (timerId !== undefined) {
      clearInterval(timerId);
      timerId = undefined;
    }
  }

  createEffect(
    () => !paused(),
    (running) => {
      stopTimer();
      if (!running) return;
      timerId = setInterval(() => setElapsedSec((s) => s + 1), 1000);
      return stopTimer;
    },
  );

  onSettled(() => stopTimer);

  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-st-separator bg-st-surface p-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <InlineTimerControl
            elapsedSec={elapsedSec()}
            paused={paused()}
            compact={compact()}
            icon={
              <TimerIcon
                variant="duotone"
                active={!paused()}
                class="size-3.5 text-st-accent-text"
              />
            }
            playIcon={<PlayIcon variant="duotone" class="size-3 shrink-0" />}
            pauseIcon={<PauseIcon variant="duotone" class="size-3 shrink-0" />}
            resetIcon={<RotateCcwIcon variant="duotone" class="size-3 shrink-0" />}
            onTogglePause={() => setPaused((p) => !p)}
            onReset={() => {
              setPaused(true);
              setElapsedSec(0);
            }}
            labels={{
              pause: t("Pause", "暂停"),
              start: t("Start", "开始"),
              resume: t("Resume", "继续"),
              reset: t("Reset", "清零"),
            }}
          />
          <span class="text-xs text-st-muted">
            {paused() ? t("Timer paused", "计时已暂停") : t("Recording session", "计时进行中")}
          </span>
        </div>

        <Switch checked={compact()} onCheckedChange={setCompact}>
          <span class="text-xs text-st-muted">{t("Compact", "紧凑")}</span>
        </Switch>
      </div>

      <div class="rounded-xl border border-st-separator bg-st-surface p-3.5">
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="font-medium text-st-foreground">
            {t(
              "AttemptBarcode — timed & spaced attempt strip",
              "AttemptBarcode — 作答时长与间隔条形码",
            )}
          </span>
          <span class="text-st-subtle-foreground">
            {t("Hover or focus bars for details", "悬停或聚焦条形查看详情")}
          </span>
        </div>
        <AttemptBarcode
          entries={SAMPLE_ATTEMPTS}
          labels={{
            ariaLabel: t("Practice duration and mastery barcode", "练习时长与掌握条形码"),
            untimedLabel: t("Untimed", "未计时"),
            sameDayLabel: t("Same day", "同日"),
            gapDaysLabel: (days) => t(`${days}d gap`, `距上次 ${days} 天`),
          }}
        />
      </div>
    </div>
  );
}
