import { createSignal, For } from "solid-js";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  CheckboxGroup,
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Input,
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
  NavigationBar,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  Progress,
  Radio,
  RadioGroup,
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
  Slider,
  Switch,
  TabBar,
  TabBarAction,
  Textarea,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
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

  const isClassic = () => studia.material() === "classic";

  const simulateSave = () =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setSaveCount((n) => n + 1);
        resolve();
      }, 900);
    });

  return (
    <div class="flex flex-col gap-4">
      <header class="st-surface flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <div>
          <h2 class="text-base font-semibold tracking-tight text-st-foreground">
            {props.title ?? "Component Reference"}
          </h2>
          <p class="text-xs text-st-muted">
            {props.subtitle ??
              "All 23 adaptive components under the active Apple app style and accent"}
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
    </div>
  );
}
