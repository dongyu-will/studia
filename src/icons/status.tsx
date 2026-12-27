import { IconBase } from "./IconBase";
import {
  CheckCircleLuminous,
  CheckDoubleLuminous,
  InfoLuminous,
  PauseLuminous,
  PlayCircleLuminous,
  PlayLuminous,
  RotateCcwLuminous,
  RotateCwLuminous,
  StopLuminous,
  VolumeLuminous,
  VolumeOffLuminous,
  WarningCircleLuminous,
  WarningLuminous,
} from "./luminousStatus";
import type { StudiaIconProps } from "./types";

/** Informational status badge with balanced circular enclosure and crisp "i" glyph. */
export function InfoIcon(props: StudiaIconProps) {
  return (
    <IconBase name="info" durationMs={380} luminous={InfoLuminous} {...props}>
      <circle class="st-ic-body" cx="12" cy="12" r="9" />
      <path class="st-ic-cut-stroke st-ic-info-stem" d="M12 11V16" stroke-linecap="round" />
      <circle class="st-ic-cut" cx="12" cy="8" r="1.2" />
    </IconBase>
  );
}

/** Cautionary alert triangle with rounded corners and crisp exclamation mark. */
export function WarningIcon(props: StudiaIconProps) {
  return (
    <IconBase name="warning" durationMs={400} luminous={WarningLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M10.4 4.2L3.2 17.4C2.5 18.7 3.4 20 4.9 20H19.1C20.6 20 21.5 18.7 20.8 17.4L13.6 4.2C12.9 2.9 11.1 2.9 10.4 4.2Z"
        stroke-linejoin="round"
      />
      <g class="st-ic-warning-mark">
        <path class="st-ic-cut-stroke" d="M12 9V13" stroke-linecap="round" />
        <circle class="st-ic-cut" cx="12" cy="16.5" r="1.15" />
      </g>
    </IconBase>
  );
}

/** Error or critical alert circle with high-contrast exclamation mark. */
export function WarningCircleIcon(props: StudiaIconProps) {
  return (
    <IconBase name="warning-circle" durationMs={400} luminous={WarningCircleLuminous} {...props}>
      <circle class="st-ic-body" cx="12" cy="12" r="9" />
      <g class="st-ic-warning-mark">
        <path class="st-ic-cut-stroke" d="M12 8V12" stroke-linecap="round" />
        <circle class="st-ic-cut" cx="12" cy="16" r="1.2" />
      </g>
    </IconBase>
  );
}

/** Completion status circle with animated progressive checkmark draw. */
export function CheckCircleIcon(props: StudiaIconProps) {
  return (
    <IconBase name="check-circle" durationMs={420} luminous={CheckCircleLuminous} {...props}>
      <circle class="st-ic-body" cx="12" cy="12" r="9" />
      <path
        class="st-ic-cut-stroke st-ic-check-mark"
        pathLength="1"
        d="M8.5 12.2L11 14.7L15.8 9.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Optically centered media / timer play triangle with slight forward nudge on trigger. */
export function PlayIcon(props: StudiaIconProps) {
  return (
    <IconBase name="play" durationMs={360} luminous={PlayLuminous} {...props}>
      <path
        class="st-ic-body st-ic-play-tri"
        d="M7 5.2C7 4.4 7.9 3.9 8.6 4.4L19 11.1C19.6 11.5 19.6 12.5 19 12.9L8.6 19.6C7.9 20.1 7 19.6 7 18.8V5.2Z"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Symmetric dual pause bars aligned to the integer pixel grid. */
export function PauseIcon(props: StudiaIconProps) {
  return (
    <IconBase name="pause" durationMs={360} luminous={PauseLuminous} {...props}>
      <rect class="st-ic-body st-ic-pause-bar" x="6" y="4" width="4" height="16" rx="1.5" />
      <rect class="st-ic-body st-ic-pause-bar" x="14" y="4" width="4" height="16" rx="1.5" />
    </IconBase>
  );
}

/** Rounded stop square for interrupting streaming or active recording. */
export function StopIcon(props: StudiaIconProps) {
  return (
    <IconBase name="stop" durationMs={360} luminous={StopLuminous} {...props}>
      <rect class="st-ic-body st-ic-stop-box" x="5" y="5" width="14" height="14" rx="3" />
    </IconBase>
  );
}

/** Circular video / walkthrough lesson trigger badge with centered play glyph. */
export function PlayCircleIcon(props: StudiaIconProps) {
  return (
    <IconBase name="play-circle" durationMs={400} luminous={PlayCircleLuminous} {...props}>
      <circle class="st-ic-body" cx="12" cy="12" r="9" />
      <path
        class="st-ic-cut st-ic-play-tri"
        d="M10 8.8C10 8.3 10.6 8 11 8.3L16 11.5C16.4 11.7 16.4 12.3 16 12.5L11 15.7C10.6 16 10 15.7 10 15.2V8.8Z"
      />
    </IconBase>
  );
}

/** Counter-clockwise reset / rotate-left circular arrow. */
export function RotateCcwIcon(props: StudiaIconProps) {
  return (
    <IconBase name="rotate-ccw" durationMs={480} luminous={RotateCcwLuminous} {...props}>
      <circle class="st-ic-halo" cx="12" cy="12" r="8" />
      <g class="st-ic-rotate-ccw">
        <path
          class="st-ic-stroke"
          d="M5.28 8.16A7.8 7.8 0 1 1 4.44 13.92M5 4.56V8H8.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Clockwise redo / rotate-right circular arrow. */
export function RotateCwIcon(props: StudiaIconProps) {
  return (
    <IconBase name="rotate-cw" durationMs={480} luminous={RotateCwLuminous} {...props}>
      <circle class="st-ic-halo" cx="12" cy="12" r="8" />
      <g class="st-ic-rotate-cw">
        <path
          class="st-ic-stroke"
          d="M18.72 8.16A7.8 7.8 0 1 0 19.56 13.92M19 4.56V8H15.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Double checkmark indicating batch completion or mark-all-read confirmation. */
export function CheckDoubleIcon(props: StudiaIconProps) {
  return (
    <IconBase name="check-double" durationMs={420} luminous={CheckDoubleLuminous} {...props}>
      <path
        class="st-ic-stroke-muted"
        d="M3 13L7 17L15 8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-stroke st-ic-check-mark"
        pathLength="1"
        d="M10.5 14.5L13 17L21 8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Acoustic speaker with concentric sound waves for pronunciation and read-aloud controls. */
export function VolumeIcon(props: StudiaIconProps) {
  return (
    <IconBase name="volume" durationMs={440} luminous={VolumeLuminous} {...props}>
      <path
        class="st-ic-body st-ic-vol-cone"
        d="M11 5L6 9H4C3.45 9 3 9.45 3 10V14C3 14.55 3.45 15 4 15H6L11 19V5Z"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-stroke st-ic-vol-wave-1"
        d="M14.6 8.5A5 5 0 0 1 14.6 15.5"
        stroke-linecap="round"
      />
      <path
        class="st-ic-stroke-muted st-ic-vol-wave-2"
        d="M17.6 5.4A9.5 9.5 0 0 1 17.6 18.6"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Muted speaker icon paired with VolumeIcon, featuring a crisp diagonal cross mark. */
export function VolumeOffIcon(props: StudiaIconProps) {
  return (
    <IconBase name="volume-off" durationMs={420} luminous={VolumeOffLuminous} {...props}>
      <path
        class="st-ic-body st-ic-vol-cone"
        d="M11 5L6 9H4C3.45 9 3 9.45 3 10V14C3 14.55 3.45 15 4 15H6L11 19V5Z"
        stroke-linejoin="round"
      />
      <g class="st-ic-vol-mute">
        <path class="st-ic-stroke" d="M15 9.5L20 14.5M20 9.5L15 14.5" stroke-linecap="round" />
      </g>
    </IconBase>
  );
}
