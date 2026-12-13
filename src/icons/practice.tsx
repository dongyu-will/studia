import { IconBase } from "./IconBase";
import {
  LightbulbLuminous,
  MicLuminous,
  NoteLuminous,
  ScratchpadLuminous,
  SnapScanLuminous,
  ThumbsUpLuminous,
} from "./luminousPractice";
import type { StudiaIconProps } from "./types";

/** Thumbs-up appreciation icon with anchored cuff and upward tilt pop. */
export function ThumbsUpIcon(props: StudiaIconProps) {
  return (
    <IconBase name="thumbs-up" durationMs={420} luminous={ThumbsUpLuminous} {...props}>
      <rect class="st-ic-tint st-ic-thumb-cuff" x="2.8" y="9.2" width="3.4" height="7.6" rx="1.2" />
      <path
        class="st-ic-body st-ic-thumb-hand"
        d="M6.2 9.8L9.0 4.0C9.45 3.15 10.75 3.25 11.0 4.18L11.45 6.4C11.55 6.9 11.48 7.42 11.25 7.88L10.9 8.6H15.0C16.22 8.6 17.1 9.75 16.8 10.93L15.72 15.15C15.46 16.12 14.58 16.8 13.58 16.8H7.4C6.74 16.8 6.2 16.26 6.2 15.6V9.8Z"
      />
    </IconBase>
  );
}

/** Portrait text note card with staggered lines. */
export function NoteIcon(props: StudiaIconProps) {
  return (
    <IconBase name="note" durationMs={400} luminous={NoteLuminous} {...props}>
      <rect
        class="st-ic-body st-ic-note-page"
        x="4.0"
        y="3.0"
        width="12.0"
        height="14.0"
        rx="2.4"
      />
      <path class="st-ic-cut-stroke st-ic-note-l1" d="M6.8 7.4H13.2" stroke-linecap="round" />
      <path class="st-ic-cut-stroke st-ic-note-l2" d="M6.8 10.4H13.2" stroke-linecap="round" />
      <path class="st-ic-cut-stroke st-ic-note-l3" d="M6.8 13.4H10.4" stroke-linecap="round" />
    </IconBase>
  );
}

/** Handwriting math scratchpad board with animated stylus and stroke draw-on. */
export function ScratchpadIcon(props: StudiaIconProps) {
  return (
    <IconBase name="scratchpad" durationMs={520} luminous={ScratchpadLuminous} {...props}>
      <g transform="translate(0 0.5)">
        <rect
          class="st-ic-tint st-ic-scratch-board"
          x="2.4"
          y="4.8"
          width="14.0"
          height="11.6"
          rx="2.4"
        />
        <path
          class="st-ic-scratch-rim"
          d="M11.6 4.8H4.8C3.47 4.8 2.4 5.87 2.4 7.2V14.0C2.4 15.33 3.47 16.4 4.8 16.4H14.0C15.33 16.4 16.4 15.33 16.4 14.0V9.6"
          stroke-linecap="round"
        />
        <path
          class="st-ic-scratch-curve"
          pathLength="1"
          d="M5.2 12.6C6.4 10.8 7.8 10.8 8.8 12.6C9.6 13.8 10.8 13.8 11.8 12.6"
          stroke-linecap="round"
        />
        <path
          class="st-ic-body st-ic-scratch-pen"
          d="M15.4 3.0C15.9 2.5 16.7 2.5 17.2 3.0C17.7 3.5 17.7 4.3 17.2 4.8L12.6 9.4L10.5 9.9L11.0 7.8L15.4 3.0Z"
        />
      </g>
    </IconBase>
  );
}

/** Insight / hint lightbulb with gentle illumination pulse. */
export function LightbulbIcon(props: StudiaIconProps) {
  return (
    <IconBase name="lightbulb" durationMs={440} luminous={LightbulbLuminous} {...props}>
      <path
        class="st-ic-body st-ic-bulb-glass"
        d="M10 2.8C6.9 2.8 4.4 5.25 4.4 8.3C4.4 10.25 5.42 11.96 6.95 12.95C7.35 13.22 7.6 13.66 7.6 14.14V14.4H12.4V14.14C12.4 13.66 12.65 13.22 13.05 12.95C14.58 11.96 15.6 10.25 15.6 8.3C15.6 5.25 13.1 2.8 10 2.8Z"
      />
      <rect
        class="st-ic-tint st-ic-bulb-base"
        x="7.8"
        y="15.7"
        width="4.4"
        height="1.7"
        rx="0.85"
      />
    </IconBase>
  );
}

/** Photo question crop & OCR viewfinder with corner pinch and horizontal scan sweep. */
export function SnapScanIcon(props: StudiaIconProps) {
  return (
    <IconBase name="snap-scan" durationMs={540} luminous={SnapScanLuminous} {...props}>
      <rect class="st-ic-scan-inner" x="5.8" y="6.2" width="8.4" height="7.6" rx="1.8" />
      <path
        class="st-ic-scan-frame"
        d="M3.0 6.8V5.2C3.0 3.98 3.98 3.0 5.2 3.0H6.8M13.2 3.0H14.8C16.02 3.0 17.0 3.98 17.0 5.2V6.8M17.0 13.2V14.8C17.0 16.02 16.02 17.0 14.8 17.0H13.2M6.8 17.0H5.2C3.98 17.0 3.0 16.02 3.0 14.8V13.2"
        stroke-linecap="round"
      />
      <path class="st-ic-scan-line" d="M4.6 10.0H15.4" stroke-linecap="round" />
    </IconBase>
  );
}

/** Voice input microphone with elastic capsule pulse. */
export function MicIcon(props: StudiaIconProps) {
  return (
    <IconBase name="mic" durationMs={440} luminous={MicLuminous} {...props}>
      <rect class="st-ic-body st-ic-mic-head" x="7.4" y="2.8" width="5.2" height="8.6" rx="2.6" />
      <path
        class="st-ic-mic-stand"
        d="M5.2 9.6C5.2 12.25 7.35 14.4 10 14.4C12.65 14.4 14.8 12.25 14.8 9.6M10 14.4V17.2M7.6 17.2H12.4"
        stroke-linecap="round"
      />
    </IconBase>
  );
}
