import { For } from "solid-js";
import { Button, CopyButton } from "studia-ui";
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
import { QuestionCard, QuestionCardStem } from "studia-ui/study";

registerFigraElement();

<QuestionCard>
  <QuestionCardStem>
    <figra-diagram dsl="range auto&#10;axes xy&#10;f(x) = e^{-x}\\sin x on 0..3*pi" theme="auto" responsive />
  </QuestionCardStem>
</QuestionCard>`;

export interface DocsShowcaseProps {
  onSelect: (selection: CatalogSelection) => void;
}

function CodeBlock(props: { label?: string; code: string }) {
  return (
    <div class="overflow-hidden rounded-xl border border-st-separator bg-st-surface">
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

const INSTALL_SNIPPET = `# Install from GitHub or a local checkout
pnpm add github:dongyu-will/studia
# Or local link:
pnpm add file:../studia`;

const VITE_SNIPPET = `import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [solid(), tailwindcss()],
  optimizeDeps: {
    // Keep single @ui-sdk/core instance & TSX source unbundled in dev
    exclude: ["@ui-sdk/core", "studia-ui"],
  },
});`;

const CSS_SNIPPET = `@import "@ui-sdk/core/layer.css";
@import "tailwindcss";
@source "../node_modules/studia-ui/src";

/* Core tokens, interactive surfaces & base component styles */
@import "studia-ui/core.css";

/* Opt-in extension & platform layers */
@import "studia-ui/ui-sdk.css";   /* optional: bare @ui-sdk/solid styling */
@import "studia-ui/mobile.css";   /* optional: mobile glass, loupes, morph menu */
@import "studia-ui/cards.css";    /* optional: studia-ui/cards dashboard & customizer */
@import "studia-ui/study.css";    /* optional: studia-ui/study question & review UI */
@import "studia-ui/icons.css";    /* optional: studia-ui/icons luminous & motion CSS */`;

const PROVIDER_SNIPPET = `import { StudiaProvider, Button } from "studia-ui";
import { MetricCard, ProgressBreakdownCard } from "studia-ui/cards";

export function App() {
  return (
    <StudiaProvider
      platform="auto"
      appearance="system"
      material="solid"
      accent="blue"
      optics
    >
      <ProgressBreakdownCard title="Mastery" value="72%" items={[]} />
      <MetricCard title="Streak" value="14" unit="days" />
      <Button variant="primary">Continue</Button>
    </StudiaProvider>
  );
}`;

export function DocsShowcase(props: DocsShowcaseProps) {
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
      path: "studia-ui/core.css",
      desc: t(
        "Design tokens, light/dark themes, surfaces, sticky header frost, and all 35 core primitive styles.",
        "核心视觉 Token、深浅色主题、表面材质、粘性页头磨砂与 35 个核心原语样式。",
      ),
    },
    {
      path: "studia-ui/cards.css",
      desc: t(
        "Opt-in styles for ProgressBreakdownCard, MetricCard, ActionListCard, QuickSearchCard, CalloutCard, and CardLayoutCustomizer.",
        "数据卡片扩展模块按需样式（首屏 KPI 卡、行动列表、速搜、占位引导与 4 槽位题卡排版器）。",
      ),
    },
    {
      path: "studia-ui/study.css",
      desc: t(
        "Solid reading cards, inline annotations, option list states, and ReviewBar styles.",
        "学习域组件样式（实色高对比阅读卡、内联批注、选项核对与双端复习栏）。",
      ),
    },
    {
      path: "studia-ui/icons.css",
      desc: t(
        "Luminous gradients and pure-CSS semantic micro-motion keyframes for feature icons.",
        "109 个图标的炫彩渐变与纯 CSS 微动效关键帧。",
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
        "Opt-in slot skin for generic @ui-sdk/solid primitives (Checkbox, Accordion, Tabs, Command, DatePicker, etc.).",
        "按需引入的 @ui-sdk/solid 通用槽位皮肤（可直接搭配 Checkbox、Accordion、Tabs、Command 等无头原语使用）。",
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
        "35 polished core primitives (adaptive controls, split pane, optical glass, and rich interactive primitives) + StudiaProvider + subpaths; pair generic @ui-sdk/solid primitives with studia-ui/ui-sdk.css.",
        "35 个精选核心原语（光学双端标杆件、可拖拽分栏、高阶交互原语与扩展底座）及 StudiaProvider；通用无头控件可直接使用 @ui-sdk/solid + studia-ui/ui-sdk.css。",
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
        "5 dashboard card templates, 4-slot CardLayoutCustomizer, plus Bento grid math & BentoWidgetDock.",
        "5 个首屏数据卡片、4 槽位题卡编排器及 Bento 网格编排器与组件库（需配合 studia-ui/cards.css）。",
      ),
    },
    {
      entry: "studia-ui/study",
      categoryId: "study",
      summary: t(
        "Slot-driven QuestionCard, OptionList, ReviewBar, InlineTimerControl, AttemptBarcode, and state helpers.",
        "插槽驱动的题卡、选项列表、复习评分栏、计时器、作答条形码与纯状态工具函数。",
      ),
    },
    {
      entry: "studia-ui/shell",
      categoryId: "app-shell-media",
      exampleId: "shell-primitives",
      summary: t(
        "PageHeader, SurfaceCard, StatusDot, EmptyState, and ErrorBoundaryFallback shell primitives.",
        "页头、内容表面卡、状态点、空状态与错误边界降级壳层原语。",
      ),
    },
    {
      entry: "studia-ui/media",
      categoryId: "app-shell-media",
      exampleId: "media-viewer",
      summary: t(
        "FileDropzone, ImageLightbox (zoom/pan/keyboard), ImageThumbnailStrip, and DocumentImageList.",
        "拖拽/粘贴上传区、支持缩放平移的全屏灯箱、缩略图条带与文档白底图列表。",
      ),
    },
    {
      entry: "studia-ui/file-dropzone",
      categoryId: "app-shell-media",
      exampleId: "file-dropzone",
      summary: t(
        "Standalone FileDropzone & FileDropzoneTrigger subpath for drag-and-drop and clipboard paste uploads.",
        "拖拽与剪贴板粘贴上传区独立子入口（FileDropzone / FileDropzoneTrigger）。",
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
        "MobileGlass, MobileList, MobileSubpage, MobileSearchPill, MobileTriggerMenu, and FilterChipBar.",
        "移动端液态玻璃、分组列表、滑入子页、搜索胶囊、变形菜单与筛选条。",
      ),
    },
    {
      entry: "studia-ui/icons",
      categoryId: "icons",
      summary: t(
        "109 zero-dependency 24×24 SVG icons with duotone, luminous, and CSS micro-motion modes.",
        "109 枚零依赖 24×24 功能图标，支持双态实色、炫彩线性渐变与微动效。",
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
            v0.1.0 · MIT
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
              "Requires solid-js ^2.0, @solidjs/web ^2.0, matching @ui-sdk/core + @ui-sdk/solid, and Tailwind CSS 4. Keep a single @ui-sdk/core runtime instance.",
              "宿主要求使用 solid-js 2.x、@solidjs/web 2.x、兼容版本 @ui-sdk/core + @ui-sdk/solid（测试基线 0.1.0-beta.25）及 Tailwind CSS 4。",
            )}
          </p>
        </div>

        <div class="pg-stage flex flex-col gap-3 rounded-2xl border border-st-separator p-4 sm:p-5">
          <CodeBlock label="shell" code={INSTALL_SNIPPET} />
          <CodeBlock label="vite.config.ts" code={VITE_SNIPPET} />
        </div>
      </section>

      {/* CSS Layers */}
      <section id="doc-styles" class="flex flex-col gap-4 scroll-mt-18">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground sm:text-[17px]">
            {t("2. Stylesheet layers", "2. 样式分层与按需导入")}
          </h2>
          <p class="mt-1 text-xs leading-relaxed text-st-muted">
            {t(
              "Scan studia-ui/src with Tailwind @source and opt into only the extension stylesheets your app needs.",
              "在主样式文件中通过 @source 扫描源码，并按实际使用的模块引入对应 CSS 层，避免冗余体积。",
            )}
          </p>
        </div>

        <div class="pg-stage flex flex-col gap-4 rounded-2xl border border-st-separator p-4 sm:p-5">
          <CodeBlock label="app.css" code={CSS_SNIPPET} />
          <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <For each={cssLayers()}>
              {(layer) => (
                <div class="rounded-xl border border-st-separator bg-st-surface p-3.5">
                  <div class="font-mono text-xs font-medium text-st-foreground">{layer.path}</div>
                  <p class="mt-1 text-xs leading-relaxed text-st-muted">{layer.desc}</p>
                </div>
              )}
            </For>
          </div>
        </div>
      </section>

      {/* Provider & Scope */}
      <section id="doc-provider" class="flex flex-col gap-4 scroll-mt-18">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground sm:text-[17px]">
            {t("3. Platform & scoped theming", "3. 双端适配与主题作用域")}
          </h2>
          <p class="mt-1 text-xs leading-relaxed text-st-muted">
            {t(
              "Wrap your app (or nested regions) in <StudiaProvider>. Portaled Dialogs, Sheets, Popovers, and Menus inherit data-platform, data-theme, data-material, data-accent, and data-optics automatically.",
              "使用 <StudiaProvider> 管理作用域（支持局部嵌套覆盖）。Dialog、Sheet、Popover、Menu 等弹层 Portal 会自动继承作用域属性。",
            )}
          </p>
        </div>

        <div class="pg-stage flex flex-col gap-3 rounded-2xl border border-st-separator p-4 sm:p-5">
          <CodeBlock label="App.tsx" code={PROVIDER_SNIPPET} />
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
                  <div class="font-mono text-xs font-semibold text-st-foreground">{item.entry}</div>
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
                    "Studia keeps QuestionCard diagram-agnostic; pair it with Figra's <figra-diagram> Web Component for interactive 2D/3D math & STEM figures.",
                    "Studia 的题卡保持渲染器无关；需要 2D/3D 数学与科学配图时，可直接把 Figra 的 <figra-diagram> 传入 QuestionCard 插槽。",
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
            <CodeBlock label="QuestionCard + Figra" code={FIGRA_SNIPPET} />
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
