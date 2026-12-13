import { IconBase } from "./IconBase";
import {
  AnnotateLuminous,
  ExamPaperLuminous,
  FormulaLuminous,
  MistakesLuminous,
  SplitViewLuminous,
  SuspendLuminous,
} from "./luminousWorkflow";
import type { StudiaIconProps } from "./types";

/** Formula sheet icon featuring a clean square card and crisp summation symbol (Σ). */
export function FormulaIcon(props: StudiaIconProps) {
  return (
    <IconBase name="formula" durationMs={440} luminous={FormulaLuminous} {...props}>
      <rect class="st-ic-body" x="3" y="3" width="18" height="18" rx="3.6" />
      <path
        class="st-ic-cut-stroke st-ic-formula-sym"
        pathLength="1"
        d="M16.08 7H8.16L12.6 12L8.16 17H16.08"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Mistake notebook icon with left binding rail and bold cross (×) marker. */
export function MistakesIcon(props: StudiaIconProps) {
  return (
    <IconBase name="mistakes" durationMs={440} luminous={MistakesLuminous} {...props}>
      <rect class="st-ic-body" x="3" y="3" width="18" height="18" rx="3.36" />
      <path class="st-ic-detail" d="M7 3V21" />
      <g class="st-ic-mistakes-x">
        <path
          class="st-ic-cut-stroke"
          d="M11.04 9.12L16.56 14.88M16.56 9.12L11.04 14.88"
          stroke-linecap="round"
        />
      </g>
    </IconBase>
  );
}

/** Exam paper & quick assembly sheet with crisp title bar, question row, and check mark. */
export function ExamPaperIcon(props: StudiaIconProps) {
  return (
    <IconBase name="exam-paper" durationMs={420} luminous={ExamPaperLuminous} {...props}>
      <rect class="st-ic-body" x="4" y="3" width="16" height="18" rx="3.12" />
      <rect class="st-ic-cut" x="7.2" y="6" width="9.6" height="2.4" rx="1.2" />
      <g class="st-ic-paper-lines">
        <path class="st-ic-cut-stroke" d="M7.2 12H16.8" stroke-linecap="round" />
        <path
          class="st-ic-cut-stroke"
          d="M7.2 16.44L8.76 17.88L11.28 15.24M13.44 17H16.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Split practice workspace with dual columns and distinct AI assistant pane. */
export function SplitViewIcon(props: StudiaIconProps) {
  return (
    <IconBase name="split-view" durationMs={420} luminous={SplitViewLuminous} {...props}>
      <rect class="st-ic-body" x="3" y="4" width="18" height="16" rx="3.12" />
      <path
        class="st-ic-cut st-ic-split-right"
        d="M13 4H18.24C19.97 4 21 5.47 21 7.2V16.8C21 18.53 19.97 20 18.24 20H13V4Z"
      />
      <path class="st-ic-detail" d="M13 4.08V19.92" />
      <path class="st-ic-cut-stroke" d="M6 9H9.84M6 13H9.84" stroke-linecap="round" />
    </IconBase>
  );
}

/** Academic inline annotation nib above three razor-sharp dotted underline dashes. */
export function AnnotateIcon(props: StudiaIconProps) {
  return (
    <IconBase name="annotate" durationMs={440} luminous={AnnotateLuminous} {...props}>
      <path
        class="st-ic-body st-ic-annotate-pen"
        d="M14.64 3.48C15.48 2.64 16.86 2.64 17.7 3.48L19.2 4.98C20.04 5.82 20.04 7.2 19.2 8.04L11.28 15.96L5.76 16.92L6.72 11.4L14.64 3.48Z"
      />
      <path
        class="st-ic-stroke st-ic-annotate-line"
        d="M3.36 20H6.48M10.32 20H13.68M17.52 20H20.64"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Suspended / hidden question prohibition ring with bold diagonal slash. */
export function SuspendIcon(props: StudiaIconProps) {
  return (
    <IconBase name="suspend" durationMs={440} luminous={SuspendLuminous} {...props}>
      <circle class="st-ic-body" cx="12" cy="12" r="8.16" />
      <path
        class="st-ic-cut-stroke st-ic-suspend-slash"
        pathLength="1"
        d="M6.48 6.48L17.52 17.52"
        stroke-linecap="round"
      />
    </IconBase>
  );
}
