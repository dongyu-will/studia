import { For } from "solid-js";
import {
  prefersReducedMotion,
  SegmentedControl,
  SegmentedControlItem,
  Sheet,
  SheetBackdrop,
  SheetClose,
  SheetContent,
  SheetTitle,
  useRouteFocus,
} from "studia-ui";
import {
  DirectoryItems,
  DirItem,
  isPlainLeftClick,
  resolveSelectionFocusTarget,
  scrollToDocSection,
  sectionLabel,
  selectionToHash,
  type CatalogSelection,
  type DirectorySection,
  type DocSectionId,
} from "./CatalogDirectory";
import { t } from "./language";

export interface CategoryPickerSheetProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  selection: CatalogSelection;
  section: DirectorySection;
  onSectionChange: (next: DirectorySection) => void;
  onSelect: (selection: CatalogSelection) => void;
}

export function CategoryPickerSheet(props: CategoryPickerSheetProps) {
  let pendingDocSection: DocSectionId | undefined;
  let pendingSelection: CatalogSelection | undefined;
  let scrollAfterClose = false;
  const { focusTarget } = useRouteFocus();

  const sheetTabs: readonly { readonly id: DirectorySection; readonly label: () => string }[] = [
    { id: "docs", label: () => t("Docs", "文档") },
    { id: "core", label: () => sectionLabel("core") },
    { id: "extensions", label: () => sectionLabel("extensions") },
    { id: "icons", label: () => sectionLabel("icons") },
  ];

  return (
    <Sheet
      side="bottom"
      open={props.open}
      onOpenChange={(next) => props.onOpenChange(next)}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen && pendingDocSection) {
          const target = pendingDocSection;
          pendingDocSection = undefined;
          pendingSelection = undefined;
          scrollAfterClose = false;
          scrollToDocSection(target);
          return;
        }
        if (!isOpen && scrollAfterClose) {
          const selected = pendingSelection;
          pendingSelection = undefined;
          scrollAfterClose = false;
          window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion() ? "auto" : "smooth",
          });
          if (selected) {
            focusTarget(resolveSelectionFocusTarget(selected));
          }
        }
      }}
    >
      <SheetBackdrop />
      <SheetContent
        finalFocus={() => {
          if (!pendingSelection) return undefined;
          const target = resolveSelectionFocusTarget(pendingSelection);
          if (target && target.getAttribute("tabindex") === null && target.tabIndex < 0) {
            target.setAttribute("tabindex", "-1");
          }
          return target ?? undefined;
        }}
      >
        <div class="st-sheet-header">
          <SheetTitle>{t("Directory", "导航目录")}</SheetTitle>
          <SheetClose icon aria-label={t("Close directory", "关闭目录")} />
        </div>

        <div class="flex flex-col gap-2 border-b border-st-separator px-4 pb-3">
          <DirItem
            href={selectionToHash({ kind: "overview" })}
            active={props.selection.kind === "overview"}
            onClick={(event) => {
              if (!isPlainLeftClick(event)) return;
              event.preventDefault();
              const next: CatalogSelection = { kind: "overview" };
              pendingSelection = next;
              props.onSelect(next);
              scrollAfterClose = true;
              props.onOpenChange(false);
            }}
          >
            {t("Intro & Overview", "项目介绍")}
          </DirItem>

          <SegmentedControl<DirectorySection>
            fullWidth
            aria-label={t("Primary sections", "一级分区")}
            value={props.section}
            onValueChange={(next) => {
              if (next) props.onSectionChange(next);
            }}
          >
            <For each={sheetTabs}>
              {(tab) => (
                <SegmentedControlItem value={tab.id} class="px-2 text-xs">
                  {tab.label()}
                </SegmentedControlItem>
              )}
            </For>
          </SegmentedControl>
        </div>

        <div class="min-h-0 overflow-y-auto pt-3 pb-4">
          <DirectoryItems
            selection={props.selection}
            section={props.section}
            onSelect={(next) => {
              pendingSelection = next;
              props.onSelect(next);
              pendingDocSection = next.kind === "docs" ? next.activeSectionId : undefined;
              scrollAfterClose = !pendingDocSection;
              props.onOpenChange(false);
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
