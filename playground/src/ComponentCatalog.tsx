import { createSignal, For, onCleanup, Show } from "solid-js";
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
  AvatarImage,
  Badge,
  Button,
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  CheckboxGroup,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Combobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  CopyButton,
  createConfirm,
  createToaster,
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  EmptyState,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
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
  Input,
  Kbd,
  liquidGlass,
  List,
  ListItem,
  ListSection,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuShortcut,
  MenuTrigger,
  Meter,
  NavigationBar,
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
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
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  Progress,
  Radio,
  RadioGroup,
  Resizable,
  ResizableHandle,
  ResizablePanel,
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  Separator,
  Sheet,
  SheetBackdrop,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  Skeleton,
  Slider,
  StatusDot,
  Switch,
  TabBar,
  TabBarAction,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  TabsTabIcon,
  Textarea,
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  ToastRegion,
  Toggle,
  ToggleGroup,
  ToggleIcon,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
  useStudia,
  type ListData,
} from "studia-ui";

function SparkIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

const SORT_ITEMS = [
  { value: "edited", label: "Date Edited" },
  { value: "created", label: "Date Created" },
  { value: "title", label: "Title" },
] as const;

const GROUPING_ITEMS = [
  { value: "date", label: "Group by Date" },
  { value: "locked", label: "Locked Only", disabled: true },
] as const;

const SORT_LIST_DATA: ListData = [
  ...SORT_ITEMS,
  { type: "separator" },
  { type: "group", label: "Grouping", items: [...GROUPING_ITEMS] },
];

export interface ComponentCatalogProps {
  title?: string;
  subtitle?: string;
}

export function ComponentCatalog(props: ComponentCatalogProps) {
  const studia = useStudia();
  const overlayGlassRef = liquidGlass({
    bezelWidth: 16,
    strength: 1.05,
    blur: 1.6,
    dispersion: 0.08,
  });

  const [searchQuery, setSearchQuery] = createSignal("");
  const [folderName, setFolderName] = createSignal("Design Notes");
  const [density, setDensity] = createSignal<string | null>("balanced");
  const [brightness, setBrightness] = createSignal(72);
  const [volumeRange, setVolumeRange] = createSignal<number[]>([25, 80]);
  const [sortOrder, setSortOrder] = createSignal<string | null>("edited");
  const [icloudSync, setIcloudSync] = createSignal(true);
  const [smartLists, setSmartLists] = createSignal(true);
  const [saveCount, setSaveCount] = createSignal(0);
  const [note, setNote] = createSignal("Quiet surfaces keep focus on typography and tasks.");
  const [notesSubmitted, setNotesSubmitted] = createSignal(0);
  const [selectedCategories, setSelectedCategories] = createSignal<string[]>(["notes", "tasks"]);
  const [defaultView, setDefaultView] = createSignal<string | null>("gallery");
  const [lastMenuAction, setLastMenuAction] = createSignal("None yet");
  const [showWordCount, setShowWordCount] = createSignal(true);
  const [dialogDraft, setDialogDraft] = createSignal("Shared Project Folder");
  const [syncProgress, setSyncProgress] = createSignal(64);
  const [lastListItem, setLastListItem] = createSignal("Tap a grouped row");
  const [cardTaps, setCardTaps] = createSignal(0);
  const [activeNav, setActiveNav] = createSignal<"notes" | "pinned" | "tasks" | "folders">("notes");
  const [sidebarCollapsed, setSidebarCollapsed] = createSignal(false);
  const [composeActive, setComposeActive] = createSignal(false);
  const [toolbarBold, setToolbarBold] = createSignal(true);
  const [toolbarItalic, setToolbarItalic] = createSignal(false);

  const [studyEmail, setStudyEmail] = createSignal("student@studia.dev");
  const [studyGoal, setStudyGoal] = createSignal("30");
  const [fieldSubmitted, setFieldSubmitted] = createSignal<string | null>(null);
  const [bookmarked, setBookmarked] = createSignal(false);
  const [textFormats, setTextFormats] = createSignal<string[]>(["bold"]);
  const [alignMode, setAlignMode] = createSignal<string[]>(["left"]);
  const [activeTab, setActiveTab] = createSignal<string | null>("overview");
  const [openAccordion, setOpenAccordion] = createSignal<string[]>(["schedule"]);
  const [confirmOutcome, setConfirmOutcome] = createSignal("Ready");
  const [showSkeleton, setShowSkeleton] = createSignal(true);
  const [copiedFormulaCount, setCopiedFormulaCount] = createSignal(0);
  const [selectedSubject, setSelectedSubject] = createSignal<string | null>("calculus");
  const [dailyCardTarget, setDailyCardTarget] = createSignal<number | null>(30);
  const [syncPassphrase, setSyncPassphrase] = createSignal("studia-calm-2026");
  const [notesExpanded, setNotesExpanded] = createSignal(true);
  const [currentPage, setCurrentPage] = createSignal(2);
  const [retentionRate, setRetentionRate] = createSignal(88);
  const [lastCommand, setLastCommand] = createSignal("None yet");
  const [studyDate, setStudyDate] = createSignal<string | null>("2026-12-11");
  const [pickerDate, setPickerDate] = createSignal<string | null>("2026-12-18");
  const [selectedSyllabusNode, setSelectedSyllabusNode] = createSignal<string | null>(
    "calculus/parts",
  );

  const commandActions = [
    { value: "review-due", label: "Review Due Cards", shortcut: "mod+r" },
    { value: "new-deck", label: "Create Practice Set", shortcut: "mod+n" },
    { value: "open-formulas", label: "Open Formula Sheet", shortcut: "mod+f" },
  ];

  const commandNavigation = [
    { value: "jump-analytics", label: "Retention Analytics", shortcut: "mod+2" },
    { value: "export-notes", label: "Export Markdown Summary", shortcut: "mod+e" },
  ];

  const syllabusTree = [
    {
      value: "calculus",
      label: "Calculus II",
      children: [
        { value: "calculus/substitution", label: "U-Substitution" },
        { value: "calculus/parts", label: "Integration by Parts" },
        { value: "calculus/taylor", label: "Taylor Polynomials" },
      ],
    },
    {
      value: "linear-algebra",
      label: "Linear Algebra",
      children: [
        { value: "linear-algebra/eigen", label: "Eigenvalues & Diagonalization" },
        { value: "linear-algebra/svd", label: "Singular Value Decomposition" },
      ],
    },
  ];

  const sessionEvents = [
    {
      value: "evt-mastered",
      tone: "success" as const,
      title: "Mastered Integration by Parts",
      dateTime: "2026-12-11T10:15",
      time: "10:15",
      description: "Scored 4/4 on timed recall checks; next interval scheduled in 6 days.",
    },
    {
      value: "evt-hint",
      tone: "warning" as const,
      title: "Reviewed Boundary Substitution Hint",
      dateTime: "2026-12-11T10:04",
      time: "10:04",
      description: "Verified u-limit transformation before evaluating definite bounds.",
    },
    {
      value: "evt-started",
      tone: "accent" as const,
      title: "Started Morning Practice Deck",
      dateTime: "2026-12-11T09:50",
      time: "09:50",
      description: "Loaded 12 overdue calculus and linear algebra prompts.",
    },
  ];

  const subjectItems = [
    { value: "calculus", label: "Calculus · Integration" },
    { value: "linear-algebra", label: "Linear Algebra · Eigenvalues" },
    { value: "probability", label: "Probability · Bayes Theorem" },
    { value: "organic-chem", label: "Organic Chemistry · Stereoisomers" },
    { value: "algorithms", label: "Algorithms · Dynamic Programming" },
  ];

  const syllabusOutline = [
    "1. Fundamental Theorem & Substitution",
    "2. Integration by Parts & Tabular Checks",
    "3. Improper Integrals & Convergence Tests",
    "4. Differential Equations & Slope Fields",
    "5. Taylor Polynomial Remainder Bounds",
    "6. Parametric Arc Length & Surface Area",
  ];

  const catalogToast = createToaster();
  const confirmReset = createConfirm<{ itemName: string }>();
  onCleanup(() => {
    catalogToast.dismiss();
  });

  const isClassic = () => studia.material() === "classic";

  const simulateSave = () =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setSaveCount((n) => n + 1);
        resolve();
      }, 900);
    });

  const handleConfirmReset = async () => {
    const ok = await confirmReset({ itemName: "Practice Deck" });
    setConfirmOutcome(ok ? "Reset confirmed" : "Canceled");
    if (ok) {
      catalogToast.success("Practice Deck reset", {
        description: "Progress cleared for a fresh review pass.",
      });
    }
  };

  const triggerPromiseToast = () => {
    catalogToast.promise(
      () => new Promise<string>((resolve) => setTimeout(() => resolve("48 cards synced"), 1000)),
      {
        loading: "Syncing deck...",
        success: (summary) => `Sync complete (${summary})`,
        error: "Sync failed",
      },
    );
  };

  return (
    <div class="flex flex-col gap-4">
      <header class="st-surface flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <div>
          <h2 class="text-base font-semibold tracking-tight text-st-foreground">
            {props.title ?? "Component Reference"}
          </h2>
          <p class="text-xs text-st-muted">
            {props.subtitle ??
              "All 50 adaptive components under the active Apple app style and accent"}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 text-xs text-st-muted">
          <Badge tone="neutral" size="sm">
            {studia.platform()}
          </Badge>
          <Badge tone="neutral" size="sm">
            {studia.theme()}
          </Badge>
          <Badge tone="accent" size="sm">
            {studia.material()}
          </Badge>
          <Badge tone="neutral" size="sm">
            {studia.accent()}
          </Badge>
        </div>
      </header>

      <section class="st-surface flex flex-col gap-3 p-4">
        <div>
          <h3 class="text-sm font-semibold text-st-foreground">
            Material &amp; Chrome Over Paper Content
          </h3>
          <p class="text-xs text-st-muted">
            Compare Liquid Glass, Classic (iOS 18 / macOS Sequoia), and Solid surfaces over calm
            editorial text.
          </p>
        </div>

        <div class="pb-1">
          <div class="rounded-[calc(var(--st-panel-radius)-4px)] border border-st-separator bg-st-background px-4 pt-3.5 pb-11">
            <p class="text-xs font-semibold text-st-foreground">Weekly Reading &amp; Notes</p>
            <p class="mt-1 text-xs leading-relaxed text-st-muted">
              Apple first-party apps keep paper and grouped lists matte and quiet, reserving
              translucency for floating navigation chrome, action pills, and popovers.
            </p>
          </div>

          <div
            ref={overlayGlassRef}
            data-testid="floating-chrome-sample"
            class={[
              "st-glass relative z-10 mx-auto -mt-8 flex max-w-lg flex-wrap items-center justify-between gap-2 px-4 py-2",
              isClassic() ? "rounded-[var(--st-panel-radius)]" : "rounded-full",
            ]}
          >
            <span class="text-xs font-medium text-st-foreground">
              Floating Chrome · {studia.material()}
            </span>
            <div class="flex items-center gap-2">
              <Button variant="glass" shape={isClassic() ? "rounded" : "capsule"} size="sm">
                Secondary
              </Button>
              <Button variant="primary" size="sm">
                Apply
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div>
          <h3 class="text-sm font-semibold text-st-foreground">Inputs</h3>
          <p class="text-xs text-st-muted">
            Recessed Apple search field with clear button and clean bordered text inputs
          </p>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-medium text-st-foreground">
              Search Notes
              <Input
                type="search"
                class="mt-1"
                leading={<SearchIcon />}
                clearable
                clearLabel="Clear search"
                placeholder="Search"
                value={searchQuery()}
                onValueChange={(v) => setSearchQuery(v)}
              />
            </label>
            <span class="text-[11px] text-st-muted">Query: {searchQuery() || "(empty)"}</span>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-medium text-st-foreground">
              Folder Name
              <Input
                class="mt-1"
                value={folderName()}
                onValueChange={(v) => setFolderName(v)}
                trailing={<span class="text-[11px]">iCloud</span>}
              />
            </label>
            <span class="text-[11px] text-st-muted">Folder: {folderName()}</span>
          </div>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">Segmented Control &amp; Select</h3>
            <p class="text-xs text-st-muted">
              Sliding indicator &amp; adaptive Select (Popover on desktop, Sheet on mobile)
            </p>
          </div>
          <span class="text-xs text-st-muted">
            {density()} · {sortOrder()}
          </span>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 sm:items-end">
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-st-foreground">List Density</span>
            <SegmentedControl
              aria-label="List Density"
              value={density()}
              onValueChange={(next) => setDensity(next)}
              fullWidth
            >
              <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
              <SegmentedControlItem value="balanced">Balanced</SegmentedControlItem>
              <SegmentedControlItem value="spacious">Spacious</SegmentedControlItem>
            </SegmentedControl>
          </div>

          <div class="st-select-field">
            <Select
              items={SORT_LIST_DATA}
              value={sortOrder()}
              onValueChange={(next) => setSortOrder(next)}
            >
              <SelectLabel>Sort Notes By</SelectLabel>
              <SelectTrigger>
                <SelectValue placeholder="Choose sort order" />
              </SelectTrigger>
              <SelectContent>
                <For each={SORT_ITEMS}>
                  {(item) => <SelectItem value={item.value}>{item.label}</SelectItem>}
                </For>
                <SelectSeparator />
                <SelectGroup>
                  <SelectGroupLabel>Grouping</SelectGroupLabel>
                  <For each={GROUPING_ITEMS}>
                    {(item) => (
                      <SelectItem
                        value={item.value}
                        disabled={"disabled" in item ? item.disabled : false}
                      >
                        {item.label}
                      </SelectItem>
                    )}
                  </For>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div>
          <h3 class="text-sm font-semibold text-st-foreground">Sliders</h3>
          <p class="text-xs text-st-muted">
            Classic circular knob vs Liquid Glass pill thumb with drag lens
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <Slider
            label="Text Contrast"
            showValue
            min={0}
            max={100}
            step={1}
            value={brightness()}
            onValueChange={(val) => setBrightness(val)}
          />
          <Slider
            label="Focus Window"
            showValue
            min={0}
            max={100}
            step={5}
            value={volumeRange()}
            thumbLabels={["Start", "End"]}
            onValueChange={(val) => setVolumeRange(val)}
          />
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">Buttons</h3>
            <p class="text-xs text-st-muted">
              Crisp white secondary surface, accent-calibrated primary, and UI SDK async pending
            </p>
          </div>
          <span class="text-xs text-st-muted tabular-nums">Saved: {saveCount()}</span>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <Button variant="primary" leadingIcon={<SparkIcon />} onClick={simulateSave}>
            Save Changes
          </Button>
          <Button variant="secondary" trailingIcon={<ChevronRightIcon />}>
            Details
          </Button>
          <Button variant="glass" shape={isClassic() ? "rounded" : "capsule"}>
            Glass Pill
          </Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="destructive">Delete</Button>
          <Button variant="primary" loading>
            Syncing
          </Button>
          <Button variant="secondary" disabled>
            Disabled
          </Button>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 border-t border-st-separator pt-3">
          <Button size="sm" variant="secondary">
            Small
          </Button>
          <Button size="md" variant="secondary">
            Medium
          </Button>
          <Button size="lg" variant="secondary">
            Large
          </Button>
        </div>
      </section>

      <section class="st-surface flex flex-col divide-y divide-st-separator px-4">
        <div class="py-3">
          <h3 class="text-sm font-semibold text-st-foreground">Switches</h3>
          <p class="text-xs text-st-muted">
            Apple Settings grouped toggle rows (Classic circle vs Liquid Glass pill)
          </p>
        </div>

        <div class="py-3">
          <Switch
            class="w-full"
            checked={icloudSync()}
            onCheckedChange={(checked) => setIcloudSync(checked)}
          >
            iCloud Sync ({icloudSync() ? "On" : "Off"})
          </Switch>
        </div>

        <div class="py-3">
          <Switch
            class="w-full"
            checked={smartLists()}
            onCheckedChange={(checked) => setSmartLists(checked)}
          >
            Group Notes by Date
          </Switch>
        </div>

        <div class="py-3">
          <Switch class="w-full" defaultChecked={false}>
            On My Mac Account
          </Switch>
        </div>

        <div class="py-3">
          <Switch class="w-full" defaultChecked disabled>
            End-to-End Encryption (Managed)
          </Switch>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-5 p-4">
        <div>
          <h3 class="text-sm font-semibold text-st-foreground">
            Forms: Textarea, Checkbox &amp; Radio
          </h3>
          <p class="text-xs text-st-muted">
            Auto-resizing note editor, parent indeterminate checkbox groups, and arrow-key radios
          </p>
        </div>

        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-medium text-st-foreground">
              Quick Note (Cmd/Ctrl + Enter to save)
            </span>
            <span class="text-st-muted tabular-nums">
              {note().length} chars · saved {notesSubmitted()}
            </span>
          </div>
          <Textarea
            aria-label="Quick Note"
            autoResize
            submitShortcut="mod+enter"
            placeholder="Write a quick note..."
            value={note()}
            onValueChange={(val) => setNote(val)}
            onSubmit={() => setNotesSubmitted((n) => n + 1)}
          />
        </div>

        <div class="grid gap-5 border-t border-st-separator pt-4 sm:grid-cols-2">
          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="font-medium text-st-foreground">Include in Search</span>
              <span class="text-st-muted">{selectedCategories().join(", ") || "none"}</span>
            </div>
            <CheckboxGroup
              aria-label="Include in Search"
              value={selectedCategories()}
              allValues={["notes", "tasks", "scans"]}
              onValueChange={(vals) => setSelectedCategories(vals)}
            >
              <Checkbox parent>Select all sources</Checkbox>
              <div class="flex flex-col gap-1 pl-4">
                <Checkbox value="notes" description="Titles, body copy, and inline tags">
                  Notes
                </Checkbox>
                <Checkbox value="tasks">Checklists</Checkbox>
                <Checkbox value="scans">Scanned Documents</Checkbox>
              </div>
            </CheckboxGroup>
          </div>

          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="font-medium text-st-foreground">Default View</span>
              <span class="text-st-muted">{defaultView()}</span>
            </div>
            <RadioGroup
              aria-label="Default View"
              value={defaultView()}
              onValueChange={(val) => setDefaultView(val)}
            >
              <Radio value="list" description="Dense scannable rows with date snippets">
                View as List
              </Radio>
              <Radio value="gallery" description="Visual note thumbnails grouped by date">
                View as Gallery
              </Radio>
              <Radio value="compact">Compact Rows</Radio>
            </RadioGroup>
          </div>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">
              Overlays: Popover, Dialog, Menu, Sheet &amp; Tooltip
            </h3>
            <p class="text-xs text-st-muted">
              Readable frosted popovers and adaptive Sheet side (
              {studia.platform() === "mobile" ? "bottom" : "right"})
            </p>
          </div>
          <span class="text-xs text-st-muted">
            Menu: {lastMenuAction()} · Count: {showWordCount() ? "On" : "Off"}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <Popover>
            <PopoverTrigger
              render={(p) => (
                <Button {...p} variant="secondary">
                  Quick Filter
                </Button>
              )}
            />
            <PopoverContent>
              <PopoverTitle>Filter Summary</PopoverTitle>
              <PopoverDescription>
                Anchored popover inheriting the active theme, material, and accent scope.
              </PopoverDescription>
              <div class="flex justify-end pt-1">
                <PopoverClose
                  render={(p) => (
                    <Button {...p} size="sm" variant="primary">
                      Done
                    </Button>
                  )}
                />
              </div>
            </PopoverContent>
          </Popover>

          <Dialog>
            <DialogTrigger
              render={(p) => (
                <Button {...p} variant="secondary">
                  Rename Folder
                </Button>
              )}
            />
            <DialogBackdrop />
            <DialogContent>
              <div class="st-dialog-header">
                <div>
                  <DialogTitle>Rename Folder</DialogTitle>
                  <DialogDescription>
                    Update the folder name synced across desktop and mobile.
                  </DialogDescription>
                </div>
                <DialogClose icon />
              </div>
              <Input
                aria-label="Folder Title"
                value={dialogDraft()}
                onValueChange={(v) => setDialogDraft(v)}
              />
              <div class="st-dialog-footer">
                <DialogClose
                  render={(p) => (
                    <Button {...p} variant="secondary">
                      Cancel
                    </Button>
                  )}
                />
                <DialogClose
                  render={(p) => (
                    <Button {...p} variant="primary">
                      Save
                    </Button>
                  )}
                />
              </div>
            </DialogContent>
          </Dialog>

          <Menu>
            <MenuTrigger
              render={(p) => (
                <Button {...p} variant="secondary">
                  Actions Menu
                </Button>
              )}
            />
            <MenuContent>
              <MenuItem onSelect={() => setLastMenuAction("Duplicate")}>
                Duplicate Note
                <MenuShortcut>⌘D</MenuShortcut>
              </MenuItem>
              <MenuCheckboxItem
                value="word-count"
                checked={showWordCount()}
                onCheckedChange={(checked) => setShowWordCount(checked)}
              >
                Show Word Count
              </MenuCheckboxItem>
              <MenuSeparator />
              <MenuItem destructive onSelect={() => setLastMenuAction("Delete")}>
                Move to Trash
              </MenuItem>
            </MenuContent>
          </Menu>

          <Sheet>
            <SheetTrigger
              render={(p) => (
                <Button {...p} variant="secondary">
                  Inspector Sheet
                </Button>
              )}
            />
            <SheetBackdrop />
            <SheetContent>
              <div class="st-sheet-header">
                <div>
                  <SheetTitle>Inspector Sheet</SheetTitle>
                  <SheetDescription>
                    {studia.platform() === "mobile"
                      ? "Draggable bottom sheet with safe-area padding."
                      : "Docked right-edge inspector drawer on desktop."}
                  </SheetDescription>
                </div>
                <SheetClose icon />
              </div>
              <div class="rounded-[var(--st-field-radius)] bg-st-surface-subtle p-3 text-xs text-st-muted">
                Selected folder: <strong class="text-st-foreground">{dialogDraft()}</strong>
              </div>
              <div class="st-sheet-footer">
                <SheetClose
                  render={(p) => (
                    <Button {...p} variant="primary">
                      Done
                    </Button>
                  )}
                />
              </div>
            </SheetContent>
          </Sheet>

          <Tooltip>
            <TooltipTrigger
              render={(p) => (
                <Button {...p} variant="ghost" size="sm">
                  Keyboard Tip
                </Button>
              )}
            />
            <TooltipContent>
              Quick Note
              <TooltipShortcut shortcut="mod+n" />
            </TooltipContent>
          </Tooltip>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-5 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">
              Content: Badge, Progress, Separator, List &amp; Card
            </h3>
            <p class="text-xs text-st-muted">
              Calm Apple Settings inset groups, semantic badges, and single-layer cards
            </p>
          </div>
          <Badge tone="accent" dot>
            Synced {syncProgress()}%
          </Badge>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <Badge>Neutral</Badge>
          <Badge tone="accent" dot>
            Pinned
          </Badge>
          <Badge tone="success" variant="subtle">
            Synced
          </Badge>
          <Badge tone="warning" variant="subtle">
            Draft
          </Badge>
          <Badge tone="destructive" variant="subtle">
            Locked
          </Badge>
          <Separator orientation="vertical" class="h-4" />
          <Badge tone="accent" variant="solid" size="sm">
            Solid
          </Badge>
          <Badge tone="success" variant="outline" size="sm">
            WCAG AA
          </Badge>
        </div>

        <Separator />

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="flex flex-col gap-3">
            <Progress label="iCloud Upload" showValue value={syncProgress()} max={100} />
            <div class="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setSyncProgress((p) => Math.max(0, p - 10))}
              >
                -10%
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setSyncProgress((p) => Math.min(100, p + 10))}
              >
                +10%
              </Button>
            </div>
            <Progress
              label="Attachments"
              showValue
              tone="success"
              size="sm"
              value={100}
              max={100}
            />
            <Progress label="Indexing Notes" value={null} size="sm" />
          </div>

          <Card
            interactive
            onClick={() => setCardTaps((n) => n + 1)}
            role="button"
            tabindex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setCardTaps((n) => n + 1);
              }
            }}
          >
            <CardHeader>
              <div class="flex items-center justify-between gap-2">
                <CardTitle>Interactive Note Card</CardTitle>
                <Badge tone="neutral" size="sm">
                  Taps: {cardTaps()}
                </Badge>
              </div>
              <CardDescription>
                Single-layer paper surface with hairline ring and subtle press feedback.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p class="text-xs text-st-muted">
                Click or press Enter/Space to verify keyboard focus and tactile press response.
              </p>
            </CardContent>
            <CardFooter>
              <Badge tone="success" variant="outline" size="sm">
                WCAG AA
              </Badge>
            </CardFooter>
          </Card>
        </div>

        <ListSection
          title={`Grouped Settings · ${lastListItem()}`}
          footer="Hairline-inset grouped rows without heavy drop shadows."
        >
          <List>
            <ListItem
              leading={<SparkIcon />}
              description="Keep Quick Notes pinned above recent folders"
              trailing={
                <Badge tone="accent" size="sm">
                  4 pinned
                </Badge>
              }
              chevron
              onClick={() => setLastListItem("Opened Pinned Notes")}
            >
              Pinned Notes
            </ListItem>
            <ListItem
              leading={<SearchIcon />}
              description="Sort by date edited, created, or title"
              chevron
              onClick={() => setLastListItem("Opened Sort Settings")}
            >
              Sort &amp; Grouping
            </ListItem>
            <ListItem description="Managed by organization policy" disabled interactive>
              Shared Account Policy
            </ListItem>
          </List>
        </ListSection>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">
              App Shell: NavigationBar, Sidebar, Toolbar &amp; TabBar
            </h3>
            <p class="text-xs text-st-muted">
              Desktop sidebar, roving-focus toolbar, frosted navigation bar, and draggable tab bar
            </p>
          </div>
          <Badge tone="accent" size="sm">
            Tab: {activeNav()} {composeActive() ? "+ Compose" : ""}
          </Badge>
        </div>

        <div class="overflow-hidden rounded-[var(--st-panel-radius)] border border-st-border bg-st-background">
          <NavigationBar
            title={`Notes · ${activeNav()}`}
            subtitle={isClassic() ? "Classic Shell" : "Liquid Glass Shell"}
            leading={
              <Button size="sm" variant="ghost" onClick={() => setSidebarCollapsed((c) => !c)}>
                {sidebarCollapsed() ? "Expand" : "Collapse"}
              </Button>
            }
            trailing={
              <Button size="sm" variant="primary" onClick={() => setComposeActive((v) => !v)}>
                {composeActive() ? "Editing" : "Compose"}
              </Button>
            }
          />

          <div class="flex min-h-56">
            <Sidebar collapsed={sidebarCollapsed()}>
              <SidebarHeader>
                <span class="st-sidebar-item-label text-xs font-semibold text-st-foreground">
                  Folders
                </span>
              </SidebarHeader>
              <SidebarContent>
                <SidebarGroup label="iCloud">
                  <SidebarItem
                    active={activeNav() === "notes"}
                    leading={<SparkIcon />}
                    onClick={() => setActiveNav("notes")}
                  >
                    Notes
                  </SidebarItem>
                  <SidebarItem
                    active={activeNav() === "pinned"}
                    leading={<SearchIcon />}
                    trailing={
                      <Badge tone="accent" size="sm">
                        4
                      </Badge>
                    }
                    onClick={() => setActiveNav("pinned")}
                  >
                    Pinned
                  </SidebarItem>
                  <SidebarItem
                    active={activeNav() === "tasks"}
                    leading={<ChevronRightIcon />}
                    onClick={() => setActiveNav("tasks")}
                  >
                    Tasks
                  </SidebarItem>
                  <SidebarItem
                    active={activeNav() === "folders"}
                    leading={<SparkIcon />}
                    onClick={() => setActiveNav("folders")}
                  >
                    Archive
                  </SidebarItem>
                </SidebarGroup>
              </SidebarContent>
              <SidebarFooter>
                <span class="st-sidebar-item-label text-[11px] text-st-muted">iCloud Synced</span>
              </SidebarFooter>
            </Sidebar>

            <div class="flex flex-1 flex-col justify-between gap-4 p-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <Toolbar
                  aria-label="Editor formatting"
                  variant={isClassic() ? "surface" : "glass"}
                  floating={!isClassic()}
                >
                  <ToolbarButton
                    aria-pressed={toolbarBold() ? "true" : "false"}
                    onClick={() => setToolbarBold((v) => !v)}
                  >
                    Bold
                  </ToolbarButton>
                  <ToolbarButton
                    aria-pressed={toolbarItalic() ? "true" : "false"}
                    onClick={() => setToolbarItalic((v) => !v)}
                  >
                    Italic
                  </ToolbarButton>
                  <ToolbarSeparator />
                  <ToolbarButton onClick={() => setActiveNav("pinned")}>Pinned</ToolbarButton>
                </Toolbar>
                <span class="text-xs text-st-muted">
                  Style: {toolbarBold() ? "B" : "-"} / {toolbarItalic() ? "I" : "-"}
                </span>
              </div>

              <TabBar
                aria-label="Mobile companion tabs"
                floating={!isClassic()}
                value={activeNav()}
                onValueChange={(next) => setActiveNav(next)}
                items={[
                  { value: "notes", label: "Notes", icon: <SparkIcon /> },
                  { value: "pinned", label: "Pinned", icon: <SearchIcon /> },
                  { value: "tasks", label: "Tasks", icon: <ChevronRightIcon /> },
                  { value: "folders", label: "Archive", icon: <SparkIcon /> },
                ]}
                action={
                  <TabBarAction
                    aria-label="Toggle compose"
                    active={composeActive()}
                    onClick={() => setComposeActive((v) => !v)}
                  >
                    <SparkIcon />
                  </TabBarAction>
                }
              />
            </div>
          </div>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">
              Forms &amp; Validation: Field &amp; FieldSet
            </h3>
            <p class="text-xs text-st-muted">
              Accessible label, description, native constraint validation, and fieldset grouping
            </p>
          </div>
          <Show when={fieldSubmitted()}>
            {(msg) => (
              <Badge tone="success" size="sm">
                {msg()}
              </Badge>
            )}
          </Show>
        </div>

        <form
          class="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setFieldSubmitted(`${studyEmail()} · ${studyGoal()} cards/day`);
            catalogToast.success("Study preferences saved", {
              description: `${studyGoal()} daily cards for ${studyEmail()}`,
            });
          }}
        >
          <FieldSet>
            <FieldLegend>Study Reminders</FieldLegend>
            <FieldGroup class="grid gap-3 sm:grid-cols-2">
              <Field name="study-email">
                <FieldLabel requiredMark>Reminder Email</FieldLabel>
                <Input
                  type="email"
                  required
                  placeholder="student@studia.dev"
                  value={studyEmail()}
                  onValueChange={(v) => setStudyEmail(v)}
                />
                <FieldDescription>Daily digest for overdue review items.</FieldDescription>
                <FieldError match="valueMissing">Please enter an email address.</FieldError>
                <FieldError match="typeMismatch">Enter a valid email address.</FieldError>
              </Field>

              <Field name="daily-goal">
                <FieldLabel requiredMark>Daily Card Goal</FieldLabel>
                <Input
                  type="number"
                  min={5}
                  max={200}
                  required
                  value={studyGoal()}
                  onValueChange={(v) => setStudyGoal(v)}
                />
                <FieldDescription>Between 5 and 200 items per session.</FieldDescription>
                <FieldError />
              </Field>
            </FieldGroup>
          </FieldSet>

          <div class="flex justify-end">
            <Button type="submit" size="sm" variant="primary">
              Validate &amp; Save
            </Button>
          </div>
        </form>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">Toggle &amp; ToggleGroup</h3>
            <p class="text-xs text-st-muted">
              Standalone pressable toggles and roving-focus single/multiple toggle groups
            </p>
          </div>
          <span class="text-xs text-st-muted">
            {bookmarked() ? "Starred" : "Unstarred"} · Formats: {textFormats().join(", ") || "none"}{" "}
            · Align: {alignMode()[0] ?? "none"}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <Toggle
            variant="outline"
            pressed={bookmarked()}
            onPressedChange={(next) => setBookmarked(next)}
          >
            <ToggleIcon>
              <SparkIcon />
            </ToggleIcon>
            {bookmarked() ? "Starred" : "Star Deck"}
          </Toggle>

          <ToggleGroup
            multiple
            attached
            aria-label="Formatting options"
            value={textFormats()}
            onValueChange={(next) => setTextFormats(next)}
          >
            <Toggle value="bold">Bold</Toggle>
            <Toggle value="italic">Italic</Toggle>
            <Toggle value="underline">Underline</Toggle>
          </ToggleGroup>

          <ToggleGroup
            deselectable={false}
            variant="subtle"
            aria-label="Reading alignment"
            value={alignMode()}
            onValueChange={(next) => setAlignMode(next)}
          >
            <Toggle value="left">Left</Toggle>
            <Toggle value="center">Center</Toggle>
            <Toggle value="right">Right</Toggle>
          </ToggleGroup>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-5 p-4">
        <div>
          <h3 class="text-sm font-semibold text-st-foreground">Tabs &amp; Accordion</h3>
          <p class="text-xs text-st-muted">
            Animated indicator tabs (underline &amp; pill) and grouped collapsible syllabus sections
          </p>
        </div>

        <div class="grid gap-5 sm:grid-cols-2">
          <Tabs value={activeTab()} onValueChange={(v) => setActiveTab(v)}>
            <TabsList aria-label="Deck summary sections">
              <TabsTab value="overview">
                <TabsTabIcon>
                  <SparkIcon />
                </TabsTabIcon>
                Overview
              </TabsTab>
              <TabsTab value="formulas">Formulas</TabsTab>
              <TabsTab value="history">History</TabsTab>
            </TabsList>
            <TabsPanel value="overview">
              <p class="text-xs leading-relaxed text-st-muted">
                Active tab: <strong class="text-st-foreground">{activeTab()}</strong>. Keyboard
                arrow keys move across tabs and animate the underline indicator.
              </p>
            </TabsPanel>
            <TabsPanel value="formulas">
              <p class="text-xs leading-relaxed text-st-muted">
                Quick-access integral and linear algebra identities stay one click away.
              </p>
            </TabsPanel>
            <TabsPanel value="history">
              <p class="text-xs leading-relaxed text-st-muted">
                12 sessions completed this week with 91% retention accuracy.
              </p>
            </TabsPanel>
          </Tabs>

          <Accordion
            multiple
            value={openAccordion()}
            onValueChange={(next) => setOpenAccordion(next)}
          >
            <AccordionItem value="schedule">
              <AccordionHeader>
                <AccordionTrigger>Spaced Review Schedule</AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>
                Items adapt smoothly using host-provided intervals without locking into one formula.
              </AccordionPanel>
            </AccordionItem>
            <AccordionItem value="shortcuts">
              <AccordionHeader>
                <AccordionTrigger>Desktop Keyboard Flow</AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>
                Navigate questions with arrows, select choices with 1–4, and reveal with Space.
              </AccordionPanel>
            </AccordionItem>
          </Accordion>
        </div>

        <Tabs defaultValue="notes" variant="pill">
          <TabsList aria-label="Pill tabs variant">
            <TabsTab value="notes">Notes</TabsTab>
            <TabsTab value="highlights">Highlights</TabsTab>
            <TabsTab value="exports">Exports</TabsTab>
          </TabsList>
          <TabsPanel value="notes">
            <p class="text-xs text-st-muted">
              Pill variant shares the same roving-focus Tabs contract with segmented styling.
            </p>
          </TabsPanel>
          <TabsPanel value="highlights">
            <p class="text-xs text-st-muted">3 highlighted definitions across Calculus.</p>
          </TabsPanel>
          <TabsPanel value="exports">
            <p class="text-xs text-st-muted">Export clean Markdown or Anki-compatible CSV.</p>
          </TabsPanel>
        </Tabs>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">AlertDialog &amp; Toast</h3>
            <p class="text-xs text-st-muted">
              Modal confirmation dialogs (`createConfirm`) and adaptive top-layer toast stack
            </p>
          </div>
          <Badge tone="neutral" size="sm">
            Confirm: {confirmOutcome()}
          </Badge>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <AlertDialog>
            <AlertDialogTrigger
              render={(p) => (
                <Button {...p} size="sm" variant="destructive">
                  Delete Archive
                </Button>
              )}
            />
            <AlertDialogBackdrop />
            <AlertDialogContent>
              <div class="st-dialog-header">
                <div>
                  <AlertDialogTitle>Delete archived deck?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently removes archived cards and review logs from this device.
                  </AlertDialogDescription>
                </div>
              </div>
              <div class="st-dialog-footer">
                <AlertDialogClose variant="secondary" size="sm">
                  Cancel
                </AlertDialogClose>
                <AlertDialogClose
                  variant="destructive"
                  size="sm"
                  value="confirm"
                  onClick={() => {
                    setConfirmOutcome("Archive deleted");
                    catalogToast.info("Archived deck deleted");
                  }}
                >
                  Delete
                </AlertDialogClose>
              </div>
            </AlertDialogContent>
          </AlertDialog>

          <Button size="sm" variant="secondary" onClick={() => void handleConfirmReset()}>
            Async Confirm
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              catalogToast.success("Note saved", {
                description: "Synced across Desktop & Mobile.",
                action: {
                  label: "Undo",
                  onAction: () => catalogToast.info("Change reverted"),
                },
              })
            }
          >
            Success Toast
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              catalogToast.warning("12 cards due soon", {
                description: "Complete today's review queue before midnight.",
              })
            }
          >
            Warning Toast
          </Button>
          <Button size="sm" variant="secondary" onClick={triggerPromiseToast}>
            Promise Toast
          </Button>
        </div>

        <AlertDialog controller={confirmReset.controller}>
          <AlertDialogBackdrop />
          <AlertDialogContent<{ itemName: string }>>
            {(state) => (
              <>
                <div class="st-dialog-header">
                  <div>
                    <AlertDialogTitle>Reset {state.payload?.itemName}?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Clears mastery ratings while preserving your written notes.
                    </AlertDialogDescription>
                  </div>
                </div>
                <div class="st-dialog-footer">
                  <AlertDialogClose variant="secondary" size="sm">
                    Keep Progress
                  </AlertDialogClose>
                  <AlertDialogClose variant="destructive" size="sm" value="confirm">
                    Reset Deck
                  </AlertDialogClose>
                </div>
              </>
            )}
          </AlertDialogContent>
        </AlertDialog>

        <ToastRegion toaster={catalogToast} />
      </section>

      <section class="st-surface flex flex-col gap-5 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">
              Utilities: StatusDot, CopyButton, Kbd, Skeleton &amp; EmptyState
            </h3>
            <p class="text-xs text-st-muted">
              Calm operational primitives for sync indicators, shortcuts, loading placeholders, and
              empty queues
            </p>
          </div>
          <span class="text-xs text-st-muted tabular-nums">Copied: {copiedFormulaCount()}</span>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-4 rounded-[var(--st-field-radius)] bg-st-surface-subtle px-3.5 py-2.5">
          <div class="flex flex-wrap items-center gap-3 text-xs text-st-foreground">
            <span class="inline-flex items-center gap-1.5">
              <StatusDot tone="success" pulse label="Online" />
              Synced
            </span>
            <span class="inline-flex items-center gap-1.5">
              <StatusDot tone="accent" />
              Active
            </span>
            <span class="inline-flex items-center gap-1.5">
              <StatusDot tone="warning" />
              Due
            </span>
            <span class="inline-flex items-center gap-1.5">
              <StatusDot tone="destructive" />
              Error
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <Kbd shortcut="mod+k" size="sm" />
            <Kbd keys={["Shift", "Space"]} size="sm" />
            <CopyButton
              value="∫ u dv = u·v - ∫ v du"
              label="Copy Formula"
              copiedLabel="Copied"
              variant="secondary"
              onCopied={() => setCopiedFormulaCount((n) => n + 1)}
            />
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="flex flex-col gap-3 rounded-[var(--st-field-radius)] border border-st-separator p-3.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-st-foreground">Skeleton Placeholder</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowSkeleton((loading) => !loading)}
              >
                {showSkeleton() ? "Show Content" : "Show Skeleton"}
              </Button>
            </div>
            <Show
              when={showSkeleton()}
              fallback={
                <div class="flex items-center gap-3">
                  <div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-st-accent-bg text-xs font-semibold text-st-accent-text">
                    ST
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <span class="text-xs font-semibold text-st-foreground">
                      Calculus · Integration by Parts
                    </span>
                    <span class="text-xs text-st-muted">
                      3 cards reviewed · Next interval in 4 days
                    </span>
                  </div>
                </div>
              }
            >
              <div class="flex items-center gap-3">
                <Skeleton variant="circular" width={40} height={40} />
                <div class="flex flex-1 flex-col gap-2">
                  <Skeleton variant="text" width="55%" />
                  <Skeleton variant="text" lines={2} />
                </div>
              </div>
            </Show>
          </div>

          <EmptyState
            size="sm"
            bordered
            icon={<SparkIcon />}
            title="All caught up"
            description="No overdue cards remain in this filter."
            actions={
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  catalogToast.info("Loaded 4 practice cards", {
                    description: "Ready for extra review.",
                  })
                }
              >
                Practice Extra
              </Button>
            }
          />
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">
              Combobox, NumberInput &amp; PasswordInput
            </h3>
            <p class="text-xs text-st-muted">
              Searchable deck picker, scrubbable numeric stepper, and masked credential input
            </p>
          </div>
          <span class="text-xs text-st-muted">
            Deck: {selectedSubject() ?? "none"} · Goal: {dailyCardTarget() ?? 0} cards
          </span>
        </div>

        <div class="grid gap-4 md:grid-cols-3">
          <div class="flex flex-col gap-1.5">
            <Combobox value={selectedSubject()} onValueChange={(next) => setSelectedSubject(next)}>
              <ComboboxLabel>Focus Deck</ComboboxLabel>
              <div class="st-combobox-input-wrap">
                <ComboboxInput placeholder="Search decks…" />
                <ComboboxClear />
                <ComboboxTrigger aria-label="Toggle focus decks" />
              </div>
              <ComboboxContent>
                <ComboboxEmpty>No matching deck found.</ComboboxEmpty>
                <ComboboxList>
                  <For each={subjectItems}>
                    {(item) => (
                      <ComboboxItem value={item.value} label={item.label}>
                        <ComboboxItemText />
                      </ComboboxItem>
                    )}
                  </For>
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          <div class="flex flex-col gap-1.5">
            <NumberInput
              value={dailyCardTarget()}
              onValueChange={(next) => setDailyCardTarget(next)}
              min={5}
              max={200}
              step={5}
            >
              <NumberInputScrubArea class="text-xs font-medium text-st-foreground">
                Daily Card Target
                <NumberInputScrubAreaCursor />
              </NumberInputScrubArea>
              <NumberInputGroup size="md">
                <NumberInputDecrement aria-label="Decrease daily card target" />
                <NumberInputControl aria-label="Daily card target value" />
                <NumberInputIncrement aria-label="Increase daily card target" />
              </NumberInputGroup>
            </NumberInput>
          </div>

          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-st-foreground">Sync Passphrase</span>
            <PasswordInput
              value={syncPassphrase()}
              onValueChange={(next) => setSyncPassphrase(next)}
            >
              <PasswordInputControl aria-label="Sync Passphrase" placeholder="Enter sync key" />
              <PasswordInputToggle aria-label="Show sync passphrase" />
            </PasswordInput>
          </div>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">
              Collapsible, HoverCard, Avatar &amp; Meter
            </h3>
            <p class="text-xs text-st-muted">
              Smooth disclosure, hover/focus link preview, learner avatars, and bounded retention
              gauge
            </p>
          </div>
          <div class="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setRetentionRate((prev) => (prev >= 94 ? 72 : prev + 6))}
            >
              Cycle Retention ({retentionRate()}%)
            </Button>
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <Collapsible open={notesExpanded()} onOpenChange={(next) => setNotesExpanded(next)}>
            <CollapsibleTrigger>Exam Proof Checklist</CollapsibleTrigger>
            <CollapsiblePanel>
              Verify boundary limits, check derivative signs at critical points, and label units
              cleanly.
            </CollapsiblePanel>
          </Collapsible>

          <div class="flex flex-col gap-3 rounded-[var(--st-field-radius)] border border-st-separator p-3.5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <Avatar size="sm" shape="circle">
                  <AvatarFallback>DY</AvatarFallback>
                </Avatar>
                <Avatar size="md" shape="circle">
                  <AvatarImage
                    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%232f6fed'/%3E%3Ctext x='50%25' y='54%25' text-anchor='middle' dominant-baseline='middle' fill='white' font-family='system-ui,sans-serif' font-size='24' font-weight='600'%3EST%3C/text%3E%3C/svg%3E"
                    alt="Studia learner badge"
                  />
                  <AvatarFallback>ST</AvatarFallback>
                </Avatar>
                <Avatar size="lg" shape="rounded">
                  <AvatarFallback>CS</AvatarFallback>
                </Avatar>
              </div>

              <HoverCard>
                <HoverCardTrigger
                  href="#formula-sheet"
                  class="text-xs font-medium text-st-accent-text underline underline-offset-4"
                  onClick={(event) => event.preventDefault()}
                >
                  @studia-mentor
                </HoverCardTrigger>
                <HoverCardContent>
                  <div class="flex items-start gap-2.5">
                    <Avatar size="sm" shape="circle">
                      <AvatarFallback>SM</AvatarFallback>
                    </Avatar>
                    <div class="flex flex-col gap-1">
                      <p class="text-xs font-semibold text-st-foreground">Studia Mentor</p>
                      <p class="text-xs text-st-muted">
                        Maintains spaced-repetition intervals and exam proof checklists.
                      </p>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>

            <Meter
              label="Retention Stability"
              showValue
              value={retentionRate()}
              min={0}
              max={100}
              tone={retentionRate() >= 85 ? "success" : "warning"}
            />
          </div>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">
              Pagination, ScrollArea &amp; Resizable
            </h3>
            <p class="text-xs text-st-muted">
              Page navigation with truncation, custom scrollbars, and keyboard/drag split panels
            </p>
          </div>
          <span class="text-xs text-st-muted">Page {currentPage()} of 8</span>
        </div>

        <Pagination
          aria-label="Question set pagination"
          pageCount={8}
          page={currentPage()}
          onPageChange={(next) => setCurrentPage(next)}
        >
          <PaginationList>
            {(state) => (
              <>
                <PaginationItem>
                  <PaginationPrevious />
                </PaginationItem>
                <For each={state.items}>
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

        <div class="grid gap-4 md:grid-cols-2">
          <ScrollArea class="h-36">
            <ScrollAreaViewport aria-label="Course syllabus outline">
              <ScrollAreaContent class="flex flex-col gap-2">
                <For each={syllabusOutline}>
                  {(chapter) => (
                    <div class="rounded-[var(--st-field-radius)] bg-st-surface-elevated px-3 py-2 text-xs text-st-foreground">
                      {chapter}
                    </div>
                  )}
                </For>
              </ScrollAreaContent>
            </ScrollAreaViewport>
            <ScrollAreaScrollbar orientation="vertical">
              <ScrollAreaThumb />
            </ScrollAreaScrollbar>
            <ScrollAreaCorner />
          </ScrollArea>

          <Resizable class="h-36">
            <ResizablePanel defaultSize={42} minSize={25}>
              <div class="flex flex-col gap-1">
                <span class="text-xs font-semibold text-st-foreground">Prompt</span>
                <p class="text-xs text-st-muted">
                  Evaluate the definite integral over [0, 1] by parts.
                </p>
              </div>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize prompt and notes split" withGrip />
            <ResizablePanel minSize={30}>
              <div class="flex flex-col gap-1">
                <span class="text-xs font-semibold text-st-foreground">Scratchpad</span>
                <p class="text-xs text-st-muted">
                  Drag the divider or press arrow keys while focused to resize panels.
                </p>
              </div>
            </ResizablePanel>
          </Resizable>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">Command &amp; FileInput</h3>
            <p class="text-xs text-st-muted">
              Searchable action list with shortcut hints and drag-drop / paste attachment input
            </p>
          </div>
          <span class="text-xs text-st-muted">Last action: {lastCommand()}</span>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <Command
            onAction={(value) => {
              setLastCommand(value);
              catalogToast.info("Command triggered", { description: value });
            }}
          >
            <CommandInput aria-label="Search study commands" placeholder="Filter actions…" />
            <CommandEmpty>No matching study commands.</CommandEmpty>
            <CommandList>
              <CommandGroup>
                <CommandGroupLabel>Study Actions</CommandGroupLabel>
                <For each={commandActions}>
                  {(action) => (
                    <CommandItem
                      value={action.value}
                      label={action.label}
                      shortcut={action.shortcut}
                    >
                      <CommandItemText />
                      <CommandShortcut />
                    </CommandItem>
                  )}
                </For>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup>
                <CommandGroupLabel>Workspace</CommandGroupLabel>
                <For each={commandNavigation}>
                  {(action) => (
                    <CommandItem
                      value={action.value}
                      label={action.label}
                      shortcut={action.shortcut}
                    >
                      <CommandItemText />
                      <CommandShortcut />
                    </CommandItem>
                  )}
                </For>
              </CommandGroup>
            </CommandList>
          </Command>

          <FileInput multiple accept=".png,.jpg,.pdf,.md">
            <FileInputDropzone>
              <span class="text-xs font-medium text-st-foreground">
                Drop study scans or notes here
              </span>
              <span class="text-xs text-st-subtle-foreground">
                Supports paste from clipboard or system picker
              </span>
              <FileInputTrigger>Browse Files</FileInputTrigger>
            </FileInputDropzone>
            <FileInputList aria-label="Attached study files">
              <FileInputItem>
                {(state) => (
                  <>
                    <span class="min-w-0 flex-1 truncate">{state.file.name}</span>
                    <span class="text-xs text-st-subtle-foreground">
                      {formatFileSize(state.file.size)}
                    </span>
                    <FileInputItemRemove />
                  </>
                )}
              </FileInputItem>
            </FileInputList>
          </FileInput>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">Calendar &amp; DatePicker</h3>
            <p class="text-xs text-st-muted">
              Inline monthly calendar grid and popover date input with quick presets
            </p>
          </div>
          <span class="text-xs text-st-muted tabular-nums">
            Study: {studyDate() ?? "unset"} · Target: {pickerDate() ?? "unset"}
          </span>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <div class="flex justify-start">
            <Calendar
              aria-label="Study review calendar"
              value={studyDate()}
              onValueChange={(next) => {
                if (typeof next === "string" || next === null) {
                  setStudyDate(next);
                }
              }}
            />
          </div>

          <div class="flex flex-col gap-2">
            <span class="text-xs font-medium text-st-foreground">Exam Milestone Date</span>
            <DatePicker
              value={pickerDate()}
              onValueChange={(next) => {
                if (typeof next === "string" || next === null) {
                  setPickerDate(next);
                }
              }}
            >
              <div class="st-date-picker-control-wrap">
                <DatePickerInput aria-label="Exam milestone date" />
                <DatePickerClear />
                <DatePickerTrigger aria-label="Choose exam milestone date" />
              </div>
              <DatePickerHint />
              <DatePickerContent>
                <div class="flex flex-wrap gap-1.5">
                  <DatePickerPreset value="2026-12-11">Today</DatePickerPreset>
                  <DatePickerPreset value="2026-12-18">+1 Week</DatePickerPreset>
                  <DatePickerPreset value="2026-12-25">Term End</DatePickerPreset>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <CalendarPrevious aria-label="Previous month" />
                  <CalendarHeading />
                  <CalendarNext aria-label="Next month" />
                </div>
                <CalendarGrid>
                  <CalendarWeekdays>
                    {(index) => <CalendarWeekday index={index} />}
                  </CalendarWeekdays>
                  <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
                </CalendarGrid>
              </DatePickerContent>
            </DatePicker>
          </div>
        </div>
      </section>

      <section class="st-surface flex flex-col gap-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-st-foreground">Timeline &amp; Tree</h3>
            <p class="text-xs text-st-muted">
              Keyboard-navigable activity timeline and expandable syllabus hierarchy
            </p>
          </div>
          <span class="text-xs text-st-muted">
            Selected topic: {selectedSyllabusNode() ?? "none"}
          </span>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <Timeline aria-label="Study session milestones">
            <For each={sessionEvents}>
              {(event) => (
                <TimelineItem value={event.value}>
                  <TimelineMarker tone={event.tone} />
                  <TimelineConnector />
                  <TimelineTitle>{event.title}</TimelineTitle>
                  <TimelineTime datetime={event.dateTime}>{event.time}</TimelineTime>
                  <TimelineDescription>{event.description}</TimelineDescription>
                </TimelineItem>
              )}
            </For>
          </Timeline>

          <div class="rounded-[var(--st-field-radius)] border border-st-separator p-2.5">
            <Tree
              aria-label="Course syllabus tree"
              defaultExpanded={["calculus"]}
              value={selectedSyllabusNode()}
              onValueChange={(next) => setSelectedSyllabusNode(next)}
            >
              <For each={syllabusTree}>
                {(branch) => (
                  <TreeItem value={branch.value} branch>
                    <TreeItemLabel>
                      <TreeItemIndicator />
                      <span>{branch.label}</span>
                    </TreeItemLabel>
                    <TreeGroup>
                      <For each={branch.children}>
                        {(leaf) => (
                          <TreeItem value={leaf.value}>
                            <TreeItemLabel>{leaf.label}</TreeItemLabel>
                          </TreeItem>
                        )}
                      </For>
                    </TreeGroup>
                  </TreeItem>
                )}
              </For>
            </Tree>
          </div>
        </div>
      </section>
    </div>
  );
}
