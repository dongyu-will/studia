import { createMemo, createSignal, For, Show } from "solid-js";
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Input,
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
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Separator,
  Sheet,
  SheetBackdrop,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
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

type FolderId = "all" | "pinned" | "notes" | "work" | "reading";

interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

interface NoteRecord {
  id: string;
  folder: Exclude<FolderId, "all" | "pinned">;
  title: string;
  body: string;
  updatedAt: string;
  timestamp: string;
  pinned: boolean;
  checklist: ChecklistItem[];
}

const FOLDER_OPTIONS: ListData = [
  { value: "notes", label: "Notes" },
  { value: "work", label: "Work" },
  { value: "reading", label: "Reading" },
];

const INITIAL_NOTES: NoteRecord[] = [
  {
    id: "n-1",
    folder: "work",
    title: "Studia Design Calibration",
    body: "Keep primary surfaces quiet paper white and warm neutral gray. Reserve translucency for floating toolbars, navigation chrome, and sheets—never wrap body text in blurry cards.",
    updatedAt: "9:41 AM",
    timestamp: "December 11, 2026 at 9:41 AM",
    pinned: true,
    checklist: [
      { id: "c-1", label: "System Blue default + Notes Amber accent preset", done: true },
      { id: "c-2", label: "Switchable Liquid Glass & Classic Sequoia/iOS 18 styles", done: true },
      { id: "c-3", label: "Verify WCAG AA contrast in Light and Dark modes", done: false },
    ],
  },
  {
    id: "n-2",
    folder: "notes",
    title: "Weekend Market & Prep",
    body: "Pick up fresh espresso beans, sourdough loaf, and Meyer lemons before noon. Keep recipe notes pinned for Sunday dinner.",
    updatedAt: "Yesterday",
    timestamp: "December 10, 2026 at 6:15 PM",
    pinned: true,
    checklist: [
      { id: "c-4", label: "Single-origin espresso beans", done: true },
      { id: "c-5", label: "Sourdough country loaf", done: false },
      { id: "c-6", label: "Olive oil & flaky sea salt", done: false },
    ],
  },
  {
    id: "n-3",
    folder: "work",
    title: "Solid 2.0 Component Checklist",
    body: "Read props lazily inside JSX or createMemo instead of destructuring. Keep UI SDK primitives responsible for roving focus, portals, and ARIA state.",
    updatedAt: "Tuesday",
    timestamp: "December 8, 2026 at 2:20 PM",
    pinned: false,
    checklist: [
      { id: "c-7", label: "Confirm portal data-accent forwarding", done: true },
      { id: "c-8", label: "Audit mobile 44px touch targets", done: true },
    ],
  },
  {
    id: "n-4",
    folder: "reading",
    title: "Apple HIG Materials Notes",
    body: "Materials separate foreground controls from scrolling content without adding heavy box borders. Hairline dividers and generous whitespace do most of the hierarchy work.",
    updatedAt: "Dec 5",
    timestamp: "December 5, 2026 at 11:05 AM",
    pinned: false,
    checklist: [],
  },
  {
    id: "n-5",
    folder: "notes",
    title: "Kyoto Spring Itinerary",
    body: "Early morning walk along Philosopher's Path, matcha stop near Nanzen-ji, and afternoon train out toward Uji.",
    updatedAt: "Nov 29",
    timestamp: "November 29, 2026 at 8:45 PM",
    pinned: false,
    checklist: [],
  },
];

function FolderIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.95em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 17v5" />
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    </svg>
  );
}

function ComposeIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.95em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function ChecklistIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="6" cy="7" r="2" />
      <path d="M12 7h9" />
      <circle cx="6" cy="17" r="2" />
      <path d="M12 17h9" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg aria-hidden="true" class="size-[1em]" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="12" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="19" cy="12" r="1.75" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.1"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function NoteTextIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </svg>
  );
}

const FOLDER_META: Record<FolderId, string> = {
  all: "All iCloud",
  pinned: "Pinned",
  notes: "Notes",
  work: "Work",
  reading: "Reading",
};

export interface NotesDemoProps {
  title?: string;
  compact?: boolean;
}

export function NotesDemo(props: NotesDemoProps) {
  const studia = useStudia();
  const [notes, setNotes] = createSignal<NoteRecord[]>(INITIAL_NOTES);
  const [activeFolder, setActiveFolder] = createSignal<FolderId>("all");
  const [selectedId, setSelectedId] = createSignal<string>(INITIAL_NOTES[0].id);
  const [searchQuery, setSearchQuery] = createSignal("");
  const [sidebarOverride, setSidebarOverride] = createSignal<boolean | undefined>(undefined);
  const sidebarCollapsed = () => sidebarOverride() ?? Boolean(props.compact);
  const [mobileScreen, setMobileScreen] = createSignal<"list" | "editor">("list");
  const [mobileTab, setMobileTab] = createSignal<"notes" | "pinned" | "checklists" | "folders">(
    "notes",
  );
  const [fontSize, setFontSize] = createSignal(15);
  const [lineDensity, setLineDensity] = createSignal<string | null>("relaxed");
  const [showTimestamps, setShowTimestamps] = createSignal(true);
  const [showChecklists, setShowChecklists] = createSignal(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = createSignal(false);
  const [infoSheetOpen, setInfoSheetOpen] = createSignal(false);
  const [newTaskDraft, setNewTaskDraft] = createSignal("");
  const [statusMessage, setStatusMessage] = createSignal("Synced with iCloud");

  const folderCounts = createMemo(() => {
    const all = notes();
    return {
      all: all.length,
      pinned: all.filter((n) => n.pinned).length,
      notes: all.filter((n) => n.folder === "notes").length,
      work: all.filter((n) => n.folder === "work").length,
      reading: all.filter((n) => n.folder === "reading").length,
    };
  });

  const filteredNotes = createMemo(() => {
    const folder = activeFolder();
    const query = searchQuery().trim().toLowerCase();
    const tab = mobileTab();
    const isMobile = studia.platform() === "mobile";

    return notes().filter((note) => {
      if (isMobile) {
        if (tab === "pinned" && !note.pinned) return false;
        if (tab === "checklists" && note.checklist.length === 0) return false;
        if (tab === "notes" && folder !== "all" && folder !== "pinned" && note.folder !== folder) {
          return false;
        }
      } else {
        if (folder === "pinned" && !note.pinned) return false;
        if (folder !== "all" && folder !== "pinned" && note.folder !== folder) return false;
      }

      if (!query) return true;
      return (
        note.title.toLowerCase().includes(query) ||
        note.body.toLowerCase().includes(query) ||
        note.checklist.some((c) => c.label.toLowerCase().includes(query))
      );
    });
  });

  const pinnedNotes = createMemo(() => filteredNotes().filter((n) => n.pinned));
  const recentNotes = createMemo(() => filteredNotes().filter((n) => !n.pinned));

  const activeNote = createMemo(() => {
    const all = notes();
    return all.find((n) => n.id === selectedId()) ?? filteredNotes()[0] ?? all[0];
  });

  const wordCount = createMemo(() => {
    const note = activeNote();
    if (!note) return 0;
    const words = `${note.title} ${note.body}`.trim().split(/\s+/).filter(Boolean);
    return words.length;
  });

  const checklistProgress = createMemo(() => {
    const note = activeNote();
    if (!note || note.checklist.length === 0) return null;
    const done = note.checklist.filter((c) => c.done).length;
    return {
      done,
      total: note.checklist.length,
      pct: Math.round((done / note.checklist.length) * 100),
    };
  });

  const updateActiveNote = (updater: (note: NoteRecord) => NoteRecord) => {
    const target = activeNote();
    if (!target) return;
    setNotes((prev) => prev.map((item) => (item.id === target.id ? updater(item) : item)));
  };

  const createNewNote = () => {
    const folder = activeFolder();
    const targetFolder: Exclude<FolderId, "all" | "pinned"> =
      folder === "work" || folder === "reading" ? folder : "notes";
    const id = `n-${Date.now()}`;
    const next: NoteRecord = {
      id,
      folder: targetFolder,
      title: "Untitled Note",
      body: "",
      updatedAt: "Just now",
      timestamp: "December 11, 2026 at Just now",
      pinned: folder === "pinned",
      checklist: [],
    };
    setNotes((prev) => [next, ...prev]);
    setSelectedId(id);
    if (studia.platform() === "mobile") {
      setMobileScreen("editor");
    }
    setStatusMessage("Created new note");
  };

  const duplicateActiveNote = () => {
    const current = activeNote();
    if (!current) return;
    const id = `n-${Date.now()}`;
    const copy: NoteRecord = {
      ...current,
      id,
      title: `${current.title} Copy`,
      updatedAt: "Just now",
      checklist: current.checklist.map((item, idx) => ({ ...item, id: `${id}-c-${idx}` })),
    };
    setNotes((prev) => [copy, ...prev]);
    setSelectedId(id);
    setStatusMessage("Duplicated note");
  };

  const toggleChecklistItem = (itemId: string, checked: boolean) => {
    updateActiveNote((note) => ({
      ...note,
      checklist: note.checklist.map((c) => (c.id === itemId ? { ...c, done: checked } : c)),
    }));
  };

  const addChecklistItem = () => {
    const label = newTaskDraft().trim();
    if (!label) return;
    updateActiveNote((note) => ({
      ...note,
      checklist: [...note.checklist, { id: `c-${Date.now()}`, label, done: false }],
    }));
    setNewTaskDraft("");
    setShowChecklists(true);
  };

  const deleteActiveNote = () => {
    const current = activeNote();
    if (!current) return;
    setNotes((prev) => {
      const remaining = prev.filter((item) => item.id !== current.id);
      if (remaining[0]) {
        setSelectedId(remaining[0].id);
      }
      return remaining;
    });
    setDeleteDialogOpen(false);
    if (studia.platform() === "mobile") {
      setMobileScreen("list");
    }
    setStatusMessage("Moved note to Trash");
  };

  const isClassic = () => studia.material() === "classic";
  const toolbarVariant = () => (isClassic() || studia.material() === "solid" ? "surface" : "glass");

  const FormatPopover = () => (
    <Popover>
      <PopoverTrigger
        render={(p) => (
          <Button {...p} size="sm" variant="ghost" aria-label="Text format">
            Aa
          </Button>
        )}
      />
      <PopoverContent>
        <PopoverTitle>Typography &amp; View</PopoverTitle>
        <PopoverDescription>
          Adjust reading scale, line spacing, and note metadata visibility.
        </PopoverDescription>
        <div class="flex flex-col gap-3 pt-1">
          <Slider
            label="Body Size"
            showValue
            min={13}
            max={19}
            step={1}
            value={fontSize()}
            onValueChange={(v) => setFontSize(v)}
          />
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-st-foreground">Line Spacing</span>
            <SegmentedControl
              aria-label="Line spacing"
              value={lineDensity()}
              onValueChange={(v) => setLineDensity(v)}
              fullWidth
            >
              <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
              <SegmentedControlItem value="relaxed">Relaxed</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <Switch
            class="w-full"
            checked={showTimestamps()}
            onCheckedChange={(v) => setShowTimestamps(v)}
          >
            Show Date Header
          </Switch>
          <Switch
            class="w-full"
            checked={showChecklists()}
            onCheckedChange={(v) => setShowChecklists(v)}
          >
            Show Checklists
          </Switch>
        </div>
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
  );

  const NoteActionsMenu = () => (
    <Menu>
      <MenuTrigger
        render={(p) => (
          <Button {...p} size="sm" variant="ghost" aria-label="Note actions">
            <MoreIcon />
          </Button>
        )}
      />
      <MenuContent>
        <MenuItem
          onSelect={() => {
            const current = activeNote();
            if (!current) return;
            updateActiveNote((n) => ({ ...n, pinned: !n.pinned }));
            setStatusMessage(current.pinned ? "Unpinned note" : "Pinned note");
          }}
        >
          {activeNote()?.pinned ? "Unpin Note" : "Pin Note"}
          <MenuShortcut>⇧⌘P</MenuShortcut>
        </MenuItem>
        <MenuItem onSelect={duplicateActiveNote}>
          Duplicate Note
          <MenuShortcut>⌘D</MenuShortcut>
        </MenuItem>
        <MenuCheckboxItem
          value="show-checklists"
          checked={showChecklists()}
          onCheckedChange={(checked) => setShowChecklists(checked)}
        >
          Show Checklists
        </MenuCheckboxItem>
        <MenuSeparator />
        <MenuItem onSelect={() => setInfoSheetOpen(true)}>
          Note Details
          <MenuShortcut>⌘I</MenuShortcut>
        </MenuItem>
        <MenuItem destructive onSelect={() => setDeleteDialogOpen(true)}>
          Delete Note
          <MenuShortcut>⌫</MenuShortcut>
        </MenuItem>
      </MenuContent>
    </Menu>
  );

  const NoteEditorBody = () => (
    <Show
      when={activeNote()}
      fallback={
        <div class="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <p class="text-sm text-st-muted">No note matches your filter.</p>
          <Button variant="primary" size="sm" leadingIcon={<ComposeIcon />} onClick={createNewNote}>
            New Note
          </Button>
        </div>
      }
    >
      {(note) => (
        <div class="flex flex-1 flex-col overflow-y-auto px-5 pt-3 pb-6 sm:px-8">
          <Show when={showTimestamps()}>
            <p class="mb-3 text-center text-xs text-st-muted tabular-nums">{note().timestamp}</p>
          </Show>

          <div class="mx-auto flex w-full max-w-2xl flex-col gap-4">
            <input
              type="text"
              aria-label="Note title"
              value={note().title}
              onInput={(e) =>
                updateActiveNote((n) => ({
                  ...n,
                  title: e.currentTarget.value,
                  updatedAt: "Just now",
                }))
              }
              placeholder="Title"
              class="w-full border-0 bg-transparent p-0 text-2xl font-semibold tracking-tight text-st-foreground outline-none placeholder:text-st-muted"
            />

            <div class="flex flex-wrap items-center gap-2">
              <Badge tone="neutral" size="sm">
                {FOLDER_META[note().folder]}
              </Badge>
              <Show when={note().pinned}>
                <Badge tone="accent" size="sm" dot>
                  Pinned
                </Badge>
              </Show>
              <Show when={checklistProgress()}>
                {(prog) => (
                  <Badge tone={prog().pct === 100 ? "success" : "neutral"} size="sm">
                    {prog().done}/{prog().total} checked
                  </Badge>
                )}
              </Show>
            </div>

            <Textarea
              aria-label="Note body"
              autoResize
              value={note().body}
              onValueChange={(val) =>
                updateActiveNote((n) => ({ ...n, body: val, updatedAt: "Just now" }))
              }
              placeholder="Start writing..."
              class="border-transparent bg-transparent px-0 shadow-none focus-visible:border-transparent focus-visible:outline-none"
              style={{
                "font-size": `${fontSize()}px`,
                "line-height": lineDensity() === "compact" ? "1.45" : "1.7",
              }}
            />

            <Show when={showChecklists()}>
              <div class="flex flex-col gap-2.5 border-t border-st-separator pt-3">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-semibold text-st-muted">Checklist</span>
                  <Show when={checklistProgress()}>
                    {(prog) => (
                      <span class="text-xs text-st-muted tabular-nums">{prog().pct}%</span>
                    )}
                  </Show>
                </div>

                <Show when={note().checklist.length > 0}>
                  <div class="flex flex-col gap-0.5">
                    <For each={note().checklist}>
                      {(item) => (
                        <Checkbox
                          checked={item.done}
                          onCheckedChange={(checked) =>
                            toggleChecklistItem(item.id, checked === true)
                          }
                        >
                          <span class={item.done ? "text-st-muted line-through" : ""}>
                            {item.label}
                          </span>
                        </Checkbox>
                      )}
                    </For>
                  </div>
                </Show>

                <div class="flex items-center gap-2 pt-1">
                  <Input
                    size="sm"
                    aria-label="Add checklist item"
                    placeholder="Add checklist item..."
                    value={newTaskDraft()}
                    onValueChange={(v) => setNewTaskDraft(v)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addChecklistItem();
                      }
                    }}
                  />
                  <Button size="sm" variant="secondary" onClick={addChecklistItem}>
                    Add
                  </Button>
                </div>
              </div>
            </Show>
          </div>
        </div>
      )}
    </Show>
  );

  return (
    <div class="flex flex-col gap-3">
      <Show when={props.title}>
        <div class="flex flex-wrap items-center justify-between gap-2 px-1">
          <span class="text-xs font-semibold text-st-foreground">{props.title}</span>
          <span class="text-xs text-st-muted">{statusMessage()}</span>
        </div>
      </Show>

      <Show
        when={studia.platform() === "desktop"}
        fallback={
          /* Mobile iOS Notes Shell */
          <div class="flex min-h-[38rem] flex-col overflow-hidden rounded-[var(--st-panel-radius)] border border-st-border bg-st-background">
            <Show
              when={mobileScreen() === "list"}
              fallback={
                <>
                  <NavigationBar
                    variant={isClassic() ? "frosted" : "transparent"}
                    leading={
                      <Button
                        size="sm"
                        variant="ghost"
                        leadingIcon={<ChevronLeftIcon />}
                        onClick={() => setMobileScreen("list")}
                      >
                        {FOLDER_META[activeFolder()]}
                      </Button>
                    }
                    trailing={
                      <div class="flex items-center gap-1">
                        <FormatPopover />
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label="Note details"
                          onClick={() => setInfoSheetOpen(true)}
                        >
                          <InfoIcon />
                        </Button>
                        <NoteActionsMenu />
                      </div>
                    }
                  />

                  <div class="flex flex-1 flex-col bg-st-surface">
                    <NoteEditorBody />
                  </div>

                  <div class="flex items-center justify-center border-t border-st-separator bg-st-background px-4 py-2.5">
                    <Toolbar
                      aria-label="Note tools"
                      variant={toolbarVariant()}
                      floating={!isClassic()}
                    >
                      <ToolbarButton onClick={() => setShowChecklists((v) => !v)}>
                        <ChecklistIcon />
                      </ToolbarButton>
                      <ToolbarSeparator />
                      <ToolbarButton
                        onClick={() => {
                          const current = activeNote();
                          if (current) {
                            updateActiveNote((n) => ({ ...n, pinned: !n.pinned }));
                          }
                        }}
                      >
                        <PinIcon />
                      </ToolbarButton>
                      <ToolbarSeparator />
                      <ToolbarButton onClick={createNewNote}>
                        <ComposeIcon />
                      </ToolbarButton>
                    </Toolbar>
                  </div>
                </>
              }
            >
              <NavigationBar
                largeTitle
                title={
                  mobileTab() === "pinned"
                    ? "Pinned"
                    : mobileTab() === "checklists"
                      ? "Checklists"
                      : mobileTab() === "folders"
                        ? "Folders"
                        : FOLDER_META[activeFolder()]
                }
                variant={isClassic() ? "frosted" : "transparent"}
                trailing={
                  <div class="flex items-center gap-1">
                    <FormatPopover />
                    <NoteActionsMenu />
                  </div>
                }
              />

              <div class="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pt-2 pb-4">
                <Input
                  type="search"
                  aria-label="Search notes"
                  leading={<SearchIcon />}
                  clearable
                  clearLabel="Clear search"
                  placeholder="Search"
                  value={searchQuery()}
                  onValueChange={(v) => setSearchQuery(v)}
                />

                <Show
                  when={mobileTab() === "folders"}
                  fallback={
                    <>
                      <Show when={pinnedNotes().length > 0}>
                        <ListSection title="Pinned">
                          <List>
                            <For each={pinnedNotes()}>
                              {(note) => (
                                <ListItem
                                  leading={<PinIcon />}
                                  description={
                                    <span class="line-clamp-2">
                                      {note.updatedAt} · {note.body || "No additional text"}
                                    </span>
                                  }
                                  chevron
                                  onClick={() => {
                                    setSelectedId(note.id);
                                    setMobileScreen("editor");
                                  }}
                                >
                                  {note.title || "Untitled Note"}
                                </ListItem>
                              )}
                            </For>
                          </List>
                        </ListSection>
                      </Show>

                      <ListSection
                        title={pinnedNotes().length > 0 ? "Notes" : undefined}
                        footer={`${filteredNotes().length} Notes`}
                      >
                        <List>
                          <For each={recentNotes()}>
                            {(note) => (
                              <ListItem
                                description={
                                  <span class="line-clamp-2">
                                    {note.updatedAt} · {note.body || "No additional text"}
                                  </span>
                                }
                                chevron
                                onClick={() => {
                                  setSelectedId(note.id);
                                  setMobileScreen("editor");
                                }}
                              >
                                {note.title || "Untitled Note"}
                              </ListItem>
                            )}
                          </For>
                        </List>
                      </ListSection>
                    </>
                  }
                >
                  <ListSection title="iCloud">
                    <List>
                      <For each={["all", "pinned", "notes", "work", "reading"] as const}>
                        {(fid) => (
                          <ListItem
                            leading={<FolderIcon />}
                            trailing={
                              <span class="text-xs text-st-muted tabular-nums">
                                {folderCounts()[fid]}
                              </span>
                            }
                            chevron
                            onClick={() => {
                              setActiveFolder(fid);
                              setMobileTab("notes");
                            }}
                          >
                            {FOLDER_META[fid]}
                          </ListItem>
                        )}
                      </For>
                    </List>
                  </ListSection>
                </Show>
              </div>

              <div class="px-3 pb-3">
                <TabBar
                  aria-label="Notes navigation"
                  floating={!isClassic()}
                  value={mobileTab()}
                  onValueChange={(v) => setMobileTab(v)}
                  items={[
                    { value: "notes", label: "Notes", icon: <NoteTextIcon /> },
                    { value: "pinned", label: "Pinned", icon: <PinIcon /> },
                    { value: "checklists", label: "Tasks", icon: <ChecklistIcon /> },
                    { value: "folders", label: "Folders", icon: <FolderIcon /> },
                  ]}
                  action={
                    <TabBarAction aria-label="Compose new note" onClick={createNewNote}>
                      <ComposeIcon />
                    </TabBarAction>
                  }
                />
              </div>
            </Show>
          </div>
        }
      >
        {/* Desktop macOS Notes 3-Pane Split View */}
        <div class="flex min-h-[38rem] overflow-hidden rounded-[var(--st-panel-radius)] border border-st-border bg-st-surface">
          <Sidebar collapsed={sidebarCollapsed()}>
            <SidebarHeader>
              <span class="st-sidebar-item-label text-xs font-semibold text-st-muted">iCloud</span>
              <Button
                size="sm"
                variant="ghost"
                aria-label={sidebarCollapsed() ? "Expand folders" : "Collapse folders"}
                onClick={() => setSidebarOverride(!sidebarCollapsed())}
              >
                {sidebarCollapsed() ? "›" : "‹"}
              </Button>
            </SidebarHeader>

            <SidebarContent>
              <SidebarGroup label="Smart Folders">
                <SidebarItem
                  active={activeFolder() === "all"}
                  leading={<NoteTextIcon />}
                  trailing={
                    <span class="text-xs text-st-muted tabular-nums">{folderCounts().all}</span>
                  }
                  onClick={() => setActiveFolder("all")}
                >
                  All iCloud
                </SidebarItem>
                <SidebarItem
                  active={activeFolder() === "pinned"}
                  leading={<PinIcon />}
                  trailing={
                    <span class="text-xs text-st-muted tabular-nums">{folderCounts().pinned}</span>
                  }
                  onClick={() => setActiveFolder("pinned")}
                >
                  Pinned
                </SidebarItem>
              </SidebarGroup>

              <SidebarGroup label="Folders">
                <SidebarItem
                  active={activeFolder() === "notes"}
                  leading={<FolderIcon />}
                  trailing={
                    <span class="text-xs text-st-muted tabular-nums">{folderCounts().notes}</span>
                  }
                  onClick={() => setActiveFolder("notes")}
                >
                  Notes
                </SidebarItem>
                <SidebarItem
                  active={activeFolder() === "work"}
                  leading={<FolderIcon />}
                  trailing={
                    <span class="text-xs text-st-muted tabular-nums">{folderCounts().work}</span>
                  }
                  onClick={() => setActiveFolder("work")}
                >
                  Work
                </SidebarItem>
                <SidebarItem
                  active={activeFolder() === "reading"}
                  leading={<FolderIcon />}
                  trailing={
                    <span class="text-xs text-st-muted tabular-nums">{folderCounts().reading}</span>
                  }
                  onClick={() => setActiveFolder("reading")}
                >
                  Reading
                </SidebarItem>
              </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
              <div class="st-sidebar-item-label flex items-center justify-between px-1 text-[11px] text-st-muted">
                <span>{statusMessage()}</span>
              </div>
            </SidebarFooter>
          </Sidebar>

          {/* Middle Note List Pane */}
          <div
            class={[
              "flex shrink-0 flex-col border-r border-st-separator bg-st-surface",
              props.compact ? "w-48" : "w-60 xl:w-72",
            ]}
          >
            <div class="flex flex-col gap-2.5 border-b border-st-separator px-3 py-2.5">
              <div class="flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <h2 class="truncate text-sm font-semibold tracking-tight text-st-foreground">
                    {FOLDER_META[activeFolder()]}
                  </h2>
                  <p class="text-[11px] text-st-muted tabular-nums">
                    {filteredNotes().length} {filteredNotes().length === 1 ? "note" : "notes"}
                  </p>
                </div>
                <Tooltip>
                  <TooltipTrigger
                    render={(p) => (
                      <Button
                        {...p}
                        size="sm"
                        variant="ghost"
                        aria-label="New note"
                        onClick={createNewNote}
                      >
                        <ComposeIcon />
                      </Button>
                    )}
                  />
                  <TooltipContent>
                    New Note
                    <TooltipShortcut shortcut="mod+n" />
                  </TooltipContent>
                </Tooltip>
              </div>

              <Input
                type="search"
                size="sm"
                aria-label="Search notes"
                leading={<SearchIcon />}
                clearable
                clearLabel="Clear search"
                placeholder="Search"
                value={searchQuery()}
                onValueChange={(v) => setSearchQuery(v)}
              />
            </div>

            <div class="flex flex-1 flex-col gap-3 overflow-y-auto p-2">
              <Show when={pinnedNotes().length > 0}>
                <div class="flex flex-col gap-0.5">
                  <div class="px-2.5 py-1 text-[11px] font-semibold text-st-muted">Pinned</div>
                  <For each={pinnedNotes()}>
                    {(note) => {
                      const selected = () => activeNote()?.id === note.id;
                      return (
                        <button
                          type="button"
                          onClick={() => setSelectedId(note.id)}
                          class={[
                            "st-focus-ring flex w-full cursor-pointer flex-col gap-0.5 rounded-[var(--st-field-radius)] px-2.5 py-2 text-start transition-colors",
                            selected()
                              ? "bg-st-accent-bg text-st-foreground"
                              : "hover:bg-st-surface-subtle",
                          ]}
                        >
                          <div class="flex items-center justify-between gap-2">
                            <span class="truncate text-[13px] font-semibold text-st-foreground">
                              {note.title || "Untitled Note"}
                            </span>
                            <span class="shrink-0 text-st-accent-text">
                              <PinIcon />
                            </span>
                          </div>
                          <div class="flex items-center gap-1.5 text-[11px] text-st-muted">
                            <span class="shrink-0 tabular-nums">{note.updatedAt}</span>
                            <span class="truncate">{note.body || "No additional text"}</span>
                          </div>
                        </button>
                      );
                    }}
                  </For>
                </div>
              </Show>

              <Show when={recentNotes().length > 0}>
                <div class="flex flex-col gap-0.5">
                  <Show when={pinnedNotes().length > 0}>
                    <div class="px-2.5 py-1 text-[11px] font-semibold text-st-muted">Notes</div>
                  </Show>
                  <For each={recentNotes()}>
                    {(note) => {
                      const selected = () => activeNote()?.id === note.id;
                      return (
                        <button
                          type="button"
                          onClick={() => setSelectedId(note.id)}
                          class={[
                            "st-focus-ring flex w-full cursor-pointer flex-col gap-0.5 rounded-[var(--st-field-radius)] px-2.5 py-2 text-start transition-colors",
                            selected()
                              ? "bg-st-accent-bg text-st-foreground"
                              : "hover:bg-st-surface-subtle",
                          ]}
                        >
                          <span class="truncate text-[13px] font-semibold text-st-foreground">
                            {note.title || "Untitled Note"}
                          </span>
                          <div class="flex items-center gap-1.5 text-[11px] text-st-muted">
                            <span class="shrink-0 tabular-nums">{note.updatedAt}</span>
                            <span class="truncate">{note.body || "No additional text"}</span>
                          </div>
                        </button>
                      );
                    }}
                  </For>
                </div>
              </Show>
            </div>
          </div>

          {/* Right Paper Editor Pane */}
          <div class="flex min-w-0 flex-1 flex-col bg-st-surface">
            <div class="flex items-center justify-between gap-2 border-b border-st-separator px-4 py-2">
              <div class="flex items-center gap-1.5">
                <Toolbar
                  aria-label="Note formatting toolbar"
                  variant={toolbarVariant()}
                  floating={!isClassic()}
                >
                  <ToolbarButton onClick={() => setShowChecklists((v) => !v)}>
                    <ChecklistIcon />
                    <span>Checklist</span>
                  </ToolbarButton>
                  <ToolbarSeparator />
                  <FormatPopover />
                  <ToolbarSeparator />
                  <ToolbarButton
                    aria-pressed={activeNote()?.pinned ? "true" : "false"}
                    onClick={() => {
                      const current = activeNote();
                      if (current) {
                        updateActiveNote((n) => ({ ...n, pinned: !n.pinned }));
                      }
                    }}
                  >
                    <PinIcon />
                  </ToolbarButton>
                </Toolbar>
              </div>

              <div class="flex items-center gap-1">
                <Tooltip>
                  <TooltipTrigger
                    render={(p) => (
                      <Button
                        {...p}
                        size="sm"
                        variant="ghost"
                        aria-label="Note details"
                        onClick={() => setInfoSheetOpen(true)}
                      >
                        <InfoIcon />
                      </Button>
                    )}
                  />
                  <TooltipContent>
                    Note Details
                    <TooltipShortcut shortcut="mod+i" />
                  </TooltipContent>
                </Tooltip>

                <Dialog
                  open={deleteDialogOpen()}
                  onOpenChange={(open) => setDeleteDialogOpen(open)}
                >
                  <DialogTrigger
                    render={(p) => (
                      <Button {...p} size="sm" variant="ghost" aria-label="Delete note">
                        <TrashIcon />
                      </Button>
                    )}
                  />
                  <DialogBackdrop />
                  <DialogContent>
                    <div class="st-dialog-header">
                      <div>
                        <DialogTitle>Delete Note?</DialogTitle>
                        <DialogDescription>
                          “{activeNote()?.title || "Untitled Note"}” will be removed from this
                          folder.
                        </DialogDescription>
                      </div>
                      <DialogClose icon />
                    </div>
                    <div class="st-dialog-footer">
                      <DialogClose
                        render={(p) => (
                          <Button {...p} variant="secondary">
                            Cancel
                          </Button>
                        )}
                      />
                      <Button variant="destructive" onClick={deleteActiveNote}>
                        Delete Note
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <NoteActionsMenu />
              </div>
            </div>

            <NoteEditorBody />
          </div>
        </div>
      </Show>

      {/* Shared Inspector Sheet for Desktop (right) and Mobile (bottom) */}
      <Sheet open={infoSheetOpen()} onOpenChange={(open) => setInfoSheetOpen(open)}>
        <SheetBackdrop />
        <SheetContent>
          <div class="st-sheet-header">
            <div>
              <SheetTitle>Note Details</SheetTitle>
              <SheetDescription>{activeNote()?.timestamp ?? "No note selected"}</SheetDescription>
            </div>
            <SheetClose icon />
          </div>

          <Show when={activeNote()}>
            {(note) => (
              <div class="flex flex-col gap-4">
                <div class="st-select-field">
                  <Select
                    items={FOLDER_OPTIONS}
                    value={note().folder}
                    onValueChange={(next) => {
                      if (next === "notes" || next === "work" || next === "reading") {
                        updateActiveNote((n) => ({ ...n, folder: next }));
                      }
                    }}
                  >
                    <SelectLabel>Folder</SelectLabel>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose folder" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="notes">Notes</SelectItem>
                      <SelectItem value="work">Work</SelectItem>
                      <SelectItem value="reading">Reading</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div class="grid grid-cols-2 gap-3 text-xs">
                  <div class="rounded-[var(--st-field-radius)] bg-st-surface-subtle p-3">
                    <div class="text-st-muted">Words</div>
                    <div class="mt-0.5 text-base font-semibold text-st-foreground tabular-nums">
                      {wordCount()}
                    </div>
                  </div>
                  <div class="rounded-[var(--st-field-radius)] bg-st-surface-subtle p-3">
                    <div class="text-st-muted">Characters</div>
                    <div class="mt-0.5 text-base font-semibold text-st-foreground tabular-nums">
                      {note().body.length}
                    </div>
                  </div>
                </div>

                <Show when={checklistProgress()}>
                  {(prog) => (
                    <Progress
                      label="Checklist Completion"
                      showValue
                      value={prog().pct}
                      max={100}
                      tone={prog().pct === 100 ? "success" : "accent"}
                    />
                  )}
                </Show>
              </div>
            )}
          </Show>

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
    </div>
  );
}
