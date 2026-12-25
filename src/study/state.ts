export type OptionStatus = "default" | "selected" | "correct" | "incorrect" | "missed";
export type OptionSelectionMode = "single" | "multiple";
export type ReviewRatingTone = "destructive" | "warning" | "success" | "accent" | "neutral";

export interface ReviewRatingOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
  shortcut?: string;
  tone?: ReviewRatingTone;
  disabled?: boolean;
  /** Optional BCP 47 language tag for the rating label (e.g. `"en"`, `"zh-CN"`). */
  lang?: string;
}

export interface ResolveOptionStatusParams {
  value: string;
  selected: readonly string[];
  correctValues?: readonly string[];
  revealed: boolean;
}

/**
 * Pure selection toggle helper for single- and multiple-choice questions.
 */
export function toggleOptionSelection(
  selected: readonly string[],
  value: string,
  mode: OptionSelectionMode,
  deselectable = false,
): string[] {
  if (mode === "single") {
    if (deselectable && selected.length === 1 && selected[0] === value) {
      return [];
    }
    return [value];
  }

  if (selected.includes(value)) {
    return selected.filter((item) => item !== value);
  }
  return [...selected, value];
}

/**
 * Resolves the dual-channel visual and semantic state of an option item.
 */
export function resolveOptionStatus(params: ResolveOptionStatusParams): OptionStatus {
  const isSelected = params.selected.includes(params.value);

  if (!params.revealed) {
    return isSelected ? "selected" : "default";
  }

  const correctValues = params.correctValues;
  if (!correctValues || correctValues.length === 0) {
    return isSelected ? "selected" : "default";
  }

  const isCorrect = correctValues.includes(params.value);
  if (isSelected && isCorrect) return "correct";
  if (isSelected && !isCorrect) return "incorrect";
  if (!isSelected && isCorrect) return "missed";
  return "default";
}

/**
 * Maps numeric keys ("1"-"9") or letter keys ("a"-"i" / "A"-"I") to a 0-based option index.
 */
export function resolveOptionShortcutIndex(key: string, count: number): number | null {
  if (count <= 0) return null;

  if (/^[1-9]$/.test(key)) {
    const idx = Number(key) - 1;
    return idx < count ? idx : null;
  }

  if (/^[a-iA-I]$/.test(key)) {
    const idx = key.toUpperCase().charCodeAt(0) - 65;
    return idx < count ? idx : null;
  }

  return null;
}

export const DEFAULT_MASTERY_RATINGS: readonly ReviewRatingOption<
  "again" | "fuzzy" | "mastered"
>[] = [
  { value: "again", label: "不会", tone: "destructive", shortcut: "1", lang: "zh-CN" },
  { value: "fuzzy", label: "模糊", tone: "warning", shortcut: "2", lang: "zh-CN" },
  { value: "mastered", label: "掌握", tone: "success", shortcut: "3", lang: "zh-CN" },
];

export const FSRS_FOUR_RATINGS: readonly ReviewRatingOption<"again" | "hard" | "good" | "easy">[] =
  [
    { value: "again", label: "Again", tone: "destructive", shortcut: "1", lang: "en" },
    { value: "hard", label: "Hard", tone: "warning", shortcut: "2", lang: "en" },
    { value: "good", label: "Good", tone: "success", shortcut: "3", lang: "en" },
    { value: "easy", label: "Easy", tone: "accent", shortcut: "4", lang: "en" },
  ];
