import { createStore } from "solid-js";

export const DEFAULT_MAX_INLINE_PROMPTS = 8;
export const DEFAULT_MAX_INLINE_PROMPT_LABEL = 16;
export const DEFAULT_MAX_INLINE_PROMPT_TEXT = 400;

export interface ChatInlinePromptRecord {
  id: string;
  label: string;
  prompt: string;
}

export interface InlinePromptStorageAdapter {
  get: () => string | null;
  set: (value: string) => unknown;
  remove?: () => unknown;
}

export interface CreateInlinePromptsStoreOptions<TItem extends ChatInlinePromptRecord> {
  storage: InlinePromptStorageAdapter;
  defaults: readonly TItem[];
  maxItems?: number;
  maxLabelLength?: number;
  maxPromptLength?: number;
  cloneItem?: (item: TItem) => TItem;
  sanitizeItem?: (
    raw: unknown,
    helpers: { normalizeText: (v: unknown, max: number) => string },
  ) => TItem | null;
  onUpdateItem?: (current: TItem, next: { label: string; prompt: string }) => TItem;
  isItemEqual?: (current: TItem, fallback: TItem) => boolean;
}

export interface InlinePromptsStore<TItem extends ChatInlinePromptRecord> {
  prompts: readonly TItem[];
  add: (
    input: { label: string; prompt: string } & Partial<Omit<TItem, "id" | "label" | "prompt">>,
  ) => TItem | null;
  update: (id: string, input: { label: string; prompt: string }) => boolean;
  remove: (id: string) => boolean;
  restore: (item: TItem, index: number) => boolean;
  isDefault: () => boolean;
  reset: () => void;
  replaceStorage: (nextStorage: InlinePromptStorageAdapter) => void;
  resetToDefaultsInMemory: () => void;
}

function defaultNormalizeText(value: unknown, maxLen: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLen) : "";
}

function defaultCloneItem<TItem extends ChatInlinePromptRecord>(item: TItem): TItem {
  return { ...item };
}

function defaultIsItemEqual<TItem extends ChatInlinePromptRecord>(a: TItem, b: TItem): boolean {
  return a.id === b.id && a.label === b.label && a.prompt === b.prompt;
}

function nextCustomId(): string {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createInlinePromptsStore<TItem extends ChatInlinePromptRecord>(
  options: CreateInlinePromptsStoreOptions<TItem>,
): InlinePromptsStore<TItem> {
  const maxItems = options.maxItems ?? DEFAULT_MAX_INLINE_PROMPTS;
  const maxLabelLength = options.maxLabelLength ?? DEFAULT_MAX_INLINE_PROMPT_LABEL;
  const maxPromptLength = options.maxPromptLength ?? DEFAULT_MAX_INLINE_PROMPT_TEXT;
  const clone = options.cloneItem ?? defaultCloneItem<TItem>;
  const isEqual = options.isItemEqual ?? defaultIsItemEqual<TItem>;
  const defaults = options.defaults;

  let storage: InlinePromptStorageAdapter = options.storage;

  function cloneList(list: readonly TItem[]): TItem[] {
    return list.map(clone);
  }

  function sanitizeList(raw: unknown): TItem[] | null {
    if (!Array.isArray(raw)) return null;
    const seen = new Set<string>();
    const next: TItem[] = [];
    for (const entry of raw) {
      if (next.length === maxItems) break;
      let candidate: TItem | null = null;
      if (options.sanitizeItem) {
        candidate = options.sanitizeItem(entry, { normalizeText: defaultNormalizeText });
      } else if (entry && typeof entry === "object" && !Array.isArray(entry)) {
        const rec = entry as Record<string, unknown>;
        const id = defaultNormalizeText(rec.id, 64);
        const label = defaultNormalizeText(rec.label, maxLabelLength);
        const prompt = defaultNormalizeText(rec.prompt, maxPromptLength);
        if (id && label && prompt) {
          candidate = clone({ id, label, prompt } as TItem);
        }
      }
      if (!candidate) continue;
      const id = candidate.id.trim();
      const label = defaultNormalizeText(candidate.label, maxLabelLength);
      const prompt = defaultNormalizeText(candidate.prompt, maxPromptLength);
      if (!id || !label || !prompt || seen.has(id)) continue;
      seen.add(id);
      next.push(clone({ ...candidate, id, label, prompt }));
    }
    return next;
  }

  function load(): TItem[] {
    try {
      const raw = storage.get();
      if (!raw) return cloneList(defaults);
      const sanitized = sanitizeList(JSON.parse(raw));
      return sanitized ?? cloneList(defaults);
    } catch {
      return cloneList(defaults);
    }
  }

  function persist(list: readonly TItem[]): void {
    try {
      storage.set(JSON.stringify(list));
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }

  const [prompts, setPrompts] = createStore<TItem[]>(load());

  function replaceStorage(nextStorage: InlinePromptStorageAdapter): void {
    storage = nextStorage;
    const loaded = load();
    setPrompts((draft) => {
      draft.splice(0, draft.length, ...(loaded as unknown as typeof draft));
    });
  }

  function resetToDefaultsInMemory(): void {
    const nextDefaults = cloneList(defaults);
    setPrompts((draft) => {
      draft.splice(0, draft.length, ...(nextDefaults as unknown as typeof draft));
    });
  }

  function add(
    input: { label: string; prompt: string } & Partial<Omit<TItem, "id" | "label" | "prompt">>,
  ): TItem | null {
    const label = defaultNormalizeText(input.label, maxLabelLength);
    const prompt = defaultNormalizeText(input.prompt, maxPromptLength);
    if (!label || !prompt) return null;

    let created: TItem | null = null;
    let nextSnapshot: TItem[] | null = null;
    setPrompts((draft) => {
      if (draft.length >= maxItems) return;
      let id = nextCustomId();
      while (draft.some((item) => item.id === id)) {
        id = nextCustomId();
      }
      created = clone({ ...input, id, label, prompt } as TItem);
      draft.push(clone(created) as unknown as (typeof draft)[number]);
      nextSnapshot = cloneList(draft as unknown as readonly TItem[]);
    });
    if (nextSnapshot) persist(nextSnapshot);
    return created;
  }

  function update(id: string, input: { label: string; prompt: string }): boolean {
    const label = defaultNormalizeText(input.label, maxLabelLength);
    const prompt = defaultNormalizeText(input.prompt, maxPromptLength);
    if (!label || !prompt) return false;

    let updated = false;
    let nextSnapshot: TItem[] | null = null;
    setPrompts((draft) => {
      const idx = draft.findIndex((item) => item.id === id);
      if (idx < 0) return;
      const current = clone(draft[idx] as unknown as TItem);
      const nextItem = options.onUpdateItem
        ? clone(options.onUpdateItem(current, { label, prompt }))
        : clone({ ...current, label, prompt });
      draft.splice(idx, 1, nextItem as unknown as (typeof draft)[number]);
      updated = true;
      nextSnapshot = cloneList(draft as unknown as readonly TItem[]);
    });
    if (nextSnapshot) persist(nextSnapshot);
    return updated;
  }

  function remove(id: string): boolean {
    let removed = false;
    let nextSnapshot: TItem[] | null = null;
    setPrompts((draft) => {
      const idx = draft.findIndex((item) => item.id === id);
      if (idx < 0) return;
      draft.splice(idx, 1);
      removed = true;
      nextSnapshot = cloneList(draft as unknown as readonly TItem[]);
    });
    if (nextSnapshot) persist(nextSnapshot);
    return removed;
  }

  function restore(item: TItem, index: number): boolean {
    const id = item.id.trim();
    const label = defaultNormalizeText(item.label, maxLabelLength);
    const prompt = defaultNormalizeText(item.prompt, maxPromptLength);
    if (!id || !label || !prompt) return false;

    let restored = false;
    let nextSnapshot: TItem[] | null = null;
    setPrompts((draft) => {
      if (draft.some((existing) => existing.id === id) || draft.length >= maxItems) {
        return;
      }
      const copy = clone({ ...item, id, label, prompt });
      const pos = Math.max(0, Math.min(index, draft.length));
      draft.splice(pos, 0, copy as unknown as (typeof draft)[number]);
      restored = true;
      nextSnapshot = cloneList(draft as unknown as readonly TItem[]);
    });
    if (nextSnapshot) persist(nextSnapshot);
    return restored;
  }

  function isDefault(): boolean {
    if (prompts.length !== defaults.length) return false;
    return defaults.every((def, i) => {
      const cur = prompts[i];
      return Boolean(cur && isEqual(cur, def));
    });
  }

  function reset(): void {
    const nextDefaults = cloneList(defaults);
    setPrompts((draft) => {
      draft.splice(0, draft.length, ...(nextDefaults as unknown as typeof draft));
    });
    persist(nextDefaults);
  }

  return {
    prompts,
    add,
    update,
    remove,
    restore,
    isDefault,
    reset,
    replaceStorage,
    resetToDefaultsInMemory,
  };
}
