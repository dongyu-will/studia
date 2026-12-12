import { createEffect, createSignal, For } from "solid-js";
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
import { language, t } from "./language";

const categories = [
  {
    icon: "M3 6h3m5 0h6M3 14h6m5 0h3M11 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM14 14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
    label: () => t("Basic controls", "基础控件"),
    examples: [
      { id: "buttons", label: () => t("Buttons", "按钮") },
      { id: "segments", label: () => t("Segmented controls", "分段选择") },
      { id: "highlight", label: () => t("Search highlights", "搜索高亮") },
    ],
  },
  {
    icon: "m10 2 8 4-8 4-8-4 8-4ZM2 10l8 4 8-4M2 14l8 4 8-4",
    label: () => t("Materials", "材质效果"),
    examples: [{ id: "glass", label: () => t("Glass toolbar", "玻璃工具栏") }],
  },
] as const;

type Example = (typeof categories)[number]["examples"][number];
export type ExampleId = Example["id"];

export interface CatalogSelection {
  category: (typeof categories)[number];
  example?: Example;
}

export const initialSelection: CatalogSelection = { category: categories[0] };

export function selectionSummary(selection: CatalogSelection) {
  if (selection.category.examples.length === 1) return selection.category.examples[0].label();
  const category = selection.category.label();
  if (selection.example) return `${category} / ${selection.example.label()}`;
  const count = selection.category.examples.length;
  return t(`${category} · ${count} examples`, `${category} · ${count} 组示例`);
}

interface DirectoryProps {
  selection: CatalogSelection;
  onSelect: (selection: CatalogSelection) => void;
}

function DirectoryItems(props: DirectoryProps) {
  return (
    <nav class="catalog-items" aria-label={t("Component directory", "组件目录")}>
      <SidebarGroup aria-label={t("Categories", "示例分类")}>
        <For each={categories}>
          {(category) => (
            <SidebarItem
              active={props.selection.category === category}
              leading={
                <svg
                  aria-hidden="true"
                  width="17"
                  height="17"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linejoin="round"
                  stroke-linecap="round"
                >
                  <path d={category.icon} />
                </svg>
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
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                >
                  <path d="M2 3h1m3 0h8M2 8h1m3 0h8M2 13h1m3 0h8" />
                </svg>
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
