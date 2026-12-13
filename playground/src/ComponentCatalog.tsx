import type { JSX } from "@solidjs/web";
import { createSignal, For, Show } from "solid-js";
import {
  Badge,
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
import { AiIcon, BankIcon, ListIcon, NoteIcon, SearchIcon, TargetIcon } from "studia-ui/icons";
import {
  parseRichQuery,
  RichInput,
  type ParsedRichQuery,
  type RichInputField,
} from "studia-ui/rich-input";
import type { CatalogSelection, ExampleId } from "./CatalogDirectory";
import { IconsMotionLabExample, IconsWallExample } from "./IconsShowcase";
import {
  CommandOverlaysExample,
  DataDisplayExample,
  FormControlsExample,
  PickersExample,
  TabsDisclosureExample,
} from "./ComponentsShowcase";
import {
  AnchoredDialogExample,
  AnnotationsExample,
  CanvasPaperExample,
  CardsNavExample,
  ComposerExample,
  ExpandableSearchExample,
  HeaderFrostExample,
  MasteryPillsExample,
  MobileGlassSearchExample,
  MorphMenuExample,
  ToastsExample,
} from "./StylesShowcase";
import {
  FilterPopoverExample,
  GraphCanvasExample,
  HeatmapGridExample,
  InlineEditableExample,
  SelectionToolbarExample,
  TooltipsExample,
  TransferBoardExample,
} from "./PrimitivesShowcase";
import { t } from "./language";

export function ComponentCatalog(props: { selection: CatalogSelection }) {
  const studia = useStudia();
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

  function Example(card: { id: ExampleId; pair?: boolean; children: JSX.Element }) {
    const example = () => props.selection.category.examples.find((item) => item.id === card.id);
    return (
      <section
        hidden={!example() || (!!props.selection.example && props.selection.example.id !== card.id)}
        class={["st-surface flex flex-col gap-4 p-4", card.pair && "catalog-pair"]}
      >
        <Show when={!props.selection.example && props.selection.category.examples.length > 1}>
          <h3 class="text-sm font-semibold text-st-foreground">{example()?.label()}</h3>
        </Show>
        {card.children}
      </section>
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
    <div
      data-filtered={props.selection.example ? "" : undefined}
      class={[
        "catalog-grid @container/catalog grid w-full min-w-0 grid-cols-2 gap-3 sm:gap-4",
        studia.platform() === "mobile" && "mx-auto max-w-md",
      ]}
    >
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

      <Example id="segments" pair>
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

      <Example id="highlight" pair>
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

      <Example id="rich-input" pair>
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
            <Badge variant="outline">
              {t("Text", "关键词")}: {richParsed().text}
            </Badge>
          </Show>
          <For each={richParsed().filters}>
            {(f) => (
              <Badge tone={f.negated ? "destructive" : "accent"}>
                {f.negated ? "−" : ""}
                {f.key}:{f.value}
              </Badge>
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

      <Example id="expandable-search" pair>
        <ExpandableSearchExample />
      </Example>

      <Example id="filter-popover" pair>
        <FilterPopoverExample />
      </Example>

      <Example id="inline-editable" pair>
        <InlineEditableExample />
      </Example>

      <Example id="composer" pair>
        <ComposerExample />
      </Example>

      <Example id="form-controls" pair>
        <FormControlsExample />
      </Example>

      <Example id="pickers" pair>
        <PickersExample />
      </Example>

      {/* Surfaces & nav */}
      <Example id="cards-nav" pair>
        <CardsNavExample />
      </Example>

      <Example id="header-frost" pair>
        <HeaderFrostExample />
      </Example>

      <Example id="paper">
        <CanvasPaperExample />
      </Example>

      <Example id="tabs-disclosure" pair>
        <TabsDisclosureExample />
      </Example>

      <Example id="data-display" pair>
        <DataDisplayExample />
      </Example>

      <Example id="heatmap-grid" pair>
        <HeatmapGridExample />
      </Example>

      <Example id="transfer-board" pair>
        <TransferBoardExample />
      </Example>

      <Example id="graph-canvas">
        <GraphCanvasExample />
      </Example>

      {/* Overlays & feedback */}
      <Example id="toasts">
        <ToastsExample />
      </Example>

      <Example id="dialogs" pair>
        <AnchoredDialogExample />
      </Example>

      <Example id="morph-menu" pair>
        <MorphMenuExample />
      </Example>

      <Example id="command-overlays" pair>
        <CommandOverlaysExample />
      </Example>

      <Example id="tooltips" pair>
        <TooltipsExample />
      </Example>

      <Example id="selection-toolbar" pair>
        <SelectionToolbarExample />
      </Example>

      {/* Materials */}
      <Example id="glass" pair>
        <Show when={studia.platform() === "desktop"}>
          <Switch
            class="self-end"
            checked={desktopGlass()}
            onCheckedChange={(checked) => setDesktopGlass(checked)}
          >
            <span class="text-xs">{t("Glass toolbar", "工具栏玻璃效果")}</span>
          </Switch>
        </Show>
        <div class="relative flex flex-col items-center gap-5 overflow-hidden rounded-[var(--st-field-radius)] bg-st-accent-bg p-4">
          <div
            aria-hidden="true"
            class="absolute -bottom-16 right-1/2 size-32 rounded-full bg-st-accent opacity-30"
          />
          <div class="text-sm font-medium" aria-live="polite">
            {topics()[current()]}
          </div>
          <Show when={studia.platform() === "desktop"} fallback={<FloatingToolbar />}>
            <StudiaProvider
              transparent
              platform="desktop"
              appearance={studia.theme()}
              accent={studia.accent()}
              material={desktopGlass() ? "glass" : "solid"}
            >
              <FloatingToolbar />
            </StudiaProvider>
          </Show>
        </div>
      </Example>

      <Example id="mobile-glass" pair>
        <MobileGlassSearchExample />
      </Example>

      {/* Study */}
      <Example id="annotations" pair>
        <AnnotationsExample />
      </Example>

      <Example id="mastery" pair>
        <MasteryPillsExample />
      </Example>

      {/* Icons */}
      <Example id="icons-wall">
        <IconsWallExample />
      </Example>

      <Example id="icons-motion">
        <IconsMotionLabExample />
      </Example>
    </div>
  );
}
