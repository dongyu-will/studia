import { createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import { Avatar, AvatarFallback, Button, ConfirmDialogHost, Switch } from "studia-ui";
import { createConfirmController } from "studia-ui/dialog/confirm";
import {
  AppBootScreen,
  createScopedSelection,
  createSidebarState,
  EmptyState,
  FeedbackDialog,
  OverlayBoundary,
  PageHeader,
  ProfileEditDialog,
  SelectableListHeader,
  SettingChoiceMenu,
  SettingsDialogShell,
  ShortcutsDialog,
  SidebarNavAction,
  SidebarNavItem,
  SidebarShell,
  StatusDot,
  SurfaceCard,
  ViewTab,
  ViewTabs,
} from "studia-ui/shell";
import {
  FileDropzone,
  ImageLightbox,
  ImageThumbnailStrip,
  ImageUploadPickerButton,
  ImageUploadTrigger,
  type FileDropzoneRejectItem,
  type MediaImageItem,
} from "studia-ui/media";
import {
  FilterChipBar,
  MobileDrawerHeader,
  MobileListGroup,
  MobileListRow,
  MobilePushDrawer,
  MobileSearchPill,
  MobileSectionHeader,
  MobileSheet,
  MobileSubpage,
} from "studia-ui/mobile";
import "studia-ui/mobile.css";
import {
  AutoBatchSentinel,
  createAutoBatch,
  VirtualList,
  type VirtualListController,
} from "studia-ui/virtual-list";
import { t } from "./language";

const SAMPLE_CARD_A =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="280" viewBox="0 0 420 280"><rect width="420" height="280" rx="20" fill="rgb(245,247,252)"/><path d="M40 210 Q140 60 240 160 T380 80" fill="none" stroke="rgb(0,122,255)" stroke-width="6" stroke-linecap="round"/><circle cx="240" cy="160" r="8" fill="rgb(255,59,48)"/></svg>`,
  );

const SAMPLE_CARD_B =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="280" viewBox="0 0 420 280"><rect width="420" height="280" rx="20" fill="rgb(242,250,245)"/><rect x="60" y="64" width="120" height="152" rx="12" fill="rgb(52,199,89)" opacity="0.22"/><rect x="220" y="96" width="140" height="120" rx="12" fill="rgb(0,122,255)" opacity="0.22"/></svg>`,
  );

export function ShellPrimitivesExample() {
  const [compactEmpty, setCompactEmpty] = createSignal(false);
  const { collapsed: rail, onCollapsedChange: setRail } = createSidebarState(
    "studia:playground:sidebar",
  );
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  const [shortcutsOpen, setShortcutsOpen] = createSignal(false);
  const [singleKeyEnabled, setSingleKeyEnabled] = createSignal(true);
  const [bootDemoRun, setBootDemoRun] = createSignal(0);
  const [showBootDemo, setShowBootDemo] = createSignal(false);
  const [inlineCrash, setInlineCrash] = createSignal(false);
  const [profileOpen, setProfileOpen] = createSignal(false);
  const [profileName, setProfileName] = createSignal("Lin");
  const [profileBio, setProfileBio] = createSignal("Exploring unified Studia primitives.");
  const [profilePreset, setProfilePreset] = createSignal<"blue" | "emerald" | "amber">("blue");
  const [feedbackOpen, setFeedbackOpen] = createSignal(false);
  const [feedbackTab, setFeedbackTab] = createSignal<"compose" | "history">("compose");
  const [feedbackCategory, setFeedbackCategory] = createSignal("feature");
  const [feedbackDetail, setFeedbackDetail] = createSignal("");
  const [viewTab, setViewTab] = createSignal<"all" | "active" | "done">("all");
  const [choiceMode, setChoiceMode] = createSignal<"balanced" | "compact" | "focus">("balanced");
  const [confirmOutcome, setConfirmOutcome] = createSignal<string>("");
  const demoConfirm = createConfirmController();
  const sampleIds = ["item-1", "item-2", "item-3"];
  const selection = createScopedSelection(() => sampleIds);
  const batch = createAutoBatch(() => 12, { initial: 4, step: 4 });

  function SimulatedOverlayCrash(): null {
    throw new Error(t("Simulated lazy overlay error", "模拟懒加载浮层异常"));
  }

  return (
    <div class="flex flex-col gap-3">
      <div class="overflow-hidden rounded-2xl border border-st-separator bg-st-background">
        <PageHeader
          title={t("Shell Primitives", "页面壳层与状态原语")}
          chapter={t("Workspace", "工作区")}
          subtitle={t("Shared desktop & mobile chrome", "双端共享页头")}
          actions={
            <div class="flex items-center gap-1.5">
              <Button variant="secondary" size="xs" onClick={() => setSettingsOpen(true)}>
                {t("Settings Shell", "设置弹窗壳")}
              </Button>
              <Button variant="secondary" size="xs" onClick={() => setShortcutsOpen(true)}>
                {t("Shortcuts Dialog", "快捷键弹窗")}
              </Button>
              <Button variant="secondary" size="xs" onClick={() => setCompactEmpty((v) => !v)}>
                {compactEmpty()
                  ? t("Default EmptyState", "标准空状态")
                  : t("Compact EmptyState", "紧凑空状态")}
              </Button>
            </div>
          }
        />
      </div>

      <div class="flex min-h-48 overflow-hidden rounded-2xl border border-st-separator bg-st-background">
        <SidebarShell
          collapsed={rail()}
          onCollapsedChange={setRail}
          brand={<span class="text-xs font-semibold">S</span>}
          title="Studia"
          expandLabel={t("Expand sidebar", "展开侧栏")}
          collapseLabel={t("Collapse sidebar", "收起侧栏")}
          navAriaLabel={t("Primary navigation", "主导航")}
          fixed={false}
        >
          <SidebarNavItem
            label={t("Home", "学习首页")}
            rail={rail()}
            active
            icon={<span class="text-xs">H</span>}
            trailingAction={
              <SidebarNavAction
                label={t("Edit home layout", "编辑首页布局")}
                icon={
                  <svg
                    aria-hidden="true"
                    class="size-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                }
                onClick={() => setSettingsOpen(true)}
              />
            }
          />
          <SidebarNavItem
            label={t("Library", "题库中心")}
            rail={rail()}
            icon={<span class="text-xs">L</span>}
            trailing={
              <svg
                aria-hidden="true"
                class="size-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />
              </svg>
            }
          />
          <SidebarNavItem
            label={t("Review", "智能复习")}
            rail={rail()}
            badgeCount={8}
            icon={<span class="text-xs">R</span>}
          />
          <SidebarNavItem
            label={t("Inbox", "待审队列")}
            rail={rail()}
            badgeCount={12}
            badgeVariant="accent"
            icon={<span class="text-xs">I</span>}
          />
        </SidebarShell>
        <div class="flex flex-1 items-center justify-center p-4 text-xs text-st-muted">
          {t("Collapsible rail sidebar shell", "可折叠 Rail 浮动侧栏壳")}
        </div>
      </div>

      <SettingsDialogShell
        open={settingsOpen()}
        onOpenChange={setSettingsOpen}
        title={t("Settings", "设置")}
        navAriaLabel={t("Settings categories", "设置分类")}
        searchPlaceholder={t("Search settings", "搜索设置")}
        searchAriaLabel={t("Search settings", "搜索设置")}
        clearSearchAriaLabel={t("Clear search", "清空搜索")}
        searchResultsTitle={t("Search results", "搜索结果")}
        emptySearchLabel={(query) =>
          t(`No settings match “${query}”`, `未找到与「${query}」相关的设置`)
        }
        clearSearchLabel={t("Clear search", "清空搜索")}
        resultCountLabel={(count) => t(`${count} found`, `共 ${count} 项`)}
        items={[
          {
            id: "general",
            label: t("General", "常规"),
            sections: [
              {
                title: t("Sidebar", "侧栏"),
                rows: [
                  {
                    title: t("Compact layout", "紧凑布局"),
                    description: t("Show only navigation icons.", "仅显示导航图标。"),
                    keywords: ["rail", "折叠"],
                    renderControl: () => (
                      <Switch
                        aria-label={t("Compact sidebar", "紧凑侧栏")}
                        checked={rail()}
                        onCheckedChange={setRail}
                      />
                    ),
                  },
                ],
              },
            ],
          },
          {
            id: "appearance",
            label: t("Appearance", "外观"),
            sections: [
              {
                title: t("Empty state", "空状态"),
                rows: [
                  {
                    title: t("Compact layout", "紧凑布局"),
                    get description() {
                      return compactEmpty()
                        ? t("Compact card enabled.", "已启用紧凑卡片。")
                        : t("Use a smaller empty state card.", "缩小空状态卡片。");
                    },
                    keywords: ["density", "密度"],
                    renderControl: () => (
                      <Switch
                        aria-label={t("Compact empty state", "紧凑空状态")}
                        checked={compactEmpty()}
                        onCheckedChange={setCompactEmpty}
                      />
                    ),
                  },
                ],
              },
            ],
          },
        ]}
      />

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SurfaceCard padded="md" class="flex flex-col gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <StatusDot tone="success" label={t("Sync healthy", "实时同步正常")} />
            <StatusDot tone="accent" label={t("In progress", "进行中")} />
          </div>
          <div class="flex flex-wrap items-center gap-3 text-xs text-st-muted">
            <span class="inline-flex items-center gap-1.5">
              <StatusDot tone="warning" label={t("Warning", "提醒")} dotOnly />
              {t("Warning", "提醒")}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <StatusDot tone="danger" label={t("Error", "异常")} dotOnly />
              {t("Error", "异常")}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <StatusDot tone="neutral" label={t("Neutral", "默认")} dotOnly />
              {t("Neutral", "默认")}
            </span>
          </div>
        </SurfaceCard>

        <EmptyState
          compact={compactEmpty()}
          badge={t("Queue clear", "队列已清空")}
          badgeTone="success"
          title={t("No pending items", "当前暂无待办")}
          description={t("Everything in this queue is resolved.", "该队列内的项目已全部处理完成。")}
          actions={
            <Button variant="tinted" size="xs">
              {t("Refresh", "刷新")}
            </Button>
          }
        />
      </div>

      <ShortcutsDialog
        open={shortcutsOpen()}
        onOpenChange={setShortcutsOpen}
        singleKeyEnabled={singleKeyEnabled()}
        onSingleKeyEnabledChange={setSingleKeyEnabled}
        groups={[
          {
            title: t("Global", "全局"),
            items: [
              { keys: ["mod+k"], label: t("Open command palette", "打开命令面板") },
              { keys: ["mod+,"], label: t("Open settings", "打开设置") },
              { keys: ["?"], label: t("Toggle shortcuts cheatsheet", "打开 / 关闭快捷键速查") },
            ],
          },
          {
            title: t("Navigation", "浏览与操作"),
            items: [
              { keys: ["j", "k"], label: t("Previous / next item", "上 / 下切换条目") },
              { keys: ["space"], label: t("Expand or toggle detail", "展开 / 收起详情") },
              { keys: ["escape"], label: t("Close active dialog", "关闭当前弹窗") },
            ],
          },
        ]}
        labels={{
          title: t("Keyboard shortcuts", "快捷键"),
          singleKeyToggle: t("Single-key shortcuts", "单键快捷键"),
          singleKeyToggleAriaLabel: t("Enable single-key shortcuts", "启用单键快捷键"),
          disabledBadge: t("Off", "已关闭"),
          enabledHint: t(
            "Single-key shortcuts pause automatically while typing in inputs or dialogs.",
            "在输入框或弹窗内编辑时，单键快捷键会自动避让。",
          ),
          disabledHint: t(
            "Single-key shortcuts are off; modifier chords and arrow / Escape keys stay active.",
            "单键快捷键已关闭；组合键与方向键、Esc 仍保持可用。",
          ),
        }}
      />

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SurfaceCard padded="md" class="flex flex-col gap-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-st-foreground">AppBootScreen</span>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => {
                setBootDemoRun((n) => n + 1);
                setShowBootDemo(true);
              }}
            >
              {showBootDemo() ? t("Replay boot", "重新演示") : t("Simulate stall", "演示超时降级")}
            </Button>
          </div>
          <Show
            when={showBootDemo()}
            fallback={
              <div class="rounded-xl bg-st-surface-subtle px-3 py-2 text-xs text-st-muted">
                {t(
                  "Grace (250 ms) → loading indicator → stalled recovery.",
                  "250ms 静默缓冲 → 加载提示 → 超时恢复卡片。",
                )}
              </div>
            }
          >
            <For each={[bootDemoRun()]}>
              {() => (
                <AppBootScreen
                  fullScreen={false}
                  graceMs={180}
                  stallMs={1200}
                  statusLabel={t("Loading workspace…", "正在加载工作区…")}
                  stalledLabel={t("Startup delayed", "启动耗时较长")}
                  stalledDetail={t(
                    "Simulated slow bootstrap. Retry or dismiss.",
                    "模拟启动延迟，可重试或关闭预览。",
                  )}
                  retryLabel={t("Retry", "重试")}
                  reloadLabel={t("Dismiss", "收起预览")}
                  onReload={() => setShowBootDemo(false)}
                  class="min-h-40 rounded-xl border border-st-separator"
                />
              )}
            </For>
          </Show>
        </SurfaceCard>

        <SurfaceCard padded="md" class="flex flex-col gap-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-st-foreground">OverlayBoundary</span>
            <Button
              variant={inlineCrash() ? "secondary" : "tinted"}
              size="xs"
              onClick={() => setInlineCrash((v) => !v)}
            >
              {inlineCrash() ? t("Recover", "恢复正常") : t("Trigger error", "触发异常")}
            </Button>
          </div>
          <OverlayBoundary
            mode="inline"
            label={t("inspector", "检查面板")}
            retryLabel={t("Retry", "重试")}
            closeLabel={t("Dismiss", "关闭")}
            onDismiss={() => setInlineCrash(false)}
          >
            <Show
              when={inlineCrash()}
              fallback={
                <div class="rounded-xl bg-st-surface-subtle px-3 py-2 text-xs text-st-muted">
                  {t("Overlay content loaded normally.", "浮层内容已正常加载。")}
                </div>
              }
            >
              <SimulatedOverlayCrash />
            </Show>
          </OverlayBoundary>
        </SurfaceCard>
      </div>

      <SurfaceCard padded="md" class="flex flex-col gap-3">
        <PageHeader
          variant="hero"
          title={t("Hero PageHeader", "Hero 风格页头")}
          description={t(
            "In-flow heading with optional inline status and action slot.",
            "文档流式大标题页头，配套内联状态点与右侧操作区。",
          )}
          actions={
            <div class="flex flex-wrap items-center gap-2">
              <StatusDot variant="inline" tone="success" label={t("Available", "可联系")} />
              <SettingChoiceMenu
                label={t("Mode", "模式")}
                options={[
                  { id: "balanced", label: t("Balanced", "均衡") },
                  { id: "compact", label: t("Compact", "紧凑") },
                  { id: "focus", label: t("Focus", "专注") },
                ]}
                value={choiceMode()}
                onChange={setChoiceMode}
              />
            </div>
          }
        />

        <ViewTabs
          aria-label={t("Demo view tabs", "示例标签栏")}
          value={viewTab()}
          onValueChange={setViewTab}
        >
          <ViewTab value="all">{t("All", "全部")}</ViewTab>
          <ViewTab value="active">{t("Active", "进行中")}</ViewTab>
          <ViewTab value="done">{t("Done", "已完成")}</ViewTab>
        </ViewTabs>

        <SelectableListHeader
          checked={selection.headerChecked()}
          selectedCount={selection.count()}
          selectAllLabel={t("Select all items", "全选示例条目")}
          onToggleAll={selection.toggleAll}
          onClear={selection.clear}
          formatSelectedCount={(n) => t(`${n} selected`, `已选 ${n} 项`)}
          clearLabel={t("Clear", "取消选择")}
          title={<span>{t("3 sample rows", "共 3 条示例")}</span>}
          bulkActions={
            <Button variant="secondary" size="xs" onClick={selection.clear}>
              {t("Archive", "批量归档")}
            </Button>
          }
        />

        <div class="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void demoConfirm
                .confirm({ title: t("Confirm action?", "确认执行该操作？") })
                .then((ok) =>
                  setConfirmOutcome(ok ? t("Confirmed", "已确认") : t("Cancelled", "已取消")),
                );
            }}
          >
            {t("Localized Confirm", "本地化确认弹窗")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void demoConfirm
                .confirm({
                  title: t("Delete sample?", "删除示例记录？"),
                  description: t("Type DELETE to continue.", "输入 DELETE 确认删除。"),
                  confirmPhrase: "DELETE",
                })
                .then((ok) =>
                  setConfirmOutcome(ok ? t("Confirmed", "已确认") : t("Cancelled", "已取消")),
                );
            }}
          >
            {t("Phrase Confirm", "口令危险确认")}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setProfileOpen(true)}>
            {t("ProfileEditDialog", "编辑资料弹窗")}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setFeedbackOpen(true)}>
            {t("FeedbackDialog", "反馈弹窗")}
          </Button>
          <Show when={confirmOutcome()}>
            {(msg) => <span class="text-xs text-st-muted">{msg()}</span>}
          </Show>
        </div>

        <div class="flex items-center justify-between gap-2 text-xs text-st-muted">
          <span class="tabular-nums">
            {t(
              `AutoBatchSentinel: showing ${batch.visibleCount()} / 12`,
              `增量加载哨兵：已显示 ${batch.visibleCount()} / 12`,
            )}
          </span>
          <Show
            when={batch.hasMore()}
            fallback={
              <Button variant="ghost" size="xs" onClick={batch.reset}>
                {t("Reset", "重置")}
              </Button>
            }
          >
            <Button variant="ghost" size="xs" onClick={batch.loadMore}>
              {t("Load more", "加载更多")}
            </Button>
          </Show>
        </div>
        <AutoBatchSentinel hasMore={batch.hasMore()} onLoadMore={batch.loadMore} />
      </SurfaceCard>

      <ConfirmDialogHost
        controller={demoConfirm}
        defaultConfirmLabel={t("Confirm", "确认")}
        defaultCancelLabel={t("Cancel", "取消")}
        phrasePrompt={(p) => t(`Type "${p}" to confirm`, `请输入「${p}」以确认`)}
      />

      <ProfileEditDialog
        open={profileOpen()}
        onOpenChange={setProfileOpen}
        profileKey="demo-user"
        nickname={profileName()}
        bio={profileBio()}
        avatarPreset={profilePreset()}
        colorPresets={[
          { id: "blue", label: t("Blue", "经典蓝"), color: "var(--st-system-blue)" },
          { id: "emerald", label: t("Green", "松石绿"), color: "var(--st-system-green)" },
          { id: "amber", label: t("Amber", "琥珀金"), color: "var(--st-system-orange)" },
        ]}
        renderAvatar={({ nickname }) => (
          <Avatar size="xl">
            <AvatarFallback tone="accent">
              {(Array.from(nickname.trim())[0] ?? "L").toUpperCase()}
            </AvatarFallback>
          </Avatar>
        )}
        onSave={(draft) => {
          setProfileName(draft.nickname);
          setProfileBio(draft.bio);
          setProfilePreset(draft.avatarPreset);
        }}
      />

      <FeedbackDialog
        open={feedbackOpen()}
        onOpenChange={setFeedbackOpen}
        title={t("Feedback", "意见反馈")}
        subtitle={t("Share suggestions or report issues", "提交功能建议或体验问题")}
        showCloseButton
        closeLabel={t("Close", "关闭")}
        categoryLabel={t("Category", "反馈分类")}
        tabs={{
          value: feedbackTab(),
          onChange: setFeedbackTab,
          composeLabel: t("Compose", "提交反馈"),
          historyLabel: t("History", "历史记录"),
        }}
        categories={[
          { id: "feature", label: t("Feature", "功能建议") },
          { id: "ux", label: t("UX", "体验优化") },
        ]}
        category={feedbackCategory()}
        onCategoryChange={setFeedbackCategory}
        categoryStyle="pills"
        detailLabel={t("Details", "详细说明")}
        detailValue={feedbackDetail()}
        onDetailChange={setFeedbackDetail}
        detailPlaceholder={t("Describe your idea…", "描述遇到的问题或建议…")}
        submitLabel={t("Submit", "提交反馈")}
        onSubmit={(e) => {
          e.preventDefault();
          setFeedbackDetail("");
          setFeedbackTab("history");
        }}
        historyItems={[
          {
            id: "fb-1",
            categoryLabel: t("Feature", "功能建议"),
            statusLabel: t("Recorded", "已记录"),
            statusTone: "success",
            timeLabel: "10:24",
            detail: t("Sample history record.", "示例反馈记录。"),
          },
        ]}
      />
    </div>
  );
}

export function MediaViewerExample() {
  const [lightboxOpen, setLightboxOpen] = createSignal(false);
  const [activeIndex, setActiveIndex] = createSignal(0);
  const [extraImages, setExtraImages] = createSignal<MediaImageItem[]>([]);
  const [lastBadgeAction, setLastBadgeAction] = createSignal<string | null>(null);
  const objectUrls = new Set<string>();

  onCleanup(() => {
    for (const url of objectUrls) URL.revokeObjectURL(url);
    objectUrls.clear();
  });

  const images = createMemo<MediaImageItem[]>(() => [
    {
      id: "doc-curve",
      url: SAMPLE_CARD_A,
      name: t("Scanned derivative curve", "扫描导数图像"),
      documentTone: "clean-white",
    },
    {
      id: "diag-regions",
      url: SAMPLE_CARD_B,
      name: t("Region decomposition diagram", "区间分解示意图"),
    },
    ...extraImages(),
  ]);

  const handleAddFiles = (files: File[]) => {
    const added = files.map((file, i) => {
      const url = URL.createObjectURL(file);
      objectUrls.add(url);
      return {
        id: `picked-${Date.now()}-${i}`,
        url,
        name: file.name,
      };
    });
    setExtraImages((prev) => [...prev, ...added]);
  };

  const handleRemoveImage = (id: string) => {
    setExtraImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target && objectUrls.delete(target.url)) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-st-muted">
        <span>
          {t(
            "ImageThumbnailStrip + ImageUploadPickerButton + ImageLightbox",
            "ImageThumbnailStrip + ImageUploadPickerButton + ImageLightbox",
          )}
        </span>
        <ImageUploadPickerButton
          variant="secondary"
          multiple
          label={t("Add images", "添加图片")}
          busyLabel={t("Processing…", "处理中…")}
          onFiles={handleAddFiles}
        />
      </div>

      <ImageThumbnailStrip
        size="lg"
        images={images()}
        editable
        onRemove={handleRemoveImage}
        onSelect={(idx) => {
          setActiveIndex(idx);
          setLightboxOpen(true);
        }}
        itemBadge={(item) => (
          <Show when={item.documentTone}>
            <span class="pointer-events-none absolute bottom-1 left-1 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white">
              {t("Clean", "白底")}
            </span>
          </Show>
        )}
        itemAction={(item) => (
          <Button
            variant="ghost"
            size="xs"
            class="h-6 justify-center text-[11px]"
            onClick={() => setLastBadgeAction(item.name ?? item.id)}
          >
            {t("Inspect", "检查")}
          </Button>
        )}
      />

      <Show when={lastBadgeAction()}>
        {(name) => (
          <span role="status" class="text-xs text-st-muted">
            {t("Selected action for", "已触发操作")}: {name()}
          </span>
        )}
      </Show>

      <ImageLightbox
        open={lightboxOpen()}
        onOpenChange={setLightboxOpen}
        images={images()}
        index={activeIndex()}
        onIndexChange={setActiveIndex}
        renderImage={(image) => (
          <img
            src={image.item.url}
            alt={image.alt}
            class={image.class}
            data-dark-adapt={image.darkAdapt?.toString()}
            onClick={image.onClick}
          />
        )}
      />
    </div>
  );
}

export function VirtualListExample() {
  let controller: VirtualListController | undefined;
  const [lastVisible, setLastVisible] = createSignal("#1");

  const items = Array.from({ length: 200 }, (_, i) => ({
    id: `row-${i + 1}`,
    index: i + 1,
    title: `Row #${i + 1} · Adaptive height measurement`,
  }));

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs text-st-muted">
          {t("200 dynamic rows · Active anchor:", "200 条动态行高虚拟滚动 · 当前锚点：")}{" "}
          <strong class="text-st-foreground tabular-nums">{lastVisible()}</strong>
        </span>
        <div class="flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="xs"
            onClick={() => controller?.scrollToIndex(119, "center")}
          >
            {t("Jump to #120", "跳至 #120")}
          </Button>
          <Button variant="ghost" size="xs" onClick={() => controller?.scrollToIndex(0, "start")}>
            {t("Top", "回顶部")}
          </Button>
        </div>
      </div>

      <VirtualList
        items={items}
        getKey={(item) => item.id}
        estimate={() => 54}
        class="st-scrollbar-thin relative h-56 overflow-y-auto rounded-xl border border-st-separator bg-st-surface-subtle/40"
        innerClass="p-2.5"
        itemClass="pb-2"
        visibleAnchorThreshold={10}
        onVisibleItemChange={(item) => setLastVisible(`#${item.index}`)}
        onControllerReady={(ctrl) => {
          controller = ctrl;
        }}
        renderItem={(item) => (
          <div class="st-surface flex items-center justify-between rounded-lg px-3 py-2 text-xs">
            <span class="font-medium text-st-foreground">{item.title}</span>
            <span class="tabular-nums text-st-subtle-foreground">id: {item.id}</span>
          </div>
        )}
      />
    </div>
  );
}

export function MobileSuiteExample() {
  const [query, setQuery] = createSignal("");
  const [filter, setFilter] = createSignal<"all" | "pending" | "done">("all");
  const [sheetOpen, setSheetOpen] = createSignal(false);
  const [pushDrawerOpen, setPushDrawerOpen] = createSignal(false);

  const rows = [
    { id: "1", title: () => t("Mean Value Theorem", "微分中值定理"), state: "pending" as const },
    {
      id: "2",
      title: () => t("Eigenvalues & Diagonalization", "特征值与相似对角化"),
      state: "done" as const,
    },
    { id: "3", title: () => t("Bayes Rule Practice", "贝叶斯公式专项"), state: "pending" as const },
  ];
  const [activeSubpage, setActiveSubpage] = createSignal<(typeof rows)[number] | null>(null);

  const filtered = createMemo(() =>
    rows.filter((r) => {
      if (filter() !== "all" && r.state !== filter()) return false;
      const q = query().trim().toLowerCase();
      return !q || r.title().toLowerCase().includes(q);
    }),
  );

  return (
    <Show
      when={activeSubpage() === null}
      fallback={
        <div class="h-80 overflow-hidden rounded-2xl border border-st-separator">
          <MobileSubpage
            title={activeSubpage()?.title() ?? ""}
            backLabel={t("Back", "返回")}
            onBack={() => setActiveSubpage(null)}
          >
            <div class="p-4 text-xs leading-relaxed text-st-muted">
              {t(
                "Slide-over subpage body with shared safe-area header and focus return.",
                "边缘滑入子页面内容区，内置安全区顶栏与焦点回归。",
              )}
            </div>
          </MobileSubpage>
        </div>
      }
    >
      <MobilePushDrawer
        open={pushDrawerOpen()}
        onOpenChange={setPushDrawerOpen}
        ariaLabel={t("Navigation drawer", "导航抽屉")}
        class="min-h-0!"
        stageClass="min-h-0!"
        drawer={
          <div class="flex h-full flex-col gap-3 p-4">
            <MobileDrawerHeader title={t("Lists", "我的题单")} count={rows.length} />
            <MobileListGroup>
              <For each={rows}>
                {(row) => (
                  <MobileListRow
                    title={row.title()}
                    chevron
                    onClick={() => {
                      setPushDrawerOpen(false);
                      setActiveSubpage(row);
                    }}
                  />
                )}
              </For>
            </MobileListGroup>
          </div>
        }
      >
        <div class="flex flex-col gap-3">
          <MobileSearchPill
            value={query()}
            onValueChange={setQuery}
            placeholder={t("Search mobile list…", "搜索移动列表…")}
            ariaLabel={t("Search mobile list", "搜索移动列表")}
          />

          <FilterChipBar
            ariaLabel={t("Filter rows", "筛选条目")}
            deselectable={false}
            items={[
              {
                id: "all",
                label: t("All", "全部"),
                active: filter() === "all",
                onClick: () => setFilter("all"),
              },
              {
                id: "pending",
                label: t("Pending", "待练"),
                active: filter() === "pending",
                tone: "warning",
                onClick: () => setFilter("pending"),
              },
              {
                id: "done",
                label: t("Done", "已完成"),
                active: filter() === "done",
                tone: "accent",
                onClick: () => setFilter("done"),
              },
            ]}
          />

          <div class="flex items-center justify-between gap-2">
            <MobileSectionHeader title={t("Topics", "专题列表")} meta={filtered().length} />
            <div class="flex items-center gap-1">
              <Button variant="ghost" size="xs" onClick={() => setPushDrawerOpen(true)}>
                {t("Open Push Drawer", "打开推拉抽屉")}
              </Button>
              <Button variant="ghost" size="xs" onClick={() => setSheetOpen(true)}>
                {t("Open Sheet", "打开面板")}
              </Button>
            </div>
          </div>

          <MobileSheet
            open={sheetOpen()}
            onOpenChange={setSheetOpen}
            ariaLabel={t("Topic sheet", "专题面板")}
            title={t("Quick options", "快捷设置")}
            subtitle={t("MobileSheet bottom drawer", "MobileSheet 底部抽屉")}
            bodyClass="text-xs text-st-muted"
          >
            {t(
              "Shared bottom sheet chrome with safe-area padding.",
              "带安全区内边距的底部抽屉壳。",
            )}
          </MobileSheet>

          <MobileListGroup>
            <For each={filtered()}>
              {(row) => (
                <MobileListRow
                  title={row.title()}
                  trailing={
                    <span class="text-xs text-st-subtle-foreground">
                      {row.state === "done" ? t("Done", "完成") : t("Active", "进行中")}
                    </span>
                  }
                  chevron
                  onClick={() => setActiveSubpage(row)}
                />
              )}
            </For>
          </MobileListGroup>
        </div>
      </MobilePushDrawer>
    </Show>
  );
}

interface CapturedDemoItem {
  id: string;
  name: string;
  rawBlob: Blob;
  previewUrl: string;
  documentTone?: "clean-white" | "sharp-bw";
}

function makeSampleScanFile(): File {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
    <rect width="640" height="360" fill="rgb(248,249,251)"/>
    <text x="48" y="88" font-size="24" font-family="sans-serif" fill="rgb(29,29,31)">Evaluate lim (x-&gt;0) (sin x - x) / x^3</text>
    <path d="M48 160 Q200 120 340 210 T592 150" fill="none" stroke="rgb(0,113,227)" stroke-width="5" stroke-linecap="round"/>
    <text x="48" y="290" font-size="18" font-family="sans-serif" fill="rgb(92,92,96)">Sample problem scan for dropzone + cropper loop</text>
  </svg>`;
  return new File([svg], "sample-scan.svg", { type: "image/svg+xml" });
}

const MAX_DEMO_PHOTOS = 4;

export function FileDropzoneExample() {
  let pasteContainer: HTMLDivElement | undefined;
  const [items, setItems] = createSignal<CapturedDemoItem[]>([]);
  const [rejectMessage, setRejectMessage] = createSignal<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = createSignal(false);
  const [activeIndex, setActiveIndex] = createSignal(0);
  const objectUrls = new Set<string>();

  const trackUrl = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    objectUrls.add(url);
    return url;
  };

  const releaseUrl = (url: string) => {
    objectUrls.delete(url);
    URL.revokeObjectURL(url);
  };

  onCleanup(() => {
    for (const url of objectUrls) URL.revokeObjectURL(url);
    objectUrls.clear();
  });

  const appendFiles = (files: File[]) => {
    if (!files.length) return;
    setRejectMessage(null);
    const remaining = MAX_DEMO_PHOTOS - items().length;
    if (remaining <= 0) {
      setRejectMessage(
        t(`Up to ${MAX_DEMO_PHOTOS} images allowed`, `最多附加 ${MAX_DEMO_PHOTOS} 张图片`),
      );
      return;
    }
    const accepted = files.slice(0, remaining);
    const next: CapturedDemoItem[] = accepted.map((file, i) => ({
      id: `photo-${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name || `Image ${items().length + i + 1}`,
      rawBlob: file,
      previewUrl: trackUrl(file),
    }));
    setItems((prev) => [...prev, ...next]);
  };

  const handleReject = (rejected: readonly FileDropzoneRejectItem[]) => {
    const reasons = new Set(rejected.flatMap((entry) => entry.reasons));
    if (reasons.has("file-type")) {
      setRejectMessage(t("Only image files are accepted.", "仅支持上传图片文件。"));
    } else if (reasons.has("file-too-large")) {
      setRejectMessage(t("Each image must be under 10 MB.", "单张图片不能超过 10 MB。"));
    } else if (reasons.has("too-many-files")) {
      setRejectMessage(
        t(`Up to ${MAX_DEMO_PHOTOS} images allowed.`, `最多只能附加 ${MAX_DEMO_PHOTOS} 张图片。`),
      );
    } else {
      setRejectMessage(t("File could not be added.", "无法添加该文件。"));
    }
  };

  const removeItem = (id: string) => {
    const found = items().find((item) => item.id === id);
    if (found) releaseUrl(found.previewUrl);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const mediaImages = createMemo<MediaImageItem[]>(() =>
    items().map((item) => ({
      id: item.id,
      url: item.previewUrl,
      name: item.name,
      documentTone: item.documentTone,
    })),
  );

  return (
    <div ref={pasteContainer} class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-st-muted">
        <span>
          {t(
            "FileDropzone + ImageThumbnailStrip + ImageLightbox",
            "拖拽 / 粘贴上传区与缩略图条、灯箱完整闭环",
          )}
        </span>
        <div class="flex items-center gap-2">
          <span class="tabular-nums">
            {items().length} / {MAX_DEMO_PHOTOS}
          </span>
          <Button
            variant="secondary"
            size="xs"
            disabled={items().length >= MAX_DEMO_PHOTOS}
            onClick={() => appendFiles([makeSampleScanFile()])}
          >
            {t("Load sample scan", "载入示例题目图")}
          </Button>
        </div>
      </div>

      <FileDropzone
        multiple
        accept="image/*"
        capture="environment"
        maxSize={10 * 1024 * 1024}
        maxFiles={Math.max(1, MAX_DEMO_PHOTOS - items().length)}
        disabled={items().length >= MAX_DEMO_PHOTOS}
        tabindex={0}
        aria-label={t("Problem image dropzone", "题目图片上传区")}
        pasteTarget={() => pasteContainer ?? null}
        title={t("Drop problem photos here", "拖放题目图片到这里")}
        triggerLabel={t("Choose images", "选择题目图片")}
        captureLabel={t("Take photo", "拍照")}
        onFiles={appendFiles}
        onReject={handleReject}
      >
        {items().length > 0 ? (
          <div class="flex flex-col gap-3">
            <ImageThumbnailStrip
              images={mediaImages()}
              editable
              viewAriaLabel={(idx) => t(`Preview image ${idx + 1}`, `查看大图（第 ${idx + 1} 张）`)}
              removeLabel={t("Remove image", "移除图片")}
              onSelect={(idx) => {
                setActiveIndex(idx);
                setLightboxOpen(true);
              }}
              onRemove={removeItem}
            />
            <div class="flex flex-wrap items-center justify-end gap-2">
              <Show when={items().length < MAX_DEMO_PHOTOS}>
                <ImageUploadTrigger
                  variant="ghost"
                  label={t("+ Add more", "+ 继续添加")}
                  busyLabel={t("Processing…", "处理中…")}
                />
              </Show>
            </div>
          </div>
        ) : undefined}
      </FileDropzone>

      <Show when={rejectMessage()}>
        {(msg) => (
          <div role="alert" class="text-xs font-medium text-st-destructive-text">
            {msg()}
          </div>
        )}
      </Show>

      <ImageLightbox
        open={lightboxOpen()}
        onOpenChange={setLightboxOpen}
        images={mediaImages()}
        index={activeIndex()}
        onIndexChange={setActiveIndex}
      />
    </div>
  );
}
