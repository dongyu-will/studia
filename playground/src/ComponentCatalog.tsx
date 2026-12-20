import type { JSX } from "@solidjs/web";
import { createSignal, For, lazy, Loading, Show } from "solid-js";
import {
  Button,
  HighlightedText,
  Input,
  liquidGlass,
  SegmentedControl,
  SegmentedControlItem,
  SegmentedOptions,
  StudiaProvider,
  Switch,
  useStudia,
} from "studia-ui";
import { PgBadge, PgSkeleton } from "./PlaygroundPrimitives";
import { AiIcon, BankIcon, ListIcon, NoteIcon, SearchIcon, TargetIcon } from "studia-ui/icons";
import {
  parseRichQuery,
  RichInput,
  type ParsedRichQuery,
  type RichInputField,
} from "studia-ui/rich-input";
import {
  examplesForSection,
  isPlainLeftClick,
  selectionToHash,
  type CatalogSelection,
  type ExampleId,
  type FlatCatalogExample,
} from "./CatalogDirectory";
import { ExampleStage } from "./ExampleStage";
import { t } from "./language";

const loadDashboardCards = () => import("./DashboardCardsShowcase");
const ActionListCardExample = lazy(loadDashboardCards, { export: "ActionListCardExample" });
const ActivityHeatmapCardExample = lazy(loadDashboardCards, {
  export: "ActivityHeatmapCardExample",
});
const BentoGridEditorExample = lazy(loadDashboardCards, { export: "BentoGridEditorExample" });
const CalloutCardExample = lazy(loadDashboardCards, { export: "CalloutCardExample" });
const CardLayoutCustomizerExample = lazy(loadDashboardCards, {
  export: "CardLayoutCustomizerExample",
});
const ChecklistCardExample = lazy(loadDashboardCards, { export: "ChecklistCardExample" });
const MetricCardExample = lazy(loadDashboardCards, { export: "MetricCardExample" });
const PomodoroCardExample = lazy(loadDashboardCards, { export: "PomodoroCardExample" });
const ProgressBreakdownCardExample = lazy(loadDashboardCards, {
  export: "ProgressBreakdownCardExample",
});
const QuickNoteCardExample = lazy(loadDashboardCards, { export: "QuickNoteCardExample" });
const QuickSearchCardExample = lazy(loadDashboardCards, { export: "QuickSearchCardExample" });
const TrendCardExample = lazy(loadDashboardCards, { export: "TrendCardExample" });

const loadStudyShowcase = () => import("./StudyShowcase");
const OptionListExample = lazy(loadStudyShowcase, { export: "OptionListExample" });
const QuestionCardExample = lazy(loadStudyShowcase, { export: "QuestionCardExample" });
const ReviewBarExample = lazy(loadStudyShowcase, { export: "ReviewBarExample" });
const StudyTimerBarcodeExample = lazy(loadStudyShowcase, { export: "StudyTimerBarcodeExample" });

const loadExtractedShowcase = () => import("./ExtractedExtensionsShowcase");
const FileDropzoneExample = lazy(loadExtractedShowcase, { export: "FileDropzoneExample" });
const MediaViewerExample = lazy(loadExtractedShowcase, { export: "MediaViewerExample" });
const MobileSuiteExample = lazy(loadExtractedShowcase, { export: "MobileSuiteExample" });
const ShellPrimitivesExample = lazy(loadExtractedShowcase, { export: "ShellPrimitivesExample" });
const VirtualListExample = lazy(loadExtractedShowcase, { export: "VirtualListExample" });

const loadIconsShowcase = () => import("./IconsShowcase");
const IconsMotionLabExample = lazy(loadIconsShowcase, { export: "IconsMotionLabExample" });
const IconsWallExample = lazy(loadIconsShowcase, { export: "IconsWallExample" });

const loadComponentsShowcase = () => import("./ComponentsShowcase");
const FormControlsExample = lazy(loadComponentsShowcase, { export: "FormControlsExample" });

const loadPrimitivesShowcase = () => import("./PrimitivesShowcase");
const loadExtractedPrimitivesShowcase = () => import("./ExtractedPrimitivesShowcase");
const AvatarHoverCommandExample = lazy(loadExtractedPrimitivesShowcase, {
  export: "AvatarHoverCommandExample",
});
const ExtractedControlsExample = lazy(loadExtractedPrimitivesShowcase, {
  export: "ExtractedControlsExample",
});
const FilterPopoverExample = lazy(loadPrimitivesShowcase, { export: "FilterPopoverExample" });
const GraphCanvasExample = lazy(loadPrimitivesShowcase, { export: "GraphCanvasExample" });
const HeatmapGridExample = lazy(loadPrimitivesShowcase, { export: "HeatmapGridExample" });
const InlineEditableExample = lazy(loadPrimitivesShowcase, { export: "InlineEditableExample" });
const ScratchpadExample = lazy(loadPrimitivesShowcase, { export: "ScratchpadExample" });
const SelectionToolbarExample = lazy(loadPrimitivesShowcase, {
  export: "SelectionToolbarExample",
});
const SplitPaneExample = lazy(loadPrimitivesShowcase, { export: "SplitPaneExample" });
const TooltipsExample = lazy(loadPrimitivesShowcase, { export: "TooltipsExample" });
const TransferBoardExample = lazy(loadPrimitivesShowcase, { export: "TransferBoardExample" });

const loadStylesShowcase = () => import("./StylesShowcase");
const AnchoredDialogExample = lazy(loadStylesShowcase, { export: "AnchoredDialogExample" });
const AnnotationsExample = lazy(loadStylesShowcase, { export: "AnnotationsExample" });
const CanvasPaperExample = lazy(loadStylesShowcase, { export: "CanvasPaperExample" });
const CardsNavExample = lazy(loadStylesShowcase, { export: "CardsNavExample" });
const ComposerExample = lazy(loadStylesShowcase, { export: "ComposerExample" });
const ExpandableSearchExample = lazy(loadStylesShowcase, { export: "ExpandableSearchExample" });
const HeaderFrostExample = lazy(loadStylesShowcase, { export: "HeaderFrostExample" });
const MasteryPillsExample = lazy(loadStylesShowcase, { export: "MasteryPillsExample" });
const MobileGlassSearchExample = lazy(loadStylesShowcase, { export: "MobileGlassSearchExample" });
const MorphMenuExample = lazy(loadStylesShowcase, { export: "MorphMenuExample" });
const ToastsExample = lazy(loadStylesShowcase, { export: "ToastsExample" });

export function ComponentCatalog(props: {
  selection: CatalogSelection;
  onSelect: (selection: CatalogSelection) => void;
}) {
  const [saves, setSaves] = createSignal(0);
  const [scope, setScope] = createSignal("all");
  const counts = {
    day: { all: 5, due: 0, saved: 1 },
    week: { all: 24, due: 6, saved: 3 },
    month: { all: 90, due: 18, saved: 9 },
  };
  const [period, setPeriod] = createSignal<keyof typeof counts>("week");
  const [query, setQuery] = createSignal<string>();
  const searchTerm = () => query() ?? t("integr", "积分");
  const [current, setCurrent] = createSignal(0);
  const topics = () => [
    t("Integration by parts", "分部积分法"),
    t("Definite integrals", "定积分的计算"),
    t("Substitution", "换元积分法"),
  ];
  const [desktopGlass, setDesktopGlass] = createSignal(true);
  const [richQueryInput, setRichQueryInput] = createSignal<string>();
  const richQuery = () =>
    richQueryInput() ??
    t("taylor subject:calculus -status:mastered", "泰勒 学科：高数 -状态:已掌握");
  const [richSubmitted, setRichSubmitted] = createSignal<string | null>(null);

  const richFields = (): readonly RichInputField[] => [
    {
      key: t("subject", "学科"),
      label: t("Subject", "学科"),
      aliases: ["subject", "学科", "subj"],
      description: t("subject:", "学科:"),
      icon: () => <BankIcon size={15} />,
      options: [
        {
          value: t("calculus", "高数"),
          label: t("Calculus", "高等数学"),
          description: t("Core", "核心"),
          keywords: ["math", "gs"],
        },
        {
          value: t("linear-algebra", "线代"),
          label: t("Linear Algebra", "线性代数"),
          description: t("Matrices", "矩阵"),
          keywords: ["la", "xd"],
        },
        {
          value: t("probability", "概率"),
          label: t("Probability", "概率统计"),
          description: t("Random vars", "随机变量"),
          keywords: ["prob", "gl"],
        },
      ],
    },
    {
      key: t("type", "题型"),
      label: t("Question Type", "题型"),
      aliases: ["type", "题型"],
      description: t("type:", "题型:"),
      icon: () => <ListIcon size={15} />,
      options: [
        { value: t("choice", "选择"), label: t("Multiple Choice", "选择题") },
        { value: t("fill", "填空"), label: t("Fill-in-blank", "填空题") },
        { value: t("proof", "解答"), label: t("Free Response", "解答题") },
      ],
    },
    {
      key: t("year", "年份"),
      label: t("Year", "年份"),
      aliases: ["year", "年份"],
      description: t("year:", "年份:"),
      allowNegation: false,
      icon: () => <NoteIcon size={15} />,
      options: [
        { value: "2025", description: t("Latest", "最新") },
        { value: "2024" },
        { value: "2023" },
        { value: "2020-2025", label: "2020–2025", description: t("Range", "区间") },
      ],
    },
    {
      key: t("status", "状态"),
      label: t("Mastery", "掌握状态"),
      aliases: ["status", "状态"],
      description: t("status:", "状态:"),
      icon: () => <TargetIcon size={15} />,
      options: [
        { value: t("unseen", "未学"), label: t("Unseen", "未学") },
        { value: t("fuzzy", "模糊"), label: t("Fuzzy", "模糊") },
        { value: t("mastered", "已掌握"), label: t("Mastered", "已掌握") },
      ],
    },
  ];

  const richParsed = (): ParsedRichQuery => parseRichQuery(richQuery(), richFields());

  function FloatingToolbar() {
    const toolbar = useStudia();
    const toolbarRef = liquidGlass({
      get radius() {
        return toolbar.platform() === "mobile" ? 9999 : 16;
      },
      bezelWidth: 16,
      strength: 1.05,
      blur: 1.6,
      dispersion: 0.08,
    });

    return (
      <div
        ref={toolbarRef}
        data-testid="floating-chrome-sample"
        class="st-glass relative flex items-center gap-2 rounded-[var(--st-floating-radius)] px-3 py-2"
      >
        <Button
          variant="glass"
          size="sm"
          disabled={current() === 0}
          onClick={() => setCurrent((v) => v - 1)}
        >
          {t("Previous", "上一条")}
        </Button>
        <span class="text-xs tabular-nums">
          {current() + 1} / {topics().length}
        </span>
        <Button
          variant="primary"
          size="sm"
          disabled={current() === topics().length - 1}
          onClick={() => setCurrent((v) => v + 1)}
        >
          {t("Next", "下一条")}
        </Button>
      </div>
    );
  }

  function GlassToolbarStageBody() {
    const stageStudia = useStudia();
    return (
      <div class="flex flex-col gap-3">
        <Show when={stageStudia.platform() === "desktop"}>
          <Switch
            class="self-end"
            checked={desktopGlass()}
            onCheckedChange={(checked) => setDesktopGlass(checked)}
          >
            <span class="text-xs">{t("Glass toolbar", "工具栏玻璃效果")}</span>
          </Switch>
        </Show>
        <div class="relative flex flex-col items-center gap-5 overflow-hidden rounded-[var(--st-field-radius)] bg-st-accent-bg p-6">
          <div
            aria-hidden="true"
            class="absolute -bottom-16 right-1/2 size-32 rounded-full bg-st-accent opacity-30"
          />
          <div class="text-sm font-medium" aria-live="polite">
            {topics()[current()]}
          </div>
          <Show when={stageStudia.platform() === "desktop"} fallback={<FloatingToolbar />}>
            <StudiaProvider
              transparent
              platform="desktop"
              appearance={stageStudia.theme()}
              accent={stageStudia.accent()}
              material={desktopGlass() ? "glass" : "solid"}
            >
              <FloatingToolbar />
            </StudiaProvider>
          </Show>
        </div>
      </div>
    );
  }

  const activeComponent = () =>
    props.selection.kind === "component" ? props.selection : undefined;

  const pager = () => {
    const current = activeComponent();
    if (!current) return { prev: undefined, next: undefined };
    const sectionExamples = examplesForSection(current.category.group);
    const index = sectionExamples.findIndex((entry) => entry.example.id === current.example.id);
    return {
      prev: index > 0 ? sectionExamples[index - 1] : undefined,
      next:
        index >= 0 && index + 1 < sectionExamples.length ? sectionExamples[index + 1] : undefined,
    };
  };

  function navigateToEntry(event: MouseEvent, entry: FlatCatalogExample) {
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    props.onSelect({ kind: "component", category: entry.category, example: entry.example });
  }

  function Example(card: { id: ExampleId; children: JSX.Element }) {
    const example = () => {
      const current = activeComponent();
      return current && current.example.id === card.id ? current.example : undefined;
    };
    return (
      <Show when={example()}>
        {(item) => (
          <ExampleStage
            id={item().id}
            title={item().label()}
            subtitle={item().subtitle()}
            platform={item().platform}
            headingLevel="h1"
            showMaterialControls={activeComponent()?.category.id === "materials"}
          >
            <div class="flex min-w-0 flex-col gap-4">
              <Loading fallback={<PgSkeleton class="h-44 w-full rounded-xl" />}>
                {card.children}
              </Loading>
            </div>
          </ExampleStage>
        )}
      </Show>
    );
  }

  const save = () =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setSaves((count) => count + 1);
        resolve();
      }, 600);
    });

  return (
    <Show when={activeComponent()}>
      <div class="flex min-w-0 flex-col gap-8">
        {/* Basic controls */}
        <Example id="buttons">
          <div class="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              leadingIcon={<AiIcon size={16} />}
              loadingIndicator={<AiIcon size={16} loading />}
              onClick={save}
            >
              {t("Save changes", "保存更改")}
            </Button>
            <Button variant="secondary" onClick={save}>
              {t("Save draft", "保存草稿")}
            </Button>
            <Button
              variant="tinted"
              size="sm"
              iconOnly
              loadingIndicator={null}
              aria-label={t("Quick save", "快速保存")}
              onClick={save}
            >
              {(state) => <AiIcon size={16} loading={state.pending} />}
            </Button>
            <Button variant="destructive" disabled={!saves()} onClick={() => setSaves(0)}>
              {t("Reset", "重置")}
            </Button>
            <span role="status" class="text-xs text-st-muted tabular-nums">
              <Show when={saves() > 0}>
                {t("Saved", "已保存")} {saves()}
              </Show>
            </span>
          </div>
        </Example>

        <Example id="segments">
          <SegmentedControl<keyof typeof counts>
            class="self-start"
            aria-label={t("Period", "时间范围")}
            value={period()}
            onValueChange={(value) => {
              if (value) setPeriod(value);
            }}
          >
            <SegmentedControlItem value="day">{t("Today", "今天")}</SegmentedControlItem>
            <SegmentedControlItem value="week">{t("Week", "本周")}</SegmentedControlItem>
            <SegmentedControlItem value="month">{t("Month", "本月")}</SegmentedControlItem>
          </SegmentedControl>
          <SegmentedOptions
            aria-label={t("Practice status", "练习状态")}
            value={scope()}
            onValueChange={setScope}
            options={[
              {
                value: "all",
                label: t("All", "全部"),
                count: counts[period()].all,
              },
              {
                value: "due",
                label: t("Due", "待复习"),
                count: counts[period()].due,
              },
              {
                value: "saved",
                label: t("Saved", "收藏"),
                count: counts[period()].saved,
              },
            ]}
          />
        </Example>

        <Example id="highlight">
          <Input
            type="search"
            inputClass="catalog-search"
            aria-label={t("Search topics", "搜索知识点")}
            leading={<SearchIcon size={16} />}
            clearable
            clearLabel={t("Clear search", "清空搜索")}
            placeholder={t("Search topics", "搜索知识点")}
            value={searchTerm()}
            onValueChange={(value) => setQuery(value)}
          />
          <div class="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <For each={topics()}>
              {(topic) => (
                <span>
                  <HighlightedText text={topic} query={searchTerm()} />
                </span>
              )}
            </For>
          </div>
        </Example>

        <Example id="rich-input">
          <RichInput
            aria-label={t("Structured query input", "结构化搜索框")}
            fields={richFields()}
            value={richQuery()}
            onValueChange={(next) => setRichQueryInput(next)}
            onSubmit={(submitted) => setRichSubmitted(submitted)}
            fieldsLabel={t("Filters", "可用筛选")}
            emptyText={t("No matching options", "暂无匹配选项")}
            clearable
            clearLabel={t("Clear query", "清空检索式")}
            leading={<SearchIcon size={16} />}
            placeholder={t(
              "Type keywords or filters like subject:calculus…",
              "输入关键词，或用 学科:高数 / -状态:已掌握 组合筛选…",
            )}
          />
          <div class="flex flex-wrap items-center gap-1.5 text-xs">
            <Show when={richParsed().text}>
              <PgBadge variant="outline">
                {t("Text", "关键词")}: {richParsed().text}
              </PgBadge>
            </Show>
            <For each={richParsed().filters}>
              {(f) => (
                <PgBadge tone={f.negated ? "destructive" : "accent"}>
                  {f.negated ? "−" : ""}
                  {f.key}:{f.value}
                </PgBadge>
              )}
            </For>
            <Show when={richSubmitted()}>
              {(submitted) => (
                <span class="text-st-muted" role="status">
                  {t("Submitted", "已提交")}: {submitted()}
                </span>
              )}
            </Show>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <Button
              variant="secondary"
              size="xs"
              onClick={() =>
                setRichQueryInput(
                  t("mean value subject:calculus year:2024", "中值定理 学科：高数 年份:2024"),
                )
              }
            >
              {t("Sample query", "示例检索")}
            </Button>
            <Button variant="ghost" size="xs" onClick={() => setRichQueryInput("")}>
              {t("Empty", "清空")}
            </Button>
          </div>
        </Example>

        <Example id="expandable-search">
          <ExpandableSearchExample />
        </Example>

        <Example id="filter-popover">
          <FilterPopoverExample />
        </Example>

        <Example id="avatar-hover-command">
          <AvatarHoverCommandExample />
        </Example>

        <Example id="extracted-controls">
          <ExtractedControlsExample />
        </Example>

        <Example id="inline-editable">
          <InlineEditableExample />
        </Example>

        <Example id="composer">
          <ComposerExample />
        </Example>

        <Example id="form-controls">
          <FormControlsExample />
        </Example>

        {/* Surfaces & nav */}
        <Example id="cards-nav">
          <CardsNavExample />
        </Example>

        <Example id="split-pane">
          <SplitPaneExample />
        </Example>

        <Example id="header-frost">
          <HeaderFrostExample />
        </Example>

        <Example id="paper">
          <CanvasPaperExample />
        </Example>

        <Example id="heatmap-grid">
          <HeatmapGridExample />
        </Example>

        <Example id="transfer-board">
          <TransferBoardExample />
        </Example>

        <Example id="graph-canvas">
          <GraphCanvasExample />
        </Example>

        <Example id="scratchpad">
          <ScratchpadExample />
        </Example>

        {/* Overlays & feedback */}
        <Example id="toasts">
          <ToastsExample />
        </Example>

        <Example id="dialogs">
          <AnchoredDialogExample />
        </Example>

        <Example id="morph-menu">
          <MorphMenuExample />
        </Example>

        <Example id="tooltips">
          <TooltipsExample />
        </Example>

        <Example id="selection-toolbar">
          <SelectionToolbarExample />
        </Example>

        {/* Materials */}
        <Example id="glass">
          <GlassToolbarStageBody />
        </Example>

        <Example id="mobile-glass">
          <MobileGlassSearchExample />
        </Example>

        {/* Dashboard cards */}
        <Example id="progress-breakdown-card">
          <ProgressBreakdownCardExample />
        </Example>

        <Example id="metric-card">
          <MetricCardExample />
        </Example>

        <Example id="action-list-card">
          <ActionListCardExample />
        </Example>

        <Example id="quick-search-card">
          <QuickSearchCardExample />
        </Example>

        <Example id="callout-card">
          <CalloutCardExample />
        </Example>

        <Example id="pomodoro-card">
          <PomodoroCardExample />
        </Example>

        <Example id="activity-heatmap-card">
          <ActivityHeatmapCardExample />
        </Example>

        <Example id="trend-card">
          <TrendCardExample />
        </Example>

        <Example id="quick-note-card">
          <QuickNoteCardExample />
        </Example>

        <Example id="checklist-card">
          <ChecklistCardExample />
        </Example>

        {/* Layout editors */}
        <Example id="card-layout-customizer">
          <CardLayoutCustomizerExample />
        </Example>

        <Example id="bento-grid-editor">
          <BentoGridEditorExample />
        </Example>

        {/* Study components */}
        <Example id="question-card">
          <QuestionCardExample />
        </Example>

        <Example id="option-list">
          <OptionListExample />
        </Example>

        <Example id="review-bar">
          <ReviewBarExample />
        </Example>

        <Example id="timer-barcode">
          <StudyTimerBarcodeExample />
        </Example>

        {/* Shell, media, virtual list & mobile */}
        <Example id="shell-primitives">
          <ShellPrimitivesExample />
        </Example>

        <Example id="media-viewer">
          <MediaViewerExample />
        </Example>

        <Example id="file-dropzone">
          <FileDropzoneExample />
        </Example>

        <Example id="virtual-list">
          <VirtualListExample />
        </Example>

        <Example id="mobile-suite">
          <MobileSuiteExample />
        </Example>

        {/* Study styles */}
        <Example id="annotations">
          <AnnotationsExample />
        </Example>

        <Example id="mastery">
          <MasteryPillsExample />
        </Example>

        {/* Icons */}
        <Example id="icons-wall">
          <IconsWallExample />
        </Example>

        <Example id="icons-motion">
          <IconsMotionLabExample />
        </Example>

        {/* Prev / Next Component Pagination */}
        <nav
          aria-label={t("Component pagination", "组件翻页")}
          class="grid grid-cols-1 gap-3 border-t border-st-separator pt-6 sm:grid-cols-2"
        >
          <Show when={pager().prev} fallback={<div class="hidden sm:block" />}>
            {(prevEntry) => {
              const target = () =>
                ({
                  kind: "component",
                  category: prevEntry().category,
                  example: prevEntry().example,
                }) as const;
              return (
                <a
                  href={selectionToHash(target())}
                  onClick={(event) => navigateToEntry(event, prevEntry())}
                  class="st-surface st-focus-ring group flex flex-col items-start gap-1 rounded-2xl p-4 no-underline transition-colors hover:border-st-focus"
                >
                  <span class="text-[11px] font-medium text-st-subtle-foreground">
                    ← {t("Previous", "上一个")} · {prevEntry().category.label()}
                  </span>
                  <span class="text-sm font-semibold text-st-foreground group-hover:text-st-accent-text">
                    {prevEntry().example.label()}
                  </span>
                </a>
              );
            }}
          </Show>
          <Show when={pager().next} fallback={<div class="hidden sm:block" />}>
            {(nextEntry) => {
              const target = () =>
                ({
                  kind: "component",
                  category: nextEntry().category,
                  example: nextEntry().example,
                }) as const;
              return (
                <a
                  href={selectionToHash(target())}
                  onClick={(event) => navigateToEntry(event, nextEntry())}
                  class="st-surface st-focus-ring group flex flex-col items-end gap-1 rounded-2xl p-4 text-right no-underline transition-colors hover:border-st-focus"
                >
                  <span class="text-[11px] font-medium text-st-subtle-foreground">
                    {nextEntry().category.label()} · {t("Next", "下一个")} →
                  </span>
                  <span class="text-sm font-semibold text-st-foreground group-hover:text-st-accent-text">
                    {nextEntry().example.label()}
                  </span>
                </a>
              );
            }}
          </Show>
        </nav>
      </div>
    </Show>
  );
}
