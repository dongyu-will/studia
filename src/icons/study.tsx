import { IconBase } from "./IconBase";
import {
  CalculusLuminous,
  FlameLuminous,
  LinearAlgebraLuminous,
  ProbabilityLuminous,
  StudyHistoryLuminous,
  TargetLuminous,
} from "./luminousStudy";
import type { StudiaIconProps } from "./types";

/** Calculus subject icon: integral curve with upper/lower bound ticks and draw-on animation. */
export function CalculusIcon(props: StudiaIconProps) {
  return (
    <IconBase name="calculus" durationMs={480} luminous={CalculusLuminous} {...props}>
      <rect
        class="st-ic-badge st-ic-calc-badge"
        x="2.6"
        y="2.6"
        width="14.8"
        height="14.8"
        rx="4.2"
      />
      <path class="st-ic-calc-limits" d="M12.4 6.2H14.6M5.4 13.8H7.6" stroke-linecap="round" />
      <path
        class="st-ic-calc-int"
        pathLength="1"
        d="M12.2 4.9C11.0 4.3 9.9 5.0 9.6 6.6L8.2 13.4C7.9 15.0 6.8 15.7 5.6 15.1"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Probability & Statistics icon: Gaussian bell curve with shaded distribution area. */
export function ProbabilityIcon(props: StudiaIconProps) {
  return (
    <IconBase name="probability" durationMs={520} luminous={ProbabilityLuminous} {...props}>
      <path
        class="st-ic-prob-area"
        d="M3.0 15.6C5.2 15.6 6.4 13.0 7.5 8.8C8.3 5.8 9.0 4.0 10.0 4.0C11.0 4.0 11.7 5.8 12.5 8.8C13.6 13.0 14.8 15.6 17.0 15.6Z"
      />
      <path class="st-ic-prob-axis" d="M2.6 15.8H17.4M10 4.6V15.6" stroke-linecap="round" />
      <path
        class="st-ic-prob-curve"
        pathLength="1"
        d="M3.0 15.6C5.2 15.6 6.4 13.0 7.5 8.8C8.3 5.8 9.0 4.0 10.0 4.0C11.0 4.0 11.7 5.8 12.5 8.8C13.6 13.0 14.8 15.6 17.0 15.6"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Linear Algebra icon: matrix brackets with main-diagonal hierarchical dot focus. */
export function LinearAlgebraIcon(props: StudiaIconProps) {
  return (
    <IconBase name="linear-algebra" durationMs={440} luminous={LinearAlgebraLuminous} {...props}>
      <rect class="st-ic-la-bg" x="4.4" y="3.9" width="11.2" height="12.2" rx="2.2" />
      <path
        class="st-ic-la-brackets"
        d="M5.6 3.2H4.4C3.63 3.2 3.0 3.83 3.0 4.6V15.4C3.0 16.17 3.63 16.8 4.4 16.8H5.6M14.4 3.2H15.6C16.37 3.2 17.0 3.83 17.0 4.6V15.4C17.0 16.17 16.37 16.8 15.6 16.8H14.4"
        stroke-linecap="round"
      />
      <g class="st-ic-la-off">
        <circle cx="12.4" cy="7.4" r="1.35" />
        <circle cx="7.6" cy="12.6" r="1.35" />
      </g>
      <g class="st-ic-la-diag">
        <circle cx="7.6" cy="7.4" r="1.45" />
        <circle cx="12.4" cy="12.6" r="1.45" />
      </g>
    </IconBase>
  );
}

/** Per-question study timeline icon: counter-clockwise rewind clock. */
export function StudyHistoryIcon(props: StudiaIconProps) {
  return (
    <IconBase name="study-history" durationMs={520} luminous={StudyHistoryLuminous} {...props}>
      <circle class="st-ic-halo" cx="10" cy="10" r="6.7" />
      <path
        class="st-ic-history-arc"
        d="M4.3 6.8A6.7 6.7 0 1 1 3.7 12.4M3.4 4.1V7.1H6.4"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-history-hands"
        d="M10 6.8V10.1L12.4 11.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Exam goal / diagnostic target icon with staggered concentric ripple. */
export function TargetIcon(props: StudiaIconProps) {
  return (
    <IconBase name="target" durationMs={460} luminous={TargetLuminous} {...props}>
      <circle class="st-ic-target-ring st-ic-target-3" cx="10" cy="10" r="7.1" />
      <circle class="st-ic-target-ring st-ic-target-2" cx="10" cy="10" r="4.3" />
      <circle class="st-ic-target-core st-ic-target-1" cx="10" cy="10" r="1.95" />
    </IconBase>
  );
}

/** Daily study streak flame with inner ember flicker. */
export function FlameIcon(props: StudiaIconProps) {
  return (
    <IconBase name="flame" durationMs={480} luminous={FlameLuminous} {...props}>
      <path
        class="st-ic-body st-ic-flame-outer"
        d="M10.4 2.6C10.9 5.4 14.8 7.2 15.6 11.0C16.2 14.2 13.7 17.2 10.0 17.2C6.4 17.2 4.2 14.5 4.5 11.2C4.7 9.1 5.9 7.6 7.0 6.5C7.1 8.1 8.1 8.8 8.8 8.3C8.5 6.0 9.1 4.1 10.4 2.6Z"
      />
      <path
        class="st-ic-flame-inner"
        d="M10.1 11.2C11.4 12.2 12.1 13.3 12.0 14.6C11.9 15.8 11.0 16.6 10.0 16.6C8.8 16.6 8.0 15.7 8.1 14.5C8.2 13.2 9.0 12.2 10.1 11.2Z"
      />
    </IconBase>
  );
}
