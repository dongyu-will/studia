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
      <rect class="st-ic-tint st-ic-thumb-cuff" x="3" y="11" width="4" height="9" rx="1.44" />
      <path
        class="st-ic-body st-ic-thumb-hand"
        d="M7 11.76L10.8 4.8C11.34 3.78 12.9 3.9 13.2 5.02L13.74 7.68C13.86 8.28 13.78 8.9 13.5 9.46L13.08 10H18C19.46 10 20.52 11.7 20.16 13.12L18.86 18.18C18.55 19.34 17.5 20 16.3 20H8.88C8.09 20 7 19.51 7 18.72V11.76Z"
      />
    </IconBase>
  );
}

/** Portrait text note card with staggered lines. */
export function NoteIcon(props: StudiaIconProps) {
  return (
    <IconBase name="note" durationMs={400} luminous={NoteLuminous} {...props}>
      <rect class="st-ic-body st-ic-note-page" x="5" y="3" width="14" height="18" rx="2.88" />
      <path class="st-ic-cut-stroke st-ic-note-l1" d="M8 8H16" stroke-linecap="round" />
      <path class="st-ic-cut-stroke st-ic-note-l2" d="M8 12H16" stroke-linecap="round" />
      <path class="st-ic-cut-stroke st-ic-note-l3" d="M8 16H12.5" stroke-linecap="round" />
    </IconBase>
  );
}

/** Handwriting math scratchpad board with animated stylus and stroke draw-on. */
export function ScratchpadIcon(props: StudiaIconProps) {
  return (
    <IconBase name="scratchpad" durationMs={520} luminous={ScratchpadLuminous} {...props}>
      <rect class="st-ic-tint st-ic-scratch-board" x="3" y="6" width="18" height="14" rx="2.88" />
      <path
        class="st-ic-scratch-rim"
        d="M14 6H5.76C4.16 6 3 7.04 3 8.64V16.8C3 18.4 4.16 20 5.76 20H17.8C19.4 20 21 18.4 21 16.8V11.52"
        stroke-linecap="round"
      />
      <path
        class="st-ic-scratch-curve"
        pathLength="1"
        d="M6.24 15.12C7.68 12.96 9.36 12.96 10.56 15.12C11.52 16.56 12.96 16.56 14.16 15.12"
        stroke-linecap="round"
      />
      <path
        class="st-ic-body st-ic-scratch-pen"
        d="M18.48 3.6C19.08 3 20.04 3 20.64 3.6C21.24 4.2 21.24 5.16 20.64 5.76L15.12 11.28L12.6 11.88L13.2 9.36L18.48 3.6Z"
      />
    </IconBase>
  );
}

/** Insight / hint lightbulb with gentle illumination pulse. */
export function LightbulbIcon(props: StudiaIconProps) {
  return (
    <IconBase name="lightbulb" durationMs={440} luminous={LightbulbLuminous} {...props}>
      <path
        class="st-ic-body st-ic-bulb-glass"
        d="M12 3.36C8.28 3.36 5.28 6.3 5.28 9.96C5.28 12.3 6.5 14.35 8.34 15.54C8.82 15.86 9 16.39 9 16.97V17H15V16.97C15 16.39 15.18 15.86 15.66 15.54C17.5 14.35 18.72 12.3 18.72 9.96C18.72 6.3 15.72 3.36 12 3.36Z"
      />
      <rect
        class="st-ic-tint st-ic-bulb-base"
        x="9.36"
        y="18.84"
        width="5.28"
        height="2.04"
        rx="1.02"
      />
    </IconBase>
  );
}

/** Photo question crop & OCR viewfinder with corner pinch and horizontal scan sweep. */
export function SnapScanIcon(props: StudiaIconProps) {
  return (
    <IconBase name="snap-scan" durationMs={540} luminous={SnapScanLuminous} {...props}>
      <rect class="st-ic-scan-inner" x="7" y="7" width="10" height="10" rx="2.16" />
      <path
        class="st-ic-scan-frame"
        d="M4 8.16V6.24C4 4.78 4.78 4 6.24 4H8.16M15.84 4H17.76C19.22 4 20 4.78 20 6.24V8.16M20 15.84V17.76C20 19.22 19.22 20 17.76 20H15.84M8.16 20H6.24C4.78 20 4 19.22 4 17.76V15.84"
        stroke-linecap="round"
      />
      <path class="st-ic-scan-line" d="M5.52 12H18.48" stroke-linecap="round" />
    </IconBase>
  );
}

/** Voice input microphone with elastic capsule pulse. */
export function MicIcon(props: StudiaIconProps) {
  return (
    <IconBase name="mic" durationMs={440} luminous={MicLuminous} {...props}>
      <rect class="st-ic-body st-ic-mic-head" x="9" y="3" width="6" height="10" rx="3.12" />
      <path
        class="st-ic-mic-stand"
        d="M6.24 11.52C6.24 14.7 8.82 17.28 12 17.28C15.18 17.28 17.76 14.7 17.76 11.52M12 17.28V21M9.12 21H14.88"
        stroke-linecap="round"
      />
    </IconBase>
  );
}
