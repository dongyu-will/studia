# PRODUCT.md

> 状态：产品定位与架构基线（v0.2 规划）。项目正式名称为 **Studia**（包名 `studia-ui`），采用 **MIT** 许可证。

## 1. 产品定位

一个基于 SolidJS 2、`@ui-sdk/solid` 与 Tailwind CSS 4 的开源、双端自适应学习与刷题 UI 系统（**Direction A：垂直学习 UI 系统**），采用 **Apple 启发的静谧专注学习美学（Calm Study Craft）**。

**One API. Desktop Study Workbench × Mobile Companion.**

- **第一方锚点（First-Party Anchor）**：首先作为 **大观园 2.0（`daguan-2.0`）** 及未来兄弟学习应用的统一 UI 底座，收敛分散在桌面、移动伴侣与浮动玻璃壳之间的基础原语和核心刷题界面。
- **开源通用扩展（Domain-Agnostic Open Source）**：从真实万题级刷题与间隔重复产品中沉淀交互原语，但不绑死特定学科、考纲、记忆算法或内容渲染器——通过插槽（`JSX.Element`）与受控 Props 天然扩展至考试刷题、闪卡记忆、精读笔记与知识工作台。
- **清晰边界**：不是操作系统模拟器，也不是原生 SwiftUI/AppKit 实现，不以“逐像素复刻系统截图”为目标，而是吸收 Apple 设计中真正服务于长时专注、内容可读性与双端人体工学的部分。

## 2. 核心价值

| 价值 | 产品定义 |
| --- | --- |
| 统一 API × 双端学习人体工学 | 一套组件 API 与状态模型同时服务 **桌面键盘工作台**（紧凑信息密度、`1–4` / `Space` / `←→` 高频流、分栏阅读）与 **移动轻伴侣**（只看只点、单行拇指区、44px+ 触控热区、底部 Sheet） |
| 静谧专注学习美学 | 去框化（De-boxing）中性表面层级、克制字重（`400/500/600`）、等宽数字（`tabular-nums`）；题干/公式/解析保持高对比实色表面，玻璃材质仅克制地用于浮动导航与评分栏 |
| 领域原语不绑死业务 | `studia-ui/study` 只封装题目卡片、选项状态表达、解析展开与两段式复习条等交互契约；考纲分类、FSRS/SM-2 调度算法、LaTeX/Markdown 渲染器与题库 Schema 由业务方按需注入 |
| 轻量与可定制 | 复用 UI SDK 底层无障碍/焦点/弹层能力与 Tailwind v4，作用域 CSS Variables（`--st-*`）支持同页独立预览与 Portal 继承 |

## 3. 平台与主题模型

以下是公开配置契约（由 `<StudiaProvider>` 驱动）：

| 配置 | 值 | 含义 |
| --- | --- | --- |
| `platform` | `auto` / `desktop` / `mobile` | 默认 `auto`；表示交互与布局形态，而非访问者操作系统 |
| `appearance` | `system` / `light` / `dark` | 默认跟随系统，支持独立覆盖 |
| `material` | `classic` / `glass` / `expressive` / `solid` | 默认 `glass`；仅作用于浮动导航、浮动评分条、弹层等控制层，正文与题卡表面始终保持实色高对比，并遵循向 `solid` 自动降级链 |
| `accent` | `blue` / `amber` / `orange` / `red` / `green` / `graphite` | 默认 `blue`（系统蓝）；单主强调色纪律，内置 `amber` 等 presets |
| `optics` | `boolean`（默认 `true`） | 控制浮动交互层与晶透镜片是否开启轻量 SVG 折射与阻尼弹簧增强 |

- `platform="auto"` 采用视口宽度 + 指针能力联合判定：`< 768px` 为 `mobile`；`768–1023px` 且主输入为触屏（`pointer: coarse`）也为 `mobile`；其余为 `desktop`（SSR 默认 `'desktop'`，可通过 `defaultPlatform` 提示）。显式设置优先于自动推断。
- 同一页面的对比预览或嵌入区域配置作用域独立工作，包括 Top-layer / Portal 内的弹层（Menu、Select、Popover、Dialog、Sheet）。
- 移动端遵循“只看、只点、不做重输入”伴侣定位：进入沉浸刷题时自动隐藏主导航栏，将拇指区让位给单行两段式评分栏，绝不双层底栏堆叠。

## 4. 分层组件体系与路线图

### Layer 1：基础自适应底座（`studia-ui`，50 个基础组件已实现）

| 阶段 | 组件 | 验证目标 |
| --- | --- | --- |
| M0：基础切片（6） | Button、Input、Switch、Slider、Segmented Control、Select | Token、双端外观、键盘、触控、弹层、构建发布 |
| M1：基础与弹层（8） | Textarea、Checkbox、Radio Group、Popover、Dialog、Menu、Sheet、Tooltip | 表单完整性、焦点、弹层栈与手势 |
| M2：内容（5） | Badge、Progress、Separator、List（含 Grouped List）、Card | 内容层、语义与信息密度 |
| M3：应用结构（4） | Sidebar、Tab Bar（含 4+1 悬浮操作球）、Toolbar、Navigation Bar | 桌面工作台与移动伴侣导航模式 |
| M4：表单、交互与基础原语（11） | Field（含 FieldSet）、Toggle（含 ToggleGroup）、Tabs、AlertDialog、Toast、Accordion、StatusDot、EmptyState、CopyButton、Kbd、Skeleton | 校验与分组、复合切换、确认弹窗、轻提示栈、折叠与轻量操作原语 |
| M5：UI SDK 深化与扩展底座（10） | Combobox、NumberInput、PasswordInput、Collapsible、HoverCard、Avatar、Meter、Pagination、ScrollArea、Resizable（含 TabBar → Tabs/Button 与 Kbd → Shortcuts 底层对齐） | 可检索选择、数值微调与密文输入、渐进披露与悬停预览、头像与计量、分页、滚动容器与分栏调整 |
| M6：macOS Sequoia 质感对齐与生产力组件（6） | Command、FileInput、Calendar、DatePicker、Timeline、Tree（含 `--st-subtle-foreground`、`--st-system-*` 与 Retina 分层卡片阴影升级） | 命令检索、文件拖拽、日历/日期选择、时间线、树形导航与三阶文字/去框化阴影对齐 |

### Layer 2：学习与刷题核心层（`studia-ui/study`）

| 阶段 | 组件与原语 | 职责与边界 |
| --- | --- | --- |
| **S0：首批核心样板（当前实现）** | `QuestionCard`（含 Header/Meta/Actions/Stem/Body/Footer）、`OptionList` & `OptionItem`、`ExplanationPanel`（基于 UI SDK Collapsible）、`ReviewBar` | 覆盖单选/多选/无选项回忆卡、双通道对错与漏选表达（图标+色块）、解析折叠、先看解析再评分的两段式复习流 |
| **S1：后续演进（规划中）** | `StudyHeatmap`、`AttemptTimeline`、`SplitStudyPane`、`FilterPopover`，以及独立评估的题网组件（`QuestionGrid` / `QuestionGraph`，S0 暂不纳入） | 承接 `daguan-2.0` 的双栏刷题、做题热力、复习历史与列表筛选闭环（基础原语 `StatusDot`、`EmptyState`、`CopyButton` 已先期落入 Layer 1） |

### Layer 3：远期开源场景扩展（规划中）

在稳定 `studia-ui` 与 `studia-ui/study` 后，按独立子入口渐进扩展：`studia-ui/flashcard`（翻面卡 / Cloze 挖空）、`studia-ui/reader`（章节精读 / 公式快查 / 摘录）、`studia-ui/exam`（套卷计时 / 交卷总览）。

## 5. API 与使用方式

- 核心底座与学习子入口均按需导出，样式支持 Tailwind CSS 4 `@source` 扫描接入（第二阶段对外正式发布前补充不依赖 Tailwind 的预编译独立 `styles.css`）：

```css
/* app.css */
@import "@ui-sdk/core/layer.css";
@import "tailwindcss";
@source "../node_modules/studia-ui/src";
@import "studia-ui/styles.css";
```

```tsx
import { StudiaProvider, Badge } from "studia-ui";
import {
  QuestionCard,
  QuestionCardHeader,
  QuestionCardMeta,
  QuestionCardStem,
  QuestionCardBody,
  OptionList,
  OptionItem,
  ExplanationPanel,
  ExplanationTrigger,
  ExplanationContent,
  ReviewBar,
  DEFAULT_MASTERY_RATINGS,
} from "studia-ui/study";
```

- 业务方可在 `QuestionCardStem`、`QuestionCardBody`、`ExplanationContent` 中自由渲染纯文本、Markdown、KaTeX/LaTeX 公式或自定义交互图；`OptionItem` 自身作为原生选项控件渲染选项文字、公式或静态媒体，不内嵌独立可点击控件。评分选项与提示文本完全通过 `ratings` 数据驱动，不耦合具体记忆算法。

## 6. 展示站与验收

Playground（`pnpm dev`）是设计与工程验证的默认样板工作台：
- **默认首屏 — `Study Workbench`**：真实可交互的双端刷题工作台样板，覆盖单选、多选（含漏选态）、无选项主观/闪卡回忆、收藏/拉黑状态、查公式 `Sheet`、桌面键盘流（`1–4` / `Space` / `←→`）及移动端 `4+1 悬浮导航 ↔ 单行悬浮 ReviewBar` 切换；同时支持 `Desktop / Mobile / Auto / Compare`（左 Desktop Light × 右 Mobile Dark 同屏对比）与材质/强调色实时切换。
- **辅助视图**：`Components`（50 个基础组件目录与材质降级对比）与 `Notes`（通用纸感多栏参考示例）。
- 首次对外正式发布前需补齐独立无 Tailwind 消费验证、目标浏览器支持矩阵与第三方声明核对。

## 7. 暂不做（明确留在宿主业务层）

- **不内置业务语义与后端协议**：不内置特定考纲分类（如数一/数二/数三）、题库 JSON Schema、用户登录/同步/支付与统计上报。
- **不内置排程与渲染重依赖**：不内置 FSRS / SM-2 记忆算法计算，不强制绑定 KaTeX / Markdown / 图标库 / 绘图引擎，不内置手写草稿板或 OCR/AI 业务编排。
- **不做非目标工程产物**：不做操作系统模拟器、窗口管理器、原生 Swift/Kotlin 实现、多框架版本、WebGL 折射引擎、组件 CLI/Registry 或业务模板市场；S0 阶段暂不实现题网（`QuestionGrid` / `QuestionGraph`）。
