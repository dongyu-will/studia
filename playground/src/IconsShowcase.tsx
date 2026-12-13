import { createSignal, For, onCleanup } from "solid-js";
import {
  Button,
  liquidGlass,
  SegmentedControl,
  SegmentedControlItem,
  StudiaProvider,
  Switch,
  useStudia,
} from "studia-ui";
import {
  AiIcon,
  BellIcon,
  CalculusIcon,
  CopyIcon,
  HomeIcon,
  ProbabilityIcon,
  ReviewIcon,
  ScratchpadIcon,
  SnapScanIcon,
  StarIcon,
  STUDIA_ICONS,
  StudiaIcon,
  type StudiaIconCategory,
  type StudiaIconName,
  type StudiaIconTone,
  type StudiaIconVariant,
} from "studia-ui/icons";
import { t } from "./language";

const TONE_COLOR: Record<StudiaIconTone, string> = {
  accent: "var(--st-accent-text)",
  orange: "var(--st-system-orange)",
  red: "var(--st-system-red)",
  green: "var(--st-system-green)",
  indigo: "var(--st-system-indigo)",
  teal: "var(--st-system-teal)",
};

const GROUPS: ReadonlyArray<{
  category: StudiaIconCategory;
  title: () => string;
}> = [
  { category: "core", title: () => t("Core & Knowledge", "核心壳层与知识") },
  { category: "navigation", title: () => t("Navigation & Organization", "题库、复习与筛选") },
  { category: "practice", title: () => t("Practice & Capture", "刷题、笔记与采集") },
  { category: "study", title: () => t("Math Syllabus & Signals", "考纲学科与学习信号") },
];

export function IconsWallExample() {
  const [variant, setVariant] = createSignal<StudiaIconVariant>("hybrid");
  const [iconSize, setIconSize] = createSignal<string>("24");
  const [activeSet, setActiveSet] = createSignal<ReadonlySet<StudiaIconName>>(
    new Set<StudiaIconName>(["home", "ai"]),
  );

  const toggleIcon = (name: StudiaIconName) => {
    setActiveSet((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const allActive = () => activeSet().size === STUDIA_ICONS.length;

  const toggleAll = () => {
    if (allActive()) {
      setActiveSet(new Set<StudiaIconName>());
    } else {
      setActiveSet(new Set<StudiaIconName>(STUDIA_ICONS.map((icon) => icon.name)));
    }
  };

  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-st-separator pb-3">
        <div class="flex flex-wrap items-center gap-2">
          <SegmentedControl<StudiaIconVariant>
            aria-label={t("Icon mode", "图标模式")}
            value={variant()}
            onValueChange={(next) => {
              if (next) setVariant(next);
            }}
          >
            <SegmentedControlItem value="hybrid">{t("Hybrid", "智能双态")}</SegmentedControlItem>
            <SegmentedControlItem value="duotone">{t("Duotone", "双层线框")}</SegmentedControlItem>
            <SegmentedControlItem value="luminous">
              {t("Luminous", "弥散叠色")}
            </SegmentedControlItem>
          </SegmentedControl>

          <SegmentedControl
            aria-label={t("Icon size", "图标尺寸")}
            value={iconSize()}
            onValueChange={(next) => {
              if (next) setIconSize(next);
            }}
          >
            <SegmentedControlItem value="16">16px</SegmentedControlItem>
            <SegmentedControlItem value="20">20px</SegmentedControlItem>
            <SegmentedControlItem value="24">24px</SegmentedControlItem>
            <SegmentedControlItem value="28">28px</SegmentedControlItem>
          </SegmentedControl>
        </div>

        <Button size="sm" variant="secondary" onClick={toggleAll}>
          {allActive() ? t("Reset all", "全部重置") : t("Activate all", "全部激活")}
        </Button>
      </div>

      <div class="flex flex-col gap-4">
        <For each={GROUPS}>
          {(group) => {
            const items = () => STUDIA_ICONS.filter((item) => item.category === group.category);
            return (
              <div class="flex flex-col gap-2">
                <span class="text-xs font-medium text-st-muted">{group.title()}</span>
                <div class="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  <For each={items()}>
                    {(item) => {
                      const isActive = () => activeSet().has(item.name);
                      return (
                        <button
                          type="button"
                          aria-pressed={isActive() ? "true" : "false"}
                          onClick={() => toggleIcon(item.name)}
                          style={{
                            color:
                              variant() === "duotone" && isActive()
                                ? TONE_COLOR[item.tone]
                                : undefined,
                          }}
                          class={[
                            "st-focus-ring flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[var(--st-field-radius)] border px-2 py-2.5 text-center transition-colors active:scale-[0.98]",
                            isActive()
                              ? "border-st-border bg-st-surface-subtle"
                              : "border-transparent bg-st-surface-subtle/50 text-st-foreground hover:bg-st-surface-subtle",
                          ]}
                        >
                          <StudiaIcon
                            name={item.name}
                            active={isActive()}
                            variant={variant()}
                            size={Number(iconSize())}
                          />
                          <span class="max-w-full truncate text-[11px] leading-tight text-st-muted">
                            {item.name}
                          </span>
                        </button>
                      );
                    }}
                  </For>
                </div>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
}

type AiStageMode = "idle" | "active" | "loading";

function FloatingNavSim() {
  const studia = useStudia();
  const [tab, setTab] = createSignal<"home" | "review" | "ai">("home");
  const [aiThinking, setAiThinking] = createSignal(false);

  const pillRef = liquidGlass({
    radius: 9999,
    bezelWidth: 16,
    strength: 1.05,
    blur: 1.6,
    dispersion: 0.08,
  });

  const orbRef = liquidGlass({
    radius: 34,
    bezelWidth: 18,
    strength: 1.1,
    blur: 1.6,
    dispersion: 0.09,
  });

  return (
    <div class="relative flex flex-col items-center justify-between gap-4 overflow-hidden rounded-[var(--st-field-radius)] bg-st-accent-bg p-4">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute -bottom-14 left-1/4 size-32 rounded-full bg-st-accent opacity-25"
      />
      <div class="flex w-full items-center justify-between gap-2 text-xs">
        <span class="font-medium text-st-foreground">
          {t("2+1 Floating Bar Feel", "2+1 悬浮玻璃底栏手感")}
        </span>
        <Switch checked={aiThinking()} onCheckedChange={setAiThinking}>
          <span class="text-xs">{t("AI Thinking", "AI 思考态")}</span>
        </Switch>
      </div>

      <div class="relative flex items-center gap-2.5 py-1">
        <div
          ref={pillRef}
          class={[
            "flex h-16 items-center gap-1 rounded-full px-1.5",
            studia.material() === "glass"
              ? "st-glass"
              : "bg-st-surface shadow-sm ring-1 ring-st-border",
          ]}
        >
          <button
            type="button"
            onClick={() => setTab("home")}
            class={[
              "st-focus-ring flex h-[52px] min-w-[90px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-xs font-medium transition-colors active:scale-[0.97]",
              tab() === "home"
                ? "bg-st-accent-bg text-st-accent-text"
                : "text-st-muted hover:text-st-foreground",
            ]}
          >
            <HomeIcon active={tab() === "home"} size={22} />
            <span>{t("Home", "首页")}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("review")}
            class={[
              "st-focus-ring flex h-[52px] min-w-[90px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-xs font-medium transition-colors active:scale-[0.97]",
              tab() === "review"
                ? "bg-st-accent-bg text-st-accent-text"
                : "text-st-muted hover:text-st-foreground",
            ]}
          >
            <ReviewIcon active={tab() === "review"} size={22} />
            <span>{t("Review", "复习")}</span>
          </button>
        </div>

        <button
          ref={orbRef}
          type="button"
          aria-label="AI"
          onClick={() => setTab("ai")}
          class={[
            "st-focus-ring flex size-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-xs font-medium transition-transform active:scale-95",
            studia.material() === "glass"
              ? "st-glass"
              : "bg-st-surface shadow-sm ring-1 ring-st-border",
            tab() === "ai" || aiThinking() ? "text-st-accent-text" : "text-st-foreground",
          ]}
        >
          <AiIcon
            active={tab() === "ai"}
            loading={aiThinking()}
            variant={aiThinking() ? "luminous" : undefined}
            size={24}
          />
          <span>AI</span>
        </button>
      </div>
    </div>
  );
}

export function IconsMotionLabExample() {
  const studia = useStudia();
  const [aiMode, setAiMode] = createSignal<AiStageMode>("loading");
  const [copied, setCopied] = createSignal(false);
  const [bellCount, setBellCount] = createSignal(0);
  const [starActive, setStarActive] = createSignal(false);
  const [scanTrigger, setScanTrigger] = createSignal(0);
  const [scratchTrigger, setScratchTrigger] = createSignal(0);
  const [reviewTrigger, setReviewTrigger] = createSignal(0);
  const [reviewLoading, setReviewLoading] = createSignal(false);
  const [calcTrigger, setCalcTrigger] = createSignal(0);
  const [probTrigger, setProbTrigger] = createSignal(0);

  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => {
    if (copyTimer !== undefined) clearTimeout(copyTimer);
  });

  const handleCopy = () => {
    setCopied(true);
    if (copyTimer !== undefined) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      setCopied(false);
      copyTimer = undefined;
    }, 1400);
  };

  const orbGlassRef = liquidGlass({
    radius: 34,
    bezelWidth: 18,
    strength: 1.05,
    blur: 1.6,
    dispersion: 0.08,
  });

  return (
    <div class="flex flex-col gap-4">
      {/* 1. AI Tri-Lens State & Breathing */}
      <div class="flex flex-col gap-3 rounded-[var(--st-field-radius)] bg-st-surface-subtle p-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-col gap-0.5">
            <span class="text-sm font-semibold text-st-foreground">
              {t("AI Tri-Lens · State & Swap", "AI 三重光环 · 激活与轮换加载")}
            </span>
            <span class="text-xs text-st-muted">
              {t(
                "One symbol across button chrome, 68px orb, and thinking state.",
                "同一图腾贯通 16px 工具栏、24px 玻璃球与思考加载态。",
              )}
            </span>
          </div>

          <SegmentedControl<AiStageMode>
            aria-label={t("AI state", "AI 状态")}
            value={aiMode()}
            onValueChange={(next) => {
              if (next) setAiMode(next);
            }}
          >
            <SegmentedControlItem value="idle">{t("Idle", "静息")}</SegmentedControlItem>
            <SegmentedControlItem value="active">{t("Active", "激活")}</SegmentedControlItem>
            <SegmentedControlItem value="loading">{t("Loading", "思考中")}</SegmentedControlItem>
          </SegmentedControl>
        </div>

        <div class="flex flex-wrap items-center gap-4 pt-1">
          <div class="flex items-center gap-3 rounded-[var(--st-control-radius)] bg-st-surface px-3 py-2 text-st-accent-text ring-1 ring-st-border">
            <AiIcon active={aiMode() === "active"} loading={aiMode() === "loading"} size={16} />
            <AiIcon active={aiMode() === "active"} loading={aiMode() === "loading"} size={20} />
            <AiIcon active={aiMode() === "active"} loading={aiMode() === "loading"} size={24} />
          </div>

          <button
            ref={orbGlassRef}
            type="button"
            onClick={() =>
              setAiMode((m) => (m === "idle" ? "active" : m === "active" ? "loading" : "idle"))
            }
            class={[
              "st-focus-ring flex size-[64px] cursor-pointer items-center justify-center rounded-full text-st-accent-text transition-transform active:scale-95",
              studia.material() === "glass"
                ? "st-glass"
                : "bg-st-surface shadow-sm ring-1 ring-st-border",
            ]}
            aria-label={t("Cycle AI state", "切换 AI 状态")}
          >
            <AiIcon active={aiMode() === "active"} loading={aiMode() === "loading"} size={28} />
          </button>
        </div>
      </div>

      {/* 2. Tactile Triggers */}
      <div class="flex flex-wrap items-center gap-2">
        <Button
          variant={copied() ? "tinted" : "secondary"}
          leadingIcon={<CopyIcon active={copied()} size={16} />}
          onClick={handleCopy}
        >
          {copied() ? t("Copied", "已复制") : t("Copy formula", "复制公式")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<BellIcon trigger={bellCount()} size={16} class="text-st-system-red" />}
          onClick={() => setBellCount((c) => c + 1)}
        >
          {t("Ring bell", "轻摇铃铛")}
        </Button>

        <Button
          variant={starActive() ? "tinted" : "secondary"}
          leadingIcon={<StarIcon active={starActive()} size={16} class="text-st-system-orange" />}
          onClick={() => setStarActive((v) => !v)}
        >
          {starActive() ? t("Saved", "已收藏") : t("Favorite", "收藏")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<SnapScanIcon trigger={scanTrigger()} size={16} />}
          onClick={() => setScanTrigger((n) => n + 1)}
        >
          {t("Snap scan", "扫描框题")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<ScratchpadIcon trigger={scratchTrigger()} size={16} />}
          onClick={() => setScratchTrigger((n) => n + 1)}
        >
          {t("Scratchpad", "草稿演算")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<ReviewIcon trigger={reviewTrigger()} loading={reviewLoading()} size={16} />}
          onClick={() => setReviewTrigger((n) => n + 1)}
        >
          {t("FSRS Cycle", "复习同步")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <CalculusIcon trigger={calcTrigger()} size={16} class="text-st-system-indigo" />
          }
          onClick={() => setCalcTrigger((n) => n + 1)}
        >
          {t("Calculus", "高数绘制")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <ProbabilityIcon trigger={probTrigger()} size={16} class="text-st-system-teal" />
          }
          onClick={() => setProbTrigger((n) => n + 1)}
        >
          {t("Bell curve", "概率曲线")}
        </Button>

        <Switch checked={reviewLoading()} onCheckedChange={setReviewLoading}>
          <span class="text-xs">{t("Syncing", "复习加载态")}</span>
        </Switch>
      </div>

      {/* 3. 2+1 Mobile Liquid Glass Nav Mock */}
      <StudiaProvider
        transparent
        platform="mobile"
        appearance={studia.theme()}
        accent={studia.accent()}
        material={studia.material()}
      >
        <FloatingNavSim />
      </StudiaProvider>
    </div>
  );
}
