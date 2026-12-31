import { createSignal, For, Show } from "solid-js";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarPresetPicker,
  Button,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandItem,
  CommandItemText,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  Dialog,
  DialogActionButton,
  DialogBackdrop,
  DialogCancelButton,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  GroupPicker,
  HoverCard,
  HoverCardArrow,
  HoverCardContent,
  HoverCardTrigger,
  LikeButton,
  RangeSelect,
  type GroupPickerValue,
} from "studia-ui";
import { t } from "./language";
import { PgBadge } from "./PlaygroundPrimitives";

const YEAR_OPTIONS = Array.from({ length: 10 }, (_, idx) => {
  const year = 2016 + idx;
  return { value: String(year), label: t(`${year}`, `${year} 年`) };
});

const SAMPLE_AVATAR_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#dceeff"/><circle cx="32" cy="26" r="12" fill="#1e6ae1"/><path d="M14 56c2-11 34-11 36 0" fill="#1e6ae1"/></svg>`,
  );

export function AvatarHoverCommandExample() {
  const [paletteOpen, setPaletteOpen] = createSignal(false);
  const [paletteQuery, setPaletteQuery] = createSignal("");
  const [paletteScope, setPaletteScope] = createSignal("all");
  const [lastCmd, setLastCmd] = createSignal<string | null>(null);
  const [avatarPreset, setAvatarPreset] = createSignal<"badge" | "blue" | "teal" | "amber">(
    "badge",
  );

  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center gap-3">
        <Avatar size="xs">
          <AvatarFallback tone="neutral">XS</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarFallback tone="accent">S</AvatarFallback>
        </Avatar>
        <Avatar size="md">
          <AvatarFallback tone="success">林</AvatarFallback>
        </Avatar>
        <Avatar size="lg" shape="rounded">
          <AvatarFallback tone="warning">ST</AvatarFallback>
        </Avatar>
        <Avatar size="xl">
          <AvatarImage src="" alt="Studia" />
          <AvatarFallback tone="destructive">DA</AvatarFallback>
        </Avatar>
      </div>

      <div class="rounded-xl border border-st-separator bg-st-surface p-3.5">
        <AvatarPresetPicker
          value={avatarPreset()}
          onValueChange={setAvatarPreset}
          ariaLabel={t("Choose avatar preset", "选择头像预设")}
          imageLabel={t("Featured", "特色头像")}
          colorLabel={t("Colors", "首字配色")}
          imagePresets={[
            {
              id: "badge",
              label: t("Scholar badge", "学者徽章"),
              src: SAMPLE_AVATAR_SVG,
            },
          ]}
          colorPresets={[
            { id: "blue", label: t("Blue", "经典蓝"), color: "var(--st-system-blue)" },
            { id: "teal", label: t("Teal", "青碧色"), color: "var(--st-system-teal)" },
            { id: "amber", label: t("Amber", "琥珀金"), color: "var(--st-system-orange)" },
          ]}
        />
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <HoverCard delay={180} closeDelay={120}>
          <HoverCardTrigger
            href="#example-avatar-hover-command"
            class="inline-flex items-center gap-1.5 text-sm font-medium text-st-accent-text underline-offset-4 hover:underline"
          >
            {t("Hover preview link", "悬停预览链接")}
          </HoverCardTrigger>
          <HoverCardContent>
            <HoverCardArrow />
            <div class="flex items-start gap-2.5">
              <Avatar size="md">
                <AvatarFallback tone="accent">ST</AvatarFallback>
              </Avatar>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold text-st-foreground">Studia UI</p>
                <p class="mt-0.5 text-xs leading-relaxed text-st-muted">
                  {t(
                    "Adaptive SolidJS 2 primitives with unified light & dark tokens.",
                    "面向 SolidJS 2 的自适应原语与双端语义 Token。",
                  )}
                </p>
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>

        <Button variant="secondary" size="sm" onClick={() => setPaletteOpen(true)}>
          {t("Open command palette", "打开命令面板")}
        </Button>

        <Show when={lastCmd()}>
          {(cmd) => (
            <span role="status">
              <PgBadge tone="accent">
                {t("Ran", "已执行")}: {cmd()}
              </PgBadge>
            </span>
          )}
        </Show>
      </div>

      <CommandDialog
        open={paletteOpen()}
        onOpenChange={(next) => {
          setPaletteOpen(next);
          if (next) setPaletteQuery("");
        }}
        query={paletteQuery()}
        onQueryChange={setPaletteQuery}
        scopes={[
          { id: "all", label: t("All", "全部") },
          { id: "nav", label: t("Navigation", "跳转") },
          { id: "action", label: t("Actions", "操作") },
        ]}
        scope={paletteScope()}
        onScopeChange={setPaletteScope}
        scopeAriaLabel={t("Filter command scope", "按类型筛选命令范围")}
        headerActions={
          <Show when={paletteQuery().length > 0}>
            <Button variant="ghost" size="xs" onClick={() => setPaletteQuery("")}>
              {t("Clear", "清空")}
            </Button>
          </Show>
        }
        title={t("Command palette", "命令面板")}
        placeholder={t("Type a command or search…", "输入命令或搜索…")}
        inputAriaLabel={t("Search commands", "搜索命令")}
        onAction={(value) => setLastCmd(value)}
        footer={
          <div class="flex w-full items-center justify-between gap-2">
            <span>
              {t("↑↓ navigate · Enter run · Esc close", "↑↓ 选择 · Enter 执行 · Esc 关闭")}
            </span>
            <Show when={paletteQuery()}>
              {(q) => (
                <span role="status" class="tabular-nums text-st-muted">
                  {t("Query", "关键词")}: {q()}
                </span>
              )}
            </Show>
          </div>
        }
      >
        <CommandEmpty>{t("No matching commands.", "没有匹配的命令。")}</CommandEmpty>
        <CommandList>
          <CommandGroup>
            <CommandGroupLabel>{t("Navigation", "跳转")}</CommandGroupLabel>
            <For
              each={[
                { value: "overview", label: t("Overview", "总览"), shortcut: "mod+1" },
                { value: "cards", label: t("Data cards", "数据卡片"), shortcut: "mod+2" },
              ]}
            >
              {(item) => (
                <CommandItem value={item.value} shortcut={item.shortcut}>
                  <CommandItemText>{item.label}</CommandItemText>
                  <CommandShortcut />
                </CommandItem>
              )}
            </For>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup>
            <CommandGroupLabel>{t("Actions", "操作")}</CommandGroupLabel>
            <CommandItem value="toggle-theme">
              <CommandItemText>{t("Switch appearance", "切换浅色/深色主题")}</CommandItemText>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}

export function ExtractedControlsExample() {
  const [liked, setLiked] = createSignal(false);
  const [likes, setLikes] = createSignal(18);
  const [fromYear, setFromYear] = createSignal<string | null>("2020");
  const [toYear, setToYear] = createSignal<string | null>("2024");
  const [groupSize, setGroupSize] = createSignal<GroupPickerValue>(10);

  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center gap-3">
        <LikeButton
          liked={liked()}
          count={likes()}
          label={t("Like", "点赞")}
          likedLabel={t("Unlike", "取消点赞")}
          onLikedChange={(next) => {
            setLiked(next);
            setLikes((n) => n + (next ? 1 : -1));
          }}
        />
        <LikeButton
          liked={liked()}
          size="md"
          label={t("Helpful", "有用")}
          likedLabel={t("Remove mark", "取消标记")}
          onLikedChange={setLiked}
        />

        <RangeSelect
          options={YEAR_OPTIONS}
          from={fromYear()}
          to={toYear()}
          onFromChange={setFromYear}
          onToChange={setToYear}
          fromPlaceholder={t("Start", "起始")}
          toPlaceholder={t("End", "结束")}
          fromAriaLabel={t("Start year", "起始年份")}
          toAriaLabel={t("End year", "结束年份")}
        />

        <Dialog>
          <DialogTrigger
            render={(tp) => (
              <Button {...tp} variant="secondary" size="sm">
                {t("DialogParts preview", "弹窗按钮组合")}
              </Button>
            )}
          />
          <DialogBackdrop />
          <DialogContent class="w-[min(24rem,calc(100vw-2rem))] p-4">
            <div class="flex items-start justify-between gap-2">
              <div>
                <DialogTitle>{t("Confirm changes", "确认修改")}</DialogTitle>
                <DialogDescription class="mt-1">
                  {t(
                    "DialogCloseButton, DialogCancelButton, and DialogActionButton adapt across desktop and mobile.",
                    "统一的弹窗关闭、取消与确认按钮，自动适配桌面与移动端。",
                  )}
                </DialogDescription>
              </div>
              <DialogCloseButton label={t("Close dialog", "关闭弹窗")} shortcut="Escape" />
            </div>
            <div class="mt-4 flex items-center justify-end gap-2">
              <DialogCancelButton>{t("Cancel", "取消")}</DialogCancelButton>
              <DialogActionButton>{t("Save", "保存")}</DialogActionButton>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div class="max-w-sm">
        <GroupPicker
          value={groupSize()}
          onValueChange={setGroupSize}
          label={t("Items per group", "每组题量")}
          allLabel={t("All", "全部")}
          customLabel={t("Custom", "自定义")}
          customPrefix={t("Group of", "每组")}
          customSuffix={t("items", "题")}
          customPlaceholder={t("Count", "输入数量")}
          formatPreset={(n) => t(`${n}`, `${n} 题`)}
        />
      </div>
    </div>
  );
}
