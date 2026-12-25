---
name: Studia — Adaptive UI for Solid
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

## 设计原则

Studia 的视觉语言以清晰的文字层级、稳定的布局和可预期的反馈为基础。控件的尺寸和位置随可用空间、输入方式调整。应用选择品牌颜色、材质和图标。

- **内容优先**。用留白、文字对比和分组表达层级。表格、列表、表单与阅读区保持实色，切换外观时内容位置稳定。
- **支持多种输入**。桌面支持紧凑排列、键盘和可见焦点。移动布局扩大触控范围，保留表单输入与键盘能力。自动判定和显式覆盖遵循 [平台模型](PRODUCT.md#平台和主题)。
- **反馈有目的**。颜色与动效传递焦点、选择、进度或层级变化。关闭透明度和动效后，用户仍能辨认状态并完成操作。

## Colors

- **语义角色优先**：颜色全部源自 `src/styles/tokens.css` 的 `--st-*` 变量，保持 Light / Dark 完整对称；浅色采用干净纸张白与中性灰底色，移动端深色采用纯黑 `#000000` 分组底色配 `#1C1C1E` 卡片表面。
- **单主强调色纪律（Single-Accent Discipline）** 默认蓝色 `blue`，同时提供 `teal`、`amber`、`orange`、`red`、`green`、`graphite` 预设（通过 `data-accent` 作用域切换）。不使用多彩装饰渐变或背景光斑。除主 CTA、选中态与焦点环外，禁止用大面积饱和色彩淹没阅读区。
- **双通道状态表达与 WCAG AA**：普通文本对比度至少 4.5:1，大文本与关键非文本控件边界/焦点环至少 3:1。成功、警告和错误状态不得只靠颜色表达，必须配合图标（对勾/叉号/空心圆环）、语义文字或标签共同传达。

| 语义变量                                                         | 用途                                                      |
| ---------------------------------------------------------------- | --------------------------------------------------------- |
| `--st-background` / `--st-surface`                               | 应用画布背景、实色卡片与内容表面                          |
| `--st-surface-subtle` / `--st-surface-hover` / `--st-field-fill` | 去框化内嵌块、悬停填充与输入槽位                          |
| `--st-foreground` / `--st-muted` / `--st-subtle-foreground`      | 三阶文字层级：主要正文、次要描述与辅助元信息 / 快捷键提示 |
| `--st-accent` / `--st-accent-bg` / `--st-on-accent`              | 主操作（默认 `#0071E3`）、选中态底色与强调前景            |
| `--st-system-{blue,green,orange,red,indigo,teal}`                | 图标、状态圆点与时间线/活动微锚点语义色（不铺满整张卡片） |
| `--st-success` / `--st-warning` / `--st-destructive`             | 成功、警告与错误状态及对应 `*-bg`                         |
| `--st-separator` / `--st-border` / `--st-grabber` / `--st-focus` | 发丝分隔、控件边界、拖拽手柄与可见焦点环                  |

## Typography

使用系统字体栈：`system-ui, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`，不打包专有字体文件。

- **字重克制（Weight Restraint）**：正文使用 `400`，标签/按钮/元信息控件用 `500`，标题/当前项/关键指标用 `600`；常规 UI 禁止使用 `700/800/900` 粗体。
- **等宽数字（Tabular Numerals）**：分页、时间、快捷键徽标与统计指标统一使用 `font-variant-numeric: tabular-nums`，避免更新时数字抖动。

| 角色              | Desktop 基准   | Mobile 基准    |
| ----------------- | -------------- | -------------- |
| 正文阅读          | 14–15px / 1.65 | 16–17px / 1.65 |
| 控件 / 选项文本   | 13–14px / 1.45 | 16px / 1.45    |
| 次要元信息 / 提示 | 12px / 1.4     | 13–14px / 1.4  |
| 页面标题          | 20–24px，600   | 26–30px，600   |

## Layout & Dual-Platform Ergonomics

- **去框化层级（De-boxing）**：优先通过背景阶梯（`--st-background` → `--st-surface` → `--st-surface-subtle`）、分层卡片阴影（`--st-surface-shadow`，暗色模式带顶部 `0.5px` 高光边）与留白节奏建立层级，避免层层套边框或重阴影。
- **桌面布局**。长文可将行宽限制在 `44–48rem`。列表、工具栏和分栏操作支持键盘访问，快捷键提示靠近操作目标。
- **移动布局**。底部导航和当前任务的操作栏共用拇指可达区域，避免叠放。滚动区预留底栏与 `env(safe-area-inset-*)` 空间。紧凑按钮仍保留至少 `44×44 CSS px` 的触控范围。
- **作用域与 Portal 继承**：`StudiaProvider` 输出 `data-studia-root`、`data-platform`、`data-theme`、`data-material`、`data-accent`、`data-optics`，弹层组件自动透传作用域属性，确保同一页面可独立预览 Desktop Light 与 Mobile Dark。

## Elevation & Depth

材质只提供实色 `solid`（默认）和玻璃 `glass`。切换材质时保持控件尺寸和形状稳定。浮动导航、工具栏、弹层和控件指示器可以使用玻璃。正文、列表和卡片始终保持不透明。

| 平台 | 两种材质共用的形态                             | 玻璃效果                                                   |
| ---- | ---------------------------------------------- | ---------------------------------------------------------- |
| 桌面 | 小圆角控件、圆形开关滑钮与滑块、圆角矩形工具栏 | 背景更不透明，弱化高光，菜单和弹出框使用磨砂背景           |
| 移动 | 胶囊按钮、加宽滑钮与滑块、胶囊悬浮工具栏       | 增强背景模糊并保留边缘高光，弹层与分段指示器可启用局部折射 |

## Shapes & Motion

- **同心圆角（Concentric Geometry）**：遵循 $R_{\text{inner}} = \max(0,\ R_{\text{outer}} - \text{inset})$。Desktop 常规控件 `8px`、卡片与弹层 `16px`；Mobile 常规主按钮与悬浮操作条采用全胶囊 `9999px`，选项行 `14px`，大面板与 Sheet `22px`。
- **克制动效**：Desktop 按钮悬停仅做颜色过渡（包裹在 `@media (hover: hover)` 内），不做 hover 放大或发光阴影；按压快速收紧（`90ms / scale 0.985`）；全面尊重 `prefers-reduced-motion`。

## 基础组件

[组件目录](src/components/index.ts) 统一导出 27 个精选核心原语（高阶交互原语、光学/双端标杆件与扩展底座）；通用无头控件直接配合 `studia-ui/ui-sdk.css` 消费。按钮、分段选择和面板共用基础组件实现。等宽分段选择器在拖动过程中预览，松手确认，取消时恢复原选项。`Input`、`RichInput`、折叠搜索与组合输入框共用完整一致的外框与聚焦态（`--st-input-*`），组合输入内部插槽自动去框。可展开底部面板默认停靠于视口的 50% 和 85%，内容区按可见高度滚动；全宽面板使用 `st-sheet-inset`，底部安全区由 `st-sheet-body` 统一留出。表面与移动样式（`surfaces.css` / `mobile.css` / `ui-sdk.css`）沉淀磨砂页头、锚定弹窗、高对比提示条（Toast）、草稿底纹（点阵/网格）、移动端液态玻璃搜索胶囊与触发器变形菜单，并遵循作用域材质与实色降级。搜索高亮用语义化 `mark` 标记命中片段，保留原文大小写与顺序，支持宿主替换高亮样式。

热力图的二维格和立体柱共享 0–4 档色阶。立体柱高按计数平方根缩放，描边标识焦点和选中日期。卡片保持实色。操作型 Toast 可在底边显示细倒计时线，玻璃通知不显示。

## 学习工具组件（`studia-ui/study`）

学习组件在桌面端支持快捷键提示，移动端使用单行复习栏。题干、公式、选项、笔记和解析始终保持实色。评分与选项状态同时使用文字、图标或选中语义；内联批注采用**学术细虚线**下划线配轻量化角标（不使用方块底色打断阅读节奏），掌握度胶囊（不会 / 模糊 / 掌握）使用清晰高对比实色区分，避免低对比发灰或发糊。

| 组件                        | 视觉与结构职责                                                                                                                                                                                  | Desktop vs Mobile 适配                                                                                                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `QuestionCard`              | 实色纸感容器（`Header / Meta / Actions / Stem / Body / Footer`），去框化内嵌插槽，支持单选/多选/无选项回忆卡                                                                                    | Desktop 舒适阅读宽与精细内边距；Mobile 饱满卡片圆角与更舒展垂直节奏                                                                                                                          |
| `OptionList` & `OptionItem` | 圆形标号 + 内容 + 可选右侧状态/快捷键；`default / selected / correct / incorrect / missed` 五态，默认对/错/漏选切换对勾/叉号/轮廓对勾图标。紧凑模式保留字母与读屏反馈，排除后标号与内容加删除线 | Desktop 紧凑行高 + 快捷键帽；Mobile 至少 `52px` 高全宽大触控热区、隐藏键盘提示                                                                                                               |
| `ReviewBar`                 | 两段式刷题动作栏：未揭示时展示翻题与主揭示 CTA；揭示后切为数据驱动的评分档位（支持 3 档掌握或 FSRS 4 档等任意配置）                                                                             | Desktop 横向内联栏（含左右翻题按钮与快捷键帽）；Mobile 在同一行保留两侧翻题按钮（48px），中间从查看解析切换为等宽评分组。评分间用细线分隔，`floating` 默认开启，遵循当前材质与 `optics` 设置 |

## 功能图标（`studia-ui/icons`）

- **整数像素网格与线宽**：统一使用 `24×24` 整数画布（安全边界 `[1..23]`），主/辅描边与遮罩切割描边统一偶数 `stroke-width: 2`，非旋转直角边对齐整数坐标，保障 `16px`–`24px` 下边缘锐利。
- **双态视觉体系**：默认 `duotone` 使用实色 `color-mix` 辅助线（`52%`）与不透明遮罩填充（静息 `6%` / 激活 `14%`），不使用 `<defs>` 或半透明发灰叠层；`luminous`（炫彩）使用线性渐变配合 `nextIconUid()` 唯一 ID，禁止 `<radialGradient>` 与根缩放。
- **无障碍与门禁**：微动效与加载旋转均遵循 `prefers-reduced-motion`；上述网格、描边与语法约束由 `scripts/check-icons.mjs`（接入 `pnpm lint`）自动检查。
