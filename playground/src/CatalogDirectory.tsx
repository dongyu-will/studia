import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, createUniqueId, For, Show } from "solid-js";
import {
  Button,
  SegmentedControl,
  SegmentedControlItem,
  Sheet,
  SheetBackdrop,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "studia-ui";
import { ListIcon } from "studia-ui/icons";
import { ChevronRightIcon } from "./ChromeIcons";
import { t } from "./language";

export const GITHUB_REPO_URL = "https://github.com/dongyu-will/studia";

export function GitHubMarkSvg(props: { class?: string }) {
  return (
    <svg
      aria-hidden="true"
      class={props.class ?? "size-4 shrink-0"}
      viewBox="0 0 16 16"
      fill="currentColor"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
    </svg>
  );
}

export type DocSectionId = "install" | "styles" | "provider" | "entrypoints" | "design";

export interface DocSectionMeta {
  readonly id: DocSectionId;
  readonly label: () => string;
  readonly keywords: readonly string[];
}

export const DOC_SECTIONS: readonly DocSectionMeta[] = [
  {
    id: "install",
    label: () => t("Installation & Vite", "1. 安装与 Vite 配置"),
    keywords: ["install", "vite", "pnpm", "optimizeDeps", "安装", "配置"],
  },
  {
    id: "styles",
    label: () => t("Stylesheet setup", "2. 样式接入"),
    keywords: ["css", "tailwind.css", "core.css", "cards.css", "study.css", "样式", "按需"],
  },
  {
    id: "provider",
    label: () => t("App examples", "3. 复制示例运行"),
    keywords: [
      "StudiaProvider",
      "theme",
      "platform",
      "SettingsDialogShell",
      "MobileSheet",
      "BentoGridCanvas",
      "示例",
      "复制",
      "主题",
    ],
  },
  {
    id: "entrypoints",
    label: () => t("Package entrypoints", "4. 公开子入口一览"),
    keywords: ["exports", "entrypoints", "cards", "study", "icons", "子入口", "导出"],
  },
  {
    id: "design",
    label: () => t("Design & open source", "5. 设计原则与开源资料"),
    keywords: [
      "design",
      "license",
      "mit",
      "github",
      "DESIGN.md",
      "PRODUCT.md",
      "figra",
      "Figra",
      "diagram",
      "开源",
      "设计原则",
      "绘图",
    ],
  },
];

export type ExamplePlatformMode = "both" | "desktop" | "mobile";

const categories = [
  {
    id: "inputs",
    group: "core",
    label: () => t("Inputs & controls", "输入与控件"),
    description: () =>
      t(
        "Adaptive buttons, segmented controls, optical form inputs, inline editing, and rich structured search.",
        "自适应按钮、分段选择、光学表单控件、行内编辑与结构化搜索控件。",
      ),
    importPath: "studia-ui",
    cssPath: "studia-ui/core.css",
    examples: [
      {
        id: "buttons",
        label: () => t("Buttons", "按钮"),
        subtitle: () =>
          t(
            "Primary, secondary, tinted, and destructive actions with async pending feedback.",
            "主次操作、图标按钮与异步加载反馈，支持桌面与移动端触控尺寸切换。",
          ),
        platform: "both",
        keywords: ["button", "按钮", "loading", "tinted", "primary"],
      },
      {
        id: "segments",
        label: () => t("Segmented controls", "分段选择"),
        subtitle: () =>
          t(
            "Sliding indicator track with optional counts and mobile drag-loupe support.",
            "支持徽标计数与移动滑动放大镜的指示器轨道。",
          ),
        platform: "both",
        keywords: ["SegmentedControl", "SegmentedOptions", "segmented", "分段", "loupe", "switch"],
      },
      {
        id: "form-controls",
        label: () => t("Optical & adaptive controls", "光学与双端表单控件"),
        subtitle: () =>
          t(
            "Adaptive Select (popover on desktop, sheet on mobile), Input, optical Switch, Slider, and ToggleGroup.",
            "自适应 Select（桌面弹层 / 移动抽屉）、Input、光学 Switch、Slider 与 ToggleGroup。",
          ),
        platform: "both",
        keywords: [
          "Input",
          "Select",
          "Switch",
          "Slider",
          "ToggleGroup",
          "Meter",
          "form",
          "select",
          "switch",
          "slider",
          "表单",
          "光学",
        ],
      },
      {
        id: "composer",
        label: () => t("Composer", "组合输入框"),
        subtitle: () =>
          t(
            "Recessed multi-line input surface paired with inline send/attachment chrome.",
            "内陷背景的多行文本输入器与操作栏组合。",
          ),
        platform: "desktop",
        keywords: ["Textarea", "composer", "textarea", "组合输入框"],
      },
      {
        id: "inline-editable",
        label: () => t("Inline editable", "行内编辑"),
        subtitle: () =>
          t(
            "Click or Enter to edit text in place with validation and Escape cancel.",
            "单击就地转为输入框，回车确认、Esc 取消。",
          ),
        platform: "desktop",
        keywords: ["InlineEditableText", "inline", "editable", "行内编辑"],
      },
      {
        id: "expandable-search",
        label: () => t("Expandable search", "折叠搜索"),
        subtitle: () =>
          t(
            "Compact icon trigger that expands smoothly into a query input on demand.",
            "默认收起为图标按钮，点击或聚焦后就地展开输入框。",
          ),
        platform: "desktop",
        keywords: ["ExpandableSearch", "expandable", "search", "折叠搜索"],
      },
      {
        id: "rich-input",
        label: () => t("Rich input", "结构化搜索框"),
        subtitle: () =>
          t(
            "Inline filter token parsing with field autocomplete and negated chips.",
            "支持学科/年份/状态等过滤令牌自动补全与取反检索。",
          ),
        platform: "both",
        keywords: ["RichInput", "parseRichQuery", "rich-input", "filter", "结构化搜索", "token"],
      },
    ],
  },
  {
    id: "navigation",
    group: "core",
    label: () => t("Navigation", "导航与结构"),
    description: () =>
      t(
        "Interactive card surfaces, navigation items, toolbars, and mobile TabBars.",
        "交互卡片表面、导航项、工具栏与移动底栏 TabBar。",
      ),
    importPath: "studia-ui",
    cssPath: "studia-ui/core.css",
    examples: [
      {
        id: "cards-nav",
        label: () => t("Cards & navigation", "卡片与导航"),
        subtitle: () =>
          t(
            "Interactive surfaces, nav items, desktop toolbars, and mobile TabBar morphology.",
            "交互表面、导航项、桌面工具栏与移动端浮动 TabBar 形态。",
          ),
        platform: "both",
        keywords: ["TabBar", "Toolbar", "NavigationBar", "tabbar", "toolbar", "navigation", "导航"],
      },
      {
        id: "split-pane",
        label: () => t("Split pane", "可拖拽分栏"),
        subtitle: () =>
          t(
            "Draggable dual-pane layout with keyboard stepping, double-click reset, and mobile stacking.",
            "支持拖拽调宽、双击复位、键盘微调，并在移动端自动降级为单栏。",
          ),
        platform: "both",
        keywords: [
          "SplitPane",
          "SplitPanePanel",
          "SplitPaneHandle",
          "resizable",
          "split",
          "pane",
          "分栏",
          "拖拽",
        ],
      },
    ],
  },
  {
    id: "data",
    group: "core",
    label: () => t("Data & canvas", "数据与画布"),
    description: () =>
      t(
        "Search highlighting, heatmap grids, transfer boards, and node-link graph canvases.",
        "分词匹配高亮、热力网格、跨栏看板与节点关系画布。",
      ),
    importPath: "studia-ui",
    cssPath: "studia-ui/core.css",
    examples: [
      {
        id: "highlight",
        label: () => t("Search & highlights", "搜索与高亮"),
        subtitle: () =>
          t(
            "Live whitespace-tokenized substring, prefix, and fuzzy match highlighting.",
            "实时分词匹配高亮，支持包含、前缀与模糊三种策略。",
          ),
        platform: "desktop",
        keywords: ["HighlightedText", "highlight", "search", "高亮", "搜索"],
      },
      {
        id: "heatmap-grid",
        label: () => t("Heatmap grid", "热力网格"),
        subtitle: () =>
          t(
            "Activity calendar matrix with semantic intensity buckets and shared tooltips.",
            "连续活动热力矩阵，支持键盘漫游与悬浮提示。",
          ),
        platform: "desktop",
        keywords: ["HeatmapGrid", "HeatmapCell", "heatmap", "热力图", "calendar"],
      },
      {
        id: "transfer-board",
        label: () => t("Transfer board", "跨栏看板"),
        subtitle: () =>
          t(
            "Pointer + keyboard accessible drag-and-drop list transfer primitive.",
            "支持指针拖拽与键盘移动的多栏穿梭面板原语。",
          ),
        platform: "desktop",
        keywords: [
          "TransferBoard",
          "TransferBoardList",
          "TransferBoardItem",
          "transfer",
          "drag",
          "kanban",
          "跨栏",
          "拖拽",
        ],
      },
      {
        id: "graph-canvas",
        label: () => t("Graph canvas", "关系画布"),
        subtitle: () =>
          t(
            "Pan & zoom SVG node-link canvas with semantic node highlighting.",
            "支持缩放、平移与语义选中的轻量节点关系图画布。",
          ),
        platform: "desktop",
        keywords: ["GraphCanvas", "graph", "canvas", "关系图"],
      },
      {
        id: "scratchpad",
        label: () => t("Scratchpad surface", "手写演草画布"),
        subtitle: () =>
          t(
            "Dual-layer canvas with pen, stroke eraser, lasso move/delete, hold-to-snap lines, and multi-touch gestures.",
            "双层画布演草纸：画笔、整笔橡皮、套索拖拽删除、长按直线吸附与双指/三指手势。",
          ),
        platform: "both",
        keywords: ["ScratchpadSurface", "scratchpad", "canvas", "ink", "演草纸", "手写"],
      },
    ],
  },
  {
    id: "overlays",
    group: "core",
    label: () => t("Overlays & feedback", "弹层与反馈"),
    description: () =>
      t(
        "Portaled dialogs, bottom sheets, morph menus, filter popovers, tooltips, and toasts inheriting scope tokens.",
        "自动继承作用域主题与双端形态的弹窗、抽屉、变形菜单、筛选气泡、提示与划词悬浮栏。",
      ),
    importPath: "studia-ui",
    cssPath: "studia-ui/core.css",
    examples: [
      {
        id: "toasts",
        label: () => t("Toasts", "提示条"),
        subtitle: () =>
          t(
            "Stacked notifications adapting placement cleanly between desktop corners and mobile safe areas.",
            "随桌面边角或移动端安全区自动调整位置的反馈消息。",
          ),
        platform: "both",
        keywords: ["ToastProvider", "Toast", "toast", "notification", "提示条"],
      },
      {
        id: "dialogs",
        label: () => t("Anchored dialog", "锚定弹窗"),
        subtitle: () =>
          t(
            "Anchored Dialog modals and expandable Sheets with mobile bottom presentation.",
            "居中或顶部锚定弹窗与移动端底部抽屉。",
          ),
        platform: "both",
        keywords: ["Dialog", "Sheet", "dialog", "sheet", "modal", "弹窗", "抽屉"],
      },
      {
        id: "morph-menu",
        label: () => t("Morph menu", "变形菜单"),
        subtitle: () =>
          t(
            "Contextual menus with radio/checkbox items, submenus, and glass container support.",
            "支持单选、多选与嵌套子菜单的上下文下拉菜单。",
          ),
        platform: "both",
        keywords: ["Menu", "MenuTrigger", "MenuContent", "menu", "dropdown", "菜单"],
      },
      {
        id: "filter-popover",
        label: () => t("Filter popover", "筛选气泡"),
        subtitle: () =>
          t(
            "Multi-section filter & sort menu with active badge counter and reset.",
            "多分组筛选与排序弹出卡，自带激活计数与重置。",
          ),
        platform: "desktop",
        keywords: ["FilterPopover", "filter", "popover", "筛选", "排序"],
      },
      {
        id: "avatar-hover-command",
        label: () => t("Avatar, HoverCard & Command", "头像、悬浮预览与命令面板"),
        subtitle: () =>
          t(
            "UI SDK wrappers for Avatar, HoverCard, and modal CommandDialog palette.",
            "基于 UI SDK 封装的头像、悬浮预览卡与命令面板弹窗。",
          ),
        platform: "both",
        keywords: ["Avatar", "HoverCard", "Command", "CommandDialog", "头像", "悬浮", "命令面板"],
      },
      {
        id: "extracted-controls",
        label: () => t("LikeButton, RangeSelect & GroupPicker", "点赞、区间选择与分组选择器"),
        subtitle: () =>
          t(
            "Compact utility controls and adaptive DialogParts extracted from real apps.",
            "从业务项目中抽离的高频点赞按钮、区间选择、每组数量与弹窗按钮组合。",
          ),
        platform: "both",
        keywords: [
          "LikeButton",
          "RangeSelect",
          "GroupPicker",
          "DialogParts",
          "点赞",
          "区间",
          "分组",
          "弹窗按钮",
        ],
      },
      {
        id: "tooltips",
        label: () => t("Hint & shared tooltips", "提示与截断文本"),
        subtitle: () =>
          t(
            "Zero-lag shared tooltip provider and automatic overflow TruncatedTextTooltip.",
            "共享延迟气泡提示与文本截断自动悬浮全文。",
          ),
        platform: "desktop",
        keywords: [
          "HintTooltip",
          "TruncatedTextTooltip",
          "Tooltip",
          "tooltip",
          "truncated",
          "提示",
          "截断",
        ],
      },
      {
        id: "selection-toolbar",
        label: () => t("Selection toolbar", "划词悬浮栏"),
        subtitle: () =>
          t(
            "Floating action bar anchored dynamically to live DOM text selections.",
            "根据选中文本选区动态定位的浮动快捷操作条。",
          ),
        platform: "desktop",
        keywords: ["SelectionFloatingToolbar", "selection", "toolbar", "划词"],
      },
    ],
  },
  {
    id: "materials",
    group: "core",
    label: () => t("Surfaces & materials", "表面与材质"),
    description: () =>
      t(
        "Header frost, ruled/grid paper surfaces, and progressive liquid glass with spring refraction.",
        "粘性磨砂页头、草稿纸底纹以及实体/液态玻璃表面，支持渐进式 SVG 折射效果。",
      ),
    importPath: "studia-ui",
    cssPath: "studia-ui/mobile.css",
    examples: [
      {
        id: "header-frost",
        label: () => t("Header frost", "页头磨砂"),
        subtitle: () =>
          t(
            "Sticky translucent header (.st-header-frost) that lets scrolling content blur beneath.",
            "粘性半透明顶栏，滚动内容从下方平稳滑过。",
          ),
        platform: "desktop",
        keywords: ["header", "frost", "页头", "磨砂"],
      },
      {
        id: "paper",
        label: () => t("Canvas paper", "草稿底纹"),
        subtitle: () =>
          t(
            "Subtle ruled and grid paper backgrounds for scratchpads and notes.",
            "用于演草板与笔记区域的轻网格纸张底纹。",
          ),
        platform: "desktop",
        keywords: ["paper", "grid", "草稿", "底纹"],
      },
      {
        id: "glass",
        label: () => t("Glass toolbar", "玻璃工具栏"),
        subtitle: () =>
          t(
            "Floating toolbar toggling between dense desktop frost and rounded mobile liquid glass.",
            "在桌面紧凑磨砂与移动端饱满液态玻璃之间切换预览。",
          ),
        platform: "both",
        keywords: ["glass", "optics", "toolbar", "玻璃", "光学"],
      },
      {
        id: "mobile-glass",
        label: () => t("Mobile glass search", "移动液态玻璃"),
        subtitle: () =>
          t(
            "Dedicated mobile glass search chrome anchored inside a 390px phone viewport.",
            "专为移动端设计的液态玻璃搜索框，固定在 390px 手机画框内展示。",
          ),
        platform: "mobile",
        keywords: ["mobile", "glass", "search", "移动液态玻璃"],
      },
    ],
  },
  {
    id: "cards",
    group: "extensions",
    label: () => t("Dashboard cards", "看板数据卡"),
    description: () =>
      t(
        "Domain-agnostic first-screen Bento cards with adaptive container sizing.",
        "从大观首屏抽离的通用看板数据卡，按容器与内容自适应排布。",
      ),
    importPath: "studia-ui/cards",
    cssPath: "studia-ui/cards.css",
    examples: [
      {
        id: "progress-breakdown-card",
        label: () => t("Progress breakdown", "进度分布卡"),
        subtitle: () =>
          t(
            "Segmented mastery distribution bar, legend tiles, and clickable subject progress meters.",
            "分段掌握度分布条、指标分格与可交互分项进度条。",
          ),
        platform: "desktop",
        keywords: [
          "ProgressBreakdownCard",
          "ProgressBreakdownLayout",
          "progress",
          "breakdown",
          "进度",
          "分布",
          "统计",
        ],
      },
      {
        id: "metric-card",
        label: () => t("Metric card", "指标与倒计时卡"),
        subtitle: () =>
          t(
            "Numeric KPI and local-calendar countdown tiles with tabular digits and detail rows.",
            "数字等宽对齐的核心指标卡与本地日历倒计时卡片。",
          ),
        platform: "desktop",
        keywords: [
          "MetricCard",
          "MetricLayout",
          "computeCountdownDays",
          "metric",
          "指标",
          "倒计时",
        ],
      },
      {
        id: "action-list-card",
        label: () => t("Action list card", "行动列表卡"),
        subtitle: () =>
          t(
            "Continue-learning progress header, interactive task rows, and primary CTA action.",
            "含续学进度、可点击任务行与底部主操作按钮的行动列表卡。",
          ),
        platform: "desktop",
        keywords: ["ActionListCard", "action", "list", "行动", "列表", "复习"],
      },
      {
        id: "quick-search-card",
        label: () => t("Quick search card", "快捷搜题卡"),
        subtitle: () =>
          t(
            "Compact instant search form with horizontally scrollable suggestion chips.",
            "紧凑型搜索输入框与横向滚动快捷词条芯片。",
          ),
        platform: "desktop",
        keywords: ["QuickSearchCard", "search", "chips", "速搜", "搜题"],
      },
      {
        id: "callout-card",
        label: () => t("Callout card", "引导占位卡"),
        subtitle: () =>
          t(
            "Centered login gate, onboarding prompt, and empty-state surface in button, link, or static mode.",
            "支持按钮、链接与静态三种模式的居中引导与空状态占位卡。",
          ),
        platform: "desktop",
        keywords: [
          "CalloutCard",
          "CalloutTone",
          "callout",
          "empty",
          "onboarding",
          "占位卡",
          "引导",
        ],
      },
      {
        id: "pomodoro-card",
        label: () => t("Pomodoro card", "专注番茄钟"),
        subtitle: () =>
          t(
            "Compact interactive focus & break timer widget with wall-clock drift protection, presets, and chime toggle.",
            "紧凑型交互专注/休息番茄钟，支持抗漂移倒计时、预设切换与提示音控制。",
          ),
        platform: "desktop",
        keywords: [
          "PomodoroCard",
          "createPomodoroTimer",
          "pomodoro",
          "timer",
          "focus",
          "番茄钟",
          "专注",
          "计时器",
        ],
      },
      {
        id: "activity-heatmap-card",
        label: () => t("Activity heatmap card", "学习热力卡"),
        subtitle: () =>
          t(
            "Square-cell activity heatmap built on HeatmapGrid supporting 1×1, 1×2, 2×1, 2×2, 3×2 and custom RxC sizes.",
            "基于 HeatmapGrid 封装的等比正方形学习热力卡，支持 1×1、1×2、2×1、2×2、3×2 等多高宽尺寸。",
          ),
        platform: "desktop",
        keywords: [
          "ActivityHeatmapCard",
          "computeHeatmapLevel",
          "buildActivityHeatmapMatrix",
          "heatmap",
          "streak",
          "热力图",
          "打卡",
          "连胜",
        ],
      },
      {
        id: "trend-card",
        label: () => t("Trend card", "趋势折线/柱状卡"),
        subtitle: () =>
          t(
            "Zero-dependency SVG line and bar sparklines with delta badges across 1×1 and 1×2 sizes.",
            "零依赖纯 SVG 折线与柱状微图卡，支持环比徽章及 1×1 / 1×2 两种尺寸。",
          ),
        platform: "desktop",
        keywords: [
          "TrendCard",
          "TrendLayout",
          "computeTrendGeometry",
          "sparkline",
          "trend",
          "chart",
          "趋势",
          "折线",
          "柱状",
        ],
      },
      {
        id: "quick-note-card",
        label: () => t("Quick note card", "便签备忘卡"),
        subtitle: () =>
          t(
            "Repeatable inline memo card with optional character limit.",
            "可多放的行内便签与备忘卡，支持可选字数统计。",
          ),
        platform: "desktop",
        keywords: ["QuickNoteCard", "note", "memo", "便签", "备忘", "笔记"],
      },
      {
        id: "checklist-card",
        label: () => t("Checklist card", "今日打卡清单卡"),
        subtitle: () =>
          t(
            "Interactive daily goal checklist with completion progress meter and optional inline task composer.",
            "带完成进度条与可选内联添加输入框的今日打卡清单卡。",
          ),
        platform: "desktop",
        keywords: [
          "ChecklistCard",
          "computeChecklistStats",
          "checklist",
          "todo",
          "goals",
          "清单",
          "打卡",
          "待办",
        ],
      },
    ],
  },
  {
    id: "layout-editors",
    group: "extensions",
    label: () => t("Layout editors", "布局编排"),
    description: () =>
      t(
        "4-slot drag-and-drop and keyboard card layout editor with presets and dialog presentation.",
        "支持 4 槽位拖拽与键盘编排、预设切换及弹窗呈现的卡片布局编辑器。",
      ),
    importPath: "studia-ui/cards",
    cssPath: "studia-ui/cards.css",
    examples: [
      {
        id: "card-layout-customizer",
        label: () => t("Card layout customizer", "题卡布局编排器"),
        subtitle: () =>
          t(
            "Live preview question card synced with inline & dialog 4-slot drag-and-drop customizer.",
            "1:1 对齐真实题卡视觉与 14 项字段体系，支持行内与弹窗同步编排。",
          ),
        platform: "both",
        keywords: [
          "CardLayoutCustomizer",
          "CardLayoutCustomizerDialog",
          "customizer",
          "layout",
          "question",
          "自定义",
          "题卡",
          "编排",
        ],
      },
      {
        id: "bento-grid-editor",
        label: () => t("Bento grid editor", "Bento 网格编排"),
        subtitle: () =>
          t(
            "One editor shares widgets, columns and editing actions across the canvas and dock.",
            "画布与组件库共用一个编辑器，统一管理卡片、列数和编辑操作。",
          ),
        platform: "desktop",
        keywords: [
          "createBentoGridEditor",
          "BentoGridCanvas",
          "BentoWidgetDock",
          "bento",
          "grid",
          "widgets",
          "网格",
          "组件库",
        ],
      },
    ],
  },
  {
    id: "study",
    group: "extensions",
    label: () => t("Study components", "学习组件"),
    description: () =>
      t(
        "Slot-driven question cards, accessible option lists, and adaptive review bars.",
        "插槽驱动的题卡容器、无障碍选项判题与双端复习评分栏。",
      ),
    importPath: "studia-ui/study",
    cssPath: "studia-ui/study.css",
    examples: [
      {
        id: "question-card",
        label: () => t("Question card", "题卡容器"),
        subtitle: () =>
          t(
            "Solid high-contrast question card with Header, Meta, Actions, Stem, Body, and Footer slots.",
            "实色高对比题卡结构，提供顶栏、元信息、操作、题干、正文与底栏插槽。",
          ),
        platform: "both",
        keywords: [
          "QuestionCard",
          "QuestionCardHeader",
          "QuestionCardMeta",
          "QuestionCardStem",
          "QuestionCardBody",
          "QuestionCardFooter",
          "question",
          "题卡",
        ],
      },
      {
        id: "option-list",
        label: () => t("Option list", "选项与判题"),
        subtitle: () =>
          t(
            "Single and multiple choice option groups with keyboard navigation and revealed status feedback.",
            "支持单选/多选、键盘漫游及交卷后正确/错选/漏选双通道反馈的选项列表。",
          ),
        platform: "both",
        keywords: [
          "OptionList",
          "OptionItem",
          "resolveOptionStatus",
          "toggleOptionSelection",
          "option",
          "choice",
          "选项",
          "判题",
        ],
      },
      {
        id: "review-bar",
        label: () => t("Review bar", "复习评分栏"),
        subtitle: () =>
          t(
            "Adaptive review toolbar switching between reveal trigger and mastery / FSRS rating pills.",
            "在查看解析与掌握度 / FSRS 评分之间切换的双端自适应复习工具栏。",
          ),
        platform: "both",
        keywords: [
          "ReviewBar",
          "DEFAULT_MASTERY_RATINGS",
          "FSRS_FOUR_RATINGS",
          "review",
          "rating",
          "复习",
          "评分",
        ],
      },
      {
        id: "timer-barcode",
        label: () => t("Timer & attempt barcode", "计时与条形码"),
        subtitle: () =>
          t(
            "Inline stopwatch control and spaced-interval attempt history barcode strip.",
            "行内学习计时器与跨日间隔作答条形码原语。",
          ),
        platform: "both",
        keywords: [
          "InlineTimerControl",
          "AttemptBarcode",
          "timer",
          "barcode",
          "history",
          "计时",
          "条形码",
        ],
      },
    ],
  },
  {
    id: "app-shell-media",
    group: "extensions",
    label: () => t("Shell, media & virtual list", "壳层、媒体与虚拟列表"),
    description: () =>
      t(
        "Application chrome primitives, fullscreen image lightbox, and dynamic-height virtualized list.",
        "页面壳层原语、媒体灯箱预览及基于 @ui-sdk/core 的动态行高虚拟滚动容器。",
      ),
    importPath: "studia-ui/shell",
    cssPath: "studia-ui/core.css",
    examples: [
      {
        id: "shell-primitives",
        label: () => t("Shell primitives", "页面壳层原语"),
        subtitle: () =>
          t(
            "PageHeader, SurfaceCard, StatusDot, and EmptyState shared across list & detail views.",
            "跨桌面与移动页面共享的页头、内容表面卡、状态点与空状态模板。",
          ),
        platform: "both",
        keywords: [
          "PageHeader",
          "SurfaceCard",
          "StatusDot",
          "EmptyState",
          "shell",
          "页头",
          "空状态",
        ],
      },
      {
        id: "media-viewer",
        label: () => t("Media lightbox & strip", "图片灯箱与缩略图"),
        subtitle: () =>
          t(
            "Thumbnail strip with optional clean paper backdrop and interactive pan/zoom lightbox.",
            "支持白底纸面标识的缩略图带与可缩放平移全屏灯箱。",
          ),
        platform: "both",
        keywords: ["ImageLightbox", "ImageThumbnailStrip", "DocumentImageList", "media", "灯箱"],
      },
      {
        id: "file-dropzone",
        label: () => t("File dropzone", "拖拽与粘贴上传"),
        subtitle: () =>
          t(
            "Drag-and-drop and clipboard paste upload zone paired with thumbnail strip and document cropper.",
            "支持拖拽与剪贴板粘贴图片，与缩略图条和裁切弹窗形成完整录题闭环。",
          ),
        platform: "both",
        keywords: [
          "FileDropzone",
          "FileDropzoneTrigger",
          "dropzone",
          "upload",
          "paste",
          "拖拽",
          "粘贴",
          "上传",
        ],
      },
      {
        id: "virtual-list",
        label: () => t("Virtual list", "动态虚拟列表"),
        subtitle: () =>
          t(
            "Auto-measured dynamic height list powered by @ui-sdk/core createVirtualizer.",
            "自动测量可变行高并暴露锚点/滚动控制器的高性能虚拟列表容器。",
          ),
        platform: "both",
        keywords: ["VirtualList", "VirtualListController", "virtual", "scroll", "虚拟列表"],
      },
    ],
  },
  {
    id: "mobile-suite",
    group: "extensions",
    label: () => t("Mobile kit", "移动端套件"),
    description: () =>
      t(
        "Mobile inset lists, filter chip bars, pill search, and slide-over subpage containers.",
        "专为移动视口设计的插槽式列表、筛选胶囊、搜索条与滑入子页面套件。",
      ),
    importPath: "studia-ui/mobile",
    cssPath: "studia-ui/mobile.css",
    examples: [
      {
        id: "mobile-suite",
        label: () => t("Mobile subpage & list", "移动列表与子页面"),
        subtitle: () =>
          t(
            "MobileSearchPill, FilterChipBar, MobileList, and MobileSubpage in a phone frame.",
            "在手机视口中组合搜索胶囊、筛选条、分组列表与滑入子页面。",
          ),
        platform: "mobile",
        keywords: ["MobileList", "MobileSubpage", "FilterChipBar", "MobileSearchPill", "mobile"],
      },
    ],
  },
  {
    id: "study-styles",
    group: "extensions",
    label: () => t("Study styles", "学习样式"),
    description: () =>
      t(
        "CSS-only reading annotation highlights and compact mastery rating pills from study.css.",
        "来自 study.css 的阅读行内批注高亮与紧凑掌握度胶囊样式原语。",
      ),
    importPath: "studia-ui/study.css",
    cssPath: "studia-ui/study.css",
    examples: [
      {
        id: "annotations",
        label: () => t("Inline annotations", "内联批注样式"),
        subtitle: () =>
          t(
            "High-contrast .st-annotation-mark highlights and superscript .st-annotation-badge markers on solid paper.",
            "实色纸面上的 .st-annotation-mark 语义高亮标注与 .st-annotation-badge 角标。",
          ),
        platform: "desktop",
        keywords: [
          "st-annotation-mark",
          "st-annotation-badge",
          "annotation",
          "highlight",
          "note",
          "批注",
        ],
      },
      {
        id: "mastery",
        label: () => t("Mastery pills", "掌握度胶囊样式"),
        subtitle: () =>
          t(
            "Compact .st-mastery-pill segmented rating buttons with semantic indicator dots.",
            "带语义圆点的 .st-mastery-pill 紧凑掌握度评价按钮样式。",
          ),
        platform: "both",
        keywords: ["st-mastery-pill", "st-mastery-pill-dot", "mastery", "pill", "掌握度", "胶囊"],
      },
    ],
  },
  {
    id: "icons",
    group: "icons",
    label: () => t("Icons", "图标系统"),
    description: () =>
      t(
        "Zero-dependency 24×24 feature icons supporting duotone, luminous gradients, and micro-motion.",
        "零依赖 24×24 整数网格功能图标，支持双态实色、炫彩线性渐变与纯 CSS 微动效。",
      ),
    importPath: "studia-ui/icons",
    cssPath: "studia-ui/icons.css",
    examples: [
      {
        id: "icons-wall",
        label: () => t("109 Feature icons", "109 功能图标"),
        subtitle: () =>
          t(
            "Browse all 109 icons across duotone, luminous, and active hybrid variants.",
            "按分类浏览 109 枚图标的双态与炫彩切换效果。",
          ),
        platform: "desktop",
        keywords: ["StudiaIcon", "STUDIA_ICONS", "icons", "duotone", "luminous", "图标"],
      },
      {
        id: "icons-motion",
        label: () => t("Motion lab", "动效实验室"),
        subtitle: () =>
          t(
            "Test active transitions, one-shot triggers, and ambient loading loops.",
            "测试激活过渡、单次触发与循环加载微动效。",
          ),
        platform: "desktop",
        keywords: [
          "AiIcon",
          "ReviewIcon",
          "StudyHistoryIcon",
          "motion",
          "animation",
          "icons",
          "动效",
        ],
      },
    ],
  },
] as const;

type RawCategory = (typeof categories)[number];
export type CatalogExample = RawCategory["examples"][number];
export type ExampleId = CatalogExample["id"];

export interface CatalogCategory {
  readonly id: RawCategory["id"];
  readonly group: RawCategory["group"];
  readonly label: () => string;
  readonly description: () => string;
  readonly importPath: string;
  readonly cssPath?: string;
  readonly examples: readonly CatalogExample[];
}

export const CATALOG_CATEGORIES: readonly CatalogCategory[] = categories;

export interface FlatCatalogExample {
  readonly category: CatalogCategory;
  readonly example: CatalogExample;
}

export const ALL_EXAMPLES: readonly FlatCatalogExample[] = CATALOG_CATEGORIES.flatMap((category) =>
  category.examples.map((example) => ({ category, example })),
);

export type ComponentSection = CatalogCategory["group"];

export function sectionLabel(section: ComponentSection): string {
  if (section === "core") return t("Core", "基础组件");
  if (section === "extensions") return t("Extensions", "扩展组件");
  return t("Icons", "图标");
}

export function categoriesForSection(section: ComponentSection): readonly CatalogCategory[] {
  return CATALOG_CATEGORIES.filter((category) => category.group === section);
}

export function examplesForSection(section: ComponentSection): readonly FlatCatalogExample[] {
  return ALL_EXAMPLES.filter((entry) => entry.category.group === section);
}

export type CatalogSelection =
  | { readonly kind: "overview" }
  | { readonly kind: "docs"; readonly activeSectionId?: DocSectionId }
  | {
      readonly kind: "component";
      readonly category: CatalogCategory;
      readonly example: CatalogExample;
    };

const LEGACY_EXAMPLE_ALIASES: Record<string, ExampleId> = {
  "overview-cards": "progress-breakdown-card",
  "home-action-cards": "action-list-card",
};

export function findExampleById(id: string): FlatCatalogExample | undefined {
  const resolvedId = LEGACY_EXAMPLE_ALIASES[id] ?? id;
  return ALL_EXAMPLES.find((entry) => entry.example.id === resolvedId);
}

export function firstExampleOfCategory(category: CatalogCategory): CatalogSelection {
  const first = category.examples[0];
  return first ? { kind: "component", category, example: first } : { kind: "overview" };
}

export function firstExampleOfSection(section: ComponentSection): CatalogSelection {
  const firstCategory = categoriesForSection(section)[0];
  return firstCategory ? firstExampleOfCategory(firstCategory) : { kind: "overview" };
}

export function firstComponentSelection(): CatalogSelection {
  return firstExampleOfSection("core");
}

export function selectionToHash(selection: CatalogSelection): string {
  if (selection.kind === "overview") return "#/";
  if (selection.kind === "docs") {
    return selection.activeSectionId ? `#/docs/${selection.activeSectionId}` : "#/docs";
  }
  return `#/components/${selection.example.id}`;
}

export function parseHashToSelection(hash: string): CatalogSelection {
  const normalized = hash.replace(/^#/, "").replace(/^\/+|\/+$/g, "");
  if (!normalized) return { kind: "overview" };

  if (normalized === "core" || normalized === "extensions" || normalized === "icons") {
    return firstExampleOfSection(normalized);
  }

  const segments = normalized.split("/");
  if (segments[0] === "docs") {
    const section = segments[1] ? DOC_SECTIONS.find((item) => item.id === segments[1]) : undefined;
    return section ? { kind: "docs", activeSectionId: section.id } : { kind: "docs" };
  }

  if (segments[0] === "components" && segments[1]) {
    const matched = findExampleById(segments[1]);
    if (matched) {
      return {
        kind: "component",
        category: matched.category,
        example: matched.example,
      };
    }
  }

  return { kind: "overview" };
}

export function readInitialSelection(): CatalogSelection {
  if (typeof window === "undefined") return { kind: "overview" };
  return parseHashToSelection(window.location.hash);
}

export function isPlainLeftClick(event: MouseEvent): boolean {
  return !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0;
}

export function scrollToDocSection(id: DocSectionId) {
  requestAnimationFrame(() => {
    document.getElementById(`doc-${id}`)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
}

interface DirectoryProps {
  selection: CatalogSelection;
  onSelect: (selection: CatalogSelection) => void;
}

type DirectorySection = "docs" | ComponentSection;

function DirGroup(props: { label: string; children: JSX.Element }) {
  return (
    <div class="pg-dir-group">
      <h2 class="pg-dir-group-label">{props.label}</h2>
      {props.children}
    </div>
  );
}

function DirItem(props: {
  href: string;
  active?: boolean;
  onClick?: (event: MouseEvent) => void;
  children: JSX.Element;
}) {
  return (
    <a
      href={props.href}
      data-active={props.active ? "true" : undefined}
      onClick={(event) => props.onClick?.(event)}
      class="pg-dir-item st-focus-ring"
    >
      <span class="pg-dir-item-label">{props.children}</span>
    </a>
  );
}

function DirectoryItems(props: {
  selection: CatalogSelection;
  section: DirectorySection;
  onSelect: (selection: CatalogSelection) => void;
}) {
  const activeGroup = createMemo(() =>
    props.selection.kind === "component" ? props.selection.category.id : undefined,
  );
  const [expandedGroups, setExpandedGroups] = createSignal<ReadonlySet<string>>(() => {
    const id = activeGroup();
    return new Set(id ? [id] : []);
  });

  const toggleGroup = (categoryId: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const sectionCategories = () =>
    props.section === "docs" ? [] : categoriesForSection(props.section);

  const isCollapsible = () => sectionCategories().length > 1;

  const isExampleActive = (id: ExampleId) =>
    props.selection.kind === "component" && props.selection.example.id === id;

  const isDocActive = (id: DocSectionId) =>
    props.selection.kind === "docs" && props.selection.activeSectionId === id;

  const handleLinkClick = (event: MouseEvent, target: CatalogSelection) => {
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    props.onSelect(target);
  };

  const renderComponentItems = (category: CatalogCategory) => (
    <For each={category.examples}>
      {(example) => {
        const target: CatalogSelection = { kind: "component", category, example };
        return (
          <DirItem
            href={selectionToHash(target)}
            active={isExampleActive(example.id)}
            onClick={(event) => handleLinkClick(event, target)}
          >
            {example.label()}
          </DirItem>
        );
      }}
    </For>
  );

  return (
    <nav
      class="catalog-items flex flex-col gap-4"
      aria-label={t("Section directory", "当前分区目录")}
    >
      <Show
        when={props.section !== "docs"}
        fallback={
          <DirGroup label={t("Documentation", "使用文档")}>
            <For each={DOC_SECTIONS}>
              {(docSection) => {
                const target: CatalogSelection = { kind: "docs", activeSectionId: docSection.id };
                return (
                  <DirItem
                    href={selectionToHash(target)}
                    active={isDocActive(docSection.id)}
                    onClick={(event) => handleLinkClick(event, target)}
                  >
                    {docSection.label()}
                  </DirItem>
                );
              }}
            </For>
          </DirGroup>
        }
      >
        <Show
          when={isCollapsible()}
          fallback={
            <For each={sectionCategories()}>
              {(category) => (
                <DirGroup label={category.label()}>{renderComponentItems(category)}</DirGroup>
              )}
            </For>
          }
        >
          <div class="flex flex-col gap-1">
            <For each={sectionCategories()}>
              {(category) => {
                const panelId = `studia-dir-panel-${createUniqueId()}`;
                const isExpanded = () => expandedGroups().has(category.id);
                const containsActive = () =>
                  props.selection.kind === "component" &&
                  props.selection.category.id === category.id;

                return (
                  <div class="pg-dir-group">
                    <button
                      type="button"
                      aria-expanded={isExpanded() ? "true" : "false"}
                      aria-controls={panelId}
                      onClick={() => toggleGroup(category.id)}
                      class={[
                        "st-plain-button st-focus-ring flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition-colors",
                        containsActive()
                          ? "text-st-foreground"
                          : "text-st-subtle-foreground hover:text-st-foreground",
                      ]}
                    >
                      <span class="flex min-w-0 items-center gap-1.5">
                        <ChevronRightIcon
                          class={[
                            "size-3.5 shrink-0 transition-transform duration-150",
                            isExpanded()
                              ? "rotate-90 text-st-foreground"
                              : "text-st-subtle-foreground",
                          ]}
                        />
                        <span class="truncate">{category.label()}</span>
                      </span>
                      <span class="shrink-0 text-[11px] font-medium text-st-subtle-foreground tabular-nums">
                        {category.examples.length}
                      </span>
                    </button>
                    <Show when={isExpanded()}>
                      <div id={panelId} class="mt-0.5 flex flex-col gap-0.5 pl-2">
                        {renderComponentItems(category)}
                      </div>
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>
        </Show>
      </Show>
    </nav>
  );
}

export function CatalogDirectory(props: DirectoryProps) {
  let sidebarEl: HTMLElement | undefined;

  const activeSection = (): DirectorySection | undefined => {
    if (props.selection.kind === "docs") return "docs";
    if (props.selection.kind === "component") return props.selection.category.group;
    return undefined;
  };

  createEffect(
    () => props.selection,
    () => {
      const frame = requestAnimationFrame(() => {
        sidebarEl
          ?.querySelector<HTMLElement>('[data-active="true"]')
          ?.scrollIntoView({ block: "nearest" });
      });
      return () => cancelAnimationFrame(frame);
    },
  );

  return (
    <Show when={activeSection()}>
      {(section) => (
        <aside
          ref={sidebarEl}
          aria-label={t("Directory", "导航目录")}
          class="catalog-sidebar hidden lg:flex flex-col shrink-0 sticky top-14 z-10 h-[calc(100dvh-3.5rem)] overflow-y-auto border-r border-st-separator bg-st-background"
        >
          <div class="flex flex-1 flex-col gap-4 px-3 py-4">
            <DirectoryItems
              selection={props.selection}
              section={section()}
              onSelect={props.onSelect}
            />
          </div>
        </aside>
      )}
    </Show>
  );
}

export function CategoryPicker(props: DirectoryProps) {
  const [open, setOpen] = createSignal(false);
  const [sheetSection, setSheetSection] = createSignal<DirectorySection>("core");
  let pendingDocSection: DocSectionId | undefined;
  let scrollAfterClose = false;

  const triggerLabel = () => {
    if (props.selection.kind === "overview") return t("Intro", "介绍");
    if (props.selection.kind === "docs") return t("Docs", "文档");
    return props.selection.example.label();
  };

  const sheetTabs: readonly { readonly id: DirectorySection; readonly label: () => string }[] = [
    { id: "docs", label: () => t("Docs", "文档") },
    { id: "core", label: () => sectionLabel("core") },
    { id: "extensions", label: () => sectionLabel("extensions") },
    { id: "icons", label: () => sectionLabel("icons") },
  ];

  return (
    <div class="lg:hidden min-w-0 max-w-36">
      <Sheet
        side="bottom"
        open={open()}
        onOpenChange={(next) => {
          if (next) {
            if (props.selection.kind === "docs") {
              setSheetSection("docs");
            } else if (props.selection.kind === "component") {
              setSheetSection(props.selection.category.group);
            } else {
              setSheetSection("core");
            }
          }
          setOpen(next);
        }}
        onOpenChangeComplete={(isOpen) => {
          if (!isOpen && pendingDocSection) {
            const target = pendingDocSection;
            pendingDocSection = undefined;
            scrollAfterClose = false;
            scrollToDocSection(target);
            return;
          }
          if (!isOpen && scrollAfterClose) {
            scrollAfterClose = false;
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
      >
        <SheetTrigger
          render={(p) => (
            <Button {...p} variant="secondary" size="sm" class="w-full gap-1.5 px-2.5">
              <ListIcon size={15} />
              <span class="truncate text-xs font-medium max-[420px]:sr-only">{triggerLabel()}</span>
            </Button>
          )}
        />
        <SheetBackdrop />
        <SheetContent>
          <div class="st-sheet-header">
            <SheetTitle>{t("Directory", "导航目录")}</SheetTitle>
            <SheetClose icon aria-label={t("Close directory", "关闭目录")} />
          </div>

          <div class="flex flex-col gap-2 border-b border-st-separator px-4 pb-3">
            <DirItem
              href={selectionToHash({ kind: "overview" })}
              active={props.selection.kind === "overview"}
              onClick={(event) => {
                if (!isPlainLeftClick(event)) return;
                event.preventDefault();
                props.onSelect({ kind: "overview" });
                scrollAfterClose = true;
                setOpen(false);
              }}
            >
              {t("Intro & Overview", "项目介绍")}
            </DirItem>

            <SegmentedControl<DirectorySection>
              fullWidth
              aria-label={t("Primary sections", "一级分区")}
              value={sheetSection()}
              onValueChange={(next) => {
                if (next) setSheetSection(next);
              }}
            >
              <For each={sheetTabs}>
                {(tab) => (
                  <SegmentedControlItem value={tab.id} class="px-2 text-xs">
                    {tab.label()}
                  </SegmentedControlItem>
                )}
              </For>
            </SegmentedControl>
          </div>

          <div class="min-h-0 overflow-y-auto pt-3 pb-4">
            <DirectoryItems
              selection={props.selection}
              section={sheetSection()}
              onSelect={(next) => {
                props.onSelect(next);
                pendingDocSection = next.kind === "docs" ? next.activeSectionId : undefined;
                scrollAfterClose = !pendingDocSection;
                setOpen(false);
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
