import type { ScratchpadStroke } from "../Scratchpad/types";

export type HandwritingOutputMode = "latex-only" | "mixed-markdown";
export type PointTuple = readonly [number, number];
export type StrokeTuples = readonly (readonly PointTuple[])[];

export interface StrokesPreviewSvgData {
  viewBox: string;
  paths: string[];
}

export type HandwritingInputMode = "auto" | "math" | "zh";
export type HandwritingCandidateKind = "math" | "zh";

export interface StrokeGeometryFeatures {
  hasFractionBar: boolean;
  aspectRatio: number;
  strokeCount: number;
}

export interface DualRecognitionChoice {
  content: string;
  kind: HandwritingCandidateKind;
  confidence: number;
  alternate?: {
    content: string;
    kind: HandwritingCandidateKind;
  };
}

export interface HandwritingTextLine {
  id: string;
  content: string;
  source?: "handwriting" | "manual";
  createdAt?: number;
  updatedAt?: number;
}

export interface HandwritingLineAltCandidate {
  content: string;
  kind: HandwritingCandidateKind;
}

export interface HandwritingRecognitionSlot {
  strokes: ScratchpadStroke[];
  choice: DualRecognitionChoice | null;
}

export interface HandwritingRecognitionResult {
  lines: HandwritingRecognitionSlot[];
  durationMs?: number;
}

export interface HandwritingRecognizer {
  recognize: (
    strokes: readonly ScratchpadStroke[],
    options: { signal?: AbortSignal; inputMode: HandwritingInputMode },
  ) => Promise<HandwritingRecognitionResult>;
  ensureReady?: () => Promise<void>;
}

export type HandwritingRecognitionTarget =
  | { kind: "newline"; afterLineId?: string }
  | { kind: "append-line"; lineId: string }
  | { kind: "cursor"; lineId: string; start: number; end: number; expectedText?: string };

export interface HandwritingPendingJob {
  id: string;
  status: "recognizing" | "error";
  error?: string;
  placementHint?: "newline" | "inline";
  preview?: StrokesPreviewSvgData | null;
}
