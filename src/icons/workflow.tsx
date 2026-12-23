import { IconBase } from "./IconBase";
import {
  AnnotateLuminous,
  ExamPaperLuminous,
  FormulaLuminous,
  RemoveFromListLuminous,
  ReviewMarkLuminous,
  MistakesLuminous,
  SplitViewLuminous,
  StackViewLuminous,
  SuspendLuminous,
} from "./luminousWorkflow";
import type { StudiaIconProps } from "./types";

/** Formula icon featuring an open square-root radical (√x) with soft radicand tint. */
export function FormulaIcon(props: StudiaIconProps) {
  return (
    <IconBase name="formula" durationMs={440} luminous={FormulaLuminous} {...props}>
      <rect class="st-ic-formula-bg" x="12" y="8" width="9" height="11" rx="2" />
      <path
        class="st-ic-stroke st-ic-formula-sym"
        pathLength="1"
        d="M3 13H5L8 19L11 5H21"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-detail st-ic-formula-var"
        d="M14 11L20 17M20 11L14 17"
        stroke-linecap="round"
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

/** Stacked top/bottom layout workspace paired with SplitViewIcon for vertical pane switching. */
export function StackViewIcon(props: StudiaIconProps) {
  return (
    <IconBase name="stack-view" durationMs={420} luminous={StackViewLuminous} {...props}>
      <rect class="st-ic-body" x="3" y="4" width="18" height="16" rx="3.12" />
      <path
        class="st-ic-cut st-ic-stack-bottom"
        d="M3 12H21V16.88C21 18.61 19.61 20 17.88 20H6.12C4.39 20 3 18.61 3 16.88V12Z"
      />
      <path class="st-ic-detail" d="M3.08 12H20.92" />
      <path class="st-ic-cut-stroke" d="M7 8H13" stroke-linecap="round" />
    </IconBase>
  );
}

/** Knowledge-page inline annotation callout anchored above a highlighted text span. */
export function AnnotateIcon(props: StudiaIconProps) {
  return (
    <IconBase name="annotate" durationMs={440} luminous={AnnotateLuminous} {...props}>
      <rect class="st-ic-annotate-hl" x="3" y="19" width="11" height="4" rx="1.5" />
      <path
        class="st-ic-stroke st-ic-annotate-anchor"
        pathLength="1"
        d="M5 21H12"
        stroke-linecap="round"
      />
      <path class="st-ic-stroke-muted" d="M16 21H20" stroke-linecap="round" />
      <g class="st-ic-annotate-bubble">
        <path
          class="st-ic-body"
          d="M6 3H18C19.1 3 20 3.9 20 5V13C20 14.1 19.1 15 18 15H8L4 18V5C4 3.9 4.9 3 6 3Z"
        />
        <path class="st-ic-cut-stroke st-ic-annotate-l1" d="M8 7H16" stroke-linecap="round" />
        <path class="st-ic-cut-stroke st-ic-annotate-l2" d="M8 11H13" stroke-linecap="round" />
      </g>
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

export function RemoveFromListIcon(props: StudiaIconProps) {
  return (
    <IconBase name="remove-from-list" durationMs={480} luminous={RemoveFromListLuminous} {...props}>
      <path class="st-ic-stroke-muted" d="M3 5H4M3 12H4M3 19H4" />
      <path class="st-ic-stroke-muted" d="M8 5H21M8 12H11M8 19H10" />
      <path class="st-ic-cut" d="M13 16A5 5 0 1 0 23 16A5 5 0 1 0 13 16Z" />
      <path
        class="st-ic-remove-row"
        stroke="var(--st-surface, Canvas)"
        stroke-width="2"
        stroke-linecap="round"
        d="M16 16H20"
      />
    </IconBase>
  );
}

export function ReviewMarkIcon(props: StudiaIconProps) {
  return (
    <IconBase name="review-mark" durationMs={480} luminous={ReviewMarkLuminous} {...props}>
      <path class="st-ic-stroke-muted" d="M17 8V5Q17 3 15 3H6Q4 3 4 5V21L10 17" />
      <g class="st-ic-review-mark-loop">
        <path class="st-ic-stroke" d="M12 15A5 5 0 1 1 14 21M12 12V15H15" />
      </g>
    </IconBase>
  );
}
