import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type * as StudiaCore from "../src/index";

const EXPECTED_CORE_EXPORTS = [
  "StudiaProvider",
  "useStudia",
  "Accordion",
  "AccordionHeader",
  "AccordionItem",
  "AccordionPanel",
  "AccordionTrigger",
  "createAccordionController",
  "AlertDialog",
  "AlertDialogBackdrop",
  "AlertDialogClose",
  "AlertDialogContent",
  "AlertDialogDescription",
  "AlertDialogTitle",
  "AlertDialogTrigger",
  "confirm",
  "createConfirm",
  "Avatar",
  "AvatarFallback",
  "AvatarImage",
  "Badge",
  "Button",
  "Calendar",
  "CalendarDay",
  "CalendarGrid",
  "CalendarHeading",
  "createCalendarController",
  "Card",
  "Checkbox",
  "Collapsible",
  "CollapsiblePanel",
  "CollapsibleTrigger",
  "Combobox",
  "ComboboxInput",
  "ComboboxItem",
  "ComboboxList",
  "ComboboxTrigger",
  "Command",
  "CommandInput",
  "CommandItem",
  "CommandList",
  "createCommandController",
  "CopyButton",
  "copyTextToClipboard",
  "createCollapsibleController",
  "createComboboxController",
  "createDatePickerController",
  "createFileInputController",
  "createHoverCardController",
  "createNumberInputController",
  "createPaginationController",
  "createPasswordInputController",
  "createResizableController",
  "createScrollAreaController",
  "DatePicker",
  "DatePickerContent",
  "DatePickerInput",
  "DatePickerTrigger",
  "HoverCard",
  "HoverCardContent",
  "HoverCardTrigger",
  "resolveCopyText",
  "Dialog",
  "EmptyState",
  "Field",
  "FieldControl",
  "FieldDescription",
  "FieldError",
  "FieldGroup",
  "FieldLabel",
  "FieldLegend",
  "FieldSet",
  "FileInput",
  "FileInputDropzone",
  "FileInputItem",
  "FileInputList",
  "FileInputTrigger",
  "formatFileSize",
  "Input",
  "Kbd",
  "ariaKeyshortcuts",
  "formatShortcut",
  "registerShortcut",
  "shortcuts",
  "useShortcut",
  "useShortcutHint",
  "List",
  "Menu",
  "Meter",
  "NavigationBar",
  "NumberInput",
  "NumberInputControl",
  "NumberInputDecrement",
  "NumberInputGroup",
  "NumberInputIncrement",
  "Pagination",
  "PaginationLink",
  "PaginationList",
  "paginationRange",
  "PasswordInput",
  "PasswordInputControl",
  "PasswordInputToggle",
  "Popover",
  "Progress",
  "Radio",
  "Resizable",
  "ResizableHandle",
  "ResizablePanel",
  "ScrollArea",
  "ScrollAreaScrollbar",
  "ScrollAreaViewport",
  "SegmentedControl",
  "Select",
  "Separator",
  "Sheet",
  "Sidebar",
  "Skeleton",
  "Slider",
  "StatusDot",
  "Switch",
  "TabBar",
  "Tabs",
  "TabsIndicator",
  "TabsList",
  "TabsPanel",
  "TabsTab",
  "TabsTabIcon",
  "createTabsController",
  "Textarea",
  "Timeline",
  "TimelineConnector",
  "TimelineDescription",
  "TimelineItem",
  "TimelineMarker",
  "TimelineTime",
  "TimelineTitle",
  "createTimelineController",
  "Toast",
  "ToastAction",
  "ToastClose",
  "ToastDescription",
  "ToastProgress",
  "ToastRegion",
  "ToastTitle",
  "createToaster",
  "resolveToastPlacement",
  "toast",
  "Toggle",
  "ToggleGroup",
  "ToggleIcon",
  "createToggleController",
  "createToggleGroupController",
  "Toolbar",
  "Tooltip",
  "Tree",
  "TreeGroup",
  "TreeItem",
  "TreeItemCheckbox",
  "TreeItemIndicator",
  "TreeItemLabel",
  "createTreeController",
  "treeFromPaths",
  "visibleTreeRows",
] as const;

type ExportKey = (typeof EXPECTED_CORE_EXPORTS)[number];
type _VerifyExportsExistInTypes = Pick<typeof StudiaCore, ExportKey>;
const _typeGuard: _VerifyExportsExistInTypes | null = null;
void _typeGuard;

const COMPONENT_MODULES = [
  "Accordion/Accordion.tsx",
  "AlertDialog/AlertDialog.tsx",
  "Avatar/Avatar.tsx",
  "Badge/Badge.tsx",
  "Button/Button.tsx",
  "Calendar/Calendar.tsx",
  "Card/Card.tsx",
  "Checkbox/Checkbox.tsx",
  "Collapsible/Collapsible.tsx",
  "Combobox/Combobox.tsx",
  "Command/Command.tsx",
  "CopyButton/CopyButton.tsx",
  "DatePicker/DatePicker.tsx",
  "Dialog/Dialog.tsx",
  "EmptyState/EmptyState.tsx",
  "Field/Field.tsx",
  "FileInput/FileInput.tsx",
  "HoverCard/HoverCard.tsx",
  "Input/Input.tsx",
  "Kbd/Kbd.tsx",
  "List/List.tsx",
  "Menu/Menu.tsx",
  "Meter/Meter.tsx",
  "NavigationBar/NavigationBar.tsx",
  "NumberInput/NumberInput.tsx",
  "Pagination/Pagination.tsx",
  "PasswordInput/PasswordInput.tsx",
  "Popover/Popover.tsx",
  "Progress/Progress.tsx",
  "Radio/Radio.tsx",
  "Resizable/Resizable.tsx",
  "ScrollArea/ScrollArea.tsx",
  "SegmentedControl/SegmentedControl.tsx",
  "Select/Select.tsx",
  "Separator/Separator.tsx",
  "Sheet/Sheet.tsx",
  "Sidebar/Sidebar.tsx",
  "Skeleton/Skeleton.tsx",
  "Slider/Slider.tsx",
  "StatusDot/StatusDot.tsx",
  "Switch/Switch.tsx",
  "TabBar/TabBar.tsx",
  "Tabs/Tabs.tsx",
  "Textarea/Textarea.tsx",
  "Timeline/Timeline.tsx",
  "Toast/Toast.tsx",
  "Toggle/Toggle.tsx",
  "Toolbar/Toolbar.tsx",
  "Tooltip/Tooltip.tsx",
  "Tree/Tree.tsx",
] as const;

describe("studia-ui public core exports", () => {
  it("keeps all 50 component modules and barrel exports wired", () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const indexTs = readFileSync(resolve(rootDir, "src/index.ts"), "utf8");
    const componentsBarrel = readFileSync(resolve(rootDir, "src/components/index.ts"), "utf8");

    expect(indexTs).toContain('export * from "./components"');
    expect(indexTs).toContain('export * from "./provider"');
    expect(COMPONENT_MODULES).toHaveLength(50);

    for (const moduleRel of COMPONENT_MODULES) {
      expect(existsSync(resolve(rootDir, "src/components", moduleRel))).toBe(true);
      const importPath = `./${moduleRel.replace(/\.tsx$/, "")}`;
      expect(componentsBarrel).toContain(`from "${importPath}"`);
    }

    const providerTs = readFileSync(resolve(rootDir, "src/provider/StudiaProvider.tsx"), "utf8");
    const combined = `${componentsBarrel}\n${providerTs}`;
    for (const symbol of EXPECTED_CORE_EXPORTS) {
      expect(combined).toContain(symbol);
    }
  });

  it("exposes modular subpath exports whose files exist", () => {
    const rootDir = resolve(import.meta.dirname, "..");
    const pkg = JSON.parse(readFileSync(resolve(rootDir, "package.json"), "utf8")) as {
      exports: Record<string, string | { types: string; default: string }>;
    };

    const requiredSubpaths = [
      ".",
      "./study",
      "./optics",
      "./provider",
      "./styles.css",
      "./base.css",
      "./study.css",
      "./tokens.css",
      "./theme.css",
    ];

    for (const subpath of requiredSubpaths) {
      const target = pkg.exports[subpath];
      expect(target).toBeDefined();
      const targetPath = typeof target === "string" ? target : target.default;
      expect(existsSync(resolve(rootDir, targetPath))).toBe(true);
    }
  });
});
