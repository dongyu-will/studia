import { createSignal, For, Show } from "solid-js";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  Avatar,
  AvatarFallback,
  Badge,
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  Checkbox,
  Combobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxSelectAll,
  ComboboxTrigger,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItemText,
  CommandList,
  DatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
  EmptyState,
  Field,
  FieldError,
  FieldLabel,
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Kbd,
  Meter,
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  Progress,
  Radio,
  RadioGroup,
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Slider,
  StatusDot,
  Switch,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
} from "studia-ui";
import {
  FilterIcon,
  FileIconFallback,
  SearchIcon,
  SettingsIcon,
  TargetIcon,
  UploadIcon,
} from "./showcaseIcons";
import { t } from "./language";

export function FormControlsExample() {
  const [role, setRole] = createSignal("calculus");
  const [checkedA, setCheckedA] = createSignal(true);
  const [checkedB, setCheckedB] = createSignal(false);
  const [mode, setMode] = createSignal("spaced");
  const [sliderVal, setSliderVal] = createSignal<number[]>([68]);
  const [dailyGoal, setDailyGoal] = createSignal<number | null>(25);
  const [password, setPassword] = createSignal("studia-2026");
  const [showInvalid, setShowInvalid] = createSignal(false);

  const selectItems = () => [
    { value: "calculus", label: t("Calculus", "高等数学") },
    { value: "linear", label: t("Linear Algebra", "线性代数") },
    { value: "prob", label: t("Probability", "概率统计") },
  ];

  return (
    <div class="flex flex-col gap-4">
      <div class="flex items-center justify-between gap-2 border-b border-st-separator pb-2.5">
        <span class="text-xs text-st-muted">
          {t("Unified height, border & focus ring states", "统一控件高度、边界与焦点环状态")}
        </span>
        <Switch checked={showInvalid()} onCheckedChange={setShowInvalid}>
          <span class="text-xs">{t("Invalid state", "校验错误态")}</span>
        </Switch>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <Select
          items={selectItems()}
          value={role()}
          onValueChange={(next) => {
            if (typeof next === "string") setRole(next);
          }}
        >
          <div class="st-select-field">
            <SelectLabel>{t("Subject", "学科分组")}</SelectLabel>
            <SelectTrigger aria-invalid={showInvalid() ? "true" : undefined}>
              <SelectValue placeholder={t("Choose a subject", "选择学科")} />
            </SelectTrigger>
          </div>
          <SelectContent>
            <For each={selectItems()}>
              {(item) => <SelectItem value={item.value}>{item.label}</SelectItem>}
            </For>
          </SelectContent>
        </Select>

        <Field invalid={showInvalid()}>
          <FieldLabel>{t("Passcode", "访问口令")}</FieldLabel>
          <PasswordInput value={password()} onValueChange={setPassword} invalid={showInvalid()}>
            <PasswordInputControl placeholder={t("Enter passcode", "输入访问口令")} />
            <PasswordInputToggle aria-label={t("Toggle visibility", "显示或隐藏密码")} />
          </PasswordInput>
          <Show when={showInvalid()}>
            <FieldError>{t("Check passcode format", "请检查口令格式")}</FieldError>
          </Show>
        </Field>
      </div>

      <div class="grid items-end gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-st-foreground">
            {t("Daily target", "每日目标题量")}
          </span>
          <NumberInput
            value={dailyGoal()}
            min={5}
            max={100}
            step={5}
            onValueChange={(val) => setDailyGoal(val)}
          >
            <NumberInputGroup invalid={showInvalid()}>
              <NumberInputDecrement aria-label={t("Decrease goal", "减少")} />
              <NumberInputControl aria-label={t("Daily goal", "每日目标题量")} />
              <NumberInputIncrement aria-label={t("Increase goal", "增加")} />
            </NumberInputGroup>
          </NumberInput>
        </div>

        <Slider
          label={t("Session focus", "专注时长占比")}
          showValue
          value={sliderVal()}
          min={0}
          max={100}
          onValueChange={(val) => setSliderVal(Array.isArray(val) ? val : [val])}
        />
      </div>

      <div class="grid gap-3 pt-1 sm:grid-cols-2">
        <div class="flex flex-col gap-1">
          <Checkbox
            checked={checkedA()}
            aria-invalid={showInvalid() ? "true" : undefined}
            onCheckedChange={(v) => setCheckedA(Boolean(v))}
          >
            {t("Auto-reveal hints", "答题后自动展示提示")}
          </Checkbox>
          <Checkbox checked={checkedB()} onCheckedChange={(v) => setCheckedB(Boolean(v))}>
            {t("Keyboard shortcuts", "启用键盘快捷键")}
          </Checkbox>
        </div>

        <RadioGroup value={mode()} onValueChange={setMode}>
          <Radio value="spaced">{t("FSRS spaced queue", "FSRS 间隔复习")}</Radio>
          <Radio value="timed">{t("Timed sprint", "限时冲刺")}</Radio>
        </RadioGroup>
      </div>
    </div>
  );
}

export function PickersExample() {
  const [selectedTags, setSelectedTags] = createSignal<string[]>(["taylor", "integral"]);
  const [dateVal, setDateVal] = createSignal("2026-10-16");
  const [rangeVal, setRangeVal] = createSignal<[string, string] | null>([
    "2026-10-12",
    "2026-10-18",
  ]);

  const tagOptions = () => [
    { value: "taylor", label: t("Taylor expansion", "泰勒展开") },
    { value: "integral", label: t("Definite integral", "定积分") },
    { value: "eigen", label: t("Eigenvalues", "特征值") },
    { value: "bayes", label: t("Bayes rule", "贝叶斯公式") },
  ];

  return (
    <div class="flex flex-col gap-4">
      <div class="grid gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-st-foreground">
            {t("Topic filter (Combobox)", "知识点多选检索")}
          </span>
          <Combobox<string, true>
            multiple
            items={tagOptions()}
            value={selectedTags()}
            onValueChange={(next) => {
              if (Array.isArray(next)) setSelectedTags(next);
            }}
          >
            <div class="st-combobox-input-wrap">
              <ComboboxInput placeholder={t("Search topic tags…", "筛选知识点标签…")} />
              <ComboboxClear aria-label={t("Clear tags", "清空标签")} />
              <ComboboxTrigger aria-label={t("Show topics", "展开标签列表")} />
            </div>
            <ComboboxContent>
              <ComboboxEmpty>{t("No matching topic.", "无匹配知识点")}</ComboboxEmpty>
              <ComboboxList>
                <ComboboxSelectAll>{t("Select all", "全选")}</ComboboxSelectAll>
                <For each={tagOptions()}>
                  {(item) => (
                    <ComboboxItem value={item.value} label={item.label}>
                      {item.label}
                    </ComboboxItem>
                  )}
                </For>
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-st-foreground">
            {t("Target exam date", "目标日期")}
          </span>
          <DatePicker
            value={dateVal()}
            onValueChange={(next) => {
              if (typeof next === "string") setDateVal(next);
            }}
          >
            <div class="st-date-picker-control-wrap">
              <DatePickerInput aria-label={t("Target exam date", "目标日期")} />
              <DatePickerTrigger aria-label={t("Open calendar", "打开日历")} />
            </div>
            <DatePickerContent>
              <div class="flex items-center justify-between gap-2 pb-1">
                <CalendarPrevious aria-label={t("Previous month", "上个月")} />
                <CalendarHeading />
                <CalendarNext aria-label={t("Next month", "下个月")} />
              </div>
              <CalendarGrid>
                <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
                <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
              </CalendarGrid>
            </DatePickerContent>
          </DatePicker>
        </div>
      </div>

      <div class="grid items-start gap-3 sm:grid-cols-2">
        <Calendar
          mode="range"
          bordered
          value={rangeVal()}
          onValueChange={(next) => {
            if (Array.isArray(next) && next.length === 2) {
              setRangeVal([next[0], next[1]]);
            } else if (next === null) {
              setRangeVal(null);
            }
          }}
          class="w-full"
        >
          <CalendarPrevious aria-label={t("Previous month", "上个月")} />
          <CalendarHeading />
          <CalendarNext aria-label={t("Next month", "下个月")} />
          <CalendarGrid>
            <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
            <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
          </CalendarGrid>
        </Calendar>

        <FileInput multiple>
          <FileInputDropzone>
            <UploadIcon />
            <span>{t("Drop notes, PDF, or images", "拖拽或选择题目附件")}</span>
            <FileInputTrigger>{t("Choose files", "选择文件")}</FileInputTrigger>
          </FileInputDropzone>
          <FileInputList aria-label={t("Selected files", "已选文件")}>
            <FileInputItem>
              {({ file }) => (
                <>
                  <FileIconFallback />
                  <span class="min-w-0 flex-1 truncate">{file.name}</span>
                  <span class="text-xs text-st-subtle-foreground">{formatFileSize(file.size)}</span>
                  <FileInputItemRemove aria-label={t("Remove file", "移除文件")} />
                </>
              )}
            </FileInputItem>
          </FileInputList>
        </FileInput>
      </div>
    </div>
  );
}

export function TabsDisclosureExample() {
  const [page, setPage] = createSignal(2);

  return (
    <div class="flex flex-col gap-4">
      <div class="grid gap-4 sm:grid-cols-2">
        <Tabs defaultValue="overview" variant="underline">
          <TabsList aria-label={t("Course sections", "课程分栏")}>
            <TabsTab value="overview">{t("Overview", "概览")}</TabsTab>
            <TabsTab value="mistakes">{t("Mistakes", "错题")}</TabsTab>
            <TabsTab value="stats">{t("Stats", "统计")}</TabsTab>
          </TabsList>
          <TabsPanel value="overview" class="text-xs text-st-muted">
            {t(
              "Clean hairline underline indicator with keyboard roving.",
              "支持键盘漫游的细线页签指示器。",
            )}
          </TabsPanel>
          <TabsPanel value="mistakes" class="text-xs text-st-muted">
            {t("Filtered error review backlog.", "按掌握度自动归档的错题列表。")}
          </TabsPanel>
          <TabsPanel value="stats" class="text-xs text-st-muted">
            {t("Retention curves and accuracy.", "记忆保持曲线与正确率分布。")}
          </TabsPanel>
        </Tabs>

        <Tabs defaultValue="all" variant="pill">
          <TabsList fullWidth aria-label={t("Scope filter", "范围筛选")}>
            <TabsTab value="all">{t("All", "全部")}</TabsTab>
            <TabsTab value="due">{t("Due", "待学")}</TabsTab>
            <TabsTab value="done">{t("Done", "完成")}</TabsTab>
          </TabsList>
          <TabsPanel value="all" class="text-xs text-st-muted">
            {t(
              "Pill variant shares segmented track tokens.",
              "胶囊页签复用分段控件表面色与指示器阴影。",
            )}
          </TabsPanel>
          <TabsPanel value="due" class="text-xs text-st-muted">
            {t("6 items scheduled today.", "今日待复习 6 题。")}
          </TabsPanel>
          <TabsPanel value="done" class="text-xs text-st-muted">
            {t("18 mastered.", "已掌握 18 题。")}
          </TabsPanel>
        </Tabs>
      </div>

      <div class="grid items-start gap-4 sm:grid-cols-2">
        <Accordion defaultValue={["q1"]} variant="grouped">
          <AccordionItem value="q1">
            <AccordionHeader>
              <AccordionTrigger>
                {t("Integration by parts", "分部积分何时优先凑微分？")}
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>
              <p class="m-0 text-xs leading-relaxed text-st-muted">
                {t(
                  "Follow LIATE order and check boundary sign flips.",
                  "遵循反、对、幂、指、三口诀选取 u 与 dv。",
                )}
              </p>
            </AccordionPanel>
          </AccordionItem>
          <AccordionItem value="q2">
            <AccordionHeader>
              <AccordionTrigger>
                {t("Continuity vs differentiability", "连续与可导的边界判据")}
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>
              <p class="m-0 text-xs leading-relaxed text-st-muted">
                {t(
                  "Differentiability always implies continuity, not vice versa.",
                  "可导必连续，连续不一定可导。",
                )}
              </p>
            </AccordionPanel>
          </AccordionItem>
        </Accordion>

        <Tree mode="multiple" defaultExpanded={["calculus"]} defaultChecked={["calculus/limits"]}>
          <TreeItem value="calculus">
            <TreeItemLabel>
              <TreeItemIndicator />
              <TreeItemCheckbox />
              <span>{t("Calculus", "高等数学")}</span>
            </TreeItemLabel>
            <TreeGroup>
              <TreeItem value="calculus/limits">
                <TreeItemLabel>
                  <TreeItemCheckbox />
                  <span>{t("Limits & continuity", "极限与连续")}</span>
                </TreeItemLabel>
              </TreeItem>
              <TreeItem value="calculus/series">
                <TreeItemLabel>
                  <TreeItemCheckbox />
                  <span>{t("Power series", "幂级数")}</span>
                </TreeItemLabel>
              </TreeItem>
            </TreeGroup>
          </TreeItem>
        </Tree>
      </div>

      <Pagination
        aria-label={t("Questions pages", "题目分页")}
        page={page()}
        pageCount={8}
        onPageChange={(next) => setPage(next)}
      >
        <PaginationList>
          {({ items }) => (
            <>
              <PaginationItem>
                <PaginationPrevious />
              </PaginationItem>
              <For each={items}>
                {(item) => (
                  <PaginationItem>
                    {typeof item === "number" ? (
                      <PaginationLink page={item} />
                    ) : (
                      <PaginationEllipsis />
                    )}
                  </PaginationItem>
                )}
              </For>
              <PaginationItem>
                <PaginationNext />
              </PaginationItem>
            </>
          )}
        </PaginationList>
      </Pagination>
    </div>
  );
}

export function DataDisplayExample() {
  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <Avatar size="md">
            <AvatarFallback>DY</AvatarFallback>
          </Avatar>
          <div class="flex flex-wrap items-center gap-1.5">
            <Badge tone="accent" dot>
              {t("In queue", "队列中")}
            </Badge>
            <Badge tone="success" variant="subtle">
              {t("Mastered", "已掌握")}
            </Badge>
            <Badge tone="warning" variant="outline">
              {t("Due soon", "待巩固")}
            </Badge>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <StatusDot tone="success" pulse label={t("Sync active", "实时同步")} />
          <span class="text-xs text-st-muted">{t("Synced", "已同步")}</span>
          <Kbd keys={["⌘", "K"]} size="sm" />
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <Progress label={t("Weekly goal", "本周进度")} showValue value={72} max={100} />
        <Meter
          label={t("Memory stability", "记忆稳定度")}
          showValue
          value={84}
          max={100}
          tone="success"
        />
      </div>

      <div class="grid items-start gap-4 sm:grid-cols-2">
        <Timeline>
          <TimelineItem>
            <TimelineMarker tone="accent" />
            <TimelineConnector />
            <TimelineTitle>{t("Reviewed 14 calculus cards", "完成高数卡片复习")}</TimelineTitle>
            <TimelineTime>14:20</TimelineTime>
            <TimelineDescription>{t("92% recall rate", "正确率 92%")}</TimelineDescription>
          </TimelineItem>
          <TimelineItem>
            <TimelineMarker tone="success" />
            <TimelineConnector />
            <TimelineTitle>{t("Added 3 mistake notes", "补充 3 条错题批注")}</TimelineTitle>
            <TimelineTime>11:05</TimelineTime>
            <TimelineDescription>
              {t("Rolle theorem edge cases", "罗尔定理端点情形")}
            </TimelineDescription>
          </TimelineItem>
        </Timeline>

        <div class="flex flex-col gap-3">
          <div class="flex items-center gap-3 rounded-xl border border-st-separator p-3">
            <Skeleton variant="circular" width={32} height={32} />
            <Skeleton variant="text" lines={2} class="flex-1" />
          </div>
          <EmptyState
            bordered
            size="sm"
            icon={<FilterIcon />}
            title={t("No pending filters", "暂无筛选结果")}
            description={t("Reset conditions to browse all items.", "清空条件即可查看全部题目。")}
          >
            <span class="text-xs text-st-subtle-foreground">
              {t("Supports extra slot styling", "支持额外副槽位布局")}
            </span>
          </EmptyState>
        </div>
      </div>
    </div>
  );
}

export function CommandOverlaysExample() {
  const [lastCmd, setLastCmd] = createSignal<string>();

  const commandItems = () => [
    { value: "search", label: t("Search question bank", "全局搜题"), icon: SearchIcon, key: "⌘K" },
    {
      value: "goals",
      label: t("Adjust daily target", "调整每日目标"),
      icon: TargetIcon,
      key: "⌘G",
    },
    { value: "prefs", label: t("Workspace settings", "偏好设置"), icon: SettingsIcon, key: "⌘," },
  ];

  return (
    <div class="flex flex-col gap-4">
      <Command bordered onAction={(value) => setLastCmd(value)}>
        <CommandInput
          aria-label={t("Quick actions", "快捷命令")}
          placeholder={t("Filter quick actions…", "输入关键词筛选命令…")}
        />
        <CommandEmpty>{t("No matching commands.", "没有匹配的命令")}</CommandEmpty>
        <CommandList>
          <CommandGroup>
            <CommandGroupLabel>{t("Workspace", "常用功能")}</CommandGroupLabel>
            <For each={commandItems()}>
              {(item) => {
                const Icon = item.icon;
                return (
                  <CommandItem value={item.value}>
                    <CommandItemIcon>
                      <Icon />
                    </CommandItemIcon>
                    <CommandItemText>{item.label}</CommandItemText>
                    <Kbd size="sm" class="ms-auto">
                      {item.key}
                    </Kbd>
                  </CommandItem>
                );
              }}
            </For>
          </CommandGroup>
        </CommandList>
      </Command>

      <div class="flex flex-wrap items-center gap-2">
        <Popover>
          <PopoverTrigger class="st-button st-focus-ring" data-variant="secondary" data-size="sm">
            {t("Open popover", "打开气泡卡")}
          </PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>{t("FSRS Memory Hint", "记忆曲线提示")}</PopoverTitle>
            <PopoverDescription>
              {t(
                "Next interval adjusts automatically after each rating.",
                "每次掌握度评分后，系统会自动计算下一次复习间隔。",
              )}
            </PopoverDescription>
          </PopoverContent>
        </Popover>

        <Tooltip>
          <TooltipTrigger class="st-button st-focus-ring" data-variant="ghost" data-size="sm">
            {t("Hover for tooltip", "悬停看提示")}
          </TooltipTrigger>
          <TooltipContent>{t("Press Space to flip card", "按空格键查看解析")}</TooltipContent>
        </Tooltip>

        <HoverCard>
          <HoverCardTrigger class="st-button st-focus-ring" data-variant="tinted" data-size="sm">
            {t("Hover card", "悬停详情卡")}
          </HoverCardTrigger>
          <HoverCardContent>
            <div class="flex flex-col gap-1 text-xs">
              <span class="font-semibold text-st-foreground">
                {t("Theorem Summary", "定理速览")}
              </span>
              <span class="text-st-muted">
                {t(
                  "Continuous on [a, b] and differentiable on (a, b).",
                  "闭区间连续、开区间可导。",
                )}
              </span>
            </div>
          </HoverCardContent>
        </HoverCard>

        <AlertDialog>
          <AlertDialogTrigger
            class="st-button st-focus-ring"
            data-variant="destructive"
            data-size="sm"
          >
            {t("Alert dialog", "确认警告框")}
          </AlertDialogTrigger>
          <AlertDialogBackdrop />
          <AlertDialogContent>
            <AlertDialogTitle>{t("Reset session?", "确认重置本次练习？")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("Unsaved scratchpad strokes will be cleared.", "未保存的草稿笔迹将被清除。")}
            </AlertDialogDescription>
            <div class="mt-4 flex justify-end gap-2">
              <AlertDialogClose variant="secondary" size="sm">
                {t("Cancel", "取消")}
              </AlertDialogClose>
              <AlertDialogClose variant="destructive" size="sm">
                {t("Reset", "确认重置")}
              </AlertDialogClose>
            </div>
          </AlertDialogContent>
        </AlertDialog>

        <Show when={lastCmd()}>
          {(cmd) => (
            <span class="text-xs text-st-muted" role="status">
              {t("Ran", "已执行")}: {cmd()}
            </span>
          )}
        </Show>
      </div>
    </div>
  );
}
