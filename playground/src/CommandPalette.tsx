import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
} from "@ui-sdk/solid/command";
import { For } from "solid-js";
import { Dialog, DialogBackdrop, DialogContent, DialogTitle, useRouteFocus } from "studia-ui";
import {
  CATALOG_CATEGORIES,
  DOC_SECTIONS,
  resolveSelectionFocusTarget,
  type CatalogSelection,
  type DocSectionId,
} from "./CatalogDirectory";
import "./CommandPalette.css";
import { t } from "./language";

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  onSelect: (selection: CatalogSelection) => void;
}

export function CommandPalette(props: CommandPaletteProps) {
  let pendingSelection: CatalogSelection | undefined;
  const { focusTarget } = useRouteFocus();

  function commitSelection(next: CatalogSelection) {
    pendingSelection = next;
    props.onSelect(next);
    props.onOpenChange(false);
  }

  function handleAction(value: string) {
    if (value === "__overview__") {
      commitSelection({ kind: "overview" });
      return;
    }

    if (value.startsWith("doc:")) {
      const sectionId = value.slice(4) as DocSectionId;
      commitSelection({ kind: "docs", activeSectionId: sectionId });
      return;
    }

    for (const category of CATALOG_CATEGORIES) {
      const matched = category.examples.find((item) => item.id === value);
      if (matched) {
        commitSelection({
          kind: "component",
          category,
          example: matched,
        });
        return;
      }
    }
  }

  return (
    <Dialog
      open={props.open}
      onOpenChange={(next) => props.onOpenChange(next)}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen && pendingSelection) {
          const selected = pendingSelection;
          pendingSelection = undefined;
          focusTarget(resolveSelectionFocusTarget(selected));
        }
      }}
    >
      <DialogBackdrop />
      <DialogContent
        finalFocus={() => {
          if (!pendingSelection) return undefined;
          const target = resolveSelectionFocusTarget(pendingSelection);
          if (target && target.getAttribute("tabindex") === null && target.tabIndex < 0) {
            target.setAttribute("tabindex", "-1");
          }
          return target ?? undefined;
        }}
        class="w-[min(34rem,calc(100vw-2rem))] overflow-hidden p-0"
      >
        <DialogTitle class="sr-only">
          {t("Search Studia components", "搜索 Studia 组件与示例")}
        </DialogTitle>
        <Command class="pg-command-palette" onAction={handleAction}>
          <CommandInput
            autofocus
            aria-label={t("Search components", "搜索组件")}
            placeholder={t(
              "Search components, cards, icons (e.g. BentoGridCanvas, Meter)…",
              "搜索组件、数据卡片或图标（如 BentoGridCanvas、按钮、题卡）…",
            )}
          />
          <CommandEmpty>{t("No matching components.", "没有匹配的组件或示例")}</CommandEmpty>
          <CommandList class="max-h-80">
            <CommandGroup>
              <CommandGroupLabel>{t("Start", "起始页")}</CommandGroupLabel>
              <CommandItem
                value="__overview__"
                keywords={["intro", "overview", "介绍", "总览", "home"]}
              >
                <CommandItemText>
                  {t("Intro & Overview · System Gallery", "项目介绍 · 系统主题与组件画廊")}
                </CommandItemText>
              </CommandItem>
            </CommandGroup>
            <CommandGroup>
              <CommandGroupLabel>{t("Documentation", "使用文档")}</CommandGroupLabel>
              <For each={DOC_SECTIONS}>
                {(section) => (
                  <CommandItem value={`doc:${section.id}`} keywords={[...section.keywords]}>
                    <CommandItemText>{section.label()}</CommandItemText>
                    <span class="ms-auto text-[11px] font-mono text-st-subtle-foreground">
                      docs
                    </span>
                  </CommandItem>
                )}
              </For>
            </CommandGroup>
            <For each={CATALOG_CATEGORIES}>
              {(category) => (
                <CommandGroup>
                  <CommandGroupLabel>{category.label()}</CommandGroupLabel>
                  <For each={category.examples}>
                    {(example) => (
                      <CommandItem value={example.id} keywords={[...example.keywords]}>
                        <CommandItemText>{example.label()}</CommandItemText>
                        <span class="ms-auto text-[11px] font-mono text-st-subtle-foreground">
                          {category.importPath}
                        </span>
                      </CommandItem>
                    )}
                  </For>
                </CommandGroup>
              )}
            </For>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
