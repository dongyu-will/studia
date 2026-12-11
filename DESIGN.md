---
name: Studia — Calm Study Craft (Adaptive Apple-Inspired Learning UI)
colors:
  light:
    background: "#F5F5F7"
    surface: "#FFFFFF"
    foreground: "#1D1D1F"
    muted: "#48484A"
    subtle-foreground: "#5C5C60"
    accent: "#0071E3"
    on-accent: "#FFFFFF"
    separator: "rgba(60, 60, 67, 0.12)"
    destructive: "#CC2929"
  dark:
    background: "#141416"
    surface: "#1E1E20"
    foreground: "#F5F5F7"
    muted: "#AEAEB2"
    subtle-foreground: "#9C9CA2"
    accent: "#0071E3"
    on-accent: "#FFFFFF"
    separator: "rgba(255, 255, 255, 0.10)"
    destructive: "#D9382E"
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  desktop-control: 32px
  mobile-control: 44px
rounded:
  desktop-control: 8px
  mobile-control: 9999px
  desktop-panel: 16px
  mobile-panel: 22px
  capsule: 9999px
motion:
  state-change:
    duration: 130ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    timingFunction: "cubic-bezier(0.22, 1.08, 0.36, 1)"
  surface-exit:
    duration: 170ms
    timingFunction: ease-in
---

# DESIGN.md

## Overview

Studia 的设计哲学是 **Calm Study Craft（Apple 启发的静谧专注学习美学）**——汲取苹果原生应用在纸感阅读、清晰层级与双端人体工学上的克制表达，而不追求逐像素复刻操作系统截图或把网页做成半透明玻璃陈列柜。

设计顺序：**内容与公式可读性 → 去框化层级 → 双端学习人体工学 → 控件精度 → 克制的浮动材质与动效**。
- **Desktop / Tablet（`>= 768px`）**：聚焦桌面专注刷题工作台——稳固侧栏、合适阅读行宽、清晰键盘提示（`1–4`、`Space`、`←→`）、紧凑高效而不拥挤。
- **Mobile（`< 768px`）**：聚焦轻伴侣体验（**“只看、只点、不做重输入”**）——单列沉浸流、大热区选项、底部单行拇指区浮动操作栏，以及上拉 Sheet 辅助层。

## Colors

- **语义角色优先**：颜色全部源自 `src/styles/tokens.css` 的 `--st-*` 变量，保持 Light / Dark 完整对称；浅色采用干净纸张白与中性灰底色，移动端深色采用纯黑 `#000000` 分组底色配 `#1C1C1E` 卡片表面。
- **单主强调色纪律（Single-Accent Discipline）**：默认系统蓝 `blue`，同时提供 `amber`、`orange`、`red`、`green`、`graphite` 预设（通过 `data-accent` 作用域切换）。不使用多彩装饰渐变或背景光斑；除主 CTA、选中态与焦点环外，禁止用大面积饱和色彩淹没阅读区。
- **双通道状态表达与 WCAG AA**：普通文本对比度至少 4.5:1，大文本与关键非文本控件边界/焦点环至少 3:1。选项对错与复习评分不得只靠颜色表达，必须配合图标（对勾/叉号/空心圆环）、语义文字或标签共同传达。

| 语义变量 | 用途 |
| --- | --- |
| `--st-background` / `--st-surface` | 应用画布背景、实色题卡与内容表面 |
| `--st-surface-subtle` / `--st-surface-hover` / `--st-field-fill` | 去框化内嵌块、悬停填充与输入槽位 |
| `--st-foreground` / `--st-muted` / `--st-subtle-foreground` | 三阶文字层级：主要正文、次要描述与辅助元信息 / 快捷键提示 |
| `--st-accent` / `--st-accent-bg` / `--st-on-accent` | 主操作（默认 `#0071E3`）、选中态底色与强调前景 |
| `--st-system-{blue,green,orange,red,indigo,teal}` | 图标、状态圆点与时间线/活动微锚点语义色（不铺满整张卡片） |
| `--st-success` / `--st-warning` / `--st-destructive` | 正确、模糊/提示与错误/不会状态及对应 `*-bg` |
| `--st-separator` / `--st-border` / `--st-grabber` / `--st-focus` | 发丝分隔、控件边界、拖拽手柄与可见焦点环 |

## Typography

使用系统字体栈：`-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif`，不打包专有字体文件。

- **字重克制（Weight Restraint）**：正文与题干固定 `400`，选项标签/按钮/元信息控件用 `500`，标题/当前编号/关键指标用 `600`；常规 UI 禁止使用 `700/800/900` 粗体。
- **等宽数字（Tabular Numerals）**：题号计数（`2 / 4`）、复习间隔提示（`3 天`）、快捷键徽标与统计指标统一使用 `font-variant-numeric: tabular-nums`，避免切换题目时数字抖动。

| 角色 | Desktop 基准 | Mobile 基准 |
| --- | --- | --- |
| 题干 / 正文阅读 | 14–15px / 1.65 | 16–17px / 1.65 |
| 控件 / 选项文本 | 13–14px / 1.45 | 16px / 1.45 |
| 次要元信息 / 间隔提示 | 12px / 1.4 | 13–14px / 1.4 |
| 页面标题 | 20–24px，600 | 26–30px，600 |

## Layout & Dual-Platform Ergonomics

- **去框化层级（De-boxing）**：优先通过背景阶梯（`--st-background` → `--st-surface` → `--st-surface-subtle`）、Retina 分层卡片阴影（`--st-surface-shadow`，暗色模式带顶部 `0.5px` 高光边）与留白节奏建立层级，避免层层套边框或重阴影。
- **Desktop 工作台规范**：
  - 主阅读区建议限制舒适阅读宽度（约 `44–48rem`），保证长题干与公式扫视稳定。
  - 选项与评分按钮在桌面端展示克制的快捷键帽（`.st-study-kbd`），支持键盘无鼠标完成选答案、看解析、评分与切题。
- **Mobile 伴侣规范**：
  - **严格单行底部栏（Single-Row Bottom Chrome）**：概览/浏览页展示悬浮 `4+1` `TabBar`；进入沉浸刷题页时自动隐藏 `TabBar`，拇指区仅保留一行悬浮 `ReviewBar`（`[<] [查看解析] [>]` → `[不会] [模糊] [掌握]`），严禁两层底栏叠加。
  - **触控与安全区**：滚动容器底部留足空间以透出并避让悬浮栏，遵守 `env(safe-area-inset-*)`；小尺寸胶囊操作按钮视觉紧凑同时保持至少 `44×44 CSS px` 透明可点击热区（`.st-study-hit-44`）。
- **作用域与 Portal 继承**：`StudiaProvider` 输出 `data-studia-root`、`data-platform`、`data-theme`、`data-material`、`data-accent`、`data-optics`，弹层组件自动透传作用域属性，确保同一页面可独立预览 Desktop Light 与 Mobile Dark。

## Elevation & Depth

- **内容实色红线（Content Surface Redline）**：**`QuestionCard`、题干、公式、选项行、解析内容、个人笔记与列表内容卡片在所有材质档位下都必须保持实色高对比（`.st-surface` / `--st-surface-subtle`），严禁对阅读正文表面叠加 `backdrop-filter` 或透明玻璃**，以确保数学公式与文本在滚动穿越浮动栏时依然锐利清晰。
- **两级半透明与材质阶梯**：`glass`（默认平衡态）/ `classic`（经典平实磨砂）/ `expressive`（全胶囊强光学展示）/ `solid`（无透明兜底）仅作用于浮动导航栏、悬浮进度胶囊、移动浮动 `ReviewBar` 及 `Popover`/`Menu`/`Select`/`Sheet` 浮层。`--st-popover` 维持 `0.86` 高可读不透明度；`--st-glass` 搭配局部 SVG `feDisplacementMap` 与阻尼弹簧渐进增强，不支持或开启降低透明度/动效时无损退回纯 CSS 或实色。

## Shapes & Motion

- **同心圆角（Concentric Geometry）**：遵循 $R_{\text{inner}} = \max(0,\ R_{\text{outer}} - \text{inset})$。Desktop 常规控件 `8px`、卡片与弹层 `16px`；Mobile 常规主按钮与悬浮操作条采用全胶囊 `9999px`，选项行 `14px`，大面板与 Sheet `22px`。
- **克制动效**：Desktop 按钮悬停仅做颜色过渡（包裹在 `@media (hover: hover)` 内），不做 hover 放大或发光阴影；按压快速收紧（`90ms / scale 0.985`）；`ExplanationPanel` 展开/收起使用 `@ui-sdk/solid/collapsible` 的 `--collapsible-panel-height` 平滑过渡；全面尊重 `prefers-reduced-motion`。

## Core & Study S0 Components

### 通用基础底座（`studia-ui`）
覆盖 Button、Input、Textarea、Field、NumberInput、PasswordInput、Switch、Slider、SegmentedControl、Select、Combobox、Command、FileInput、Calendar、DatePicker、Checkbox、Radio、Toggle、Tabs、Accordion、Collapsible、Popover、HoverCard、Dialog、AlertDialog、Menu、Sheet、Tooltip、Toast、Avatar、Badge、Progress、Meter、Separator、List、Card、Pagination、ScrollArea、Resizable、Timeline、Tree、StatusDot、EmptyState、CopyButton、Kbd、Skeleton、Sidebar、TabBar（含 4+1 Action Orb）、Toolbar、NavigationBar 共 50 个双端组件。

### 学习域 S0 核心组件（`studia-ui/study`）

| 组件 | 视觉与结构职责 | Desktop vs Mobile 适配 |
| --- | --- | --- |
| `QuestionCard` | 实色纸感容器（`Header / Meta / Actions / Stem / Body / Footer`），去框化内嵌插槽，支持单选/多选/无选项回忆卡 | Desktop 舒适阅读宽与精细内边距；Mobile 饱满卡片圆角与更舒展垂直节奏 |
| `OptionList` & `OptionItem` | 圆形标号 + 内容 + 可选右侧状态/快捷键；`default / selected / correct / incorrect / missed` 五态，对/错/漏选自动切换对勾/叉号/轮廓对勾图标 | Desktop 紧凑行高 + 快捷键帽；Mobile 至少 `52px` 高全宽大触控热区、隐藏键盘提示 |
| `ExplanationPanel` | 基于 `@ui-sdk/solid/collapsible` 组合触发条、旋转箭头、高度动画内容区与 `ExplanationSection` 分节，保持实色高对比 | 两端共享结构与焦点/ARIA；笔记编辑与只读展示由宿主按平台注入 |
| `ReviewBar` | 两段式刷题动作栏：未揭示时展示翻题与主揭示 CTA；揭示后切为数据驱动的评分档位（支持 3 档掌握或 FSRS 4 档等任意配置） | Desktop 横向内联栏（含左右翻题按钮与快捷键帽）；Mobile 严格单行悬浮玻璃胶囊（`floating` 默认开启，自动承载 `optics`） |

## Do's and Don'ts

- **Do**：始终先保证题干、公式与选项的对比度、留白与扫视节奏，再考虑浮动控制层的玻璃质感。
- **Do**：让 `OptionItem` 和 `ReviewBar` 通过图标、标签和底色多通道表达状态，并支持完全键盘操作与屏幕阅读器语义。
- **Don't**：不要把 `QuestionCard` 或正文解析做成半透明毛玻璃；不要在移动端同时显示两层底部操作栏；不要在普通 UI 里引入 `font-weight: 700+`、额外品牌霓虹色或装饰性脉冲光斑。
