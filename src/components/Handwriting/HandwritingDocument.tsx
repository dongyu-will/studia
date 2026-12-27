import type { JSX } from "@solidjs/web";
import { createUndoStack } from "@ui-sdk/core";
import { Button as UiButton } from "@ui-sdk/solid/button";
import { useShortcut, useShortcutHint } from "@ui-sdk/solid/shortcuts";
import { Textarea } from "@ui-sdk/solid/textarea";
import {
  For,
  Match,
  Show,
  Switch,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
  snapshot,
} from "solid-js";
import { useOptionalStudia } from "../../provider/StudiaProvider";
import { Button } from "../Button/Button";
import { ScratchpadSurface, type ScratchpadSurfaceApi } from "../Scratchpad/ScratchpadSurface";
import type {
  ScratchpadColorResolver,
  ScratchpadPaper,
  ScratchpadStroke,
  ScratchpadTheme,
} from "../Scratchpad/types";
import { SegmentedControl, SegmentedControlItem } from "../SegmentedControl/SegmentedControl";
import { HintTooltip } from "../Tooltip/Tooltip";
import { remapQueuedCursorTarget } from "./cursorRemap";
import { buildStrokesPreviewSvgData } from "./features";
import {
  formatMathForPlacement,
  getPureMathLineKind,
  spliceInlineRecognition,
  splitPastedMathLines,
  togglePureMathDisplay,
} from "./formatting";
import type {
  DualRecognitionChoice,
  HandwritingCandidateKind,
  HandwritingInputMode,
  HandwritingLineAltCandidate,
  HandwritingPendingJob,
  HandwritingRecognitionResult,
  HandwritingRecognitionSlot,
  HandwritingRecognitionTarget,
  HandwritingRecognizer,
  HandwritingTextLine,
} from "./types";

const DEFAULT_AUTO_COMMIT_DELAY_MS = 1350;
const MAX_ORIGIN_STROKES_CACHE = 60;
const MAX_ALT_CANDIDATES_CACHE = 60;
const MAX_UNDO_STEPS = 40;

export type HandwritingNoticeTone = "info" | "success" | "warning" | "error";

export interface HandwritingDocumentIcons {
  pen?: JSX.Element;
  undo?: JSX.Element;
  redo?: JSX.Element;
  trash?: JSX.Element;
}

export interface HandwritingDocumentLabels {
  paperAriaLabel?: string;
  emptyTitle?: string;
  emptySubtitle?: string;
  appendAriaLabel?: string;
  editLineAriaLabel?: (index: number) => string;
  editorAriaLabel?: string;
  editorPlaceholder?: string;
  inlineDisplay?: string;
  blockDisplay?: string;
  toInlineAriaLabel?: string;
  toBlockAriaLabel?: string;
  switchToZh?: string;
  switchToMath?: string;
  switchToZhAriaLabel?: string;
  switchToMathAriaLabel?: string;
  switchAltTooltip?: (preview: string) => string;
  revertInk?: string;
  deleteLine?: string;
  recognizing?: string;
  recognizingInline?: string;
  recognizeFailed?: string;
  unrecognizedHint?: string;
  retry?: string;
  putBack?: string;
  dismissJob?: string;
  inputModeAriaLabel?: string;
  inputModeAuto?: string;
  inputModeMath?: string;
  inputModeZh?: string;
  undoStroke?: string;
  clearPad?: string;
  convert?: string;
  newLine?: string;
  insertAtCursor?: string;
  appendInline?: string;
  resetPadView?: string;
  padAriaLabel?: string;
  padEmptyHint?: string;
  padEmptyHintInline?: string;
  undoText?: string;
  redoText?: string;
  clearAll?: string;
  padToggle?: string;
  expandPad?: string;
  collapsePad?: string;
  conflictFallbackNotice?: string;
  revertedToPadNotice?: string;
  noRecognizerNotice?: string;
}

export interface HandwritingDocumentProps {
  lines: readonly HandwritingTextLine[];
  onLinesChange: (nextLines: HandwritingTextLine[]) => void;
  documentKey?: string;
  active?: boolean;
  recognizer?: HandwritingRecognizer;
  inputMode?: HandwritingInputMode;
  onInputModeChange?: (next: HandwritingInputMode) => void;
  showInputModeControl?: boolean;
  autoCommit?: boolean;
  autoCommitDelayMs?: number;
  onNotice?: (message: string, tone: HandwritingNoticeTone) => void;
  padCollapsed?: boolean;
  onPadCollapsedChange?: (collapsed: boolean) => void;
  padHeightClass?: string;
  paper?: ScratchpadPaper;
  theme?: ScratchpadTheme;
  penOnly?: boolean;
  resolveColor?: ScratchpadColorResolver;
  strokeSize?: number;
  enableUndo?: boolean;
  paperHeader?: JSX.Element;
  renderLine?: (line: HandwritingTextLine, meta: { index: number }) => JSX.Element;
  hasPreview?: (draft: string) => boolean;
  renderPreview?: (draft: string) => JSX.Element;
  renderLineBelow?: (
    line: HandwritingTextLine,
    meta: { index: number; startEdit: () => void },
  ) => JSX.Element;
  getLineClass?: (
    line: HandwritingTextLine,
    meta: { index: number; isEditing: boolean },
  ) => string | undefined;
  dockToolbarEnd?: JSX.Element;
  footerStart?: JSX.Element;
  footerActions?: JSX.Element;
  icons?: HandwritingDocumentIcons;
  labels?: HandwritingDocumentLabels;
  class?: string;
}

function PenSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function UndoSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M9 5 4 10l5 5" />
      <path d="M4 10h10a6 6 0 1 1 0 9h-3" />
    </svg>
  );
}

function RedoSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m15 5 5 5-5 5" />
      <path d="M20 10H10a6 6 0 1 0 0 9h3" />
    </svg>
  );
}

function TrashSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function defaultHasPreview(text: string): boolean {
  return text.includes("$") || text.includes("\\(") || text.includes("\\[");
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function cloneStroke(stroke: ScratchpadStroke): ScratchpadStroke {
  const plain = snapshot(stroke);
  return {
    ...plain,
    points: plain.points.map((pt) =>
      pt.p !== undefined ? { x: pt.x, y: pt.y, p: pt.p } : { x: pt.x, y: pt.y },
    ),
  };
}

function cloneStrokes(strokes: readonly ScratchpadStroke[]): ScratchpadStroke[] {
  return strokes.map(cloneStroke);
}

function cloneLines(lines: readonly HandwritingTextLine[]): HandwritingTextLine[] {
  return lines.map((line) => ({ ...line }));
}

function nonBlankLines(lines: readonly HandwritingTextLine[]): HandwritingTextLine[] {
  return lines.filter((line) => line.content.trim().length > 0).map((line) => ({ ...line }));
}

function linesEqual(a: readonly HandwritingTextLine[], b: readonly HandwritingTextLine[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i].id !== b[i].id || a[i].content !== b[i].content || a[i].source !== b[i].source) {
      return false;
    }
  }
  return true;
}

function formatChoiceForPlacement(
  choice: DualRecognitionChoice,
  placement: "inline" | "standalone",
): string {
  return choice.kind === "math"
    ? formatMathForPlacement(choice.content, placement)
    : choice.content.trim();
}

function formatAltForPlacement(
  alt: { content: string; kind: HandwritingCandidateKind },
  placement: "inline" | "standalone",
): string {
  return alt.kind === "math" ? formatMathForPlacement(alt.content, placement) : alt.content.trim();
}

function setBoundedMap<K, V>(map: Map<K, V>, key: K, value: V, maxSize: number): void {
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  while (map.size > maxSize) {
    const oldest = map.keys().next().value;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
}

/**
 * Continuous handwritten-text document editor combining inline multi-line text editing,
 * a collapsible `ScratchpadSurface` writing band, async recognition queue with cursor
 * remapping, 0ms alternate candidate switching, and page-level undo/redo.
 *
 * Recognition engines and rich line renderers (e.g. KaTeX) are injected by the host.
 */
export function HandwritingDocument(props: HandwritingDocumentProps) {
  const studia = useOptionalStudia();
  const [rawInputMode, setRawInputMode] = createSignal<HandwritingInputMode>("auto");
  const [rawPadCollapsed, setRawPadCollapsed] = createSignal(false);
  const [padStrokes, setRawPadStrokes] = createSignal<ScratchpadStroke[]>([]);
  const [padPanned, setPadPanned] = createSignal(false);
  const [autoCommitCycle, setRawAutoCommitCycle] = createSignal(0);
  const [editingLineId, setRawEditingLineId] = createSignal<string | null>(null);
  const [draftText, setRawDraftText] = createSignal("");
  const [editInitialContent, setEditInitialContent] = createSignal("");
  const [pendingJobs, setPendingJobs] = createSignal<HandwritingPendingJob[]>([]);
  const [cacheRev, setCacheRev] = createSignal(0);
  const [latestRecognizedLineId, setLatestRecognizedLineId] = createSignal<string | null>(null);
  const [undoRev, setUndoRev] = createSignal(0);
  const [padContainerEl, setPadContainerEl] = createSignal<HTMLDivElement | undefined>(undefined, {
    ownedWrite: true,
  });

  const undoShortcutHint = useShortcutHint("mod+z");
  const redoShortcutHint = useShortcutHint("mod+shift+z");

  const undoStack = createUndoStack<HandwritingTextLine[]>([], { limit: MAX_UNDO_STEPS });

  let rootEl: HTMLDivElement | undefined;
  let paperScrollEl: HTMLDivElement | undefined;
  let editTextareaEl: HTMLTextAreaElement | undefined;
  let autoCommitBarEl: HTMLDivElement | undefined;
  let handwritingDockEl: HTMLDivElement | undefined;
  let padApi: ScratchpadSurfaceApi | undefined;
  let eraseBackup: ScratchpadStroke[] | null = null;
  let autoCommitTimer: number | undefined;
  let isProgrammaticPadViewport = false;
  let hadPendingAutoCommitBeforePointer = false;
  let suppressEditBlurForPad = false;
  let wasEditingOnPaperPointerDown = false;
  let pendingCaretPos: "start" | "end" | number = "end";
  let editSelectionStart = 0;
  let editSelectionEnd = 0;
  let currentEditingLineId: string | null = null;
  let currentDraftText = "";
  let currentEditInitialContent = "";
  let currentPadStrokes: ScratchpadStroke[] = [];
  let currentAutoCommitCycle = 0;
  let currentLines: HandwritingTextLine[] = [];
  let lastCommittedNonBlank: HandwritingTextLine[] = [];
  let lastDocKey: string | undefined;
  let hasInitializedDoc = false;
  let docGen = 0;

  const activePadPointers = new Set<number>();
  const jobStrokesById = new Map<string, ScratchpadStroke[]>();
  const jobTargetsById = new Map<string, HandwritingRecognitionTarget>();
  const jobControllersById = new Map<string, AbortController>();
  const jobResolvedResultsById = new Map<string, HandwritingRecognitionResult>();
  let flushingResolvedJobs = false;
  const originStrokesByLineId = new Map<string, ScratchpadStroke[]>();
  const altCandidatesByLineId = new Map<string, HandwritingLineAltCandidate>();

  const setPadStrokes = (
    next: ScratchpadStroke[] | ((prev: ScratchpadStroke[]) => ScratchpadStroke[]),
  ) => {
    const resolved = typeof next === "function" ? next(currentPadStrokes) : next;
    currentPadStrokes = resolved;
    setRawPadStrokes(resolved);
  };

  const setAutoCommitCycle = (next: number) => {
    if (currentAutoCommitCycle === next) return;
    currentAutoCommitCycle = next;
    setRawAutoCommitCycle(next);
  };

  const setEditingLineId = (next: string | null) => {
    currentEditingLineId = next;
    setRawEditingLineId(next);
  };

  const setDraftText = (next: string) => {
    currentDraftText = next;
    setRawDraftText(next);
  };

  const setEditInitial = (next: string) => {
    currentEditInitialContent = next;
    setEditInitialContent(next);
  };

  const isActive = () => props.active !== false;
  const isPadCollapsed = () =>
    props.padCollapsed !== undefined ? props.padCollapsed : rawPadCollapsed();
  const activeInputMode = (): HandwritingInputMode =>
    props.inputMode !== undefined ? props.inputMode : rawInputMode();
  const resolvedTheme = (): ScratchpadTheme => props.theme ?? studia?.theme() ?? "light";
  const hasAnyText = createMemo(() => props.lines.some((line) => line.content.trim().length > 0));
  const padHasInk = createMemo(() => padStrokes().some((s) => s.points.length > 0));
  const undoEnabled = () => props.enableUndo !== false;
  const canUndo = createMemo(() => {
    undoRev();
    return undoEnabled() && undoStack.canUndo();
  });
  const canRedo = createMemo(() => {
    undoRev();
    return undoEnabled() && undoStack.canRedo();
  });

  function clearAutoCommitTimer(updateSignal = true) {
    if (autoCommitTimer !== undefined && typeof window !== "undefined") {
      window.clearTimeout(autoCommitTimer);
      autoCommitTimer = undefined;
    }
    if (updateSignal) {
      setAutoCommitCycle(0);
    }
  }

  function bumpCacheRev() {
    setCacheRev((v) => v + 1);
  }

  function getAltCandidate(lineId: string): HandwritingLineAltCandidate | undefined {
    cacheRev();
    return altCandidatesByLineId.get(lineId);
  }

  function hasOriginStrokes(lineId: string): boolean {
    cacheRev();
    return (originStrokesByLineId.get(lineId)?.length ?? 0) > 0;
  }

  function clearAllJobsAndCaches() {
    for (const controller of jobControllersById.values()) {
      controller.abort();
    }
    jobControllersById.clear();
    jobStrokesById.clear();
    jobTargetsById.clear();
    jobResolvedResultsById.clear();
    originStrokesByLineId.clear();
    altCandidatesByLineId.clear();
    setPendingJobs([]);
    setLatestRecognizedLineId(null);
    bumpCacheRev();
  }

  function resetPadViewport() {
    setPadPanned(false);
    if (!padApi) return;
    isProgrammaticPadViewport = true;
    try {
      padApi.resetViewport();
    } finally {
      isProgrammaticPadViewport = false;
    }
  }

  function syncUndoBaseline(lines: readonly HandwritingTextLine[]) {
    const clean = nonBlankLines(lines);
    lastCommittedNonBlank = clean;
    undoStack.reset(cloneLines(clean));
    setUndoRev((v) => v + 1);
  }

  function commitLines(nextLines: HandwritingTextLine[], options?: { recordUndo?: boolean }): void {
    currentLines = nextLines;
    if (undoEnabled() && options?.recordUndo !== false) {
      const nextClean = nonBlankLines(nextLines);
      if (!linesEqual(nextClean, lastCommittedNonBlank)) {
        lastCommittedNonBlank = nextClean;
        undoStack.record(cloneLines(nextClean));
        setUndoRev((v) => v + 1);
      }
    }
    props.onLinesChange(nextLines);
  }

  createEffect(
    () => props.lines,
    (next) => {
      currentLines = cloneLines(next);
      if (!hasInitializedDoc) {
        hasInitializedDoc = true;
        lastDocKey = props.documentKey;
        syncUndoBaseline(next);
      }
    },
  );

  createEffect(
    () => props.documentKey,
    (nextKey) => {
      if (!hasInitializedDoc) {
        lastDocKey = nextKey;
        return;
      }
      if (nextKey === lastDocKey) return;
      lastDocKey = nextKey;
      docGen += 1;
      clearAutoCommitTimer();
      hadPendingAutoCommitBeforePointer = false;
      suppressEditBlurForPad = false;
      activePadPointers.clear();
      eraseBackup = null;
      clearAllJobsAndCaches();
      setEditingLineId(null);
      setDraftText("");
      setEditInitial("");
      setPadStrokes([]);
      resetPadViewport();
      syncUndoBaseline(currentLines);
    },
  );

  function setInputMode(next: HandwritingInputMode) {
    if (props.inputMode === undefined) {
      setRawInputMode(next);
    }
    props.onInputModeChange?.(next);
  }

  function setPadCollapsed(collapsed: boolean) {
    if (collapsed) {
      clearAutoCommitTimer();
      hadPendingAutoCommitBeforePointer = false;
      activePadPointers.clear();
      setPadPanned(false);
      padApi = undefined;
      handwritingDockEl = undefined;
      setPadContainerEl(undefined);
    }
    if (props.padCollapsed === undefined) {
      setRawPadCollapsed(collapsed);
    }
    props.onPadCollapsedChange?.(collapsed);
  }

  function autoExtendPadForStroke(stroke: ScratchpadStroke) {
    if (!padApi || stroke.points.length === 0) return;
    const { width } = padApi.getSize();
    if (width < 200) return;
    const vp = padApi.getViewport();
    let maxX = -Infinity;
    for (const pt of stroke.points) {
      if (pt.x > maxX) maxX = pt.x;
    }
    if (!Number.isFinite(maxX)) return;
    const screenMaxX = maxX * vp.zoom + vp.x;
    if (screenMaxX > width * 0.78) {
      const shift = Math.min(width * 0.42, screenMaxX - width * 0.48);
      if (shift > 4) {
        isProgrammaticPadViewport = true;
        try {
          padApi.panBy(-shift, 0);
        } finally {
          isProgrammaticPadViewport = false;
        }
      }
    }
  }

  function syncTextareaSelection(el: HTMLTextAreaElement) {
    editSelectionStart = el.selectionStart ?? currentDraftText.length;
    editSelectionEnd = el.selectionEnd ?? editSelectionStart;
  }

  function startEditLine(line: HandwritingTextLine, caret: "start" | "end" | number = "end") {
    wasEditingOnPaperPointerDown = false;
    pendingCaretPos = caret;
    const len = line.content.length;
    const pos = caret === "start" ? 0 : caret === "end" ? len : Math.max(0, Math.min(len, caret));
    editSelectionStart = pos;
    editSelectionEnd = pos;
    setEditInitial(line.content);
    setEditingLineId(line.id);
    setDraftText(line.content);
  }

  function finishEditLine(targetLineId: string, commit: boolean) {
    if (currentEditingLineId !== targetLineId) return;
    const nextValue = currentDraftText.trim();
    const initial = currentEditInitialContent.trim();
    setEditingLineId(null);
    setDraftText("");
    setEditInitial("");
    if (!commit) {
      if (!initial) {
        commitLines(
          currentLines.filter((item) => item.id !== targetLineId),
          { recordUndo: false },
        );
      }
      return;
    }
    if (!nextValue) {
      altCandidatesByLineId.delete(targetLineId);
      bumpCacheRev();
      commitLines(currentLines.filter((item) => item.id !== targetLineId));
      return;
    }
    if (nextValue !== initial) {
      altCandidatesByLineId.delete(targetLineId);
      bumpCacheRev();
    }
    const now = Date.now();
    const next = currentLines.map((item) =>
      item.id === targetLineId ? { ...item, content: nextValue, updatedAt: now } : item,
    );
    commitLines(next);
  }

  function insertLine(afterLineIndex?: number, initialContent = ""): HandwritingTextLine {
    const now = Date.now();
    const created: HandwritingTextLine = {
      id: createId("hwl"),
      content: initialContent,
      source: "manual",
      createdAt: now,
      updatedAt: now,
    };
    const next = [...currentLines];
    if (afterLineIndex === undefined) {
      next.push(created);
    } else {
      const insertAt = Math.max(0, Math.min(next.length, afterLineIndex + 1));
      next.splice(insertAt, 0, created);
    }
    commitLines(next);
    return created;
  }

  function appendStandaloneLines(
    slots: readonly HandwritingRecognitionSlot[],
    afterLineId?: string,
  ): string | undefined {
    const recognized = slots.filter(
      (slot): slot is { strokes: ScratchpadStroke[]; choice: DualRecognitionChoice } =>
        slot.choice !== null,
    );
    if (recognized.length === 0) return undefined;
    const now = Date.now();
    const created: HandwritingTextLine[] = recognized.map((slot) => ({
      id: createId("hwl"),
      content: formatChoiceForPlacement(slot.choice, "standalone"),
      source: "handwriting",
      createdAt: now,
      updatedAt: now,
    }));
    const next = [...currentLines];
    const anchorIdx = afterLineId ? next.findIndex((item) => item.id === afterLineId) : -1;
    if (anchorIdx >= 0) {
      next.splice(anchorIdx + 1, 0, ...created);
    } else {
      next.push(...created);
    }
    commitLines(next);

    for (let i = 0; i < created.length; i += 1) {
      const slot = recognized[i];
      setBoundedMap(
        originStrokesByLineId,
        created[i].id,
        cloneStrokes(slot.strokes),
        MAX_ORIGIN_STROKES_CACHE,
      );
      if (slot.choice.alternate) {
        setBoundedMap(
          altCandidatesByLineId,
          created[i].id,
          {
            content: formatAltForPlacement(slot.choice.alternate, "standalone"),
            kind: slot.choice.alternate.kind,
          },
          MAX_ALT_CANDIDATES_CACHE,
        );
      }
    }
    const lastId = created[created.length - 1].id;
    setLatestRecognizedLineId(lastId);
    bumpCacheRev();
    return lastId;
  }

  function removeJob(jobId: string, options?: { flush?: boolean }) {
    const controller = jobControllersById.get(jobId);
    if (controller) {
      controller.abort();
      jobControllersById.delete(jobId);
    }
    jobStrokesById.delete(jobId);
    jobTargetsById.delete(jobId);
    jobResolvedResultsById.delete(jobId);
    setPendingJobs((prev) => prev.filter((item) => item.id !== jobId));
    if (options?.flush !== false) {
      flushResolvedJobs();
    }
  }

  function markJobError(jobId: string, message: string) {
    jobControllersById.delete(jobId);
    jobResolvedResultsById.delete(jobId);
    setPendingJobs((prev) =>
      prev.map((item) => (item.id === jobId ? { ...item, status: "error", error: message } : item)),
    );
  }

  function shiftQueuedCursorTargets(
    excludeJobId: string,
    lineId: string,
    spliceStart: number,
    spliceEnd: number,
    nextCaret: number,
    delta: number,
    previousBase: string,
    nextBase: string,
    wasBlankLine: boolean,
  ) {
    for (const [otherJobId, otherTarget] of jobTargetsById.entries()) {
      if (otherJobId === excludeJobId) continue;
      if (otherTarget.kind !== "cursor" || otherTarget.lineId !== lineId) continue;
      const result = remapQueuedCursorTarget({
        target: otherTarget,
        spliceStart,
        spliceEnd,
        nextCaret,
        delta,
        previousBase,
        nextBase,
        wasBlankLine,
      });
      if (result.action === "skip") continue;
      jobTargetsById.set(otherJobId, {
        ...otherTarget,
        start: result.start,
        end: result.end,
        ...(result.expectedText !== undefined ? { expectedText: result.expectedText } : {}),
      });
    }
  }

  function applyRecognitionResult(jobId: string, res: HandwritingRecognitionResult) {
    if (!jobStrokesById.has(jobId)) return;
    const recognized = res.lines.filter(
      (slot): slot is { strokes: ScratchpadStroke[]; choice: DualRecognitionChoice } =>
        slot.choice !== null,
    );
    const unrecognized = res.lines.filter((slot) => slot.choice === null);
    if (recognized.length === 0) {
      markJobError(
        jobId,
        props.labels?.unrecognizedHint ?? "No text recognized. Try rewriting or retry.",
      );
      return;
    }

    const target = jobTargetsById.get(jobId) ?? { kind: "newline" };
    const existingLine =
      target.kind === "cursor" || target.kind === "append-line"
        ? currentLines.find((item) => item.id === target.lineId)
        : undefined;
    let lastInsertedLineId: string | undefined;

    if (target.kind === "newline" || !existingLine) {
      lastInsertedLineId = appendStandaloneLines(
        recognized,
        target.kind === "newline" ? target.afterLineId : undefined,
      );
    } else {
      const isLiveEditor = currentEditingLineId === target.lineId;
      const baseContent = isLiveEditor ? currentDraftText : existingLine.content;
      const hasCursorConflict =
        target.kind === "cursor" &&
        target.expectedText !== undefined &&
        target.expectedText !== baseContent;

      if (hasCursorConflict) {
        lastInsertedLineId = appendStandaloneLines(recognized, target.lineId);
        props.onNotice?.(
          props.labels?.conflictFallbackNotice ??
            "Line changed; recognized result placed on next line",
          "info",
        );
      } else {
        const wasBlankLine = baseContent.trim().length === 0;
        const firstSlot = recognized[0];
        const first = firstSlot.choice;
        let nextContent: string;
        let nextCaret: number;
        let spliceStart: number;
        let spliceEnd: number;
        let altContent: string | null = null;

        if (wasBlankLine) {
          nextContent = formatChoiceForPlacement(first, "standalone");
          nextCaret = nextContent.length;
          spliceStart = 0;
          spliceEnd = baseContent.length;
          altContent = first.alternate
            ? formatAltForPlacement(first.alternate, "standalone")
            : null;
        } else {
          const firstInline = formatChoiceForPlacement(first, "inline");
          spliceStart =
            target.kind === "cursor"
              ? Math.max(0, Math.min(baseContent.length, target.start))
              : baseContent.length;
          spliceEnd =
            target.kind === "cursor"
              ? Math.max(spliceStart, Math.min(baseContent.length, target.end))
              : baseContent.length;
          const spliced = spliceInlineRecognition(baseContent, spliceStart, spliceEnd, firstInline);
          nextContent = spliced.content;
          nextCaret = spliced.nextCaret;
          if (first.alternate) {
            altContent = spliceInlineRecognition(
              baseContent,
              spliceStart,
              spliceEnd,
              formatAltForPlacement(first.alternate, "inline"),
            ).content;
          }
        }

        const now = Date.now();
        commitLines(
          currentLines.map((item) =>
            item.id === target.lineId
              ? { ...item, content: nextContent, source: "handwriting", updatedAt: now }
              : item,
          ),
        );
        const delta = nextContent.length - baseContent.length;
        if (isLiveEditor) {
          setEditInitial(nextContent);
          editSelectionStart =
            !wasBlankLine && editSelectionStart > spliceEnd
              ? Math.max(0, Math.min(nextContent.length, editSelectionStart + delta))
              : nextCaret;
          editSelectionEnd = editSelectionStart;
          setDraftText(nextContent);
          if (typeof window !== "undefined") {
            const caretPos = editSelectionStart;
            const lineId = target.lineId;
            window.requestAnimationFrame(() => {
              if (!editTextareaEl || currentEditingLineId !== lineId) return;
              const activeEl = document.activeElement;
              const canFocus =
                !activeEl ||
                activeEl === document.body ||
                activeEl === editTextareaEl ||
                Boolean(handwritingDockEl?.contains(activeEl));
              if (canFocus) editTextareaEl.focus();
              const pos = Math.max(0, Math.min(editTextareaEl.value.length, caretPos));
              editTextareaEl.setSelectionRange(pos, pos);
            });
          }
        }
        shiftQueuedCursorTargets(
          jobId,
          target.lineId,
          spliceStart,
          spliceEnd,
          nextCaret,
          delta,
          baseContent,
          nextContent,
          wasBlankLine,
        );

        if (wasBlankLine) {
          setBoundedMap(
            originStrokesByLineId,
            target.lineId,
            cloneStrokes(firstSlot.strokes),
            MAX_ORIGIN_STROKES_CACHE,
          );
        } else {
          originStrokesByLineId.delete(target.lineId);
        }
        if (altContent && altContent !== nextContent && first.alternate) {
          setBoundedMap(
            altCandidatesByLineId,
            target.lineId,
            { content: altContent, kind: first.alternate.kind },
            MAX_ALT_CANDIDATES_CACHE,
          );
        } else {
          altCandidatesByLineId.delete(target.lineId);
        }

        lastInsertedLineId = target.lineId;
        if (recognized.length > 1) {
          lastInsertedLineId =
            appendStandaloneLines(recognized.slice(1), target.lineId) ?? target.lineId;
        } else {
          setLatestRecognizedLineId(target.lineId);
          bumpCacheRev();
        }
      }
    }

    if (unrecognized.length > 0) {
      const failedStrokes = unrecognized.flatMap((slot) => cloneStrokes(slot.strokes));
      jobControllersById.delete(jobId);
      jobStrokesById.set(jobId, failedStrokes);
      jobTargetsById.set(jobId, {
        kind: "newline",
        ...(lastInsertedLineId ? { afterLineId: lastInsertedLineId } : {}),
      });
      const preview = buildStrokesPreviewSvgData(failedStrokes);
      setPendingJobs((prev) =>
        prev.map((item) =>
          item.id === jobId
            ? {
                ...item,
                status: "error",
                error:
                  props.labels?.unrecognizedHint ?? "No text recognized. Try rewriting or retry.",
                placementHint: "newline",
                preview,
              }
            : item,
        ),
      );
      return;
    }

    removeJob(jobId, { flush: false });
  }

  function flushResolvedJobs() {
    if (flushingResolvedJobs) return;
    flushingResolvedJobs = true;
    try {
      let progressed = true;
      while (progressed) {
        progressed = false;
        for (const queuedId of jobStrokesById.keys()) {
          // Wait for any earlier in-flight job to settle before committing later jobs.
          if (jobControllersById.has(queuedId)) {
            break;
          }
          const resolved = jobResolvedResultsById.get(queuedId);
          if (resolved !== undefined) {
            jobResolvedResultsById.delete(queuedId);
            applyRecognitionResult(queuedId, resolved);
            progressed = true;
            break;
          }
        }
      }
    } finally {
      flushingResolvedJobs = false;
    }
  }

  function runRecognitionForJob(jobId: string, plainStrokes: ScratchpadStroke[]) {
    const recognizer = props.recognizer;
    if (!recognizer) {
      markJobError(jobId, props.labels?.noRecognizerNotice ?? "No recognizer configured");
      return;
    }
    const runDocGen = docGen;
    const controller = new AbortController();
    jobControllersById.set(jobId, controller);
    const inputMode = activeInputMode();

    void recognizer
      .recognize(plainStrokes, { signal: controller.signal, inputMode })
      .then((res) => {
        if (runDocGen !== docGen || !jobStrokesById.has(jobId)) return;
        jobControllersById.delete(jobId);
        jobResolvedResultsById.set(jobId, res);
        flushResolvedJobs();
      })
      .catch((err: unknown) => {
        if (runDocGen !== docGen || !jobStrokesById.has(jobId)) return;
        if (err instanceof Error && err.name === "AbortError") {
          jobControllersById.delete(jobId);
          flushResolvedJobs();
          return;
        }
        const message =
          err instanceof Error && err.message
            ? err.message
            : (props.labels?.recognizeFailed ?? "Recognition failed");
        markJobError(jobId, message);
        flushResolvedJobs();
      });
  }

  function enqueueRecognition(
    strokes: readonly ScratchpadStroke[],
    target: HandwritingRecognitionTarget,
  ): string | null {
    const plain = cloneStrokes(strokes).filter((s) => s.points.length > 0);
    if (plain.length === 0) return null;
    if (!props.recognizer) {
      props.onNotice?.(props.labels?.noRecognizerNotice ?? "No recognizer configured", "warning");
      return null;
    }
    const jobId = createId("hwj");
    const preview = buildStrokesPreviewSvgData(plain);
    jobStrokesById.set(jobId, plain);
    jobTargetsById.set(jobId, target);
    setPendingJobs((prev) => [
      ...prev,
      {
        id: jobId,
        status: "recognizing",
        placementHint: target.kind === "newline" ? "newline" : "inline",
        preview,
      },
    ]);
    runRecognitionForJob(jobId, plain);
    return jobId;
  }

  function commitPadStrokes(mode: "default" | "inline" | "newline" = "default") {
    clearAutoCommitTimer();
    hadPendingAutoCommitBeforePointer = false;
    if (currentPadStrokes.length === 0) return;
    const activeEditId = currentEditingLineId;
    let target: HandwritingRecognitionTarget;

    if (mode === "inline" || (mode === "default" && activeEditId)) {
      if (activeEditId) {
        if (currentDraftText.trim().length > 0) {
          const now = Date.now();
          commitLines(
            currentLines.map((item) =>
              item.id === activeEditId
                ? { ...item, content: currentDraftText, updatedAt: now }
                : item,
            ),
            { recordUndo: false },
          );
        }
        const start = editTextareaEl?.selectionStart ?? editSelectionStart;
        const end = editTextareaEl?.selectionEnd ?? editSelectionEnd;
        target = {
          kind: "cursor",
          lineId: activeEditId,
          start,
          end,
          expectedText: currentDraftText,
        };
      } else if (currentLines.length > 0) {
        target = { kind: "append-line", lineId: currentLines[currentLines.length - 1].id };
      } else {
        target = { kind: "newline" };
      }
    } else if (activeEditId) {
      const keepAfterId = currentDraftText.trim().length > 0 ? activeEditId : undefined;
      finishEditLine(activeEditId, true);
      target = keepAfterId ? { kind: "newline", afterLineId: keepAfterId } : { kind: "newline" };
    } else {
      target = { kind: "newline" };
    }

    const queued = enqueueRecognition(currentPadStrokes, target);
    if (queued) {
      setPadStrokes([]);
      eraseBackup = null;
      resetPadViewport();
    }
  }

  function handleUndoPadStroke() {
    clearAutoCommitTimer();
    hadPendingAutoCommitBeforePointer = false;
    if (currentPadStrokes.length === 0) return;
    const next = currentPadStrokes.slice(0, -1);
    setPadStrokes(next);
    eraseBackup = null;
    if (next.length === 0) resetPadViewport();
  }

  function handleClearPad() {
    clearAutoCommitTimer();
    hadPendingAutoCommitBeforePointer = false;
    setPadStrokes([]);
    eraseBackup = null;
    resetPadViewport();
  }

  function scheduleAutoCommit() {
    clearAutoCommitTimer();
    if (activePadPointers.size > 0) {
      hadPendingAutoCommitBeforePointer = true;
      return;
    }
    if (props.autoCommit === false || !props.recognizer || typeof window === "undefined") return;
    const delay = props.autoCommitDelayMs ?? DEFAULT_AUTO_COMMIT_DELAY_MS;
    const scheduledGen = docGen;
    autoCommitTimer = window.setTimeout(() => {
      autoCommitTimer = undefined;
      setAutoCommitCycle(0);
      if (activePadPointers.size > 0 || docGen !== scheduledGen) return;
      if (currentPadStrokes.length > 0) {
        commitPadStrokes("default");
      }
    }, delay);
    setAutoCommitCycle(currentAutoCommitCycle + 1);
  }

  function swapLineAlt(lineId: string): boolean {
    const alt = altCandidatesByLineId.get(lineId);
    const line = currentLines.find((item) => item.id === lineId);
    if (!alt || !line) return false;
    const prevAlt: HandwritingLineAltCandidate = {
      content: line.content,
      kind: alt.kind === "zh" ? "math" : "zh",
    };
    const now = Date.now();
    commitLines(
      currentLines.map((item) =>
        item.id === lineId
          ? { ...item, content: alt.content, source: "handwriting", updatedAt: now }
          : item,
      ),
    );
    setBoundedMap(altCandidatesByLineId, lineId, prevAlt, MAX_ALT_CANDIDATES_CACHE);
    bumpCacheRev();
    if (currentEditingLineId === lineId) {
      setEditInitial(alt.content);
      editSelectionStart = alt.content.length;
      editSelectionEnd = alt.content.length;
      setDraftText(alt.content);
    }
    return true;
  }

  function handleToggleLineDisplay(line: HandwritingTextLine) {
    const isEditingThis = currentEditingLineId === line.id;
    const source = isEditingThis ? currentDraftText : line.content;
    const nextContent = togglePureMathDisplay(source);
    if (!nextContent) return;
    const now = Date.now();
    commitLines(
      currentLines.map((item) =>
        item.id === line.id ? { ...item, content: nextContent, updatedAt: now } : item,
      ),
    );
    if (isEditingThis) {
      setEditInitial(nextContent);
      editSelectionStart = nextContent.length;
      editSelectionEnd = nextContent.length;
      setDraftText(nextContent);
    }
  }

  function handleRevertLineToPad(line: HandwritingTextLine) {
    const origin = originStrokesByLineId.get(line.id);
    if (!origin || origin.length === 0) return;
    originStrokesByLineId.delete(line.id);
    altCandidatesByLineId.delete(line.id);
    bumpCacheRev();
    clearAutoCommitTimer();
    commitLines(currentLines.filter((item) => item.id !== line.id));
    setPadStrokes((prev) => [...prev, ...origin]);
    setPadCollapsed(false);
    props.onNotice?.(
      props.labels?.revertedToPadNotice ?? "Restored strokes to writing pad",
      "info",
    );
  }

  function handleDeleteLine(line: HandwritingTextLine) {
    if (currentEditingLineId === line.id) {
      setEditingLineId(null);
      setDraftText("");
      setEditInitial("");
    }
    altCandidatesByLineId.delete(line.id);
    originStrokesByLineId.delete(line.id);
    bumpCacheRev();
    commitLines(currentLines.filter((item) => item.id !== line.id));
  }

  function handleClearAll() {
    for (const job of pendingJobs()) {
      removeJob(job.id);
    }
    altCandidatesByLineId.clear();
    originStrokesByLineId.clear();
    setLatestRecognizedLineId(null);
    bumpCacheRev();
    setEditingLineId(null);
    setDraftText("");
    setEditInitial("");
    commitLines([]);
  }

  function handleUndoText() {
    if (!undoEnabled()) return;
    if (currentEditingLineId) {
      finishEditLine(currentEditingLineId, true);
    }
    const prev = undoStack.undo();
    if (!prev) return;
    altCandidatesByLineId.clear();
    bumpCacheRev();
    const cloned = cloneLines(prev);
    lastCommittedNonBlank = nonBlankLines(cloned);
    setUndoRev((v) => v + 1);
    commitLines(cloned, { recordUndo: false });
  }

  function handleRedoText() {
    if (!undoEnabled()) return;
    if (currentEditingLineId) {
      finishEditLine(currentEditingLineId, true);
    }
    const next = undoStack.redo();
    if (!next) return;
    altCandidatesByLineId.clear();
    bumpCacheRev();
    const cloned = cloneLines(next);
    lastCommittedNonBlank = nonBlankLines(cloned);
    setUndoRev((v) => v + 1);
    commitLines(cloned, { recordUndo: false });
  }

  function handleLinePaste(
    line: HandwritingTextLine,
    e: ClipboardEvent & { currentTarget: HTMLTextAreaElement },
  ) {
    const pasted = e.clipboardData?.getData("text/plain") ?? "";
    if (!pasted.includes("\n") && !pasted.includes("\r")) return;
    const chunks = splitPastedMathLines(pasted);
    if (chunks.length <= 1) return;
    e.preventDefault();
    const selStart = e.currentTarget.selectionStart ?? currentDraftText.length;
    const selEnd = e.currentTarget.selectionEnd ?? selStart;
    const rawBefore = currentDraftText.slice(0, selStart);
    const rawAfter = currentDraftText.slice(selEnd);
    const firstContent =
      rawBefore.trim().length > 0
        ? spliceInlineRecognition(rawBefore, rawBefore.length, rawBefore.length, chunks[0]).content
        : chunks[0];
    const lastChunk = chunks[chunks.length - 1];
    const lastContent =
      rawAfter.trim().length > 0
        ? spliceInlineRecognition(lastChunk, lastChunk.length, lastChunk.length, rawAfter).content
        : lastChunk;
    const lastCaret = lastChunk.length;
    const now = Date.now();
    const created: HandwritingTextLine[] = chunks.map((chunk, i) => ({
      id: createId("hwl"),
      content: i === 0 ? firstContent : i === chunks.length - 1 ? lastContent : chunk,
      source: i === 0 ? (line.source ?? "manual") : "manual",
      createdAt: now,
      updatedAt: now,
    }));
    const idx = currentLines.findIndex((item) => item.id === line.id);
    if (idx < 0) return;
    altCandidatesByLineId.delete(line.id);
    bumpCacheRev();
    const next = [...currentLines];
    next.splice(idx, 1, ...created);
    commitLines(next);
    startEditLine(created[created.length - 1], lastCaret);
  }

  function handleLineKeyDown(
    line: HandwritingTextLine,
    e: KeyboardEvent & { currentTarget: HTMLTextAreaElement },
  ) {
    if (e.isComposing || e.key === "Process") return;
    const lineIdx = currentLines.findIndex((item) => item.id === line.id);

    if (e.key === "Escape") {
      e.preventDefault();
      finishEditLine(line.id, false);
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      finishEditLine(line.id, true);
      return;
    }

    const val = currentDraftText;
    const selStart = e.currentTarget.selectionStart ?? val.length;
    const selEnd = e.currentTarget.selectionEnd ?? val.length;

    if (e.key === "Enter" && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      if (val.trim().length === 0) {
        finishEditLine(line.id, true);
        return;
      }
      if (selStart === 0 && selEnd === 0) {
        if (val !== currentEditInitialContent) {
          altCandidatesByLineId.delete(line.id);
          bumpCacheRev();
        }
        const now = Date.now();
        commitLines(
          currentLines.map((item) =>
            item.id === line.id ? { ...item, content: val.trim(), updatedAt: now } : item,
          ),
        );
        const created = insertLine(lineIdx - 1, "");
        startEditLine(created, "start");
        return;
      }
      const before = val.slice(0, selStart).trimEnd();
      const after = val.slice(selEnd).trimStart();
      if (before !== currentEditInitialContent) {
        altCandidatesByLineId.delete(line.id);
        bumpCacheRev();
      }
      if (after.length > 0) {
        altCandidatesByLineId.delete(line.id);
        bumpCacheRev();
        const now = Date.now();
        const first: HandwritingTextLine = {
          id: createId("hwl"),
          content: before,
          source: line.source ?? "manual",
          createdAt: now,
          updatedAt: now,
        };
        const second: HandwritingTextLine = {
          id: createId("hwl"),
          content: after,
          source: "manual",
          createdAt: now,
          updatedAt: now,
        };
        const next = [...currentLines];
        next.splice(lineIdx, 1, first, second);
        commitLines(next);
        startEditLine(second, "start");
      } else {
        const now = Date.now();
        commitLines(
          currentLines.map((item) =>
            item.id === line.id ? { ...item, content: before, updatedAt: now } : item,
          ),
        );
        const created = insertLine(lineIdx, "");
        startEditLine(created, "start");
      }
      return;
    }

    if (e.key === "Backspace" && selStart === 0 && selEnd === 0) {
      if (val.length === 0) {
        e.preventDefault();
        altCandidatesByLineId.delete(line.id);
        bumpCacheRev();
        const next = currentLines.filter((item) => item.id !== line.id);
        const prev = lineIdx > 0 ? currentLines[lineIdx - 1] : undefined;
        commitLines(next);
        if (prev) {
          startEditLine(prev, "end");
        } else {
          setEditingLineId(null);
          setDraftText("");
          setEditInitial("");
        }
        return;
      }
      if (lineIdx > 0) {
        e.preventDefault();
        const prev = currentLines[lineIdx - 1];
        const joinOffset = prev.content.length;
        const mergedContent = prev.content + val;
        altCandidatesByLineId.delete(prev.id);
        altCandidatesByLineId.delete(line.id);
        bumpCacheRev();
        const mergedLine: HandwritingTextLine = {
          ...prev,
          content: mergedContent,
          updatedAt: Date.now(),
        };
        const next = [...currentLines];
        next.splice(lineIdx - 1, 2, mergedLine);
        commitLines(next);
        startEditLine(mergedLine, joinOffset);
      }
      return;
    }

    if (e.key === "ArrowUp" && selStart === 0 && selEnd === 0 && lineIdx > 0) {
      e.preventDefault();
      const prev = currentLines[lineIdx - 1];
      finishEditLine(line.id, true);
      startEditLine(prev, "end");
      return;
    }

    if (
      e.key === "ArrowDown" &&
      selStart === val.length &&
      selEnd === val.length &&
      lineIdx >= 0 &&
      lineIdx < currentLines.length - 1
    ) {
      e.preventDefault();
      const next = currentLines[lineIdx + 1];
      finishEditLine(line.id, true);
      startEditLine(next, "start");
    }
  }

  function handlePaperAppendClick() {
    if (wasEditingOnPaperPointerDown) {
      wasEditingOnPaperPointerDown = false;
      return;
    }
    const created = insertLine();
    startEditLine(created, "end");
  }

  const onPadPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0 && e.button !== 1) return;
    activePadPointers.add(e.pointerId);
    if (autoCommitTimer !== undefined) {
      hadPendingAutoCommitBeforePointer = true;
      clearAutoCommitTimer();
    }
    if (currentEditingLineId) {
      suppressEditBlurForPad = true;
    }
  };

  createEffect(
    () => (isPadCollapsed() ? undefined : padContainerEl()),
    (el) => {
      if (!el) return;
      el.addEventListener("pointerdown", onPadPointerDown, true);
      return () => el.removeEventListener("pointerdown", onPadPointerDown, true);
    },
  );

  createEffect(
    () => (isActive() ? props.recognizer : undefined),
    (rec) => {
      if (rec?.ensureReady) {
        void rec.ensureReady().catch(() => {});
      }
    },
  );

  createEffect(
    () => ({ lineId: editingLineId() }),
    ({ lineId }) => {
      if (!lineId || typeof window === "undefined") return;
      const caret = pendingCaretPos;
      const raf = window.requestAnimationFrame(() => {
        if (!editTextareaEl) return;
        editTextareaEl.focus();
        const len = editTextareaEl.value.length;
        const pos =
          caret === "start" ? 0 : caret === "end" ? len : Math.max(0, Math.min(len, caret));
        editSelectionStart = pos;
        editSelectionEnd = pos;
        editTextareaEl.setSelectionRange(pos, pos);
      });
      return () => window.cancelAnimationFrame(raf);
    },
  );

  let prevPendingJobCount = 0;
  let prevLatestRecLineId: string | null = null;
  createEffect(
    () => ({
      pendingCount: pendingJobs().length,
      latestLineId: latestRecognizedLineId(),
    }),
    ({ pendingCount, latestLineId }) => {
      const pendingAdded = pendingCount > prevPendingJobCount;
      const lineUpdated = Boolean(latestLineId && latestLineId !== prevLatestRecLineId);
      const pendingFinished = pendingCount < prevPendingJobCount && Boolean(latestLineId);
      prevPendingJobCount = pendingCount;
      prevLatestRecLineId = latestLineId;
      if (!pendingAdded && !lineUpdated && !pendingFinished) return;
      if (typeof window === "undefined") return;
      const raf = window.requestAnimationFrame(() => {
        const container = paperScrollEl;
        if (!container) return;
        let targetEl: Element | null = null;
        if (pendingAdded) {
          const jobs = container.querySelectorAll("[data-handwriting-pending-job]");
          targetEl = jobs[jobs.length - 1] ?? null;
        } else if (latestLineId) {
          targetEl = container.querySelector(`[data-line-id="${latestLineId}"]`);
        }
        if (targetEl && typeof targetEl.scrollIntoView === "function") {
          targetEl.scrollIntoView({
            block: "nearest",
            behavior: prefersReducedMotion() ? "auto" : "smooth",
          });
        }
      });
      return () => window.cancelAnimationFrame(raf);
    },
  );

  createEffect(
    () => autoCommitCycle(),
    (cycle) => {
      if (cycle === 0 || typeof window === "undefined") return;
      let activeAnim: Animation | undefined;
      const delay = props.autoCommitDelayMs ?? DEFAULT_AUTO_COMMIT_DELAY_MS;
      const raf = window.requestAnimationFrame(() => {
        const el = autoCommitBarEl;
        if (!el) return;
        if (prefersReducedMotion() || typeof el.animate !== "function") {
          el.style.transform = "scaleX(1)";
          el.style.opacity = "0.45";
          return;
        }
        el.style.opacity = "1";
        activeAnim = el.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
          duration: delay,
          easing: "linear",
          fill: "forwards",
        });
      });
      return () => {
        window.cancelAnimationFrame(raf);
        activeAnim?.cancel();
      };
    },
  );

  onSettled(() => {
    const onWindowPointerEnd = (e: PointerEvent) => {
      suppressEditBlurForPad = false;
      if (!activePadPointers.delete(e.pointerId)) return;
      if (
        activePadPointers.size === 0 &&
        hadPendingAutoCommitBeforePointer &&
        props.autoCommit !== false &&
        currentPadStrokes.length > 0 &&
        autoCommitTimer === undefined
      ) {
        hadPendingAutoCommitBeforePointer = false;
        scheduleAutoCommit();
      }
    };
    const onDocumentPointerDown = (e: PointerEvent) => {
      const editId = currentEditingLineId;
      if (!editId || document.activeElement === editTextareaEl) return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-handwriting-editing-line]")) return;
      if (target.closest("[data-handwriting-pad-toggle]")) return;
      if (handwritingDockEl?.contains(target)) return;
      finishEditLine(editId, true);
    };
    window.addEventListener("pointerup", onWindowPointerEnd);
    window.addEventListener("pointercancel", onWindowPointerEnd);
    document.addEventListener("pointerdown", onDocumentPointerDown);
    return () => {
      window.removeEventListener("pointerup", onWindowPointerEnd);
      window.removeEventListener("pointercancel", onWindowPointerEnd);
      document.removeEventListener("pointerdown", onDocumentPointerDown);
      activePadPointers.clear();
      hadPendingAutoCommitBeforePointer = false;
      suppressEditBlurForPad = false;
    };
  });

  onCleanup(() => {
    docGen += 1;
    clearAutoCommitTimer(false);
    for (const controller of jobControllersById.values()) {
      controller.abort();
    }
    jobControllersById.clear();
    jobStrokesById.clear();
    jobTargetsById.clear();
    jobResolvedResultsById.clear();
  });

  useShortcut("mod+z", handleUndoText, {
    layer: () => rootEl,
    when: () => isActive() && !editingLineId() && canUndo(),
  });
  useShortcut("mod+shift+z", handleRedoText, {
    layer: () => rootEl,
    when: () => isActive() && !editingLineId() && canRedo(),
  });
  useShortcut("ctrl+y", handleRedoText, {
    layer: () => rootEl,
    when: () => isActive() && !editingLineId() && canRedo(),
  });

  const shouldShowPreview = (draft: string) =>
    Boolean(
      (props.renderPreview || props.renderLine) && (props.hasPreview ?? defaultHasPreview)(draft),
    );

  return (
    <div
      ref={(el) => {
        rootEl = el;
      }}
      data-handwriting-document=""
      class={["flex min-h-0 flex-1 flex-col bg-st-surface", props.class ?? ""]}
    >
      <div
        ref={(el) => {
          paperScrollEl = el;
        }}
        data-handwriting-paper=""
        aria-label={props.labels?.paperAriaLabel ?? "Handwritten document"}
        onPointerDown={(e) => {
          wasEditingOnPaperPointerDown = Boolean(currentEditingLineId);
          const editId = currentEditingLineId;
          if (!editId) return;
          const target = e.target;
          if (target instanceof Element && target.closest("[data-handwriting-editing-line]")) {
            return;
          }
          finishEditLine(editId, true);
        }}
        class="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-4"
      >
        <Show when={props.paperHeader}>{props.paperHeader}</Show>

        <Show
          when={props.lines.length > 0 || pendingJobs().length > 0}
          fallback={
            <UiButton
              type="button"
              onClick={handlePaperAppendClick}
              class="flex flex-1 cursor-text flex-col items-start justify-start border-0 bg-transparent p-0 pt-1 text-left shadow-none focus-visible:outline-2 focus-visible:outline-st-focus"
            >
              <p class="text-sm text-st-subtle-foreground">
                {props.labels?.emptyTitle ?? "Write your steps here, or sketch in the pad below…"}
              </p>
              <p class="mt-1.5 text-xs text-st-subtle-foreground/80">
                {props.labels?.emptySubtitle ??
                  "Auto-converts after pause · supports formulas & text"}
              </p>
            </UiButton>
          }
        >
          <div class="flex flex-col">
            <For each={props.lines}>
              {(line, idx) => {
                const isEditing = () => editingLineId() === line.id;
                const alt = () => getAltCandidate(line.id);
                const isLatestAlt = () => Boolean(alt() && latestRecognizedLineId() === line.id);
                const customLineClass = () =>
                  props.getLineClass?.(line, { index: idx(), isEditing: isEditing() });

                return (
                  <div
                    data-handwriting-line=""
                    data-handwriting-editing-line={isEditing() ? "" : undefined}
                    data-line-id={line.id}
                    class={[
                      "group relative -mx-2 rounded-lg px-2 py-1 transition-colors",
                      customLineClass() ??
                        (isEditing()
                          ? "bg-st-surface-subtle"
                          : "[@media(hover:hover)]:hover:bg-st-surface-subtle"),
                    ]}
                  >
                    <Show
                      when={isEditing()}
                      fallback={
                        <>
                          <div
                            role="button"
                            tabindex={0}
                            aria-label={
                              props.labels?.editLineAriaLabel?.(idx() + 1) ??
                              `Edit line ${idx() + 1}`
                            }
                            onClick={() => startEditLine(line, "end")}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                startEditLine(line, "end");
                              }
                            }}
                            class={[
                              "cursor-text select-text rounded-md focus-visible:outline-2 focus-visible:outline-st-focus",
                              isLatestAlt() && getPureMathLineKind(line.content) !== "display"
                                ? "pr-14"
                                : "",
                            ]}
                          >
                            <Show
                              when={props.renderLine}
                              fallback={
                                <p class="m-0 whitespace-pre-wrap text-sm leading-relaxed text-st-foreground">
                                  {line.content}
                                </p>
                              }
                            >
                              {(render) => render()(line, { index: idx() })}
                            </Show>
                          </div>

                          <div class="pointer-events-none absolute top-1 right-1.5 z-10 flex items-center gap-0.5">
                            <div class="pointer-events-none flex items-center gap-0.5 rounded-md bg-st-surface/95 px-0.5 opacity-0 backdrop-blur-sm transition-opacity duration-150 ease-out group-focus-within:pointer-events-auto group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:pointer-events-auto [@media(hover:hover)]:group-hover:opacity-100">
                              <Show when={getPureMathLineKind(line.content)}>
                                {(kind) => (
                                  <HintTooltip
                                    label={
                                      kind() === "display"
                                        ? (props.labels?.toInlineAriaLabel ??
                                          "Switch to inline math")
                                        : (props.labels?.toBlockAriaLabel ??
                                          "Switch to display math")
                                    }
                                    side="top"
                                    onPress={() => handleToggleLineDisplay(line)}
                                    render={(tp) => (
                                      <Button
                                        {...tp}
                                        variant="ghost"
                                        size="xs"
                                        data-handwriting-display-toggle=""
                                        aria-label={
                                          kind() === "display"
                                            ? (props.labels?.toInlineAriaLabel ??
                                              "Switch to inline math")
                                            : (props.labels?.toBlockAriaLabel ??
                                              "Switch to display math")
                                        }
                                        class="h-6! rounded-md! px-1.5! text-xs font-medium text-st-muted hover:text-st-foreground"
                                      >
                                        {kind() === "display"
                                          ? (props.labels?.inlineDisplay ?? "Inline")
                                          : (props.labels?.blockDisplay ?? "Display")}
                                      </Button>
                                    )}
                                  />
                                )}
                              </Show>
                              <Show when={!isLatestAlt() && alt()}>
                                {(cand) => (
                                  <HintTooltip
                                    label={
                                      props.labels?.switchAltTooltip?.(
                                        cand().content.slice(0, 60),
                                      ) ?? `Switch to: ${cand().content.slice(0, 60)}`
                                    }
                                    side="top"
                                    onPress={() => swapLineAlt(line.id)}
                                    render={(tp) => (
                                      <Button
                                        {...tp}
                                        variant="ghost"
                                        size="xs"
                                        data-handwriting-alt-toggle=""
                                        aria-label={
                                          cand().kind === "zh"
                                            ? (props.labels?.switchToZhAriaLabel ??
                                              "Switch to Chinese recognition")
                                            : (props.labels?.switchToMathAriaLabel ??
                                              "Switch to formula recognition")
                                        }
                                        class="h-6! rounded-md! px-1.5! text-xs font-medium text-st-accent-text hover:bg-st-accent-bg!"
                                      >
                                        {cand().kind === "zh"
                                          ? (props.labels?.switchToZh ?? "Text")
                                          : (props.labels?.switchToMath ?? "Math")}
                                      </Button>
                                    )}
                                  />
                                )}
                              </Show>
                              <Show when={hasOriginStrokes(line.id)}>
                                <HintTooltip
                                  label={props.labels?.revertInk ?? "Restore strokes to pad"}
                                  side="top"
                                  onPress={() => handleRevertLineToPad(line)}
                                  render={(tp) => (
                                    <Button
                                      {...tp}
                                      variant="ghost"
                                      size="xs"
                                      iconOnly
                                      data-handwriting-revert-ink=""
                                      aria-label={
                                        props.labels?.revertInk ?? "Restore strokes to pad"
                                      }
                                      class="size-6! rounded-md! text-st-subtle-foreground hover:text-st-foreground"
                                    >
                                      {props.icons?.undo ?? <UndoSvg />}
                                    </Button>
                                  )}
                                />
                              </Show>
                              <HintTooltip
                                label={props.labels?.deleteLine ?? "Delete line"}
                                side="top"
                                onPress={() => handleDeleteLine(line)}
                                render={(tp) => (
                                  <Button
                                    {...tp}
                                    variant="ghost"
                                    size="xs"
                                    iconOnly
                                    data-handwriting-delete-line=""
                                    aria-label={props.labels?.deleteLine ?? "Delete line"}
                                    class="size-6! rounded-md! text-st-subtle-foreground hover:text-st-destructive-text"
                                  >
                                    {props.icons?.trash ?? <TrashSvg />}
                                  </Button>
                                )}
                              />
                            </div>

                            <Show when={isLatestAlt() && alt()}>
                              {(cand) => (
                                <HintTooltip
                                  label={
                                    props.labels?.switchAltTooltip?.(cand().content.slice(0, 60)) ??
                                    `Switch to: ${cand().content.slice(0, 60)}`
                                  }
                                  side="top"
                                  onPress={() => swapLineAlt(line.id)}
                                  render={(tp) => (
                                    <Button
                                      {...tp}
                                      variant="ghost"
                                      size="xs"
                                      data-handwriting-alt-toggle=""
                                      aria-label={
                                        cand().kind === "zh"
                                          ? (props.labels?.switchToZhAriaLabel ??
                                            "Switch to Chinese recognition")
                                          : (props.labels?.switchToMathAriaLabel ??
                                            "Switch to formula recognition")
                                      }
                                      class="pointer-events-auto h-6! rounded-md! bg-st-surface/95 px-1.5! text-xs font-medium text-st-accent-text backdrop-blur-sm hover:bg-st-accent-bg!"
                                    >
                                      {cand().kind === "zh"
                                        ? (props.labels?.switchToZh ?? "Text")
                                        : (props.labels?.switchToMath ?? "Math")}
                                    </Button>
                                  )}
                                />
                              )}
                            </Show>
                          </div>
                        </>
                      }
                    >
                      <div class="flex flex-col gap-1">
                        <div class="flex items-start gap-2">
                          <Textarea
                            ref={(el) => {
                              editTextareaEl = el;
                            }}
                            aria-label={props.labels?.editorAriaLabel ?? "Edit step"}
                            value={draftText()}
                            autoResize
                            rows={1}
                            onValueChange={(next) => {
                              setDraftText(next);
                              if (editTextareaEl) {
                                syncTextareaSelection(editTextareaEl);
                              }
                            }}
                            onFocus={(e) => syncTextareaSelection(e.currentTarget)}
                            onKeyUp={(e) => syncTextareaSelection(e.currentTarget)}
                            onMouseUp={(e) => syncTextareaSelection(e.currentTarget)}
                            onSelect={(e) => syncTextareaSelection(e.currentTarget)}
                            onBlur={(e) => {
                              if (suppressEditBlurForPad) {
                                suppressEditBlurForPad = false;
                                return;
                              }
                              const related = e.relatedTarget as Node | null;
                              if (
                                related instanceof Element &&
                                Boolean(related.closest("[data-handwriting-pad-toggle]"))
                              ) {
                                return;
                              }
                              if (related && handwritingDockEl?.contains(related)) {
                                return;
                              }
                              finishEditLine(line.id, true);
                            }}
                            onKeyDown={(e) => handleLineKeyDown(line, e)}
                            onPaste={(e) => handleLinePaste(line, e)}
                            placeholder={
                              props.labels?.editorPlaceholder ?? "Type text or $LaTeX$ formula…"
                            }
                            class="min-h-0 flex-1 resize-none rounded-md border-0 bg-transparent px-0 py-0.5 text-sm leading-relaxed text-st-foreground shadow-none focus-visible:shadow-none"
                          />
                          <div class="flex shrink-0 items-center gap-0.5 pt-0.5">
                            <Show when={getPureMathLineKind(draftText())}>
                              {(kind) => (
                                <Button
                                  variant="ghost"
                                  size="xs"
                                  data-handwriting-display-toggle=""
                                  aria-label={
                                    kind() === "display"
                                      ? (props.labels?.toInlineAriaLabel ?? "Switch to inline math")
                                      : (props.labels?.toBlockAriaLabel ?? "Switch to display math")
                                  }
                                  onPointerDown={(e) => e.preventDefault()}
                                  onClick={() => handleToggleLineDisplay(line)}
                                  class="h-6! rounded-md! px-1.5! text-xs font-medium text-st-muted hover:text-st-foreground"
                                >
                                  {kind() === "display"
                                    ? (props.labels?.inlineDisplay ?? "Inline")
                                    : (props.labels?.blockDisplay ?? "Display")}
                                </Button>
                              )}
                            </Show>
                            <Show
                              when={
                                draftText().trim() === editInitialContent().trim()
                                  ? alt()
                                  : undefined
                              }
                            >
                              {(cand) => (
                                <Button
                                  variant="ghost"
                                  size="xs"
                                  data-handwriting-alt-toggle=""
                                  aria-label={
                                    cand().kind === "zh"
                                      ? (props.labels?.switchToZhAriaLabel ??
                                        "Switch to Chinese recognition")
                                      : (props.labels?.switchToMathAriaLabel ??
                                        "Switch to formula recognition")
                                  }
                                  onPointerDown={(e) => e.preventDefault()}
                                  onClick={() => swapLineAlt(line.id)}
                                  class="h-6! rounded-md! px-1.5! text-xs font-medium text-st-accent-text hover:bg-st-accent-bg!"
                                >
                                  {cand().kind === "zh"
                                    ? (props.labels?.switchToZh ?? "Text")
                                    : (props.labels?.switchToMath ?? "Math")}
                                </Button>
                              )}
                            </Show>
                            <Show when={hasOriginStrokes(line.id)}>
                              <Button
                                variant="ghost"
                                size="xs"
                                iconOnly
                                aria-label={props.labels?.revertInk ?? "Restore strokes to pad"}
                                onPointerDown={(e) => e.preventDefault()}
                                onClick={() => handleRevertLineToPad(line)}
                                class="size-6! rounded-md! text-st-subtle-foreground hover:text-st-foreground"
                              >
                                {props.icons?.undo ?? <UndoSvg />}
                              </Button>
                            </Show>
                            <Button
                              variant="ghost"
                              size="xs"
                              iconOnly
                              aria-label={props.labels?.deleteLine ?? "Delete line"}
                              onPointerDown={(e) => e.preventDefault()}
                              onClick={() => handleDeleteLine(line)}
                              class="size-6! rounded-md! text-st-subtle-foreground hover:text-st-destructive-text"
                            >
                              {props.icons?.trash ?? <TrashSvg />}
                            </Button>
                          </div>
                        </div>

                        <Show when={shouldShowPreview(draftText())}>
                          <div class="mt-0.5 border-l-2 border-st-accent/45 pl-2.5 text-sm leading-relaxed text-st-muted">
                            <Show
                              when={props.renderPreview}
                              fallback={props.renderLine?.(
                                { ...line, content: draftText() },
                                { index: idx() },
                              )}
                            >
                              {(render) => render()(draftText())}
                            </Show>
                          </div>
                        </Show>
                      </div>
                    </Show>

                    <Show when={props.renderLineBelow}>
                      {(renderBelow) =>
                        renderBelow()(line, {
                          index: idx(),
                          startEdit: () => startEditLine(line, "end"),
                        })
                      }
                    </Show>
                  </div>
                );
              }}
            </For>

            <For each={pendingJobs()}>
              {(job) => (
                <div
                  data-handwriting-pending-job=""
                  data-job-status={job.status}
                  class={[
                    "-mx-2 flex items-center justify-between gap-2 rounded-lg px-2 py-1.5",
                    job.status === "error" ? "bg-st-destructive-bg/50" : "",
                  ]}
                >
                  <div class="flex min-w-0 items-center gap-2">
                    <Show when={job.preview}>
                      {(preview) => (
                        <svg
                          viewBox={preview().viewBox}
                          class="h-6 w-20 shrink-0 rounded-md bg-st-surface-subtle text-st-foreground"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2.6"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          aria-hidden="true"
                        >
                          <For each={preview().paths}>{(d) => <path d={d} />}</For>
                        </svg>
                      )}
                    </Show>
                    <span
                      class={[
                        "truncate text-xs",
                        job.status === "error"
                          ? "text-st-destructive-text"
                          : "text-st-subtle-foreground",
                      ]}
                    >
                      {job.status === "error"
                        ? job.error || (props.labels?.recognizeFailed ?? "Recognition failed")
                        : job.placementHint === "inline"
                          ? (props.labels?.recognizingInline ?? "Inserting…")
                          : (props.labels?.recognizing ?? "Recognizing…")}
                    </span>
                  </div>
                  <div class="flex shrink-0 items-center gap-0.5">
                    <Show when={job.status === "error"}>
                      <Button
                        variant="ghost"
                        size="xs"
                        data-handwriting-retry-job=""
                        onClick={() => {
                          const strokes = jobStrokesById.get(job.id);
                          if (!strokes) return;
                          setPendingJobs((prev) =>
                            prev.map((item) =>
                              item.id === job.id
                                ? { ...item, status: "recognizing", error: undefined }
                                : item,
                            ),
                          );
                          runRecognitionForJob(job.id, strokes);
                        }}
                        class="h-6! px-1.5 text-xs text-st-muted hover:text-st-foreground"
                      >
                        {props.labels?.retry ?? "Retry"}
                      </Button>
                    </Show>
                    <Button
                      variant="ghost"
                      size="xs"
                      data-handwriting-put-back-job=""
                      onClick={() => {
                        const strokes = jobStrokesById.get(job.id);
                        if (!strokes) return;
                        removeJob(job.id);
                        clearAutoCommitTimer();
                        setPadStrokes((prev) => [...prev, ...strokes]);
                        setPadCollapsed(false);
                      }}
                      class="h-6! px-1.5 text-xs text-st-muted hover:text-st-foreground"
                    >
                      {props.labels?.putBack ?? "Put back"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      iconOnly
                      aria-label={props.labels?.dismissJob ?? "Dismiss recognition job"}
                      onClick={() => removeJob(job.id)}
                      class="size-6! rounded-md! text-st-subtle-foreground hover:text-st-destructive-text"
                    >
                      {props.icons?.trash ?? <TrashSvg />}
                    </Button>
                  </div>
                </div>
              )}
            </For>
          </div>

          <div
            role="button"
            tabindex={0}
            aria-label={props.labels?.appendAriaLabel ?? "Continue writing at end"}
            onClick={handlePaperAppendClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                const created = insertLine();
                startEditLine(created, "end");
              }
            }}
            class="min-h-14 flex-1 cursor-text"
          />
        </Show>
      </div>

      <Show when={!isPadCollapsed()}>
        <div
          ref={(el) => {
            handwritingDockEl = el;
          }}
          data-handwriting-dock=""
          class="shrink-0 border-t border-st-separator bg-st-surface-subtle/50"
        >
          <div class="flex items-center justify-between gap-2 px-3 py-1">
            <div class="flex min-w-0 items-center gap-1.5">
              <Show when={props.showInputModeControl !== false}>
                <SegmentedControl
                  aria-label={props.labels?.inputModeAriaLabel ?? "Handwriting recognition mode"}
                  value={activeInputMode()}
                  onValueChange={(next) => {
                    if (next === "auto" || next === "math" || next === "zh") {
                      setInputMode(next);
                    }
                  }}
                  class="w-36 shrink-0"
                  style={{
                    "--st-control-height": "26px",
                    "--st-font-size-control": "0.75rem",
                    "--st-segmented-px": "0.5rem",
                  }}
                >
                  <SegmentedControlItem value="auto">
                    {props.labels?.inputModeAuto ?? "Auto"}
                  </SegmentedControlItem>
                  <SegmentedControlItem value="math">
                    {props.labels?.inputModeMath ?? "Math"}
                  </SegmentedControlItem>
                  <SegmentedControlItem value="zh">
                    {props.labels?.inputModeZh ?? "Text"}
                  </SegmentedControlItem>
                </SegmentedControl>
              </Show>
            </div>

            <div class="flex shrink-0 items-center gap-1.5">
              <Show when={padHasInk()}>
                <HintTooltip
                  label={props.labels?.undoStroke ?? "Undo stroke"}
                  side="top"
                  onPress={handleUndoPadStroke}
                  render={(tp) => (
                    <Button
                      {...tp}
                      variant="ghost"
                      size="xs"
                      iconOnly
                      data-handwriting-pad-undo=""
                      aria-label={props.labels?.undoStroke ?? "Undo stroke"}
                      onPointerDown={(e) => e.preventDefault()}
                      class="size-6! rounded-md! text-st-subtle-foreground hover:text-st-foreground"
                    >
                      {props.icons?.undo ?? <UndoSvg />}
                    </Button>
                  )}
                />
                <HintTooltip
                  label={props.labels?.clearPad ?? "Clear pad"}
                  side="top"
                  onPress={handleClearPad}
                  render={(tp) => (
                    <Button
                      {...tp}
                      variant="ghost"
                      size="xs"
                      iconOnly
                      data-handwriting-pad-clear=""
                      aria-label={props.labels?.clearPad ?? "Clear pad"}
                      onPointerDown={(e) => e.preventDefault()}
                      class="size-6! rounded-md! text-st-subtle-foreground hover:text-st-destructive-text"
                    >
                      {props.icons?.trash ?? <TrashSvg />}
                    </Button>
                  )}
                />
                <Switch
                  fallback={
                    <Button
                      variant="primary"
                      size="xs"
                      data-handwriting-commit-newline=""
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => commitPadStrokes("newline")}
                      class="h-6! rounded-full! px-2.5 text-xs"
                    >
                      {props.labels?.convert ?? "Convert"}
                    </Button>
                  }
                >
                  <Match when={editingLineId()}>
                    <Button
                      variant="ghost"
                      size="xs"
                      data-handwriting-commit-newline=""
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => commitPadStrokes("newline")}
                      class="h-6! rounded-md! px-2 text-xs text-st-muted hover:text-st-foreground"
                    >
                      {props.labels?.newLine ?? "New line"}
                    </Button>
                    <Button
                      variant="primary"
                      size="xs"
                      data-handwriting-commit-inline=""
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => commitPadStrokes("inline")}
                      class="h-6! rounded-full! px-2.5 text-xs"
                    >
                      {props.labels?.insertAtCursor ?? "Insert"}
                    </Button>
                  </Match>
                  <Match when={props.lines.length > 0}>
                    <Button
                      variant="ghost"
                      size="xs"
                      data-handwriting-commit-inline=""
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => commitPadStrokes("inline")}
                      class="h-6! rounded-md! px-2 text-xs text-st-muted hover:text-st-foreground"
                    >
                      {props.labels?.appendInline ?? "Append"}
                    </Button>
                    <Button
                      variant="primary"
                      size="xs"
                      data-handwriting-commit-newline=""
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => commitPadStrokes("newline")}
                      class="h-6! rounded-full! px-2.5 text-xs"
                    >
                      {props.labels?.newLine ?? "New line"}
                    </Button>
                  </Match>
                </Switch>
              </Show>
              <Show when={props.dockToolbarEnd}>{props.dockToolbarEnd}</Show>
            </div>
          </div>

          <div
            ref={(el) => {
              setPadContainerEl(el);
            }}
            class={["relative w-full overflow-hidden", props.padHeightClass ?? "h-40"]}
          >
            <Show when={autoCommitCycle() > 0}>
              <div
                ref={(el) => {
                  autoCommitBarEl = el;
                }}
                data-handwriting-auto-commit-bar=""
                aria-hidden="true"
                style={{ "transform-origin": "left center", transform: "scaleX(0)" }}
                class="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 bg-st-accent"
              />
            </Show>
            <Show when={padPanned()}>
              <Button
                variant="ghost"
                size="xs"
                data-handwriting-pad-reset-view=""
                onPointerDown={(e) => e.preventDefault()}
                onClick={resetPadViewport}
                class="absolute top-1.5 left-2.5 z-10 h-6! rounded-md! bg-st-surface/90 px-2 text-xs text-st-muted backdrop-blur-sm hover:text-st-foreground"
              >
                {props.labels?.resetPadView ?? "Reset view"}
              </Button>
            </Show>
            <ScratchpadSurface
              active={isActive()}
              pageKey={`hwpad-${props.documentKey ?? "default"}`}
              immutableStrokes
              strokes={padStrokes()}
              tool="pen"
              apiRef={(api) => {
                padApi = api;
              }}
              onViewportChange={(vp) => {
                setPadPanned(
                  Math.abs(vp.x) > 20 || Math.abs(vp.y) > 20 || Math.abs(vp.zoom - 1) > 0.05,
                );
                if (!isProgrammaticPadViewport && autoCommitTimer !== undefined) {
                  scheduleAutoCommit();
                }
              }}
              colorId="ink"
              strokeSize={props.strokeSize ?? 2.8}
              paper={props.paper ?? "dot"}
              theme={resolvedTheme()}
              penOnly={props.penOnly}
              resolveColor={props.resolveColor}
              shortcutsEnabled={false}
              singleKeyShortcutsEnabled={false}
              ariaLabel={props.labels?.padAriaLabel ?? "Handwriting input pad"}
              emptyHint={
                editingLineId()
                  ? (props.labels?.padEmptyHintInline ?? "Write here to insert at the cursor above")
                  : (props.labels?.padEmptyHint ??
                    "Write a formula or text (extends right automatically)")
              }
              onCommitStroke={(stroke) => {
                hadPendingAutoCommitBeforePointer = false;
                const cloned = cloneStroke(stroke);
                setPadStrokes((prev) => [...prev, cloned]);
                autoExtendPadForStroke(cloned);
                scheduleAutoCommit();
              }}
              onEraseBegin={() => {
                clearAutoCommitTimer();
                hadPendingAutoCommitBeforePointer = false;
                eraseBackup = padStrokes().slice();
              }}
              onEraseStrokes={(ids) => {
                if (ids.size === 0) return;
                setPadStrokes((prev) => prev.filter((s) => !ids.has(s.id)));
              }}
              onEraseEnd={() => {
                eraseBackup = null;
              }}
              onEraseCancel={() => {
                if (eraseBackup) {
                  setPadStrokes(eraseBackup);
                  eraseBackup = null;
                }
              }}
              class="h-full w-full bg-st-surface"
            />
          </div>
        </div>
      </Show>

      <div class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-st-separator bg-st-surface/90 px-3 py-1.5 backdrop-blur-md">
        <div class="flex min-w-0 flex-wrap items-center gap-1">
          <Show when={props.footerStart}>{props.footerStart}</Show>
        </div>

        <div class="flex shrink-0 flex-wrap items-center gap-1">
          <Show when={props.footerActions}>{props.footerActions}</Show>
          <Show when={canUndo() || canRedo()}>
            <HintTooltip
              label={`${props.labels?.undoText ?? "Undo"} (${undoShortcutHint.text()})`}
              side="top"
              disabled={!canUndo()}
              onPress={handleUndoText}
              render={(tp) => (
                <Button
                  {...tp}
                  variant="ghost"
                  size="xs"
                  iconOnly
                  data-handwriting-undo=""
                  aria-label={props.labels?.undoText ?? "Undo text edit"}
                  disabled={!canUndo()}
                  focusableWhenDisabled
                  class="size-6! rounded-md! text-st-subtle-foreground hover:text-st-foreground"
                >
                  {props.icons?.undo ?? <UndoSvg />}
                </Button>
              )}
            />
            <HintTooltip
              label={`${props.labels?.redoText ?? "Redo"} (${redoShortcutHint.text()})`}
              side="top"
              disabled={!canRedo()}
              onPress={handleRedoText}
              render={(tp) => (
                <Button
                  {...tp}
                  variant="ghost"
                  size="xs"
                  iconOnly
                  data-handwriting-redo=""
                  aria-label={props.labels?.redoText ?? "Redo text edit"}
                  disabled={!canRedo()}
                  focusableWhenDisabled
                  class="size-6! rounded-md! text-st-subtle-foreground hover:text-st-foreground"
                >
                  {props.icons?.redo ?? <RedoSvg />}
                </Button>
              )}
            />
          </Show>
          <Show when={props.lines.length > 0 || hasAnyText()}>
            <HintTooltip
              label={props.labels?.clearAll ?? "Clear all text"}
              side="top"
              onPress={handleClearAll}
              render={(tp) => (
                <Button
                  {...tp}
                  variant="ghost"
                  size="xs"
                  iconOnly
                  data-handwriting-clear=""
                  aria-label={props.labels?.clearAll ?? "Clear all text"}
                  class="size-6! rounded-md! text-st-subtle-foreground hover:text-st-destructive-text"
                >
                  {props.icons?.trash ?? <TrashSvg />}
                </Button>
              )}
            />
          </Show>
          <span aria-hidden="true" class="mx-0.5 h-3.5 w-px bg-st-separator" />
          <HintTooltip
            label={
              isPadCollapsed()
                ? (props.labels?.expandPad ?? "Show writing pad")
                : (props.labels?.collapsePad ?? "Hide writing pad")
            }
            side="top"
            onPress={() => setPadCollapsed(!isPadCollapsed())}
            render={(tp) => (
              <Button
                {...tp}
                variant="ghost"
                size="xs"
                data-handwriting-pad-toggle=""
                aria-label={
                  isPadCollapsed()
                    ? (props.labels?.expandPad ?? "Show writing pad")
                    : (props.labels?.collapsePad ?? "Hide writing pad")
                }
                aria-expanded={isPadCollapsed() ? "false" : "true"}
                onPointerDown={(e) => e.preventDefault()}
                class={[
                  "relative h-6! gap-1 rounded-md! px-2 text-xs font-medium",
                  !isPadCollapsed()
                    ? "bg-st-accent-bg! text-st-accent-text!"
                    : "text-st-muted hover:text-st-foreground",
                ]}
              >
                {props.icons?.pen ?? <PenSvg />}
                <span>{props.labels?.padToggle ?? "Write"}</span>
                <Show when={isPadCollapsed() && padHasInk()}>
                  <span
                    aria-hidden="true"
                    data-handwriting-pad-ink-dot=""
                    class="pointer-events-none absolute top-0.5 right-0.5 size-1.5 rounded-full bg-st-accent"
                  />
                </Show>
              </Button>
            )}
          />
        </div>
      </div>
    </div>
  );
}
