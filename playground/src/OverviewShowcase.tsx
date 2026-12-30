import { createSignal, For } from "solid-js";
import {
  Button,
  CopyButton,
  Input,
  SegmentedControl,
  SegmentedControlItem,
  Switch,
  useStudia,
} from "studia-ui";
import { PgBadge, PgStatusDot } from "./PlaygroundPrimitives";
import { MetricCard, ProgressBreakdownCard } from "studia-ui/cards";
import "studia-ui/cards.css";
import {
  AiIcon,
  CalendarIcon,
  STUDIA_ICON_COUNT,
  StudyHistoryIcon,
  TargetIcon,
} from "studia-ui/icons";
import "studia-ui/icons-motion.css";
import {
  CATALOG_CATEGORIES,
  firstComponentSelection,
  firstExampleOfCategory,
  GITHUB_REPO_URL,
  type CatalogCategory,
  type CatalogSelection,
} from "./CatalogDirectory";
import { ExampleStage } from "./ExampleStage";
import { t } from "./language";
import { githubInstall } from "./quickstart/install";

const FIGRA_REPO_URL = "https://github.com/dongyu-will/figra";
const FIGRA_PLAYGROUND_URL = "https://dongyu-will.github.io/figra/";
const FIGRA_NPM_URL = "https://www.npmjs.com/package/figra";

export interface OverviewShowcaseProps {
  onSelect: (selection: CatalogSelection) => void;
}

function OverviewBentoContent() {
  const studia = useStudia();
  const [mastered, setMastered] = createSignal(64);
  const [fuzzy, setFuzzy] = createSignal(22);
  const unfamiliar = 14;
  const total = () => mastered() + fuzzy() + unfamiliar;
  const overallPercent = () => Math.round((mastered() / total()) * 100);

  const [scope, setScope] = createSignal<"all" | "due" | "mistakes">("due");
  const [quickFilter, setQuickFilter] = createSignal("");
  const [autoReveal, setAutoReveal] = createSignal(true);
  const isMobile = () => studia.platform() === "mobile";

  return (
    <div class={["grid gap-4", isMobile() ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12"]}>
      <div class={[isMobile() ? "" : "lg:col-span-7", "flex min-w-0 flex-col gap-4"]}>
        <ProgressBreakdownCard
          title={t("Overall Mastery", "总题库掌握度")}
          icon={<TargetIcon variant="luminous" size={16} />}
          value={`${overallPercent()}%`}
          subtitle={t(
            `${mastered()} mastered of ${total()}`,
            `${mastered()} / ${total()} 题已掌握`,
          )}
          distributionAriaLabel={t("Mastery breakdown", "掌握度分布")}
          segments={[
            { id: "mastered", label: t("Mastered", "掌握"), value: mastered(), tone: "success" },
            { id: "fuzzy", label: t("Fuzzy", "模糊"), value: fuzzy(), tone: "warning" },
            {
              id: "unfamiliar",
              label: t("Again", "不会"),
              value: unfamiliar,
              tone: "destructive",
            },
          ]}
          items={[
            {
              id: "calc",
              label: t("Calculus", "高等数学"),
              value: mastered(),
              max: 80,
              tone: "accent",
            },
            {
              id: "la",
              label: t("Linear Algebra", "线性代数"),
              value: 26,
              max: 35,
              tone: "success",
            },
          ]}
          footer={
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div class="flex items-center gap-1.5">
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => {
                    setMastered((v) => Math.min(v + 5, 86));
                    setFuzzy((v) => Math.max(0, v - 5));
                  }}
                >
                  {t("+5 Mastered", "+5 掌握")}
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setMastered(64);
                    setFuzzy(22);
                  }}
                >
                  {t("Reset", "重置")}
                </Button>
              </div>
              <span class="text-xs text-st-subtle-foreground tabular-nums">
                {t("Live reactive store", "实时响应式同步")}
              </span>
            </div>
          }
        />

        <div class="st-surface flex flex-col gap-3 rounded-2xl p-4 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <PgStatusDot tone="accent" label={t("Adaptive Controls", "自适应基础控件")} />
            </div>
            <SegmentedControl<"all" | "due" | "mistakes">
              aria-label={t("Queue scope", "刷题范围")}
              value={scope()}
              onValueChange={(next) => {
                if (next) setScope(next);
              }}
            >
              <SegmentedControlItem value="all">{t("All", "全部")}</SegmentedControlItem>
              <SegmentedControlItem value="due">{t("Due", "待复习")}</SegmentedControlItem>
              <SegmentedControlItem value="mistakes">{t("Mistakes", "错题")}</SegmentedControlItem>
            </SegmentedControl>
          </div>

          <Input
            type="search"
            aria-label={t("Quick filter", "快速筛选")}
            placeholder={t("Filter topics or tags…", "输入知识点或题号快速定位…")}
            value={quickFilter()}
            onValueChange={(next) => setQuickFilter(next)}
          />

          <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Switch checked={autoReveal()} onCheckedChange={(v) => setAutoReveal(v)}>
              <span class="text-xs text-st-muted">
                {t("Auto-expand notes after submit", "交卷后自动展开笔记")}
              </span>
            </Switch>
            <Button size="sm" variant="primary" leadingIcon={<AiIcon size={15} />}>
              {t("Start Session", "开始练习")}
            </Button>
          </div>
        </div>
      </div>

      <div class={[isMobile() ? "" : "lg:col-span-5", "flex min-w-0 flex-col gap-4"]}>
        <MetricCard
          size="wide"
          title={t("Target Exam", "距离目标考试")}
          icon={<CalendarIcon variant="luminous" size={16} />}
          value={124}
          unit={t("days", "天")}
          badge={<PgBadge tone="accent">{t("Sprint", "冲刺阶段")}</PgBadge>}
          caption={t("Solid opaque reading & metric surface", "实体高对比数据与阅读表面")}
          details={[
            { label: t("This week", "本周完成"), value: t("48 Qs", "48 题") },
            { label: t("Streak", "连续打卡"), value: t("14 d", "14 天") },
          ]}
        />

        <div class="st-surface flex flex-col gap-3 rounded-2xl p-4 sm:p-5">
          <div class="flex items-center justify-between gap-2">
            <span class="flex items-center gap-2 text-xs font-medium text-st-muted">
              <StudyHistoryIcon variant="duotone" size={16} />
              {t("Active Surface & Platform", "当前渲染域与材质")}
            </span>
            <PgBadge variant="outline" size="sm">
              {studia.platform()} · {studia.material()}
            </PgBadge>
          </div>

          <div
            class={[
              "flex items-center justify-between gap-2 rounded-full border border-st-separator px-3 py-2",
              studia.material() === "glass" ? "st-glass" : "bg-st-surface-subtle/75",
            ]}
          >
            <Button variant="ghost" size="xs">
              {t("Prev", "上一题")}
            </Button>
            <span class="text-xs font-medium text-st-foreground tabular-nums">1 / 12</span>
            <Button variant="primary" size="xs">
              {t("Reveal", "看答案")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OverviewShowcase(props: OverviewShowcaseProps) {
  const openCategory = (cat: CatalogCategory) => {
    props.onSelect(firstExampleOfCategory(cat));
  };

  const openDocs = () => {
    props.onSelect({ kind: "docs" });
  };

  const pillars = () => [
    {
      title: t("One API across desktop & mobile", "一套公开 API 覆盖桌面与移动"),
      desc: t(
        "Popovers, Selects, and Sheets adapt spacing and touch targets automatically via data-platform.",
        "通过 data-platform 自动缩放触控尺寸并切换 Select / Sheet 呈现，无需维护两套组件名。",
      ),
    },
    {
      title: t("Solid reading + opt-in glass", "实色高对比阅读 + 按需液态玻璃"),
      desc: t(
        "Cards and study stems stay opaque solid; glass and SVG optics activate cleanly on floating bars.",
        "题目、表单与数据卡坚持实色高对比，玻璃折射仅作用于浮动导航、操作条与指示器。",
      ),
    },
    {
      title: t("Modular domain extensions", "解耦的领域扩展子入口"),
      desc: t(
        "Adopt 33 core primitives standalone or add studia-ui/cards, studia-ui/study, and zero-dep studia-ui/icons.",
        "33 个精选核心原语之外，可按需使用数据卡、学习组件或零依赖双态图标。",
      ),
    },
    {
      title: t("Fine-grained Solid 2 + WAI-ARIA", "SolidJS 2 细粒度响应与无障碍"),
      desc: t(
        "Built on @ui-sdk/solid primitives with full keyboard navigation, focus restore, and CSS variables.",
        "基于 @ui-sdk/solid 构建，保留完整键盘焦点的同时透传纯正 --st-* 语义 Token。",
      ),
    },
  ];

  return (
    <div class="flex flex-col gap-10">
      {/* Open-Source Landing Hero */}
      <header class="flex flex-col gap-4 border-b border-st-separator pb-8">
        <div class="flex flex-wrap items-center gap-2 text-xs text-st-muted">
          <PgBadge tone="accent" size="sm">
            Open Source · MIT
          </PgBadge>
          <PgBadge variant="outline" size="sm">
            TSX
          </PgBadge>
          <span class="font-mono text-st-subtle-foreground">
            SolidJS 2 · @ui-sdk/solid · Tailwind 4
          </span>
        </div>

        <h1 class="text-2xl font-semibold tracking-[-0.025em] text-st-foreground sm:text-[30px]">
          {t(
            "Adaptive UI & Study Tools for SolidJS 2",
            "面向 SolidJS 2 的开源双端组件与学习工具库",
          )}
        </h1>

        <p class="max-w-2xl text-sm leading-relaxed text-st-muted sm:text-[15px]">
          {t(
            `33 adaptive primitives, dashboard cards, study tools, ${STUDIA_ICON_COUNT} feature icons and progressive SVG glass for SolidJS 2 and Tailwind CSS 4.`,
            `提供 33 个双端交互原语，以及可按需引入的看板数据卡、学习工具、${STUDIA_ICON_COUNT} 枚零依赖功能图标与渐进式 SVG 液态玻璃。`,
          )}
        </p>

        <div class="flex flex-wrap items-center gap-2.5 pt-1">
          <Button variant="primary" size="md" onClick={openDocs}>
            {t("Get Started", "快速上手文档")}
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => props.onSelect(firstComponentSelection())}
          >
            {t("Browse Components", "浏览组件示例")}
          </Button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-st-separator bg-st-surface px-3.5 py-2 text-xs">
          <code class="min-w-0 flex-1 break-words font-mono text-st-foreground">
            {githubInstall}
          </code>
          <CopyButton
            value={githubInstall}
            variant="ghost"
            size="xs"
            label={t("Copy", "复制")}
            copiedLabel={t("Copied", "已复制")}
            copyAriaLabel={t("Copy install command", "复制安装命令")}
          />
        </div>
      </header>

      {/* 4 Core Pillars */}
      <section class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <For each={pillars()}>
          {(pillar) => (
            <div class="st-surface flex flex-col gap-1 rounded-2xl p-4">
              <h2 class="text-sm font-semibold text-st-foreground">{pillar.title}</h2>
              <p class="text-xs leading-relaxed text-st-muted">{pillar.desc}</p>
            </div>
          )}
        </For>
      </section>

      <ExampleStage
        id="overview"
        title={t("Live System Overview", "全局主题与双端实时预览")}
        subtitle={t(
          "Switch light/dark appearance or toggle Desktop / Mobile below to preview system-wide coordination.",
          "切换右上角深浅外观，或就近切换下方「桌面 / 移动」预览整套组件系统的联动表现。",
        )}
        platform="both"
      >
        <OverviewBentoContent />
      </ExampleStage>

      <section class="flex flex-col gap-4">
        <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground sm:text-[17px]">
          {t("Browse by module", "按模块浏览")}
        </h2>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <For each={CATALOG_CATEGORIES}>
            {(category) => (
              <button
                type="button"
                onClick={() => openCategory(category)}
                class="st-surface st-focus-ring group flex flex-col items-start gap-1.5 rounded-2xl p-4 text-left transition-colors hover:border-st-focus"
              >
                <div class="flex w-full items-center justify-between gap-2">
                  <span class="text-sm font-semibold text-st-foreground group-hover:text-st-accent-text">
                    {category.label()}
                  </span>
                  <span class="rounded-full bg-st-surface-subtle px-2 py-0.5 text-[11px] font-medium text-st-subtle-foreground tabular-nums">
                    {t(`${category.examples.length} examples`, `${category.examples.length} 组`)}
                  </span>
                </div>
                <p class="text-xs leading-relaxed text-st-muted">{category.description()}</p>
                <span class="mt-1 font-mono text-[11px] text-st-subtle-foreground">
                  {category.importPath}
                </span>
              </button>
            )}
          </For>
        </div>
      </section>

      {/* Companion Project: Figra */}
      <section class="st-surface flex flex-col gap-4 rounded-2xl p-5 sm:p-6">
        <div class="flex flex-wrap items-center gap-2 text-xs text-st-muted">
          <PgBadge tone="accent" size="sm">
            {t("Companion Project", "配套开源项目")}
          </PgBadge>
          <PgBadge variant="outline" size="sm">
            MIT / Apache-2.0
          </PgBadge>
          <span class="font-mono text-st-subtle-foreground">Rust / WASM · AI-native · 2D / 3D</span>
        </div>

        <div class="flex flex-col gap-1.5">
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground sm:text-[18px]">
            {t("Figra — Mermaid for Math & STEM", "Figra — 面向数学与科学的声明式绘图引擎")}
          </h2>
          <p class="max-w-2xl text-xs leading-relaxed text-st-muted sm:text-[13px]">
            {t(
              "An open-source, AI-native diagram language and Rust/WASM engine that turns declarative text into interactive, verifiable 2D and 3D scientific diagrams — embedding cleanly into Studia card and content slots via <figra-diagram> with zero backend.",
              "开源、AI 原生的声明式数学与科学绘图引擎（Rust / WASM）。用几行文本生成可交互、可校验的 2D/3D 图形，可通过框架无关的 <figra-diagram> Web Component 零后端嵌入 Studia 卡片与内容插槽。",
            )}
          </p>
        </div>

        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div class="rounded-xl border border-st-separator bg-st-background/60 p-3">
            <div class="text-xs font-semibold text-st-foreground">
              {t("Declarative DSL & AI QA", "声明式 DSL 与 8 项校验")}
            </div>
            <p class="mt-1 text-xs leading-relaxed text-st-muted">
              {t(
                "Compact math syntax with automatic viewport/camera framing, KaTeX labels, and self-correction diagnostics.",
                "自动推断坐标范围与相机视角，自动避让 KaTeX 标注，并提供编译诊断与自纠提示。",
              )}
            </p>
          </div>
          <div class="rounded-xl border border-st-separator bg-st-background/60 p-3">
            <div class="text-xs font-semibold text-st-foreground">
              {t("Interactive 2D / 3D", "交互式 2D / 3D 与分步教学")}
            </div>
            <p class="mt-1 text-xs leading-relaxed text-st-muted">
              {t(
                "2D pan/zoom, 3D surface orbit, parameter sliders, draggable points, and step-by-step playback.",
                "支持 2D 平移缩放、3D 曲面旋转、参数滑块、拖拽控制点与渐进式分步演示。",
              )}
            </p>
          </div>
          <div class="rounded-xl border border-st-separator bg-st-background/60 p-3">
            <div class="text-xs font-semibold text-st-foreground">
              {t("Drop-in Ecosystem", "全栈工具链与零耦合集成")}
            </div>
            <p class="mt-1 text-xs leading-relaxed text-st-muted">
              {t(
                "Ships <figra-diagram>, figra/markdown, figra-cli, figra-mcp, and an Obsidian plugin (~483 KiB WASM).",
                "提供 <figra-diagram>、Markdown 插件、CLI/MCP 二进制及 Obsidian 插件（~483 KiB WASM）。",
              )}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div class="flex flex-wrap items-center gap-2">
            <a
              href={FIGRA_PLAYGROUND_URL}
              target="_blank"
              rel="noopener noreferrer"
              class="st-button st-focus-ring"
              data-variant="primary"
              data-size="sm"
            >
              {t("Live Playground", "在线体验 Figra")}
            </a>
            <a
              href={FIGRA_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              class="st-button st-focus-ring"
              data-variant="secondary"
              data-size="sm"
            >
              GitHub
            </a>
            <a
              href={FIGRA_NPM_URL}
              target="_blank"
              rel="noopener noreferrer"
              class="st-button st-focus-ring"
              data-variant="ghost"
              data-size="sm"
            >
              npm (figra)
            </a>
          </div>

          <div class="flex items-center gap-2 rounded-lg border border-st-separator bg-st-background px-2.5 py-1 text-xs">
            <code class="font-mono text-st-foreground">pnpm add figra</code>
            <CopyButton
              value="pnpm add figra"
              variant="ghost"
              size="xs"
              label={t("Copy", "复制")}
              copiedLabel={t("Copied", "已复制")}
              copyAriaLabel={t("Copy Figra install command", "复制 Figra 安装命令")}
            />
          </div>
        </div>
      </section>

      {/* Open-Source Footer */}
      <footer class="flex flex-wrap items-center justify-between gap-3 border-t border-st-separator pt-6 text-xs text-st-subtle-foreground">
        <span>Studia UI · MIT License · SolidJS 2</span>
        <div class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openDocs}
            class="st-plain-button st-focus-ring inline-flex min-h-6 min-w-6 items-center rounded py-1 text-st-muted hover:text-st-foreground"
          >
            {t("Docs", "文档")}
          </button>
          <a
            href={FIGRA_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-6 min-w-6 items-center py-1 text-st-muted hover:text-st-foreground"
          >
            Figra
          </a>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-6 min-w-6 items-center py-1 text-st-muted hover:text-st-foreground"
          >
            GitHub
          </a>
          <a
            href={`${GITHUB_REPO_URL}/blob/main/DESIGN.md`}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-6 min-w-6 items-center py-1 text-st-muted hover:text-st-foreground"
          >
            DESIGN.md
          </a>
          <a
            href={`${GITHUB_REPO_URL}/issues`}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-6 min-w-6 items-center py-1 text-st-muted hover:text-st-foreground"
          >
            Issues
          </a>
        </div>
      </footer>
    </div>
  );
}
