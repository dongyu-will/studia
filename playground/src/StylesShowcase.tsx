import { createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import {
  AppToastHost,
  Button,
  createToaster,
  createToastFeedback,
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  ExpandableSearch,
  Input,
  InputClear,
  InputGroup,
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  Switch,
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "studia-ui";
import { AiIcon, BellIcon, HomeIcon, KnowledgeIcon, SearchIcon, StarIcon } from "studia-ui/icons";
import "studia-ui/mobile.css";
import "studia-ui/study.css";
import "./StylesShowcase.css";
import { t } from "./language";

export function ExpandableSearchExample() {
  const [expanded, setExpanded] = createSignal(false);
  const [value, setValue] = createSignal("");

  return (
    <div class="flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2 rounded-xl border border-st-separator bg-st-background px-3 py-2">
        <span class="text-xs text-st-muted">
          {expanded() || value().trim().length > 0
            ? t("Press Escape or clear to collapse", "按 Esc 或清空内容自动收起")
            : t("Compact search trigger", "紧凑图标触发，展开即输入")}
        </span>
        <ExpandableSearch
          size="sm"
          value={value()}
          onValueChange={setValue}
          open={expanded()}
          onOpenChange={setExpanded}
          placeholder={t("Filter...", "筛选...")}
          ariaLabel={t("Quick filter", "快速筛选")}
          clearAriaLabel={t("Clear search", "清空搜索")}
          tooltipLabel={t("Search", "搜索")}
          shortcut="/"
        />
      </div>
      <div class="text-xs text-st-muted">
        {value()
          ? `${t("Query", "当前关键词")}: ${value()}`
          : t(
              "Shares identical border, surface, and focus ring with standard inputs.",
              "展开后与标准输入框、搜索框共用同一套边框、底色与聚焦反馈。",
            )}
      </div>
    </div>
  );
}

export function ComposerExample() {
  const [text, setText] = createSignal("");

  return (
    <div class="st-composer rounded-xl px-3 py-2.5">
      <textarea
        data-slot="textarea"
        rows={2}
        aria-label={t("Composer input", "输入框")}
        placeholder={t("Unified input composer...", "统一边框输入容器，输入与按钮一体化...")}
        value={text()}
        onInput={(e) => setText(e.currentTarget.value)}
        class="min-h-12 w-full bg-transparent text-xs text-st-foreground outline-none placeholder:text-st-subtle-foreground"
      />
      <div class="mt-2 flex items-center justify-between gap-2">
        <span class="text-xs text-st-muted">
          {t("Inner slot borders stay clean", "内部插槽自动去框")}
        </span>
        <Button size="xs" variant="primary" onClick={() => setText("")}>
          {t("Clear", "清空")}
        </Button>
      </div>
    </div>
  );
}

export function CardsNavExample() {
  const [activeNav, setActiveNav] = createSignal<"home" | "knowledge" | "saved">("home");

  return (
    <div class="st-surface st-surface-interactive flex flex-col gap-3 p-3.5">
      <div class="flex items-center gap-2.5">
        <span
          class="st-app-icon inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-st-on-accent"
          aria-hidden="true"
        >
          <AiIcon size={18} />
        </span>
        <div class="min-w-0">
          <div class="text-sm font-semibold text-st-foreground">
            {t("Interactive surface", "交互卡片表面")}
          </div>
          <div class="text-xs text-st-muted">
            {t("Hover elevation & press feedback", "悬停抬升与按压微缩反馈")}
          </div>
        </div>
      </div>
      <nav class="flex flex-col gap-1" aria-label={t("Sample navigation", "示例导航")}>
        <button
          type="button"
          class="st-plain-button st-nav-item flex items-center gap-2 px-2.5 py-1.5 text-xs"
          data-active={activeNav() === "home" ? "true" : "false"}
          onClick={() => setActiveNav("home")}
        >
          <HomeIcon size={15} active={activeNav() === "home"} />
          <span>{t("Home", "主页")}</span>
        </button>
        <button
          type="button"
          class="st-plain-button st-nav-item flex items-center gap-2 px-2.5 py-1.5 text-xs"
          data-active={activeNav() === "knowledge" ? "true" : "false"}
          onClick={() => setActiveNav("knowledge")}
        >
          <KnowledgeIcon size={15} active={activeNav() === "knowledge"} />
          <span>{t("Knowledge", "知识点")}</span>
        </button>
        <button
          type="button"
          class="st-plain-button st-nav-item flex items-center gap-2 px-2.5 py-1.5 text-xs"
          data-active={activeNav() === "saved" ? "true" : "false"}
          onClick={() => setActiveNav("saved")}
        >
          <StarIcon size={15} active={activeNav() === "saved"} />
          <span>{t("Favorites", "收藏夹")}</span>
        </button>
      </nav>
    </div>
  );
}

export function HeaderFrostExample() {
  const [scrolled, setScrolled] = createSignal(false);

  return (
    <div class="relative flex flex-col overflow-hidden rounded-[var(--st-panel-radius)] border border-st-separator bg-st-background">
      <div
        data-scrolled={scrolled() ? "true" : "false"}
        class="relative h-44 overflow-y-auto st-scrollbar-thin"
        onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}
      >
        <div
          aria-hidden="true"
          class="st-header-frost pointer-events-none sticky top-0 z-10 h-10 w-full"
        />
        <div class="-mt-10 flex items-center justify-between gap-2 px-3 py-2">
          <span class="relative z-20 text-xs font-semibold text-st-foreground">
            {t("Scroll for frosted header", "向下滚动体验页头磨砂")}
          </span>
          <span class="relative z-20 text-xs text-st-muted">
            {scrolled() ? t("Frosted", "已激活") : t("Top", "顶部")}
          </span>
        </div>
        <div class="flex flex-col gap-1.5 px-3 pb-3">
          <For each={[1, 2, 3, 4, 5, 6, 7]}>
            {(row) => (
              <div class="rounded-lg bg-st-surface px-2.5 py-1.5 text-xs text-st-muted">
                {t(`Reading item ${row}`, `阅读条目 ${row}`)}
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}

export function CanvasPaperExample() {
  const [paperMode, setPaperMode] = createSignal<"dot" | "grid">("dot");

  return (
    <div
      class={[
        "flex flex-col justify-between gap-4 rounded-xl border border-st-separator bg-st-surface p-3.5",
        paperMode() === "dot" ? "st-paper-dot" : "st-paper-grid",
      ]}
    >
      <div class="st-floating flex items-center justify-between gap-2 rounded-xl px-3 py-1.5">
        <span class="text-xs font-medium text-st-foreground">
          {paperMode() === "dot" ? t("Dot paper", "点阵底纹") : t("Grid paper", "方格底纹")}
        </span>
        <div class="flex gap-1">
          <Button
            size="xs"
            variant={paperMode() === "dot" ? "primary" : "secondary"}
            onClick={() => setPaperMode("dot")}
          >
            {t("Dots", "点阵")}
          </Button>
          <Button
            size="xs"
            variant={paperMode() === "grid" ? "primary" : "secondary"}
            onClick={() => setPaperMode("grid")}
          >
            {t("Grid", "方格")}
          </Button>
        </div>
      </div>
      <div class="text-xs text-st-muted">
        {t(
          "Theme-aware dot & grid canvas patterns paired with a frosted floating bar.",
          "自适应浅/深主题的点阵与方格草稿纸底纹，搭配悬浮磨砂工具条。",
        )}
      </div>
    </div>
  );
}

export function ToastsExample() {
  const demoToaster = createToaster({ duration: 3200 });
  const hudToaster = createToaster();
  const demoFeedback = createMemo(() =>
    createToastFeedback({ toaster: hudToaster, undoLabel: t("Undo", "撤销") }),
  );
  onCleanup(() => {
    demoToaster.dismiss();
    hudToaster.dismiss();
  });

  return (
    <div class="flex flex-col gap-3">
      <ToastRegion
        toaster={demoToaster}
        maxVisible={2}
        side="top"
        align="center"
        aria-label={t("Preview notifications", "预览通知")}
        class="st-toast-region-floating"
      >
        {(data) => (
          <Show
            when={data.data === "inverted"}
            fallback={
              <Toast>
                <span class="st-toast-icon" aria-hidden="true">
                  <BellIcon size={16} />
                </span>
                <div class="st-toast-body">
                  <ToastTitle />
                  <ToastDescription />
                </div>
                <Show when={data.dismissible !== false}>
                  <ToastClose icon aria-label={t("Dismiss", "关闭")} />
                </Show>
              </Toast>
            }
          >
            <Toast variant="inverted">
              <span
                class="st-toast-inverted-icon flex items-center justify-center"
                aria-hidden="true"
              >
                <BellIcon size={18} />
              </span>
              <div class="st-toast-inverted-copy">
                <ToastTitle />
                <ToastDescription />
              </div>
              <Show when={data.dismissible !== false}>
                <ToastClose icon aria-label={t("Dismiss", "关闭")} />
              </Show>
            </Toast>
          </Show>
        )}
      </ToastRegion>

      <AppToastHost
        progress="action"
        toaster={hudToaster}
        ariaLabel={t("HUD notifications", "悬浮通知")}
      />

      <div class="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            demoToaster.info(t("Synced study queue", "学习队列已同步"), {
              description: t("Standard surface toast", "跟随主题表面色的默认提示条"),
            })
          }
        >
          {t("Default toast", "默认表面 Toast")}
        </Button>
        <Button
          size="sm"
          variant="tinted"
          onClick={() => demoToaster.success(t("Saved review progress", "已保存复习进度"))}
        >
          {t("Success toast", "成功提示")}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            demoToaster.info(t("Synced study queue", "学习队列已同步"), {
              description: t("High-contrast inverted HUD toast", "高对比倒色悬浮提示条"),
              data: "inverted",
            })
          }
        >
          {t("Inverted toast", "倒色 Toast")}
        </Button>
        <Button
          size="sm"
          variant="tinted"
          onClick={() => {
            const feedback = demoFeedback();
            feedback.notifyUndo(t("Removed sample card", "已移出示例卡片"), () =>
              feedback.notify(t("Restored sample card", "已恢复示例卡片"), {
                type: "info",
              }),
            );
          }}
        >
          {t("Undo toast", "撤销 Toast")}
        </Button>
      </div>
    </div>
  );
}

export function AnchoredDialogExample() {
  return (
    <div class="flex flex-col items-start gap-2.5">
      <Dialog>
        <DialogTrigger
          render={(triggerProps) => (
            <Button {...triggerProps} size="sm" variant="primary">
              {t("Open anchored dialog", "打开顶部锚定弹窗")}
            </Button>
          )}
        />
        <DialogBackdrop />
        <DialogContent anchored class="flex flex-col gap-3">
          <div class="st-dialog-header">
            <div class="flex flex-col gap-1">
              <DialogTitle>{t("Anchored scrollable dialog", "顶部锚定滚动弹窗")}</DialogTitle>
              <DialogDescription>
                {t(
                  "Keeps controls pinned while the body scrolls cleanly inside the viewport.",
                  "内容区独立滚动并预留焦点环内边距，短窗口下控件仍保持稳定。",
                )}
              </DialogDescription>
            </div>
            <DialogClose icon aria-label={t("Close", "关闭")} />
          </div>
          <div class="st-dialog-scroll st-scrollbar-thin flex max-h-44 flex-col gap-2 py-1">
            <For each={[1, 2, 3, 4, 5, 6]}>
              {(idx) => (
                <div class="rounded-lg bg-st-surface-subtle px-3 py-2 text-xs text-st-foreground">
                  {t(`Scrollable section ${idx}`, `可滚动内容分段 ${idx}`)}
                </div>
              )}
            </For>
          </div>
          <div class="st-dialog-footer">
            <DialogClose class="st-button" data-variant="primary" data-size="sm">
              {t("Done", "完成")}
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
      <p class="text-xs text-st-muted">
        {t(
          "Top-anchored on desktop so height changes never jump the header.",
          "桌面端顶部锚定，内容高度变化时标题与关闭按钮位置固定。",
        )}
      </p>
    </div>
  );
}

export function MorphMenuExample() {
  const [sortOrder, setSortOrder] = createSignal("recent");

  return (
    <div class="flex flex-col items-start gap-2.5">
      <Menu>
        <MenuTrigger
          class="st-mobile-glass st-mobile-glass-interactive inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-st-foreground"
          aria-label={t("Open morphing menu", "打开变形菜单")}
        >
          <span>{t("Trigger morph menu", "触发器变形菜单")}</span>
        </MenuTrigger>
        <MenuContent side="bottom" align="start" class="st-mobile-glass-menu st-trigger-menu">
          <MenuRadioGroup
            value={sortOrder()}
            onValueChange={(next) => {
              if (next) setSortOrder(next);
            }}
          >
            <MenuRadioItem value="recent">{t("Recent first", "最近更新")}</MenuRadioItem>
            <MenuRadioItem value="due">{t("Due soon", "即将到期")}</MenuRadioItem>
            <MenuRadioItem value="difficulty">{t("By difficulty", "按难度排序")}</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
      <p class="text-xs text-st-muted">
        {t(
          "Morphs cleanly from trigger dimensions via CSS @property.",
          "基于 CSS @property 从触发器尺寸平滑展开为圆角菜单。",
        )}
      </p>
    </div>
  );
}

export function MobileGlassSearchExample() {
  const [mobileQuery, setMobileQuery] = createSignal("");

  return (
    <div class="flex items-center rounded-xl bg-st-accent-bg p-3">
      <InputGroup class="st-mobile-glass st-mobile-search-pill flex h-11 w-full items-center gap-2 rounded-full px-3.5">
        <SearchIcon variant="duotone" class="st-mobile-glass-icon" />
        <Input
          type="search"
          aria-label={t("Mobile glass search", "移动玻璃搜索栏")}
          placeholder={t("Mobile liquid glass search...", "移动端液态玻璃搜索框...")}
          value={mobileQuery()}
          onValueChange={(next) => setMobileQuery(next)}
          class="min-w-0 flex-1 bg-transparent px-0 text-sm"
        />
        <InputClear aria-label={t("Clear search", "清空搜索")} />
      </InputGroup>
    </div>
  );
}

export function AnnotationsExample() {
  const [activeNote, setActiveNote] = createSignal<"cond" | "pitfall" | "strategy">("cond");

  return (
    <div class="rounded-xl border border-st-separator bg-st-surface p-3.5 text-sm leading-relaxed text-st-foreground">
      <span>{t("Given ", "设函数 ")}</span>
      <button
        type="button"
        class="st-plain-button st-annotation-mark st-annotation-mark--info"
        data-tone="info"
        data-active={activeNote() === "cond" ? "true" : "false"}
        onClick={() => setActiveNote("cond")}
      >
        <span>{t("f(x) is continuous on [0, 1]", "f(x) 在 [0, 1] 上连续")}</span>
        <sup class="st-annotation-badge">1</sup>
      </button>
      <span>{t(" and ", "，且 ")}</span>
      <button
        type="button"
        class="st-plain-button st-annotation-mark st-annotation-mark--warning"
        data-tone="warning"
        data-active={activeNote() === "pitfall" ? "true" : "false"}
        onClick={() => setActiveNote("pitfall")}
      >
        <span>{t("check boundary endpoints", "注意端点不可导情形")}</span>
        <sup class="st-annotation-badge">2</sup>
      </button>
      <span>{t(", apply ", "，可构造辅助函数使用 ")}</span>
      <button
        type="button"
        class="st-plain-button st-annotation-mark st-annotation-mark--success"
        data-tone="success"
        data-active={activeNote() === "strategy" ? "true" : "false"}
        onClick={() => setActiveNote("strategy")}
      >
        <span>{t("Rolle's theorem", "罗尔中值定理")}</span>
        <sup class="st-annotation-badge">3</sup>
      </button>
      <span>.</span>
    </div>
  );
}

export function MasteryPillsExample() {
  const [mastery, setMastery] = createSignal<"unfamiliar" | "fuzzy" | "mastered">("fuzzy");
  const [showSuggested, setShowSuggested] = createSignal(true);

  return (
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-3">
        <span class="text-xs text-st-muted">
          {t("Compact mastery selector", "紧凑掌握度圆点胶囊")}
        </span>
        <Switch checked={showSuggested()} onCheckedChange={setShowSuggested}>
          <span class="text-xs text-st-muted">{t("Suggested ring", "推荐态提示")}</span>
        </Switch>
      </div>
      <div
        class="inline-flex items-center gap-1 rounded-lg bg-st-surface-subtle p-1"
        role="group"
        aria-label={t("Mastery level", "掌握程度")}
      >
        <button
          type="button"
          class="st-mastery-pill"
          data-tone="danger"
          data-active-tone={mastery() === "unfamiliar" ? "danger" : undefined}
          aria-pressed={mastery() === "unfamiliar" ? "true" : "false"}
          onClick={() => setMastery("unfamiliar")}
        >
          <span class="st-mastery-pill-dot" aria-hidden="true" />
          <span>{t("Again", "生疏")}</span>
        </button>
        <button
          type="button"
          class="st-mastery-pill"
          data-tone="warning"
          data-active-tone={mastery() === "fuzzy" ? "warning" : undefined}
          aria-pressed={mastery() === "fuzzy" ? "true" : "false"}
          onClick={() => setMastery("fuzzy")}
        >
          <span class="st-mastery-pill-dot" aria-hidden="true" />
          <span>{t("Fuzzy", "模糊")}</span>
        </button>
        <button
          type="button"
          class="st-mastery-pill"
          data-tone="success"
          data-active-tone={mastery() === "mastered" ? "success" : undefined}
          data-suggested={showSuggested() && mastery() !== "mastered" ? "true" : undefined}
          aria-pressed={mastery() === "mastered" ? "true" : "false"}
          onClick={() => setMastery("mastered")}
        >
          <span class="st-mastery-pill-dot" aria-hidden="true" />
          <span>{t("Mastered", "掌握")}</span>
        </button>
      </div>
    </div>
  );
}
