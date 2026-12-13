import { IconBase } from "./IconBase";
import {
  AiHistoryLuminous,
  CalendarLuminous,
  DiagnosticsLuminous,
  QuestionGraphLuminous,
  SolutionCompareLuminous,
  TimerLuminous,
} from "./luminousInsights";
import type { StudiaIconProps } from "./types";

/** Learning diagnostics frame with ascending capability pulse line and peak indicator dot. */
export function DiagnosticsIcon(props: StudiaIconProps) {
  return (
    <IconBase name="diagnostics" durationMs={460} luminous={DiagnosticsLuminous} {...props}>
      <rect class="st-ic-body" x="3" y="4" width="18" height="16" rx="3.36" />
      <path
        class="st-ic-cut-stroke st-ic-diag-line"
        pathLength="1"
        d="M5.04 13H7.92L10.32 7.68L13.44 16.32L16.08 11H18.96"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle class="st-ic-cut st-ic-diag-dot" cx="18" cy="6.96" r="1.32" />
    </IconBase>
  );
}

/** Fixed-node question knowledge graph with central hub and three distinct concept satellites. */
export function QuestionGraphIcon(props: StudiaIconProps) {
  return (
    <IconBase name="question-graph" durationMs={460} luminous={QuestionGraphLuminous} {...props}>
      <path
        class="st-ic-stroke"
        d="M12 12L5.76 6M12 12L18.48 6.24M12 12L16.56 18.72"
        stroke-linecap="round"
      />
      <circle class="st-ic-tint st-ic-qgraph-n1" cx="5.76" cy="6" r="2.52" />
      <circle class="st-ic-tint st-ic-qgraph-n2" cx="18.48" cy="6.24" r="2.4" />
      <circle class="st-ic-tint st-ic-qgraph-n3" cx="16.56" cy="18.72" r="2.4" />
      <circle class="st-ic-body st-ic-qgraph-core" cx="12" cy="12" r="3.36" />
    </IconBase>
  );
}

/** Dual-sheet comparison icon pairing official solution lines with supplementary check card. */
export function SolutionCompareIcon(props: StudiaIconProps) {
  return (
    <IconBase
      name="solution-compare"
      durationMs={440}
      luminous={SolutionCompareLuminous}
      {...props}
    >
      <rect class="st-ic-body st-ic-compare-l" x="3" y="4" width="8" height="16" rx="2.4" />
      <path class="st-ic-cut-stroke" d="M4.8 10H8.64M4.8 14H8.64" stroke-linecap="round" />
      <rect class="st-ic-tint st-ic-compare-r" x="13" y="4" width="8" height="16" rx="2.4" />
      <path
        class="st-ic-cut-stroke"
        d="M15.12 12.24L16.68 13.92L19.56 10.32"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** AI conversation history bubble with spacious clock hands and center pivot dot. */
export function AiHistoryIcon(props: StudiaIconProps) {
  return (
    <IconBase name="ai-history" durationMs={460} luminous={AiHistoryLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M2.88 10.56C2.88 6.24 6.48 3.12 12 3.12C17.52 3.12 21.12 6.24 21.12 10.8C21.12 15.36 17.52 18.48 12 18.48C10.62 18.48 9.3 18.26 8.1 17.9L3.96 20.64L4.92 16.2C3.62 14.78 2.88 12.82 2.88 10.56Z"
        stroke-linejoin="round"
      />
      <g class="st-ic-aihist-hands">
        <path
          class="st-ic-cut-stroke"
          d="M12 7.44V11.28L15.12 13.08"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle class="st-ic-cut" cx="12" cy="11.28" r="1.2" />
      </g>
    </IconBase>
  );
}

/** Calendar card icon with highlighted header band and subtle pop animation. */
export function CalendarIcon(props: StudiaIconProps) {
  return (
    <IconBase name="calendar" durationMs={420} luminous={CalendarLuminous} {...props}>
      <g class="st-ic-cal-group">
        <rect class="st-ic-body" x="3" y="5" width="18" height="16" rx="3.36" />
        <path
          class="st-ic-cal-header"
          d="M3 8.4C3 6.54 4.62 5 6.48 5H17.52C19.38 5 21 6.54 21 8.4V10H3V8.4Z"
        />
        <path class="st-ic-detail" d="M3.12 10H20.88" />
        <path class="st-ic-stroke" d="M8 2.88V6M16 2.88V6" stroke-linecap="round" />
        <rect class="st-ic-cut st-ic-cal-dot" x="10" y="13" width="4" height="4" rx="1.32" />
      </g>
    </IconBase>
  );
}

/** Stopwatch timer icon supporting top crown press and continuous loading hand sweep. */
export function TimerIcon(props: StudiaIconProps) {
  return (
    <IconBase name="timer" durationMs={460} luminous={TimerLuminous} {...props}>
      <path
        class="st-ic-stroke st-ic-timer-crown"
        d="M9.6 3H14.4M12 3V5.52"
        stroke-linecap="round"
      />
      <path class="st-ic-stroke" d="M18 6.72L19.68 5.04" stroke-linecap="round" />
      <circle class="st-ic-body" cx="12" cy="13.44" r="7.56" />
      <path class="st-ic-stroke st-ic-timer-hand" d="M12 13.44V9.12" stroke-linecap="round" />
      <circle class="st-ic-cut" cx="12" cy="13.44" r="1.2" />
    </IconBase>
  );
}
