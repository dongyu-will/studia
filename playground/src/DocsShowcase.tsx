import { createSignal, For } from "solid-js";
import { Button, CopyButton, SegmentedOptions } from "studia-ui";
import { STUDIA_ICON_COUNT } from "studia-ui/icons";
import { githubInstall, localInstall, tailwindInstall } from "./quickstart/install";
import viteConfig from "./quickstart/vite.config.ts?raw";
import appCss from "./quickstart/app.css?raw";
import modularCss from "./quickstart/modular.css?raw";
import settingsCode from "./quickstart/Settings.tsx?raw";
import mobileCode from "./quickstart/Mobile.tsx?raw";
import dashboardCode from "./quickstart/Dashboard.tsx?raw";
import { PgBadge } from "./PlaygroundPrimitives";
import {
  CATALOG_CATEGORIES,
  findExampleById,
  firstExampleOfCategory,
  GITHUB_REPO_URL,
  type CatalogSelection,
} from "./CatalogDirectory";
import { t } from "./language";

const FIGRA_REPO_URL = "https://github.com/dongyu-will/figra";
const FIGRA_PLAYGROUND_URL = "https://dongyu-will.github.io/figra/";

const FIGRA_SNIPPET = `import { registerFigraElement } from "figra";
import { SurfaceCard } from "studia-ui/shell";

registerFigraElement();

<SurfaceCard>
  <figra-diagram dsl="range auto&#10;axes xy&#10;f(x) = e^{-x}\\sin x on 0..3*pi" theme="auto" responsive />
</SurfaceCard>`;

export interface DocsShowcaseProps {
  onSelect: (selection: CatalogSelection) => void;
}

function CodeBlock(props: { label?: string; code: string }) {
  return (
    <div class="min-w-0 overflow-hidden rounded-xl border border-st-separator bg-st-surface">
      <div class="flex items-center justify-between gap-2 border-b border-st-separator bg-st-surface-subtle/50 px-3.5 py-2 text-xs">
        <span class="font-mono text-st-muted">{props.label ?? "code"}</span>
        <CopyButton
          value={props.code}
          variant="ghost"
          size="xs"
          label={t("Copy", "复制")}
          copiedLabel={t("Copied", "已复制")}
          copyAriaLabel={t("Copy code snippet", "复制代码片段")}
        />
      </div>
      <pre class="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-st-foreground">
        <code>{props.code}</code>
      </pre>
    </div>
  );
}

export function DocsShowcase(props: DocsShowcaseProps) {
  const [source, setSource] = createSignal<"local" | "github">("local");
  const [styles, setStyles] = createSignal<"all" | "modular">("all");
  const examples = { settings: settingsCode, mobile: mobileCode, dashboard: dashboardCode };
  const [example, setExample] = createSignal<keyof typeof examples>("settings");
  const instructions = () => ({
    settings: t(
      "The same rows render the settings panel and power search. Search for 密度 and press Enter to focus the switch.",
      "同一份 rows 生成设置面板和搜索索引。试着搜索“密度”，按回车可直接聚焦开关。",
    ),
    mobile: t(
      "MobileSheet keeps the heading fixed and the body scrollable. Mount AppToastHost once inside the provider.",
      "MobileSheet 自带固定标题、滚动区和安全区。用 bodyClass 调整内容布局，在 Provider 内挂载一次 AppToastHost。",
    ),
    dashboard: t(
      "Use this editor on a desktop. Add notes from the dock, then move a note with the arrow keys or remove it with Delete. Mobile views can render cards directly.",
      "桌面端从组件库添加便签，方向键微调，Delete 删除。画布和组件库共用编辑器，移动端可直接展示卡片。",
    ),
  });
  const openEntrypoint = (target: { categoryId: string; exampleId?: string }) => {
    if (target.exampleId) {
      const exampleMatch = findExampleById(target.exampleId);
      if (exampleMatch) {
        props.onSelect({
          kind: "component",
          category: exampleMatch.category,
          example: exampleMatch.example,
        });
        return;
      }
    }
    const matched = CATALOG_CATEGORIES.find((c) => c.id === target.categoryId);
    if (matched) {
      props.onSelect(firstExampleOfCategory(matched));
    }
  };

  const cssLayers = () => [
    {
      path: "studia-ui/tailwind.css",
      desc: t(
        "Includes core, mobile, cards, chat, study and icons. Tailwind scans the package automatically.",
        "自动扫描包内源码，包含 core、mobile、cards、chat、study 和 icons 六层样式。",
      ),
    },
    {
      path: "studia-ui/core.css",
      desc: t(
        "Design tokens, light/dark themes, surfaces, sticky header frost, and all 33 core primitive styles.",
        "核心视觉 Token、深浅色主题、表面材质、粘性页头磨砂与 33 个核心原语样式。",
      ),
    },
    {
      path: "studia-ui/cards.css",
      desc: t("Dashboard cards and the Bento grid editor.", "看板数据卡与 Bento 网格编辑器。"),
    },
    {
      path: "studia-ui/chat.css",
      desc: t(
        "AI chat workbench, composer attachments, context meter, tool traces, action cards, and responsive data tables.",
        "AI 对话工作台、附件与上下文指示器、工具调用轨迹、人机协作卡片与响应式数据表样式。",
      ),
    },
    {
      path: "studia-ui/study.css",
      desc: t(
        "Inline reading annotations, mastery pills, and attempt barcode styles.",
        "内联阅读批注、掌握度胶囊与作答条形码样式。",
      ),
    },
    {
      path: "studia-ui/icons.css",
      desc: t(
        "Luminous gradients and pure-CSS semantic micro-motion keyframes for feature icons.",
        `${STUDIA_ICON_COUNT} 个图标的炫彩渐变与纯 CSS 微动效关键帧。`,
      ),
    },
    {
      path: "studia-ui/mobile.css",
      desc: t(
        "Mobile liquid glass pills, segmented sliding loupes, and trigger-to-menu morph animations.",
        "移动端液态玻璃表面、滑动放大镜与变形菜单增强样式。",
      ),
    },
    {
      path: "studia-ui/ui-sdk.css",
      desc: t(
        "Optional skin for bare @ui-sdk/solid controls. Load @ui-sdk/core/web.css in layer(components) before this skin.",
        "直接使用 @ui-sdk/solid 原语时按需添加。在这层皮肤前用 layer(components) 引入 @ui-sdk/core/web.css。",
      ),
    },
    {
      path: "studia-ui/styles.css",
      desc: t(
        "Combined core.css + study.css entry (mobile.css, ui-sdk.css, cards.css, and icons.css remain opt-in).",
        "合并入口（仅包含 core.css + study.css；mobile.css、ui-sdk.css、cards.css 与 icons.css 均按需单独引入）。",
      ),
    },
  ];

  const entrypoints = () => [
    {
      entry: "studia-ui",
      categoryId: "inputs",
      summary: t(
        "33 polished core primitives (adaptive controls, split pane, optical glass, and rich interactive primitives) + StudiaProvider + subpaths; pair generic @ui-sdk/solid primitives with studia-ui/ui-sdk.css.",
        "33 个精选核心原语（光学双端标杆件、可拖拽分栏、高阶交互原语与扩展底座）及 StudiaProvider；通用无头控件可直接使用 @ui-sdk/solid + studia-ui/ui-sdk.css。",
      ),
    },
    {
      entry: "studia-ui/split-pane",
      categoryId: "navigation",
      exampleId: "split-pane",
      summary: t(
        "Adaptive SplitPane, SplitPanePanel, SplitPaneHandle, createSplitPaneController, and splitPaneStorageKey.",
        "自适应可拖拽分栏原语：支持拖拽调宽、双击复位、键盘微调与移动端单栏降级。",
      ),
    },
    {
      entry: "studia-ui/cards",
      categoryId: "cards",
      summary: t(
        "8 dashboard cards and a shared editor for BentoGridCanvas and BentoWidgetDock.",
        "8 个首屏数据卡片，以及画布和组件库共用的 Bento 编辑器。",
      ),
    },
    {
      entry: "studia-ui/chat",
      categoryId: "chat-suite",
      exampleId: "chat-suite",
      summary: t(
        "Domain-agnostic AI chat workbench, inline card panel, token composer, attachments, context meter, branch picker, tool calls/groups, agent plan, sources, approval card, option list, elicitation form, and sortable data table.",
        "领域无关的 AI 对话工作台、题卡内嵌追问面板、富输入框、附件、上下文用量指示器、分支切换、工具组、执行计划、安全引用、审批卡、选项列表、信息收集表单与响应式数据表。",
      ),
    },
    {
      entry: "studia-ui/study",
      categoryId: "study",
      summary: t(
        "InlineTimerControl, AttemptBarcode, createAdaptiveOptionColumns, and createOptionEliminateGesture.",
        "行内计时器、作答条形码以及无头选项自适应列宽与长按/右键排除手势原语。",
      ),
    },
    {
      entry: "studia-ui/shell",
      categoryId: "app-shell-media",
      exampleId: "shell-primitives",
      summary: t(
        "PageHeader, SurfaceCard, SidebarShell, searchable SettingsDialogShell, AppBootScreen, OverlayBoundary, and initAutoHideScrollbars.",
        "页头、内容卡片、可折叠侧栏、支持搜索的设置弹窗、启动缓冲屏、浮层错误边界与静止自动隐藏滚动条。",
      ),
    },
    {
      entry: "studia-ui/toast",
      categoryId: "overlays",
      exampleId: "toasts",
      summary: t(
        "AppToastHost, toast and createToastFeedback for notifications and undo actions.",
        "AppToastHost、toast 和 createToastFeedback 提供自适应通知与撤销操作。",
      ),
    },
    {
      entry: "studia-ui/media",
      categoryId: "app-shell-media",
      exampleId: "media-viewer",
      summary: t(
        "FileDropzone, ImageUploadTrigger, ImageUploadPickerButton, ImageLightbox, ImageThumbnailStrip, and DocumentImageList.",
        "拖拽/粘贴上传区、统一上传触发按钮、支持缩放平移的全屏灯箱、缩略图条带与文档白底图列表。",
      ),
    },
    {
      entry: "studia-ui/file-dropzone",
      categoryId: "app-shell-media",
      exampleId: "file-dropzone",
      summary: t(
        "Standalone FileDropzone, FileDropzoneTrigger, ImageUploadTrigger, and ImageUploadPickerButton subpath for drag-and-drop and clipboard paste uploads.",
        "拖拽与剪贴板粘贴上传区独立子入口（FileDropzone / FileDropzoneTrigger / ImageUploadTrigger）。",
      ),
    },
    {
      entry: "studia-ui/document-cropper",
      categoryId: "app-shell-media",
      summary: t(
        "4-point perspective & black-and-white document image cropper dialog + Web Worker processor (studia-ui/document-cropper/processor).",
        "四点透视与文档黑白扫描增强裁切弹窗及纯图像处理器（./processor）。",
      ),
    },
    {
      entry: "studia-ui/handwriting",
      categoryId: "study",
      exampleId: "handwriting-document",
      summary: t(
        "HandwritingDocument continuous paper editor with collapsible writing band, injectable recognizer/render slots, and pure-TS core (studia-ui/handwriting/core).",
        "连续手写文本编辑器（可注入识别器与公式渲染插槽）及纯算法内核（./core）。",
      ),
    },
    {
      entry: "studia-ui/virtual-list",
      categoryId: "app-shell-media",
      exampleId: "virtual-list",
      summary: t(
        "Dynamic-height VirtualList & VirtualListController powered by @ui-sdk/core createVirtualizer.",
        "基于 @ui-sdk/core createVirtualizer 的动态行高虚拟滚动容器与控制器。",
      ),
    },
    {
      entry: "studia-ui/mobile",
      categoryId: "mobile-suite",
      exampleId: "mobile-suite",
      summary: t(
        "MobileSheet, MobileGlass, MobileList, MobileSubpage, MobileSearchPill, MobileTriggerMenu and FilterChipBar.",
        "移动端底部面板、液态玻璃、分组列表、滑入子页、搜索胶囊、变形菜单与筛选条。",
      ),
    },
    {
      entry: "studia-ui/icons",
      categoryId: "icons",
      summary: t(
        `${STUDIA_ICON_COUNT} zero-dependency 24×24 SVG icons with duotone, luminous, and CSS micro-motion modes.`,
        `${STUDIA_ICON_COUNT} 枚零依赖 24×24 功能图标，支持双态实色、炫彩线性渐变与微动效。`,
      ),
    },
    {
      entry: "studia-ui/optics",
      categoryId: "materials",
      exampleId: "glass",
      summary: t(
        "Progressive SVG displacement refraction & damped spring math (studia-ui/optics/math).",
        "轻量渐进式 SVG 折射与阻尼弹簧原语（含零 JSX 纯数学入口 studia-ui/optics/math）。",
      ),
    },
  ];

  return (
    <div class="flex min-w-0 flex-col gap-10">
      <header class="flex flex-col gap-2 border-b border-st-separator pb-6">
        <div class="flex flex-wrap items-center gap-2 text-xs text-st-muted">
          <span>{t("Documentation", "使用文档")}</span>
          <span aria-hidden="true">/</span>
          <PgBadge variant="outline" size="sm">
            TSX · MIT
          </PgBadge>
        </div>
        <h1 class="text-2xl font-semibold tracking-[-0.02em] text-st-foreground sm:text-[26px]">
          {t("Getting Started with Studia", "快速上手 Studia")}
        </h1>
        <p class="max-w-2xl text-sm leading-relaxed text-st-muted">
          {t(
            "Studia ships strict TypeScript + TSX source designed for SolidJS 2, @ui-sdk/solid, and Tailwind CSS 4.",
            "面向 SolidJS 2、@ui-sdk/solid 与 Tailwind CSS 4 的开源组件库；直接分发严格类型 TSX 源码与模块化 CSS 分层。",
          )}
        </p>
      </header>

      {/* Install & Vite */}
      <section id="doc-install" class="flex flex-col gap-4 scroll-mt-18">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground sm:text-[17px]">
            {t("1. Installation & Vite setup", "1. 安装与 Vite 配置")}
          </h2>
          <p class="mt-1 text-xs leading-relaxed text-st-muted">
            {t(
              "Start with a SolidJS 2 Vite app using @solidjs/web 2 and @solidjs/vite-plugin. Use jsx: preserve and jsxImportSource: @solidjs/web. The local option expects Studia in ../studia. Use a Git revision that includes these APIs.",
              "从已有的 SolidJS 2 + Vite 项目开始，使用 @solidjs/web 2 和 @solidjs/vite-plugin。TS 配置为 jsx: preserve、jsxImportSource: @solidjs/web。本地接入假设仓库位于 ../studia，Git 接入需选择已包含这些 API 的版本。",
            )}
          </p>
        </div>

        <div class="pg-stage flex flex-col gap-3 rounded-2xl border border-st-separator p-4 sm:p-5">
          <SegmentedOptions
            aria-label={t("Package source", "安装来源")}
            options={[
              { value: "local", label: t("Local checkout", "本地仓库") },
              { value: "github", label: "GitHub" },
            ]}
            value={source()}
            onValueChange={setSource}
          />
          <CodeBlock
            label="shell"
            code={`${source() === "local" ? localInstall : githubInstall}\n${tailwindInstall}`}
          />
          <CodeBlock label="vite.config.ts" code={viteConfig} />
        </div>
      </section>

      {/* CSS Layers */}
      <section id="doc-styles" class="flex flex-col gap-4 scroll-mt-18">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground sm:text-[17px]">
            {t("2. Choose one stylesheet setup", "2. 选择一种样式接入方式")}
          </h2>
          <p class="mt-1 text-xs leading-relaxed text-st-muted">
            {t(
              "Use the full entry for all examples. For a smaller build, the modular example loads only core and cards. Adjust its @source path relative to your CSS file.",
              "下方示例均可使用完整入口。按需示例只加载核心和卡片，请相对 CSS 文件调整 @source 路径，并补充所需模块。",
            )}
          </p>
        </div>

        <div class="pg-stage flex flex-col gap-4 rounded-2xl border border-st-separator p-4 sm:p-5">
          <SegmentedOptions
            aria-label={t("Stylesheet setup", "样式接入")}
            options={[
              { value: "all", label: t("All Studia styles", "完整入口") },
              { value: "modular", label: t("Core + cards", "按需引入") },
            ]}
            value={styles()}
            onValueChange={setStyles}
          />
          <CodeBlock label="src/app.css" code={styles() === "all" ? appCss : modularCss} />
          <details>
            <summary class="cursor-pointer text-sm font-medium text-st-foreground">
              {t("Stylesheet reference", "查看各层样式说明")}
            </summary>
            <div class="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <For each={cssLayers()}>
                {(layer) => (
                  <div class="rounded-xl border border-st-separator bg-st-surface p-3.5">
                    <div class="font-mono text-xs font-medium text-st-foreground">{layer.path}</div>
                    <p class="mt-1 text-xs leading-relaxed text-st-muted">{layer.desc}</p>
                  </div>
                )}
              </For>
            </div>
          </details>
        </div>
      </section>

      {/* Provider & Scope */}
      <section id="doc-provider" class="flex flex-col gap-4 scroll-mt-18">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground sm:text-[17px]">
            {t("3. Try an example", "3. 复制示例运行")}
          </h2>
          <p class="mt-1 text-xs leading-relaxed text-st-muted">
            {t(
              "Paste one example into src/App.tsx. StudiaProvider shares platform and theme settings with portaled overlays.",
              "任选一个示例粘贴到 src/App.tsx。StudiaProvider 会将平台与主题设置同步给弹层。",
            )}
          </p>
        </div>

        <div class="pg-stage flex flex-col gap-3 rounded-2xl border border-st-separator p-4 sm:p-5">
          <SegmentedOptions
            aria-label={t("App example", "接入示例")}
            options={[
              { value: "settings", label: t("Settings", "设置弹窗") },
              { value: "mobile", label: t("Mobile", "移动面板") },
              { value: "dashboard", label: t("Bento", "桌面看板") },
            ]}
            value={example()}
            onValueChange={setExample}
          />
          <p class="text-xs leading-relaxed text-st-muted">{instructions()[example()]}</p>
          <CodeBlock label="src/App.tsx" code={examples[example()]} />
        </div>
      </section>

      {/* Entrypoints */}
      <section id="doc-entrypoints" class="flex flex-col gap-4 scroll-mt-18">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground sm:text-[17px]">
            {t("4. Package entrypoints", "4. 公开子入口一览")}
          </h2>
          <p class="mt-1 text-xs leading-relaxed text-st-muted">
            {t(
              "Core primitives stay lean; domain cards, study tools, icons, and optics ship via dedicated subpaths.",
              "通用基础控件与各领域扩展保持解耦边界，按模块子入口独立演进。",
            )}
          </p>
        </div>

        <div class="pg-stage flex flex-col gap-2.5 rounded-2xl border border-st-separator p-4 sm:p-5">
          <For each={entrypoints()}>
            {(item) => (
              <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-st-separator bg-st-surface p-3.5">
                <div class="min-w-0 flex-1">
                  <div class="break-all font-mono text-xs font-semibold text-st-foreground">
                    {item.entry}
                  </div>
                  <p class="mt-1 text-xs leading-relaxed text-st-muted">{item.summary}</p>
                </div>
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => openEntrypoint(item)}
                  class="shrink-0"
                >
                  {t("View examples", "查看示例")}
                </Button>
              </div>
            )}
          </For>
        </div>
      </section>

      {/* Design & Open Source */}
      <section id="doc-design" class="flex flex-col gap-4 scroll-mt-18">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground sm:text-[17px]">
            {t("5. Design principles & repository docs", "5. 设计原则与开源仓库资料")}
          </h2>
        </div>

        <div class="pg-stage flex flex-col gap-4 rounded-2xl border border-st-separator p-4 sm:p-5">
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div class="rounded-xl border border-st-separator bg-st-surface p-3.5">
              <div class="text-xs font-semibold text-st-foreground">
                {t("Content-first opaque surfaces", "正文实色红线")}
              </div>
              <p class="mt-1 text-xs leading-relaxed text-st-muted">
                {t(
                  "Reading stems, tables, lists, and forms stay solid opaque. Glass applies only to floating chrome.",
                  "阅读题干、列表、数据卡与表单坚持实色高对比，毛玻璃仅作用于浮动导航与弹层。",
                )}
              </p>
            </div>
            <div class="rounded-xl border border-st-separator bg-st-surface p-3.5">
              <div class="text-xs font-semibold text-st-foreground">
                {t("One API across inputs", "全输入方式适配")}
              </div>
              <p class="mt-1 text-xs leading-relaxed text-st-muted">
                {t(
                  "Compact desktop focus & keyboard navigation share one component API with 44px mobile touch targets.",
                  "桌面紧凑焦点与键盘交互，和移动端 ≥44px 触控热区共用同一组件 API。",
                )}
              </p>
            </div>
            <div class="rounded-xl border border-st-separator bg-st-surface p-3.5">
              <div class="text-xs font-semibold text-st-foreground">
                {t("Graceful fallbacks", "无障碍与无损降级")}
              </div>
              <p class="mt-1 text-xs leading-relaxed text-st-muted">
                {t(
                  "Every control preserves accessible names, prefers-reduced-motion rules, and crisp non-glass rendering.",
                  "关闭玻璃折射或开启减少动态效果后，所有状态与操作依然清晰可用。",
                )}
              </p>
            </div>
          </div>

          <div class="rounded-xl border border-st-separator bg-st-surface p-4 flex flex-col gap-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-xs font-semibold text-st-foreground">
                  {t("Companion diagram engine: Figra", "配套绘图引擎：Figra")}
                </div>
                <p class="mt-0.5 text-xs leading-relaxed text-st-muted">
                  {t(
                    "Studia keeps reading containers diagram-agnostic; pair SurfaceCard or host content cards with Figra's <figra-diagram> Web Component for interactive 2D/3D math & STEM figures.",
                    "Studia 的内容容器保持渲染器无关；需要 2D/3D 数学与科学配图时，可直接把 Figra 的 <figra-diagram> 传入 SurfaceCard 或宿主阅读卡插槽。",
                  )}
                </p>
              </div>
              <div class="flex items-center gap-1.5">
                <a
                  href={FIGRA_PLAYGROUND_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="st-button st-focus-ring"
                  data-variant="secondary"
                  data-size="xs"
                >
                  {t("Figra Playground", "体验 Figra")}
                </a>
                <a
                  href={FIGRA_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="st-button st-focus-ring"
                  data-variant="ghost"
                  data-size="xs"
                >
                  GitHub
                </a>
              </div>
            </div>
            <CodeBlock label="SurfaceCard + Figra" code={FIGRA_SNIPPET} />
          </div>

          <div class="flex flex-wrap items-center gap-2 border-t border-st-separator pt-3 text-xs">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              class="st-button st-focus-ring"
              data-variant="primary"
              data-size="sm"
            >
              {t("GitHub Repository", "访问 GitHub 仓库")}
            </a>
            <a
              href={`${GITHUB_REPO_URL}/blob/main/DESIGN.md`}
              target="_blank"
              rel="noopener noreferrer"
              class="st-button st-focus-ring"
              data-variant="secondary"
              data-size="sm"
            >
              DESIGN.md
            </a>
            <a
              href={`${GITHUB_REPO_URL}/blob/main/PRODUCT.md`}
              target="_blank"
              rel="noopener noreferrer"
              class="st-button st-focus-ring"
              data-variant="secondary"
              data-size="sm"
            >
              PRODUCT.md
            </a>
            <a
              href={`${GITHUB_REPO_URL}/blob/main/LICENSE`}
              target="_blank"
              rel="noopener noreferrer"
              class="st-button st-focus-ring"
              data-variant="ghost"
              data-size="sm"
            >
              MIT License
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
