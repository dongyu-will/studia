import { createUndoStack } from "@ui-sdk/core";
import { createSignal, For, Show } from "solid-js";
import {
  Button,
  clearBrowserSelection,
  createInlineEditableController,
  createSelectionAnchor,
  createSharedTooltip,
  createSplitPaneController,
  FilterPopover,
  GraphCanvas,
  HeatmapCell,
  HeatmapGrid,
  HintTooltip,
  InlineEditableText,
  SegmentedControl,
  SegmentedControlItem,
  SelectionFloatingToolbar,
  SharedTooltip,
  SharedTooltipTrigger,
  SplitPane,
  SplitPaneHandle,
  SplitPanePanel,
  ToolbarButton,
  TransferBoard,
  TransferBoardItem,
  TransferBoardList,
  TruncatedTextTooltip,
  type FilterSection,
  type GraphCanvasApi,
  type GridCell,
  type TransferLists,
} from "studia-ui";
import {
  ScratchpadSurface,
  type ScratchpadPaper,
  type ScratchpadStroke,
  type ScratchpadSurfaceApi,
  type ScratchpadTool,
} from "studia-ui/scratchpad";
import { useStudia } from "studia-ui/provider";
import { t } from "./language";
import { PgBadge } from "./PlaygroundPrimitives";

export function FilterPopoverExample() {
  const [status, setStatus] = createSignal("all");
  const [topic, setTopic] = createSignal("all");
  const [sort, setSort] = createSignal("recent");

  const sections = (): FilterSection[] => [
    {
      id: "status",
      label: t("Status", "掌握状态"),
      value: status(),
      defaultValue: "all",
      onChange: setStatus,
      options: [
        { value: "all", label: t("All", "全部"), count: 24 },
        { value: "due", label: t("Due", "待复习"), count: 8, triggerLabel: t("Due", "待复习") },
        { value: "starred", label: t("Starred", "已收藏"), count: 5 },
      ],
    },
    {
      id: "topic",
      label: t("Topic", "专题"),
      value: topic(),
      defaultValue: "all",
      onChange: setTopic,
      options: [
        { value: "all", label: t("All", "全部"), count: 24 },
        { value: "calculus", label: t("Calculus", "微积分"), count: 14 },
        { value: "algebra", label: t("Linear Algebra", "线性代数"), count: 10 },
      ],
    },
    {
      id: "sort",
      label: t("Sort by", "排序方式"),
      kind: "sort",
      value: sort(),
      defaultValue: "recent",
      onChange: setSort,
      options: [
        { value: "recent", label: t("Recent", "最近练习") },
        { value: "mistakes", label: t("Most missed", "错题优先") },
      ],
    },
  ];

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-st-separator bg-st-background px-3 py-2">
        <span class="text-xs text-st-muted">
          {t("Adaptive filter & sort popover", "带计数与快捷重置的筛选气泡")}
        </span>
        <FilterPopover
          size="sm"
          sections={sections()}
          ariaLabel={t("Filters and sorting", "筛选与排序")}
          resetLabel={t("Reset filters", "重置筛选")}
          onReset={() => {
            setStatus("all");
            setTopic("all");
            setSort("recent");
          }}
        />
      </div>
      <div class="flex flex-wrap items-center gap-1.5 text-xs">
        <PgBadge variant="outline">
          {t("Status", "状态")}: {status()}
        </PgBadge>
        <PgBadge variant="outline">
          {t("Topic", "专题")}: {topic()}
        </PgBadge>
        <PgBadge tone="accent">
          {t("Sort", "排序")}: {sort()}
        </PgBadge>
      </div>
    </div>
  );
}

export function InlineEditableExample() {
  const [titles, setTitles] = createSignal([
    { id: "deck-1", name: "Calculus — Limits & Continuity" },
    { id: "deck-2", name: "Linear Algebra — Eigenvalues" },
  ]);
  const [manualTitle, setManualTitle] = createSignal("Probability — Bayes Rule");
  const manualEdit = createInlineEditableController();
  const [lastCommitted, setLastCommitted] = createSignal<string | null>(null);

  return (
    <div class="flex flex-col gap-2.5">
      <span class="text-xs text-st-muted">
        {t(
          "Double-click, press F2, or trigger rename via controller.",
          "双击、聚焦按 F2，或通过控制器按钮触发重命名。",
        )}
      </span>
      <div class="flex flex-col gap-1.5">
        <For each={titles()}>
          {(item) => (
            <div class="flex items-center justify-between gap-2 rounded-lg border border-st-separator bg-st-background px-3 py-2 text-xs font-medium text-st-foreground">
              <InlineEditableText
                id={item.id}
                value={item.name}
                ariaLabel={t("Deck title", "题组标题")}
                editAriaLabel={t(`Edit ${item.name}`, `重命名：${item.name}`)}
                onCommit={(next) => {
                  setTitles((prev) =>
                    prev.map((row) => (row.id === item.id ? { ...row, name: next } : row)),
                  );
                  setLastCommitted(next);
                }}
              />
              <span class="shrink-0 text-[11px] text-st-subtle-foreground">
                {t("Double-click", "双击编辑")}
              </span>
            </div>
          )}
        </For>
        <div class="flex items-center justify-between gap-2 rounded-lg border border-st-separator bg-st-background px-3 py-2 text-xs font-medium text-st-foreground">
          <InlineEditableText
            id="deck-manual"
            trigger="manual"
            controller={manualEdit}
            value={manualTitle()}
            editAriaLabel={t("Edit manual title", "重命名手动触发项")}
            onCommit={(next) => {
              setManualTitle(next);
              setLastCommitted(next);
            }}
          />
          <Button variant="secondary" size="xs" onClick={() => manualEdit.start()}>
            {t("Rename", "重命名")}
          </Button>
        </div>
      </div>
      <Show when={lastCommitted()}>
        {(committed) => (
          <span role="status" class="text-xs text-st-muted">
            {t("Renamed to", "已更新为")}: {committed()}
          </span>
        )}
      </Show>
    </div>
  );
}

export function TooltipsExample() {
  const sharedTip = createSharedTooltip();

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <HintTooltip
          label={t("Save progress", "保存进度")}
          shortcut="⌘S"
          render={(tp) => (
            <Button {...tp} variant="secondary" size="sm">
              {t("Hint tooltip", "带快捷键提示")}
            </Button>
          )}
        />

        <SharedTooltip controller={sharedTip} />
        <SharedTooltipTrigger
          controller={sharedTip}
          label={t("Bold selection", "加粗选中内容")}
          shortcut="⌘B"
          render={(tp) => (
            <Button {...tp} variant="ghost" size="sm">
              B
            </Button>
          )}
        />
        <SharedTooltipTrigger
          controller={sharedTip}
          label={t("Highlight formula", "高亮公式")}
          shortcuts={["⌘H", "M"]}
          render={(tp) => (
            <Button {...tp} variant="ghost" size="sm">
              H
            </Button>
          )}
        />
      </div>

      <div class="flex items-center gap-2 rounded-lg border border-st-separator bg-st-background px-3 py-2 text-xs">
        <span class="shrink-0 text-st-subtle-foreground">
          {t("Overflow only:", "仅溢出时提示:")}
        </span>
        <TruncatedTextTooltip
          label={t(
            "Mean Value Theorem & Taylor Expansion Summary Notes",
            "中值定理与泰勒展开综合推导笔记（长文本溢出提示）",
          )}
          class="min-w-0 max-w-44 truncate font-medium text-st-foreground"
        />
      </div>
    </div>
  );
}

const HEATMAP_LEVELS = [
  [0, 1, 2, 0, 3, 2, 1],
  [1, 2, 3, 2, 1, 0, 2],
  [2, 3, 1, 3, 2, 1, 0],
  [0, 1, 2, 3, 3, 2, 1],
] as const;

export function HeatmapGridExample() {
  const [active, setActive] = createSignal<GridCell>({ row: 1, col: 2 });

  const levelClass = (level: number) => {
    if (level === 0) return "bg-st-surface-subtle";
    if (level === 1) return "bg-st-accent/25";
    if (level === 2) return "bg-st-accent/55";
    return "bg-st-accent";
  };

  return (
    <div class="flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs text-st-muted">
          {t("Arrow keys move focus across cells", "支持方向键与 Home/End 漫游")}
        </span>
        <span class="text-xs tabular-nums text-st-subtle-foreground">
          ({active().row + 1}, {active().col + 1})
        </span>
      </div>

      <HeatmapGrid
        rows={4}
        cols={7}
        defaultActive={{ row: 1, col: 2 }}
        onActiveChange={(cell) => setActive(cell)}
        aria-label={t("Weekly study heatmap", "每周学习热力网格")}
        class="inline-flex w-fit flex-col gap-1.5 rounded-xl border border-st-separator bg-st-background p-3"
      >
        <For each={HEATMAP_LEVELS}>
          {(rowItems, r) => (
            <div role="row" class="grid grid-cols-7 gap-1.5">
              <For each={rowItems}>
                {(level, c) => (
                  <HeatmapCell
                    id={`hm-${r()}-${c()}`}
                    row={r()}
                    col={c()}
                    aria-label={t(
                      `Row ${r() + 1} Col ${c() + 1}: ${level} sessions`,
                      `第 ${r() + 1} 行第 ${c() + 1} 列：${level} 次练习`,
                    )}
                    class={[
                      "st-focus-ring size-6 cursor-pointer rounded-md border border-transparent transition-transform data-[selected]:ring-2 data-[selected]:ring-st-focus",
                      levelClass(level),
                    ]}
                  />
                )}
              </For>
            </div>
          )}
        </For>
      </HeatmapGrid>
    </div>
  );
}

export function TransferBoardExample() {
  const [lists, setLists] = createSignal<TransferLists>({
    queue: ["limits", "series"],
    done: ["integrals"],
  });

  const labels = (): Record<string, string> => ({
    limits: t("Limits & Continuity", "极限与连续"),
    series: t("Power Series", "幂级数展开"),
    integrals: t("Definite Integrals", "定积分计算"),
  });

  const columnTitles = (): Record<string, string> => ({
    queue: t("To review", "待复习"),
    done: t("Reviewed", "已完成"),
  });

  return (
    <div class="flex flex-col gap-2.5">
      <span class="text-xs text-st-muted">
        {t(
          "Drag cards or press Space + Arrow keys to transfer across columns.",
          "拖拽卡片，或聚焦后按空格键配合方向键跨栏移动。",
        )}
      </span>
      <TransferBoard
        lists={lists()}
        order={["queue", "done"]}
        label={(k) => labels()[k]}
        listLabel={(l) => columnTitles()[l]}
        onTransfer={(next) => setLists(next)}
        class="grid gap-3 sm:grid-cols-2"
      >
        <For each={["queue", "done"]}>
          {(col) => (
            <TransferBoardList
              value={col}
              class="flex min-h-24 flex-col gap-1.5 rounded-xl border border-st-separator bg-st-background p-2.5"
            >
              <div class="flex items-center justify-between px-1 text-xs font-semibold text-st-foreground">
                <span>{columnTitles()[col]}</span>
                <span class="tabular-nums text-st-subtle-foreground">
                  {(lists()[col] ?? []).length}
                </span>
              </div>
              <For each={lists()[col] ?? []}>
                {(itemKey) => (
                  <TransferBoardItem
                    value={itemKey}
                    class="st-focus-ring cursor-grab rounded-lg border border-st-separator bg-st-surface px-2.5 py-2 text-xs font-medium text-st-foreground shadow-xs data-[dragging]:opacity-40 data-[moving]:ring-2 data-[moving]:ring-st-focus"
                  >
                    {labels()[itemKey] ?? itemKey}
                  </TransferBoardItem>
                )}
              </For>
            </TransferBoardList>
          )}
        </For>
      </TransferBoard>
    </div>
  );
}

export function GraphCanvasExample() {
  const [zoom, setZoom] = createSignal(1);
  let canvasApi: GraphCanvasApi | undefined;

  return (
    <div class="flex flex-col gap-2.5">
      <span class="text-xs text-st-muted">
        {t(
          "Drag blank space to pan, scroll/pinch or use controls to zoom.",
          "拖拽空白处平移，滚轮或控制按钮缩放。",
        )}
      </span>
      <GraphCanvas
        aria-label={t("Concept dependency canvas", "知识点关系画布")}
        minZoom={0.6}
        maxZoom={1.6}
        onApiReady={(api) => {
          canvasApi = api;
        }}
        onViewportChange={(vp) => setZoom(vp.zoom)}
        class="st-paper-dot h-48 w-full rounded-xl border border-st-separator bg-st-background"
        overlay={
          <div
            data-viewport-control=""
            class="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-lg border border-st-separator bg-st-surface/90 px-1.5 py-1 shadow-xs"
          >
            <Button
              size="xs"
              variant="ghost"
              aria-label={t("Zoom out", "缩小")}
              onClick={() => canvasApi?.viewport.zoomBy(0.85)}
            >
              −
            </Button>
            <span class="min-w-10 text-center text-[11px] tabular-nums text-st-muted">
              {Math.round(zoom() * 100)}%
            </span>
            <Button
              size="xs"
              variant="ghost"
              aria-label={t("Zoom in", "放大")}
              onClick={() => canvasApi?.viewport.zoomBy(1.15)}
            >
              +
            </Button>
            <Button
              size="xs"
              variant="secondary"
              onClick={() =>
                canvasApi?.fitReadable({
                  fullBounds: { left: 16, top: 16, right: 320, bottom: 168 },
                  focusBounds: { left: 16, top: 16, right: 280, bottom: 150 },
                  fallbackAnchorRect: { left: 136, top: 56, right: 224, bottom: 100 },
                })
              }
            >
              {t("Fit", "自适应")}
            </Button>
            <Button
              size="xs"
              variant="secondary"
              onClick={() =>
                canvasApi?.viewport.setViewport({ x: 0, y: 0, zoom: 1 }, { reason: "imperative" })
              }
            >
              {t("Reset", "重置")}
            </Button>
          </div>
        }
      >
        <div class="relative h-44 w-80">
          <div
            data-graph-node=""
            class="absolute top-6 left-6 rounded-lg border border-st-separator bg-st-surface px-2.5 py-1.5 text-xs font-medium text-st-foreground shadow-xs"
          >
            {t("Limits", "极限")}
          </div>
          <div
            data-graph-node=""
            class="absolute top-16 left-36 rounded-lg border border-st-accent bg-st-accent-bg px-2.5 py-1.5 text-xs font-medium text-st-accent-text"
          >
            {t("Derivatives", "导数")}
          </div>
          <div
            data-graph-node=""
            class="absolute top-28 left-60 rounded-lg border border-st-separator bg-st-surface px-2.5 py-1.5 text-xs font-medium text-st-foreground shadow-xs"
          >
            {t("Integrals", "积分")}
          </div>
        </div>
      </GraphCanvas>
    </div>
  );
}

export function SelectionToolbarExample() {
  const [savedExcerpt, setSavedExcerpt] = createSignal<string | null>(null);
  const anchor = createSelectionAnchor({
    hostSelector: "[data-selection-demo]",
    resolve: ({ excerpt }) => ({ excerpt }),
  });

  return (
    <div class="flex flex-col gap-2.5">
      <div
        data-selection-demo=""
        class="rounded-xl border border-st-separator bg-st-surface px-3.5 py-3 text-xs leading-relaxed text-st-foreground select-text"
      >
        {t(
          "Select any phrase in this sentence to reveal the floating selection toolbar above your range.",
          "用鼠标或键盘选中这句话中的任意片段，即可在选区上方呼出悬浮工具栏。",
        )}
      </div>

      <Show when={savedExcerpt()}>
        {(text) => (
          <span role="status" class="text-xs text-st-muted">
            {t("Captured excerpt", "已捕获选区")}: “{text()}”
          </span>
        )}
      </Show>

      <SelectionFloatingToolbar
        ariaLabel={t("Selection actions", "选区操作")}
        selection={anchor.selection()}
        onToolbarRef={anchor.setToolbarEl}
      >
        {(snap) => (
          <>
            <ToolbarButton
              onClick={() => {
                setSavedExcerpt(snap().excerpt);
                anchor.clearSelection();
                clearBrowserSelection();
              }}
            >
              {t("Highlight", "批注高亮")}
            </ToolbarButton>
            <ToolbarButton
              onClick={() => {
                setSavedExcerpt(snap().excerpt);
                anchor.clearSelection();
              }}
            >
              {t("Quote", "引用")}
            </ToolbarButton>
          </>
        )}
      </SelectionFloatingToolbar>
    </div>
  );
}

export function ScratchpadExample() {
  const studia = useStudia();
  const [strokes, setStrokes] = createSignal<ScratchpadStroke[]>([]);
  const [tool, setTool] = createSignal<ScratchpadTool>("pen");
  const [paper, setPaper] = createSignal<ScratchpadPaper>("dot");
  const [zoom, setZoom] = createSignal(1);
  const [rev, setRev] = createSignal(0);
  const history = createUndoStack<ScratchpadStroke[]>([], { limit: 40 });
  let api: ScratchpadSurfaceApi | undefined;

  function commitList(next: ScratchpadStroke[]) {
    setStrokes(next);
    history.record(next);
    setRev((r) => r + 1);
  }

  return (
    <div class="flex flex-col gap-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl<ScratchpadTool>
          aria-label={t("Scratchpad tool", "演草工具")}
          value={tool()}
          onValueChange={(next) => {
            if (next) setTool(next);
          }}
        >
          <SegmentedControlItem value="pen">{t("Pen", "画笔")}</SegmentedControlItem>
          <SegmentedControlItem value="eraser">{t("Eraser", "橡皮")}</SegmentedControlItem>
          <SegmentedControlItem value="lasso">{t("Lasso", "套索")}</SegmentedControlItem>
          <SegmentedControlItem value="pan">{t("Pan", "平移")}</SegmentedControlItem>
        </SegmentedControl>

        <div class="flex flex-wrap items-center gap-1.5">
          <SegmentedControl<ScratchpadPaper>
            aria-label={t("Paper style", "纸张底纹")}
            value={paper()}
            onValueChange={(next) => {
              if (next) setPaper(next);
            }}
          >
            <SegmentedControlItem value="dot">{t("Dot", "点阵")}</SegmentedControlItem>
            <SegmentedControlItem value="grid">{t("Grid", "方格")}</SegmentedControlItem>
            <SegmentedControlItem value="blank">{t("Blank", "空白")}</SegmentedControlItem>
          </SegmentedControl>

          <Button
            size="xs"
            variant="secondary"
            disabled={(void rev(), !history.canUndo())}
            onClick={() => {
              const prev = history.undo();
              if (prev) {
                setStrokes(prev);
                setRev((r) => r + 1);
              }
            }}
          >
            {t("Undo", "撤销")}
          </Button>
          <Button
            size="xs"
            variant="secondary"
            disabled={(void rev(), !history.canRedo())}
            onClick={() => {
              const next = history.redo();
              if (next) {
                setStrokes(next);
                setRev((r) => r + 1);
              }
            }}
          >
            {t("Redo", "重做")}
          </Button>
          <Button
            size="xs"
            variant="ghost"
            disabled={strokes().length === 0}
            onClick={() => commitList([])}
          >
            {t("Clear", "清空")}
          </Button>
        </div>
      </div>

      <div class="relative flex h-64 overflow-hidden rounded-xl border border-st-separator">
        <ScratchpadSurface
          pageKey="playground-demo"
          immutableStrokes
          strokes={strokes()}
          tool={tool()}
          onToolChange={setTool}
          colorId="ink"
          strokeSize={2.6}
          paper={paper()}
          theme={studia.theme()}
          apiRef={(next) => {
            api = next;
          }}
          onViewportChange={(vp) => setZoom(vp.zoom)}
          onCommitStroke={(stroke) => commitList([...strokes(), stroke])}
          onEraseStrokes={(ids) => commitList(strokes().filter((s) => !ids.has(s.id)))}
          onDeleteStrokes={(ids) => commitList(strokes().filter((s) => !ids.has(s.id)))}
          onTranslateStrokes={(ids, dx, dy) => {
            commitList(
              strokes().map((s) =>
                ids.has(s.id)
                  ? { ...s, points: s.points.map((pt) => ({ ...pt, x: pt.x + dx, y: pt.y + dy })) }
                  : s,
              ),
            );
            return true;
          }}
          onUndo={() => {
            const prev = history.undo();
            if (prev) {
              setStrokes(prev);
              setRev((r) => r + 1);
            }
          }}
          onRedo={() => {
            const next = history.redo();
            if (next) {
              setStrokes(next);
              setRev((r) => r + 1);
            }
          }}
          emptyHint={t(
            "Draw, hold to snap lines, pinch to zoom, or two-finger tap to undo",
            "手写推导、停顿吸附直线、双指缩放或双指轻点撤销",
          )}
        >
          <div class="absolute right-2.5 bottom-2.5 z-10 flex items-center gap-1 rounded-lg border border-st-separator bg-st-surface/90 px-1.5 py-1 shadow-xs">
            <Button
              size="xs"
              variant="ghost"
              aria-label={t("Zoom out", "缩小")}
              onClick={() => api?.zoomStep(-1)}
            >
              −
            </Button>
            <span class="min-w-10 text-center text-[11px] tabular-nums text-st-muted">
              {Math.round(zoom() * 100)}%
            </span>
            <Button
              size="xs"
              variant="ghost"
              aria-label={t("Zoom in", "放大")}
              onClick={() => api?.zoomStep(1)}
            >
              +
            </Button>
            <Button size="xs" variant="secondary" onClick={() => api?.resetViewport()}>
              {t("Reset", "重置")}
            </Button>
          </div>
        </ScratchpadSurface>
      </div>
    </div>
  );
}

const DEFAULT_SPLIT_LAYOUT = [48, 52] as const;

export function SplitPaneExample() {
  const controller = createSplitPaneController();
  const [layout, setLayout] = createSignal<number[]>([...DEFAULT_SPLIT_LAYOUT]);
  const [rightTab, setRightTab] = createSignal<"scratchpad" | "note" | "analysis">("scratchpad");

  const resetSplit = () => {
    controller.setLayout([...DEFAULT_SPLIT_LAYOUT]);
    setLayout([...DEFAULT_SPLIT_LAYOUT]);
  };

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-st-muted">
        <span data-testid="split-pane-ratio" class="tabular-nums">
          {Math.round(layout()[0] ?? 48)}% / {Math.round(layout()[1] ?? 52)}%
        </span>
        <div class="flex items-center gap-2">
          <span>
            {t(
              "Drag handle, double-click to reset, or use Arrow keys",
              "拖动调宽、双击复位，或聚焦手柄用方向键微调",
            )}
          </span>
          <Button variant="secondary" size="xs" onClick={resetSplit}>
            {t("Reset", "复位")}
          </Button>
        </div>
      </div>

      <SplitPane
        controller={controller}
        defaultLayout={[...DEFAULT_SPLIT_LAYOUT]}
        resetLayout={DEFAULT_SPLIT_LAYOUT}
        step={2}
        largeStep={10}
        onLayoutChange={(next) => setLayout(next)}
        class="gap-2 lg:h-64 lg:gap-0"
      >
        <SplitPanePanel
          id="demo-stem"
          minSize={30}
          maxSize={70}
          class="st-surface flex flex-col justify-between gap-3 rounded-xl p-4"
        >
          <div class="flex items-center justify-between gap-2">
            <PgBadge tone="accent">{t("Stem", "题干")}</PgBadge>
            <span class="text-[11px] text-st-subtle-foreground">{t("Calculus", "高等数学")}</span>
          </div>
          <p class="text-sm leading-relaxed text-st-foreground">
            {t(
              "Let f(x) be continuous on [a, b] and differentiable on (a, b). Prove there exists c in (a, b) such that f'(c) = (f(b) − f(a)) / (b − a).",
              "设函数 f(x) 在闭区间 [a, b] 上连续，在开区间 (a, b) 内可导，证明至少存在一点 c ∈ (a, b)，使得 f'(c) = (f(b) − f(a)) / (b − a)。",
            )}
          </p>
          <span class="text-[11px] text-st-subtle-foreground">
            {t("Stacks automatically on mobile.", "移动端自动降级为上下单栏。")}
          </span>
        </SplitPanePanel>

        <SplitPaneHandle
          aria-label={t("Resize study panes", "调整分栏宽度")}
          tooltip={t("Drag to resize · Double-click to reset", "拖动调整宽度，双击恢复默认")}
        />

        <SplitPanePanel
          id="demo-work"
          minSize={30}
          maxSize={70}
          class="st-surface flex flex-col gap-3 rounded-xl p-4"
        >
          <SegmentedControl<"scratchpad" | "note" | "analysis">
            aria-label={t("Right pane tab", "右侧工作台")}
            value={rightTab()}
            onValueChange={(next) => {
              if (next) setRightTab(next);
            }}
          >
            <SegmentedControlItem value="scratchpad">
              {t("Scratchpad", "草稿")}
            </SegmentedControlItem>
            <SegmentedControlItem value="note">{t("Notes", "笔记")}</SegmentedControlItem>
            <SegmentedControlItem value="analysis">{t("Solution", "解析")}</SegmentedControlItem>
          </SegmentedControl>
          <div class="flex-1 rounded-lg bg-st-surface-subtle/60 p-3 text-xs leading-relaxed text-st-muted">
            <Show when={rightTab() === "scratchpad"}>
              {t(
                "Construct g(x) = f(x) − f(a) − [(f(b) − f(a)) / (b − a)](x − a).",
                "构造辅助函数 g(x) = f(x) − f(a) − [(f(b) − f(a)) / (b − a)](x − a)。",
              )}
            </Show>
            <Show when={rightTab() === "note"}>
              {t(
                "Remember to verify both endpoints: g(a) = g(b) = 0.",
                "注意验证端点条件：g(a) = g(b) = 0。",
              )}
            </Show>
            <Show when={rightTab() === "analysis"}>
              {t(
                "By Rolle's theorem, there exists c ∈ (a, b) with g'(c) = 0.",
                "由罗尔定理知至少存在 c ∈ (a, b) 使得 g'(c) = 0，即得所证结论。",
              )}
            </Show>
          </div>
        </SplitPanePanel>
      </SplitPane>
    </div>
  );
}
