export {
  remapQueuedCursorTarget,
  type CursorRangeTarget,
  type CursorRemapResult,
} from "./cursorRemap";
export { analyzeStrokeGeometry, chooseDualRecognitionResult } from "./dualRouter";
export {
  DEFAULT_MAX_INK_POINTS,
  buildStrokesPreviewSvgData,
  extractInkFeatures,
  formatRecognizedLine,
  splitInkIntoLines,
  strokesToPointTuples,
  tidyMathTokens,
  tokensToLatex,
} from "./features";
export {
  formatMathForPlacement,
  getPureMathLineKind,
  shouldUseDisplayMath,
  spliceInlineRecognition,
  splitPastedMathLines,
  togglePureMathDisplay,
  wrapInlineMathInZhText,
} from "./formatting";
export { decodePpocrCtc, parsePpocrDict, rasterizeStrokesForPpocr } from "./ppocr";
export type {
  DualRecognitionChoice,
  HandwritingCandidateKind,
  HandwritingInputMode,
  HandwritingLineAltCandidate,
  HandwritingOutputMode,
  HandwritingPendingJob,
  HandwritingRecognitionResult,
  HandwritingRecognitionSlot,
  HandwritingRecognitionTarget,
  HandwritingRecognizer,
  HandwritingTextLine,
  PointTuple,
  StrokeGeometryFeatures,
  StrokeTuples,
  StrokesPreviewSvgData,
} from "./types";
