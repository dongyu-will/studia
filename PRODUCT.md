# Studia — Solid 基础组件与学习工具

Studia 是面向 **SolidJS 2** 的多产品共享 UI 与能力底座，包含基础组件、交互原语、学习工具与独立能力模块，包名 `studia-ui`，采用 MIT 许可证。桌面和移动界面共用组件 API、状态模型与无障碍语义。宿主决定任务流程、内容和品牌风格。

## 产品边界

- **基础组件**聚焦打磨完备的高阶交互原语、光学与双端标杆控件以及扩展模块底座（共 34 个）；通用无头表单/导航/反馈原语（如 `Checkbox`、`Accordion`、`Tabs`、`Command`、`DatePicker` 等）直接由 `@ui-sdk/solid` 搭配 `studia-ui/ui-sdk.css` 消费。组件按用途命名，使用平台无关的语义变量，核心入口不依赖学习组件、特定操作系统、路由、数据库、图标库或业务状态。
- **学习工具组件**通过独立入口组合基础组件。 `studia-ui/study` 提供题卡、选项和复习栏。学科分类、题库结构、排程算法、计时、渲染器与数据同步由应用管理。
- **框架范围**限定于 SolidJS 2，使用 `@ui-sdk/solid`、`@ui-sdk/core` 和 Tailwind CSS 4。键盘、焦点、手势及弹层行为优先复用 UI SDK。暂不维护其他框架版本、组件生成器或操作系统仿真。
- **接入原则**以真实应用验证可复用性。大观园 2.0 接入按钮、分段选择、底部面板、玻璃效果、搜索高亮、结构化检索输入（`RichInput`）、共享表面与移动端样式（`surfaces.css` / `mobile.css` / `ui-sdk.css` / `study.css`）及功能图标（`studia-ui/icons`），保留自身主题、布局断点与业务规则。新增能力优先从大观园已打磨的控件和学习流程中提取，先在 Studia 的独立示例验证交互，再由宿主逐步接入。应用专属数据和业务判断留在宿主。

## 分层与准入规则

按多产品复用价值与变动频率，仓库模块分为四层管理：

| 层级 | 对应模块 | 定位与维护策略 |
| --- | --- | --- |
| **L1 设计系统与基础控件** | `styles/`、`provider/`、`optics/`、`icons/` 及高频基础控件（`Button`、`Dialog`、`Sheet`、`Select`、`Menu`、`Toast`、`Switch`、`TabBar`、`Tooltip`、`Command` 等） | 低频变动，维持最高 API 稳定性与双端/主题验证 |
| **L2 跨产品交互原语与看板扩展** | `SplitPane`、`VirtualList`、`RichInput`、`FilterPopover`、`ExpandableSearch`、`InlineEditableText`、`HighlightedText`、`SelectionFloatingToolbar`、`HeatmapGrid`、`GraphCanvas`、`shell/`、`media/`、`mobile/` 与 `cards/`（10 个看板数据卡片 + `BentoGridCanvas` / `BentoWidgetDock` / `createBentoGridEditor`，已在大观园 2.0 与英文版双项目复用） | 统一按子入口提供；新增原语不再追加到根入口 |
| **L3 独立能力引擎** | `scratchpad`、`document-cropper`、`study/` | 仅走独立子入口（`Scratchpad` 已移除根入口再导出，统一走 `studia-ui/scratchpad` 与 `studia-ui/scratchpad/core`）。`study/` 经双宿主验证，核心高复用价值为无头交互/排版原语（`createAdaptiveOptionColumns`、`createOptionEliminateGesture`、`estimateOptionFallbackMinTwoColPx`）与原子挂件（`InlineTimerControl`、`AttemptBarcode`）；`QuestionCard`、`OptionList`、`ReviewBar` 暂保留作轻量参考壳，不追随单一宿主业务膨胀 |
| **L4 宿主业务组装件** | 强耦合单产品业务形态的复合题卡与配置器（如大观园 2.0 自行拼装的业务题卡与固定布局字段显隐开关） | 留在各宿主应用内组合，不进底座；已淘汰的 4 槽位拖拽器 `CardLayoutCustomizer` 与 `TransferBoard` 已从底座移除 |

**准入与维护护栏**：

- **宿主先行，二次复用再上提**：新复合组件与场景卡片默认先在宿主应用内迭代；仅当第二个产品明确复用，或作为通用原语/独立能力引擎在首宿主趋于稳定后再提取入库。
- **避免在业务高频耦合期过早抽象**：仍在为单一宿主频繁增改专属 prop 或布局细节的模块留在应用层，避免跨库同步与发版损耗。
- **分层验收**：L1/L2 变更继续同步双端 Playground 示例与验收；L3 与已有 L4 的宿主适配以核心算法/状态单测与宿主实测为准，不为每次细粒度定制强行扩写展示页。

## 公开入口

| 入口 | 用途 |
| --- | --- |
| `studia-ui` | 34 个精选核心原语、Provider 和光学工具。`CommandDialog` 支持受控 `query`/`onQueryChange` 与 `anchored`/`instant` 配置。组件清单见 [公开导出](src/components/index.ts) |
| `studia-ui/button` | 操作按钮、图标按钮、加载状态和尺寸。自定义表面可用 `unstyled` 保留 SDK 操作语义 |
| `studia-ui/segmented-control` | 组合式分段选择及等宽可拖动的 `SegmentedOptions`，可显示各选项的 `count` |
| `studia-ui/sheet` | 自适应侧栏和底部面板，可选两档停靠 |
| `studia-ui/toast` | 用同一个 `toaster` 连接 `AppToastHost` 和 `createToastFeedback`，每个队列挂载一个通知区域。`progress="action"` 可为带操作的非玻璃通知显示剩余时间。用 `notifyUndo` 提供撤销操作，切换账号时调用 `resetAccountNotices()`（无 JSX 纯 TS 子入口：`studia-ui/toast/feedback`） |
| `studia-ui/split-pane` | 自适应可拖拽分栏（`SplitPane`、`SplitPanePanel`、`SplitPaneHandle`、`createSplitPaneController`、`splitPaneStorageKey`），支持双击复位、键盘微调与移动端单栏降级 |
| `studia-ui/optics/math` | 无 JSX/Solid 依赖的折射与弹簧纯数学计算（`createDomSpring` 位于 `studia-ui/optics`） |
| `studia-ui/provider` | 独立使用主题、平台与作用域配置 |
| `studia-ui/highlighted-text` | 仅接入搜索命中标记。传入 `markClass` 时可以完全复用宿主样式 |
| `studia-ui/rich-input` | 原生 `<input>` 语义驱动的结构化检索输入（行内语法高亮 + 光标跟随上下文补全）与零 DOM 解析器 |
| `studia-ui/tooltip` | 提示组合原语：`HintTooltip`、`SharedTooltip`、`SharedTooltipTrigger` 与 `TruncatedTextTooltip` |
| `studia-ui/expandable-search` | 可折叠图标触发搜索框 `ExpandableSearch` |
| `studia-ui/filter-popover` | 多维筛选/排序气泡 `FilterPopover` 与 `resolveVisibleFilterSections` |
| `studia-ui/inline-editable-text` | 双击 / F2 或受控 `createInlineEditableController()`（含 `trigger="manual"`）触发的行内可编辑文本 `InlineEditableText` |
| `studia-ui/heatmap-grid` | 支持键盘二维漫游的热力网格原语 `HeatmapGrid` / `HeatmapCell` |
| `studia-ui/graph-canvas` | 支持平移、缩放与节点忽略的画布原语 `GraphCanvas` |
| `studia-ui/selection-floating-toolbar` | 文本选区锚定悬浮工具栏 `SelectionFloatingToolbar` 与 `createSelectionAnchor` |
| `studia-ui/scratchpad` | 手写演草纸画布 `ScratchpadSurface`，支持笔迹采样、套索、直线吸附、局部裁剪橡皮擦与导出 |
| `studia-ui/scratchpad/core` | 演草纸纯算法与视口、手势、渲染辅助函数（Node 可安全导入；Canvas 渲染与导出函数带浏览器环境守卫） |
| `studia-ui/optics` | 按需使用折射与弹簧工具 |
| `studia-ui/copy-button` | `CopyButton`、剪贴板辅助函数 `copyTextToClipboard` / `resolveCopyText`，以及带自动复位与卸载清理的 `createTransientTimer`、`createCopyFlag`、`createCopyKey`（纯 TS 子入口：`studia-ui/copy-button/state`） |
| `studia-ui/cards` | 首屏与看板扩展模块（10 个数据卡片：`ProgressBreakdownCard`、`MetricCard`、`ActionListCard`、`QuickSearchCard`、`CalloutCard`、`PomodoroCard`、`ActivityHeatmapCard`、`TrendCard`、`QuickNoteCard`、`ChecklistCard`，以及紧凑型番茄钟控制件 `PomodoroMiniRing`、`PomodoroSidebarBar`、`PomodoroHeaderControl`）。移动首页可直接展示卡片。`ActivityHeatmapCard` 支持 `grid` 和 `isometric`，独立的 `IsometricHeatmap` 复用同一份日期数据。桌面编排由 `createBentoGridEditor` 为 `BentoGridCanvas` 和 `BentoWidgetDock` 提供卡片清单、列数、间距和增删移动操作。宿主提供 `renderWidget` 并通过 `items` 和 `onCommit` 管理布局，独立编辑页可传 `initialEditMode` |
| `studia-ui/cards.css` | `studia-ui/cards` 所需的卡片、行按钮、分布条、占位卡与布局编辑器扩展样式 |
| `studia-ui/study` | 学习工具组件（`QuestionCard`、`OptionList`、`ReviewBar`、`InlineTimerControl`、`AttemptBarcode`）、`createOptionEliminateGesture`、`createAdaptiveOptionColumns` 及纯状态辅助函数 |
| `studia-ui/shell` | 通用页面壳层与状态反馈原语（`PageHeader`、`SurfaceCard`、`StatusDot`、`EmptyState`、`ErrorBoundaryFallback`）。用 `SidebarShell` 和 `SidebarNavItem` 组合可折叠导航。`SettingsDialogShell` 从 `items` 中的 `sections` 和 `rows` 同时生成面板和搜索索引。自定义面板沿用 `renderPanel` 和可选的 `searchEntries`，同名行可用 `SettingRow.searchId` 对应搜索项 ID。另提供数据驱动快捷键弹窗 `ShortcutsDialog`、`ShortcutHintChip` 与 WCAG 2.2 单键判定辅助 `isSingleKeyShortcut`（纯 TS 子入口：`studia-ui/shell/shortcuts`） |
| `studia-ui/media` | 媒体上传与预览原语（`FileDropzone`、`FileDropzoneTrigger`、`FilePickerTrigger`、`ImageLightbox`、`ImageThumbnailStrip`、`DocumentImageList`）；`ImageThumbnailStrip` 支持 `lg` 尺寸及 `itemBadge`、`itemAction`、`removeIcon` 插槽 |
| `studia-ui/file-dropzone` | 独立导出拖拽与剪贴板粘贴上传区（`FileDropzone`、`FileDropzoneTrigger`、`createFileDropzoneController`、`formatFileSize`） |
| `studia-ui/document-cropper` | 四点透视裁切与文档黑白/增白处理弹窗 `DocumentImageCropper`（纯算法子入口：`studia-ui/document-cropper/processor`，Node 可安全导入；Canvas/Image 辅助函数带浏览器环境守卫） |
| `studia-ui/virtual-list` | 基于 `@ui-sdk/core` `createVirtualizer` 的动态行高虚拟滚动容器 `VirtualList` 与 `VirtualListController` |
| `studia-ui/mobile` | 移动端液态玻璃与列表交互套件（`MobileGlass`、`MobileList`、`MobileSubpage`、`MobileSearchPill`、`MobileTriggerMenu`、`FilterChipBar`）。`MobileSheet` 通过 `open` 和 `onOpenChange` 控制底部面板，传入 `ariaLabel` 指定可访问名称，`bodyClass` 可直接调整安全区内的滚动内容布局；`MobilePushDrawer` / `MobilePushDrawerOutlet` 提供基于 `@ui-sdk/solid/drawer` 的左侧边缘推拉抽屉 |
| `studia-ui/icons` | 114 个双态（`duotone` / `luminous`）与微动效图标组件及 `StudiaIcon` 注册表 |
| `studia-ui/icons.css` | `studia-ui/icons` 所需的双态过渡、加载与微动效样式 |
| `studia-ui/tailwind.css` | Tailwind 4 推荐入口，自动扫描包内源码，包含核心、移动、数据卡片、学习与图标样式。宿主在 Tailwind 之前引入 `@ui-sdk/core/layer.css`，在 Tailwind 之后引入此入口。直接使用 SDK 原语时按需添加 SDK 皮肤 |
| `studia-ui/core.css` | 通用组件所需的变量、Tailwind 映射、基础样式、打磨表面（`surfaces.css`）与材质 |
| `studia-ui/surfaces.css` | 独立导出交互表面、导航项、磨砂页头、滚动条、输入容器、倒色 Toast、锚定弹窗与底纹样式（已包含在 `core.css` 中） |
| `studia-ui/ui-sdk.css` | 按需引入的 `@ui-sdk/solid` 通用槽位皮肤（需配合 `@ui-sdk/core/web.css` 使用，含数字步进器、命令面板、下拉菜单与命令式 `confirm()`） |
| `studia-ui/mobile.css` | 按需引入的移动端液态玻璃、触发器变形菜单、搜索胶囊、边缘推入抽屉与安全区工具类 |
| `studia-ui/study.css` | 叠加在通用样式上的学习扩展样式（题卡、选项、解析、复习栏、批注高亮与掌握度胶囊） |
| `studia-ui/styles.css` | 兼容现有项目的组合入口，仅包含通用和学习两部分 |

接入示例见 [README](README.md)。保留 `tokens.css`、`theme.css`、`base.css` 供需要自行组合样式的项目使用。

## 平台和主题

| StudiaProvider 属性 | 默认值 | 可选行为 |
| --- | --- | --- |
| `platform` | `auto` | `desktop` 或 `mobile` 可直接指定布局，切换时保留已输入的值和选中状态 |
| `appearance` | `system` | `light` 或 `dark` |
| `material` | `solid` | 仅 `solid`（实色）与 `glass`（玻璃）。控件形状和交互尺寸跟随 `platform` |
| `accent` | `blue` | `teal`、`amber`、`orange`、`red`、`green`、`graphite` |
| `optics` | 允许增强 | 仅在支持的浏览器和 `glass` 下生效，传 `false` 关闭折射 |

- 自动布局依据视口与主指针。宽度小于 768px，或宽度为 768–1023px 且主指针为粗指针时使用移动布局，其余使用桌面布局。服务端默认采用桌面布局，允许传入 `defaultPlatform`。有固定断点的宿主应显式传入 `platform`。
- 每个 Provider 独立配置，弹层通过 Portal 继承所在作用域。主题和材质切换不应改变业务状态。
- 默认实色。开启降低透明度或缺少背景模糊支持时回退到实色。减少动态效果、提高对比度或关闭光学增强时，玻璃保留 CSS 模糊并关闭折射。阅读内容始终保持实色。

## 示例与验收

当前优先维护大观园 2.0 已接入及提取沉淀的通用控件、表面样式与学习/图标扩展。Playground 不再维护独立刷题工作台，学习流程由宿主验证；`studia-ui/icons` 当前按大观园 2.0 全量迁移及缺口补齐需求扩展至 114 个图标，覆盖功能、状态、画板、内容与基础导航符号，避免无依据扩编。新增示例应对应已验证的宿主需求。

Playground 采用 5 段顶栏导航（「项目介绍」`#/`、「文档」`#/docs`、「核心组件」`#/core`、「扩展组件」`#/extensions`、「图标系统」`#/icons`），支持单组件 Hash 路由（`#/components/<id>`）与全局 `⌘K` 命令搜索，默认打开「项目介绍」。组件目录按 3 个分区、12 个分类、共 49 组可交互示例组织（「核心组件」25：输入与控件 7、导航与结构 2、数据与画布 4、弹层与反馈 8、表面与材质 4；「扩展组件」22：看板数据卡 10、布局编排 1、学习组件 4、壳层与媒体 4、移动套件 1、学习样式 2；「图标系统」2）。宽屏桌面由左侧边栏切换目录，窄屏与移动端通过底部面板（Sheet）切换；顶栏提供外观模式（跟随系统 / 浅色 / 深色）与中英文切换。支持双端的示例在舞台工具栏内置「桌面 / 移动」切换（首次按当前设备选中）；材质类示例在移动端额外提供「实色 / 玻璃」及光学开关，桌面悬浮工具栏示例单独开关玻璃效果。

预览页的语言按钮可在简体中文和英文间切换。首次访问时，中文浏览器使用简体中文，其余使用英文。手动选择保存在当前浏览器中。切换语言保留用户输入、示例筛选和控件状态。

`OptionList` 支持可选的受控或非受控排除、紧凑标记及外部列宽缓存。`OptionItem.marker` 可替换标记。学习组件的文案由宿主传入。`OptionItem.statusLabels` 可按 `correct`、`incorrect`、`missed`、`eliminated` 指定选项反馈。`ReviewBar.ratingsLabel` 可指定评分组的无障碍名称。未指定的文案沿用原有中文默认值。

组件变更覆盖桌面与移动、浅色与深色、键盘与触控。对外正式发布前需验证打包产物在独立宿主中的消费、目标浏览器兼容性、第三方声明和独立预编译样式方案。当前接入以 Solid 2 和 Tailwind 4 源码构建为准。
