import { createEffect, createSignal, For, Match, Switch } from "solid-js";
import {
  Button,
  Sheet,
  SheetBackdrop,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  Toggle,
  ToggleGroup,
} from "studia-ui";
import {
  BellIcon,
  FormulaIcon,
  LayersIcon,
  LayoutGridIcon,
  ListIcon,
  SidebarIcon,
  SlidersIcon,
} from "studia-ui/icons";
import { language, t } from "./language";

const categories = [
  {
    id: "basic",
    group: "core",
    label: () => t("Basic controls", "基础控件"),
    examples: [
      { id: "buttons", label: () => t("Buttons", "按钮") },
      { id: "segments", label: () => t("Segmented controls", "分段选择") },
      { id: "highlight", label: () => t("Search & highlights", "搜索与高亮") },
      { id: "rich-input", label: () => t("Rich input", "结构化搜索框") },
      { id: "expandable-search", label: () => t("Expandable search", "折叠搜索") },
      { id: "filter-popover", label: () => t("Filter popover", "筛选气泡") },
      { id: "inline-editable", label: () => t("Inline editable", "行内编辑") },
      { id: "composer", label: () => t("Composer", "组合输入框") },
      { id: "form-controls", label: () => t("Form controls", "表单控件") },
      { id: "pickers", label: () => t("Pickers & upload", "选择器与上传") },
    ],
  },
  {
    id: "surfaces",
    group: "core",
    label: () => t("Surfaces & nav", "表面与导航"),
    examples: [
      { id: "cards-nav", label: () => t("Cards & navigation", "卡片与导航") },
      { id: "header-frost", label: () => t("Header frost", "页头磨砂") },
      { id: "paper", label: () => t("Canvas paper", "草稿底纹") },
      { id: "tabs-disclosure", label: () => t("Tabs, tree & pages", "标签、树与分页") },
      { id: "data-display", label: () => t("Feedback & data", "进度、徽标与时间线") },
      { id: "heatmap-grid", label: () => t("Heatmap grid", "热力网格") },
      { id: "transfer-board", label: () => t("Transfer board", "跨栏看板") },
      { id: "graph-canvas", label: () => t("Graph canvas", "关系画布") },
    ],
  },
  {
    id: "overlays",
    group: "core",
    label: () => t("Overlays & feedback", "弹层与反馈"),
    examples: [
      { id: "toasts", label: () => t("Toasts", "提示条") },
      { id: "dialogs", label: () => t("Anchored dialog", "锚定弹窗") },
      { id: "morph-menu", label: () => t("Morph menu", "变形菜单") },
      { id: "command-overlays", label: () => t("Command & popovers", "命令面板与轻弹层") },
      { id: "tooltips", label: () => t("Hint & shared tooltips", "提示与截断文本") },
      { id: "selection-toolbar", label: () => t("Selection toolbar", "划词悬浮栏") },
    ],
  },
  {
    id: "materials",
    group: "core",
    label: () => t("Materials", "材质效果"),
    examples: [
      { id: "glass", label: () => t("Glass toolbar", "玻璃工具栏") },
      { id: "mobile-glass", label: () => t("Mobile glass search", "移动液态玻璃") },
    ],
  },
  {
    id: "study",
    group: "extensions",
    label: () => t("Study", "学习组件"),
    examples: [
      { id: "annotations", label: () => t("Inline annotations", "内联批注") },
      { id: "mastery", label: () => t("Mastery pills", "掌握度胶囊") },
    ],
  },
  {
    id: "icons",
    group: "extensions",
    label: () => t("Icons", "图标系统"),
    examples: [
      { id: "icons-wall", label: () => t("54 Feature icons", "54 功能图标") },
      { id: "icons-motion", label: () => t("Motion lab", "动效实验室") },
    ],
  },
] as const;

type RawCategory = (typeof categories)[number];
type Example = RawCategory["examples"][number];
export type ExampleId = Example["id"];

export interface CatalogCategory {
  readonly id: RawCategory["id"];
  readonly group: RawCategory["group"];
  readonly label: () => string;
  readonly examples: readonly Example[];
}

export interface CatalogSelection {
  category: CatalogCategory;
  example?: Example;
}

export const initialSelection: CatalogSelection = { category: categories[0] };

export function selectionSummary(selection: CatalogSelection) {
  if (selection.category.examples.length === 1) {
    return selection.category.examples[0]?.label() ?? selection.category.label();
  }
  const category = selection.category.label();
  if (selection.example) return `${category} / ${selection.example.label()}`;
  const count = selection.category.examples.length;
  return t(`${category} · ${count} examples`, `${category} · ${count} 组示例`);
}

interface DirectoryProps {
  selection: CatalogSelection;
  onSelect: (selection: CatalogSelection) => void;
}

function CategoryGlyph(props: { id: RawCategory["id"]; active: boolean }) {
  return (
    <Switch>
      <Match when={props.id === "basic"}>
        <SlidersIcon active={props.active} size={18} />
      </Match>
      <Match when={props.id === "surfaces"}>
        <SidebarIcon active={props.active} size={18} />
      </Match>
      <Match when={props.id === "overlays"}>
        <BellIcon active={props.active} size={18} />
      </Match>
      <Match when={props.id === "materials"}>
        <LayersIcon active={props.active} size={18} />
      </Match>
      <Match when={props.id === "study"}>
        <FormulaIcon active={props.active} size={18} />
      </Match>
      <Match when={props.id === "icons"}>
        <LayoutGridIcon active={props.active} size={18} />
      </Match>
    </Switch>
  );
}

function DirectoryItems(props: DirectoryProps) {
  const coreCategories = categories.filter((c) => c.group === "core");
  const extensionCategories = categories.filter((c) => c.group === "extensions");

  return (
    <nav
      class="catalog-items flex flex-col gap-3"
      aria-label={t("Component directory", "组件目录")}
    >
      <SidebarGroup label={t("Core", "核心组件")}>
        <For each={coreCategories}>
          {(category) => (
            <SidebarItem
              active={props.selection.category === category}
              leading={
                <CategoryGlyph id={category.id} active={props.selection.category === category} />
              }
              onClick={() => props.onSelect({ category })}
            >
              {category.label()}
            </SidebarItem>
          )}
        </For>
      </SidebarGroup>
      <SidebarGroup label={t("Extensions", "扩展模块")}>
        <For each={extensionCategories}>
          {(category) => (
            <SidebarItem
              active={props.selection.category === category}
              leading={
                <CategoryGlyph id={category.id} active={props.selection.category === category} />
              }
              onClick={() => props.onSelect({ category })}
            >
              {category.label()}
            </SidebarItem>
          )}
        </For>
      </SidebarGroup>
    </nav>
  );
}

export function ExampleFilter(props: DirectoryProps) {
  const [row, setRow] = createSignal<HTMLElement>();
  createEffect(
    () => ({ element: row(), selection: props.selection, language: language() }),
    ({ element, selection }, previous) => {
      if (!element) return;
      if (!selection.example) {
        if (selection.category !== previous?.selection.category) element.scrollLeft = 0;
        return;
      }

      const active = element.querySelector<HTMLElement>(`[data-example="${selection.example.id}"]`);
      if (!active) return;
      const observer = new ResizeObserver(() => {
        if (element.scrollWidth > element.clientWidth) {
          element.scrollLeft = active.offsetLeft - (element.clientWidth - active.offsetWidth) / 2;
        }
      });
      observer.observe(element);
      return () => observer.disconnect();
    },
  );
  return (
    <ToggleGroup
      ref={(element) => setRow(element)}
      aria-label={t("Filter examples", "筛选示例")}
      class="catalog-filter relative min-w-0 gap-1.5"
      size="sm"
      deselectable
      value={props.selection.example ? [props.selection.example.id] : []}
      onValueChange={(next) => {
        const category = props.selection.category;
        const example = category.examples.find((item) => item.id === next[0]);
        props.onSelect({ category, example });
        window.scrollTo(0, 0);
      }}
    >
      <For each={props.selection.category.examples}>
        {(example) => (
          <Toggle
            value={example.id}
            data-example={example.id}
            class="shrink-0 rounded-full max-sm:min-h-11"
          >
            {example.label()}
          </Toggle>
        )}
      </For>
    </ToggleGroup>
  );
}

export function CatalogDirectory(props: DirectoryProps) {
  return (
    <Sidebar width="100%" floating class="catalog-sidebar sticky z-10">
      <SidebarContent class="py-2">
        <DirectoryItems
          selection={props.selection}
          onSelect={(next) => {
            props.onSelect(next);
            window.scrollTo(0, 0);
          }}
        />
      </SidebarContent>
    </Sidebar>
  );
}

export function CategoryPicker(props: DirectoryProps) {
  const [open, setOpen] = createSignal(false);
  let scrollAfterClose = false;
  return (
    <div class="catalog-compact min-w-0 flex-1">
      <Sheet
        side="bottom"
        open={open()}
        onOpenChange={(next) => setOpen(next)}
        onOpenChangeComplete={(isOpen) => {
          if (!isOpen && scrollAfterClose) {
            scrollAfterClose = false;
            window.scrollTo(0, 0);
          }
        }}
      >
        <SheetTrigger
          render={(p) => (
            <Button {...p} variant="secondary" class="w-full min-h-11 justify-start px-2">
              <span class="flex shrink-0 items-center gap-2">
                <ListIcon size={16} />
                <span class="sr-only">{t("Directory", "目录")}</span>
              </span>
              <span class="whitespace-normal text-left text-sm leading-tight">
                {props.selection.category.label()}
              </span>
            </Button>
          )}
        />
        <SheetBackdrop />
        <SheetContent>
          <div class="st-sheet-header">
            <SheetTitle>{t("Component directory", "组件目录")}</SheetTitle>
            <SheetClose icon aria-label={t("Close directory", "关闭目录")} />
          </div>
          <div class="min-h-0 overflow-y-auto">
            <DirectoryItems
              selection={props.selection}
              onSelect={(next) => {
                props.onSelect(next);
                scrollAfterClose = true;
                setOpen(false);
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
