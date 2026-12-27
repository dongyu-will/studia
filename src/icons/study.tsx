import { IconBase } from "./IconBase";
import {
  CalculusLuminous,
  PomodoroLuminous,
  HeatmapLuminous,
  ProgressLuminous,
  FlameLuminous,
  LinearAlgebraLuminous,
  ProbabilityLuminous,
  StudyHistoryLuminous,
  TargetLuminous,
  TranslateLuminous,
  VocabLuminous,
} from "./luminousStudy";
import type { StudiaIconProps } from "./types";

/** Calculus subject icon: integral curve with upper/lower bound ticks and draw-on animation. */
export function CalculusIcon(props: StudiaIconProps) {
  return (
    <IconBase name="calculus" durationMs={480} luminous={CalculusLuminous} {...props}>
      <rect class="st-ic-body st-ic-calc-badge" x="3" y="3" width="18" height="18" rx="5" />
      <path class="st-ic-calc-limits" d="M16 9H17.4M6.6 15H8" stroke-linecap="round" />
      <path
        class="st-ic-calc-int"
        pathLength="1"
        d="M13.6 6.8C12.8 6.3 12.4 7.1 12.3 8.5L11.7 15.5C11.6 16.9 11.2 17.7 10.4 17.2"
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
        d="M3.6 18.72C6.24 18.72 7.68 15.6 9 10.56C9.96 6.96 10.8 4.8 12 4.8C13.2 4.8 14.04 6.96 15 10.56C16.32 15.6 17.76 18.72 20.4 18.72Z"
      />
      <path class="st-ic-prob-axis" d="M3.12 19H20.88M12 5.52V18.72" stroke-linecap="round" />
      <path
        class="st-ic-prob-curve"
        pathLength="1"
        d="M3.6 18.72C6.24 18.72 7.68 15.6 9 10.56C9.96 6.96 10.8 4.8 12 4.8C13.2 4.8 14.04 6.96 15 10.56C16.32 15.6 17.76 18.72 20.4 18.72"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Linear Algebra icon: matrix brackets with main-diagonal hierarchical dot focus. */
export function LinearAlgebraIcon(props: StudiaIconProps) {
  return (
    <IconBase name="linear-algebra" durationMs={440} luminous={LinearAlgebraLuminous} {...props}>
      <rect class="st-ic-la-bg" x="5" y="5" width="14" height="14" rx="2.5" />
      <path
        class="st-ic-la-brackets"
        d="M6.72 4H5.28C4.36 4 4 4.6 4 5.52V18.48C4 19.4 4.36 20 5.28 20H6.72M17.28 4H18.72C19.64 4 20 4.6 20 5.52V18.48C20 19.4 19.64 20 18.72 20H17.28"
        stroke-linecap="round"
      />
      <g class="st-ic-la-off">
        <circle cx="14.88" cy="8.88" r="1.62" />
        <circle cx="9.12" cy="15.12" r="1.62" />
      </g>
      <g class="st-ic-la-diag">
        <circle cx="9.12" cy="8.88" r="1.74" />
        <circle cx="14.88" cy="15.12" r="1.74" />
      </g>
    </IconBase>
  );
}

/** Per-question study timeline icon: counter-clockwise rewind clock. */
export function StudyHistoryIcon(props: StudiaIconProps) {
  return (
    <IconBase name="study-history" durationMs={520} luminous={StudyHistoryLuminous} {...props}>
      <circle class="st-ic-halo" cx="12" cy="12" r="8.04" />
      <path
        class="st-ic-history-arc"
        d="M5.16 8.16A8.04 8.04 0 1 1 4.44 14.88M4 4.92V9H7.68"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-history-hands"
        d="M12 8.16V12.12L14.88 13.8"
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
      <circle class="st-ic-target-ring st-ic-target-3" cx="12" cy="12" r="8.52" />
      <circle class="st-ic-target-ring st-ic-target-2" cx="12" cy="12" r="5.16" />
      <circle class="st-ic-target-core st-ic-target-1" cx="12" cy="12" r="2.34" />
    </IconBase>
  );
}

/** Daily study streak flame with inner ember flicker. */
export function FlameIcon(props: StudiaIconProps) {
  return (
    <IconBase name="flame" durationMs={480} luminous={FlameLuminous} {...props}>
      <path
        class="st-ic-body st-ic-flame-outer"
        d="M12.48 3.12C13.08 6.48 17.76 8.64 18.72 13.2C19.44 17.04 16.44 20.64 12 20.64C7.68 20.64 5.04 17.4 5.4 13.44C5.64 10.92 7.08 9.12 8.4 7.8C8.52 9.72 9.72 10.56 10.56 9.96C10.2 7.2 10.92 4.92 12.48 3.12Z"
      />
      <path
        class="st-ic-flame-inner"
        d="M12.12 13.44C13.68 14.64 14.52 15.96 14.4 17.52C14.28 18.96 13.2 19.92 12 19.92C10.56 19.92 9.6 18.84 9.72 17.4C9.84 15.84 10.8 14.64 12.12 13.44Z"
      />
    </IconBase>
  );
}

export function PomodoroIcon(props: StudiaIconProps) {
  return (
    <IconBase name="pomodoro" durationMs={480} luminous={PomodoroLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M12 7C6 5 3 9 3 14C3 19 7 21 12 21C17 21 21 19 21 14C21 9 18 5 12 7Z"
      />
      <path class="st-ic-stroke-muted" d="M8 4L12 7L16 4M12 7V2" />
      <path class="st-ic-stroke st-ic-pomodoro-hand" d="M12 10V14L15 16" />
    </IconBase>
  );
}

/** Vocabulary wordbook icon with tucked page trough and bold geometric "A" emblem. */
export function VocabIcon(props: StudiaIconProps) {
  return (
    <IconBase name="vocab" durationMs={420} luminous={VocabLuminous} {...props}>
      <path
        class="st-ic-body st-ic-vocab-cover"
        d="M6 3H18C19.1 3 20 3.9 20 5V17H6C4.9 17 4 17.9 4 19V5C4 3.9 4.9 3 6 3Z"
      />
      <path class="st-ic-stroke" d="M4 19C4 20.1 4.9 21 6 21H20" stroke-linecap="round" />
      <g class="st-ic-vocab-letter">
        <path
          class="st-ic-cut-stroke"
          d="M8.2 13.6L12 6.4L15.8 13.6M9.1 12H14.9"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Bilingual translation icon pairing geometric "文" and "A" strokes on the 24px grid. */
export function TranslateIcon(props: StudiaIconProps) {
  return (
    <IconBase name="translate" durationMs={420} luminous={TranslateLuminous} {...props}>
      <path
        class="st-ic-stroke st-ic-translate-zh"
        d="M8 3V6M3 6H13M10.6 6C9.9 9.5 7.7 12.3 4 14M5.4 6C6.1 9.5 8.3 12.3 12 14"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-stroke-muted st-ic-translate-en"
        d="M13 21L17 11L21 21M14.2 18H19.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

export function HeatmapIcon(props: StudiaIconProps) {
  return (
    <IconBase name="heatmap" durationMs={480} luminous={HeatmapLuminous} {...props}>
      <rect x="3" y="3" width="5" height="5" rx="1" class="st-ic-heat-1" />
      <rect x="10" y="3" width="5" height="5" rx="1" class="st-ic-heat-2" />
      <rect x="17" y="3" width="5" height="5" rx="1" class="st-ic-heat-3" />
      <rect x="3" y="10" width="5" height="5" rx="1" class="st-ic-heat-2" />
      <rect x="10" y="10" width="5" height="5" rx="1" class="st-ic-heat-3" />
      <rect x="17" y="10" width="5" height="5" rx="1" class="st-ic-heat-1" />
      <rect x="3" y="17" width="5" height="5" rx="1" class="st-ic-heat-1" />
      <rect x="10" y="17" width="5" height="5" rx="1" class="st-ic-heat-2" />
      <rect x="17" y="17" width="5" height="5" rx="1" class="st-ic-heat-3" />
    </IconBase>
  );
}

export function ProgressIcon(props: StudiaIconProps) {
  return (
    <IconBase name="progress" durationMs={480} luminous={ProgressLuminous} {...props}>
      <path class="st-ic-stroke-muted" d="M10 3A9 9 0 0 0 3 10M3 14A9 9 0 0 0 10 21" />
      <path
        class="st-ic-stroke st-ic-progress-arc"
        d="M14 3C18 4 21 7 21 12C21 17 18 20 14 21"
        pathLength="1"
      />
      <path class="st-ic-stroke" d="M8 12L11 15L16 9" />
    </IconBase>
  );
}
