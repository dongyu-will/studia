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
import "studia-ui/icons-motion.css";
import {
  AiIcon,
  AnnotateIcon,
  BellIcon,
  CalculusIcon,
  CommunityIcon,
  CopyIcon,
  DiagnosticsIcon,
  DownloadIcon,
  ExamPaperIcon,
  EyeIcon,
  FormulaIcon,
  HomeIcon,
  ImportCodeIcon,
  LayersIcon,
  LockIcon,
  MistakesIcon,
  PinIcon,
  ProbabilityIcon,
  QuestionGraphIcon,
  RefreshIcon,
  ReviewIcon,
  ScratchpadIcon,
  SlidersIcon,
  SnapScanIcon,
  SolutionCompareIcon,
  SplitViewIcon,
  StarIcon,
  STUDIA_ICONS,
  StudiaIcon,
  SuspendIcon,
  TimerIcon,
  TranslateIcon,
  TrashIcon,
  UploadIcon,
  VocabIcon,
  VolumeIcon,
  VolumeOffIcon,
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
  { category: "navigation", title: () => t("Navigation & Organization", "题库、复习与检索") },
  { category: "practice", title: () => t("Practice & Capture", "刷题、笔记与采集") },
  { category: "study", title: () => t("Math Syllabus & Signals", "考纲学科与学习信号") },
  { category: "workflow", title: () => t("Study Workflow & Modes", "刷题与复习专属") },
  { category: "workspace", title: () => t("Lists, Community & Workspace", "题单与工作台") },
  { category: "insights", title: () => t("Diagnostics & Deep Solutions", "学习诊断与深度解析") },
  { category: "actions", title: () => t("Actions & Controls", "常用操作与控制") },
  { category: "utility", title: () => t("Utility & Material Controls", "实用工具与控件") },
  { category: "status", title: () => t("Status & Playback", "状态与媒体控制") },
  { category: "canvas", title: () => t("Scratchpad & Canvas Tools", "草稿与图像工具") },
  { category: "content", title: () => t("Account, Content & Emblems", "账号、内容与徽章") },
  { category: "ui", title: () => t("Navigation & UI Chrome", "导航与界面符号") },
];

const ICON_LABELS: Record<StudiaIconName, () => string> = {
  home: () => t("Home", "首页"),
  star: () => t("Favorite", "收藏"),
  ai: () => t("AI Assistant", "AI 助教"),
  bell: () => t("Notifications", "通知提醒"),
  copy: () => t("Copy", "复制"),
  knowledge: () => t("Knowledge", "知识点"),
  bank: () => t("Question bank", "题库"),
  review: () => t("Due review", "今日复习"),
  list: () => t("Question list", "题单列表"),
  settings: () => t("Settings", "偏好设置"),
  search: () => t("Search", "全局检索"),
  filter: () => t("Filter", "条件筛选"),
  "thumbs-up": () => t("Mastered", "学会点赞"),
  note: () => t("Notes", "学习笔记"),
  scratchpad: () => t("Scratchpad", "草稿演算"),
  lightbulb: () => t("Hint", "思路提示"),
  "snap-scan": () => t("Snap scan", "拍题框选"),
  mic: () => t("Voice input", "语音输入"),
  calculus: () => t("Calculus", "高等数学"),
  probability: () => t("Probability", "概率统计"),
  "linear-algebra": () => t("Linear algebra", "线性代数"),
  "study-history": () => t("Study log", "学习历史"),
  target: () => t("Exam target", "考研目标"),
  pomodoro: () => t("Pomodoro", "番茄专注"),
  heatmap: () => t("Activity heatmap", "学习热力图"),
  progress: () => t("Learning progress", "学习进度"),
  vocab: () => t("Vocabulary", "单词词汇"),
  translate: () => t("Translate / Bilingual", "中英双语"),
  flame: () => t("Streak", "连续打卡"),
  formula: () => t("Formula sheet", "公式表"),
  "remove-from-list": () => t("Remove from list", "移出题单"),
  "review-mark": () => t("Mark for review", "标记常忘"),
  mistakes: () => t("Mistake book", "错题本"),
  "exam-paper": () => t("Exam paper", "套卷组卷"),
  "split-view": () => t("Split mode", "分屏模式"),
  "stack-view": () => t("Stack view", "上下分栏"),
  annotate: () => t("Annotate", "划词批注"),
  suspend: () => t("Suspend", "拉黑屏蔽"),
  community: () => t("Community", "社区精选"),
  "import-code": () => t("Import code", "口令导入"),
  print: () => t("Print / Export", "打印导出"),
  pin: () => t("Pin item", "置顶固定"),
  "layout-grid": () => t("Bento edit", "布局编辑"),
  shortcut: () => t("Shortcuts", "快捷键"),
  diagnostics: () => t("Diagnostics", "学习诊断"),
  "question-graph": () => t("Question graph", "题目图谱"),
  "solution-compare": () => t("Compare", "解析对比"),
  "ai-history": () => t("AI history", "AI 对话记录"),
  calendar: () => t("Plan date", "学习日程"),
  timer: () => t("Question timer", "单题计时"),
  edit: () => t("Edit", "编辑"),
  trash: () => t("Delete", "删除"),
  refresh: () => t("Sync refresh", "刷新同步"),
  share: () => t("Share list", "分享题单"),
  upload: () => t("Upload file", "上传附件"),
  sidebar: () => t("Sidebar nav", "侧栏布局"),
  "paragraph-format": () => t("Paragraph format", "段落格式化"),
  send: () => t("Send", "发送"),
  merge: () => t("Merge", "合并"),
  compress: () => t("Compress", "压缩"),
  download: () => t("Backup / Save", "备份下载"),
  shuffle: () => t("Shuffle", "乱序刷题"),
  eye: () => t("Preview", "预览显示"),
  "eye-off": () => t("Hide", "隐藏闭眼"),
  lock: () => t("Lock state", "状态锁定"),
  sliders: () => t("Controls", "参数控件"),
  layers: () => t("Materials", "光学材质"),
  shield: () => t("Admin / Shield", "管理安全"),
  database: () => t("Database / Backup", "数据存储"),
  sun: () => t("Light theme", "浅色主题"),
  moon: () => t("Dark theme", "深色主题"),
  info: () => t("Info", "提示说明"),
  warning: () => t("Warning", "警示提醒"),
  "warning-circle": () => t("Alert error", "异常报错"),
  "check-circle": () => t("Confirmed", "确认成功"),
  play: () => t("Play", "开始播放"),
  pause: () => t("Pause", "暂停"),
  stop: () => t("Stop", "停止"),
  "play-circle": () => t("Watch video", "视频讲解"),
  "rotate-ccw": () => t("Rotate / Reset left", "逆时针重置"),
  "rotate-cw": () => t("Rotate / Redo right", "顺时针重做"),
  "check-double": () => t("Mark all read", "全部已读"),
  volume: () => t("Audio / Speak", "发音朗读"),
  "volume-off": () => t("Muted", "静音关闭"),
  pen: () => t("Draw pen", "画笔工具"),
  hand: () => t("Pan hand", "抓手平移"),
  eraser: () => t("Eraser", "橡皮擦"),
  lasso: () => t("Lasso select", "套索框选"),
  crop: () => t("Crop image", "裁剪区域"),
  scissors: () => t("Split / Cut", "拆分裁剪"),
  stamp: () => t("Stamp / Watermark", "水印印章"),
  user: () => t("User", "个人用户"),
  "user-circle": () => t("Account", "账号头像"),
  "sign-out": () => t("Sign out", "退出登录"),
  chat: () => t("Feedback / Chat", "反馈对话"),
  image: () => t("Image", "图片附件"),
  "file-image": () => t("Image document", "图片转文档"),
  "file-text": () => t("Document", "文档文本"),
  folder: () => t("Folder", "章节目录夹"),
  toc: () => t("Contents outline", "章节目录"),
  brain: () => t("Deep reasoning", "深度思考"),
  sparkle: () => t("Sparkle / AI", "亮点批注"),
  flag: () => t("Flag emblem", "旗帜题单"),
  diamond: () => t("Diamond emblem", "钻石题单"),
  cube: () => t("Cube emblem", "立方题单"),
  crown: () => t("Crown emblem", "皇冠题单"),
  coins: () => t("Credits / Billing", "积分账单"),
  "level-up": () => t("Level up", "等级跃升"),
  "wings-shield": () => t("Wings shield", "飞翼盾徽"),
  university: () => t("University", "高校院校"),
  "major-lookup": () => t("Major lookup", "专业反查"),
  mentor: () => t("Mentor", "直系学长"),
  resume: () => t("Resume", "个人简历"),
  mail: () => t("Mail", "邮件"),
  phone: () => t("Phone", "电话"),
  award: () => t("Award", "荣誉奖项"),
  calculator: () => t("Calculator", "成绩计算"),
  "map-pin": () => t("Location pin", "地点坐标"),
  palette: () => t("Palette", "主题色盘"),
  contrast: () => t("Contrast", "黑白对比"),
  "chevron-left": () => t("Chevron left", "向左折叠"),
  "chevron-right": () => t("Chevron right", "向右展开"),
  "chevron-down": () => t("Chevron down", "下拉展开"),
  "arrow-left": () => t("Back", "返回向左"),
  "arrow-up": () => t("Scroll top / Send", "向上返回"),
  "arrow-down": () => t("Scroll bottom", "向下展开"),
  "external-link": () => t("Open external", "新窗打开"),
  expand: () => t("Expand", "全屏展开"),
  collapse: () => t("Collapse", "收起退出"),
  undo: () => t("Undo", "撤回上一步"),
  redo: () => t("Redo", "重做下一步"),
  close: () => t("Close", "关闭"),
  plus: () => t("Add / Zoom in", "添加放大"),
  minus: () => t("Remove / Zoom out", "移除缩小"),
  check: () => t("Selected", "选中确认"),
  "more-vertical": () => t("More actions", "更多操作"),
  "grip-vertical": () => t("Drag handle", "拖拽排序"),
  link: () => t("Copy link", "关联链接"),
  menu: () => t("Menu", "菜单"),
};

export function IconsWallExample() {
  const [variant, setVariant] = createSignal<StudiaIconVariant>("hybrid");
  const [iconSize, setIconSize] = createSignal<string>("24");
  const [activeSet, setActiveSet] = createSignal<ReadonlySet<StudiaIconName>>(
    new Set<StudiaIconName>(["home", "ai", "formula", "diagnostics"]),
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
              {t("Luminous", "多彩图标")}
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
                            "st-focus-ring flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--st-field-radius)] border px-2 py-2.5 text-center transition-colors active:scale-[0.98]",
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
                          <span class="max-w-full truncate text-[11px] font-medium leading-tight text-st-foreground">
                            {ICON_LABELS[item.name]()}
                          </span>
                          <span class="max-w-full truncate font-mono text-[10px] leading-tight text-st-muted">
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
  const [aiMode, setAiMode] = createSignal<AiStageMode>("idle");
  const [copied, setCopied] = createSignal(false);
  const [bellCount, setBellCount] = createSignal(0);
  const [starActive, setStarActive] = createSignal(false);
  const [scanTrigger, setScanTrigger] = createSignal(0);
  const [scratchTrigger, setScratchTrigger] = createSignal(0);
  const [reviewTrigger, setReviewTrigger] = createSignal(0);
  const [reviewLoading, setReviewLoading] = createSignal(false);
  const [calcTrigger, setCalcTrigger] = createSignal(0);
  const [probTrigger, setProbTrigger] = createSignal(0);
  const [formulaTrigger, setFormulaTrigger] = createSignal(0);
  const [mistakesTrigger, setMistakesTrigger] = createSignal(0);
  const [examTrigger, setExamTrigger] = createSignal(0);
  const [splitActive, setSplitActive] = createSignal(false);
  const [annotateTrigger, setAnnotateTrigger] = createSignal(0);
  const [suspendActive, setSuspendActive] = createSignal(false);
  const [communityTrigger, setCommunityTrigger] = createSignal(0);
  const [importTrigger, setImportTrigger] = createSignal(0);
  const [pinActive, setPinActive] = createSignal(false);
  const [diagTrigger, setDiagTrigger] = createSignal(0);
  const [graphTrigger, setGraphTrigger] = createSignal(0);
  const [compareTrigger, setCompareTrigger] = createSignal(0);
  const [refreshTrigger, setRefreshTrigger] = createSignal(0);
  const [timerTrigger, setTimerTrigger] = createSignal(0);
  const [trashTrigger, setTrashTrigger] = createSignal(0);
  const [uploadTrigger, setUploadTrigger] = createSignal(0);
  const [eyeVisible, setEyeVisible] = createSignal(false);
  const [locked, setLocked] = createSignal(false);
  const [downloadTrigger, setDownloadTrigger] = createSignal(0);
  const [slidersTrigger, setSlidersTrigger] = createSignal(0);
  const [layersTrigger, setLayersTrigger] = createSignal(0);
  const [vocabTrigger, setVocabTrigger] = createSignal(0);
  const [translateTrigger, setTranslateTrigger] = createSignal(0);
  const [volumeMuted, setVolumeMuted] = createSignal(false);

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
        <span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true">
          {copied() ? t("Copied", "已复制") : ""}
        </span>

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
          {t("Snap scan", "拍题框选")}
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
          {t("FSRS Review", "复习翻卡")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <CalculusIcon trigger={calcTrigger()} size={16} class="text-st-system-indigo" />
          }
          onClick={() => setCalcTrigger((n) => n + 1)}
        >
          {t("Calculus", "高等数学")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <ProbabilityIcon trigger={probTrigger()} size={16} class="text-st-system-teal" />
          }
          onClick={() => setProbTrigger((n) => n + 1)}
        >
          {t("Probability", "概率统计")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <FormulaIcon trigger={formulaTrigger()} size={16} class="text-st-system-indigo" />
          }
          onClick={() => setFormulaTrigger((n) => n + 1)}
        >
          {t("Formula sheet", "公式表")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <MistakesIcon trigger={mistakesTrigger()} size={16} class="text-st-system-red" />
          }
          onClick={() => setMistakesTrigger((n) => n + 1)}
        >
          {t("Mistake book", "错题本")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<ExamPaperIcon trigger={examTrigger()} size={16} />}
          onClick={() => setExamTrigger((n) => n + 1)}
        >
          {t("Exam paper", "套卷组卷")}
        </Button>

        <Button
          variant={splitActive() ? "tinted" : "secondary"}
          leadingIcon={
            <SplitViewIcon active={splitActive()} size={16} class="text-st-system-teal" />
          }
          onClick={() => setSplitActive((v) => !v)}
        >
          {splitActive() ? t("Split on", "已分屏") : t("Split mode", "分屏模式")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <AnnotateIcon trigger={annotateTrigger()} size={16} class="text-st-system-orange" />
          }
          onClick={() => setAnnotateTrigger((n) => n + 1)}
        >
          {t("Annotate", "划词批注")}
        </Button>

        <Button
          variant={suspendActive() ? "tinted" : "secondary"}
          leadingIcon={
            <SuspendIcon active={suspendActive()} size={16} class="text-st-system-red" />
          }
          onClick={() => setSuspendActive((v) => !v)}
        >
          {suspendActive() ? t("Suspended", "已拉黑") : t("Suspend", "拉黑屏蔽")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <CommunityIcon trigger={communityTrigger()} size={16} class="text-st-system-teal" />
          }
          onClick={() => setCommunityTrigger((n) => n + 1)}
        >
          {t("Community", "社区精选")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <ImportCodeIcon trigger={importTrigger()} size={16} class="text-st-system-indigo" />
          }
          onClick={() => setImportTrigger((n) => n + 1)}
        >
          {t("Import code", "口令导入")}
        </Button>

        <Button
          variant={pinActive() ? "tinted" : "secondary"}
          leadingIcon={<PinIcon active={pinActive()} size={16} class="text-st-system-orange" />}
          onClick={() => setPinActive((v) => !v)}
        >
          {pinActive() ? t("Pinned", "已置顶") : t("Pin", "置顶固定")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <DiagnosticsIcon trigger={diagTrigger()} size={16} class="text-st-system-green" />
          }
          onClick={() => setDiagTrigger((n) => n + 1)}
        >
          {t("Diagnostics", "学习诊断")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <QuestionGraphIcon trigger={graphTrigger()} size={16} class="text-st-system-teal" />
          }
          onClick={() => setGraphTrigger((n) => n + 1)}
        >
          {t("Question graph", "题目图谱")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<SolutionCompareIcon trigger={compareTrigger()} size={16} />}
          onClick={() => setCompareTrigger((n) => n + 1)}
        >
          {t("Compare", "解析对比")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <RefreshIcon trigger={refreshTrigger()} loading={reviewLoading()} size={16} />
          }
          onClick={() => setRefreshTrigger((n) => n + 1)}
        >
          {t("Refresh", "刷新同步")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <TimerIcon
              trigger={timerTrigger()}
              loading={reviewLoading()}
              size={16}
              class="text-st-system-orange"
            />
          }
          onClick={() => setTimerTrigger((n) => n + 1)}
        >
          {t("Timer", "单题计时")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<TrashIcon trigger={trashTrigger()} size={16} class="text-st-system-red" />}
          onClick={() => setTrashTrigger((n) => n + 1)}
        >
          {t("Delete", "删除")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<UploadIcon trigger={uploadTrigger()} size={16} />}
          onClick={() => setUploadTrigger((n) => n + 1)}
        >
          {t("Upload", "上传附件")}
        </Button>

        <Button
          variant={eyeVisible() ? "tinted" : "secondary"}
          leadingIcon={<EyeIcon active={eyeVisible()} size={16} class="text-st-system-teal" />}
          onClick={() => setEyeVisible((v) => !v)}
        >
          {eyeVisible() ? t("Visible", "已显示") : t("Preview", "预览")}
        </Button>

        <Button
          variant={locked() ? "tinted" : "secondary"}
          leadingIcon={<LockIcon active={locked()} size={16} class="text-st-system-orange" />}
          onClick={() => setLocked((v) => !v)}
        >
          {locked() ? t("Locked", "已锁定") : t("Lock", "状态锁定")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<DownloadIcon trigger={downloadTrigger()} size={16} />}
          onClick={() => setDownloadTrigger((n) => n + 1)}
        >
          {t("Download", "备份下载")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<SlidersIcon trigger={slidersTrigger()} size={16} />}
          onClick={() => setSlidersTrigger((n) => n + 1)}
        >
          {t("Controls", "参数控件")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={
            <LayersIcon trigger={layersTrigger()} size={16} class="text-st-system-teal" />
          }
          onClick={() => setLayersTrigger((n) => n + 1)}
        >
          {t("Materials", "光学材质")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<VocabIcon trigger={vocabTrigger()} size={16} class="text-st-system-teal" />}
          onClick={() => setVocabTrigger((n) => n + 1)}
        >
          {t("Vocabulary", "单词词汇")}
        </Button>

        <Button
          variant="secondary"
          leadingIcon={<TranslateIcon trigger={translateTrigger()} size={16} />}
          onClick={() => setTranslateTrigger((n) => n + 1)}
        >
          {t("Bilingual", "中英双语")}
        </Button>

        <Button
          variant={volumeMuted() ? "tinted" : "secondary"}
          leadingIcon={
            volumeMuted() ? (
              <VolumeOffIcon active size={16} class="text-st-system-red" />
            ) : (
              <VolumeIcon active size={16} />
            )
          }
          onClick={() => setVolumeMuted((v) => !v)}
        >
          {volumeMuted() ? t("Muted", "已静音") : t("Audio", "发音朗读")}
        </Button>

        <Switch checked={reviewLoading()} onCheckedChange={setReviewLoading}>
          <span class="text-xs">{t("Syncing", "加载态")}</span>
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
