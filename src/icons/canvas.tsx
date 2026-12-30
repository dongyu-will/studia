import { IconBase } from "./IconBase";
import {
  CropLuminous,
  EraserLuminous,
  HandLuminous,
  LassoLuminous,
  PenLuminous,
  ScissorsLuminous,
  StampLuminous,
} from "./luminousCanvas";
import type { StudiaIconProps } from "./types";

/** Standalone drawing stylus / pen tool without underline bar. */
export function PenIcon(props: StudiaIconProps) {
  return (
    <IconBase name="pen" durationMs={400} luminous={PenLuminous} {...props}>
      <g class="st-ic-pen-tool">
        <path
          class="st-ic-body"
          d="M16 4C16.9 3.1 18.4 3.1 19.3 4L20 4.7C20.9 5.6 20.9 7.1 20 8L9 19L4 20L5 15L16 4Z"
          stroke-linejoin="round"
        />
        <path class="st-ic-detail" d="M13.5 6.5L17.5 10.5" stroke-linecap="round" />
      </g>
    </IconBase>
  );
}

/** Open panning hand tool for scratchpad viewport drag. */
export function HandIcon(props: StudiaIconProps) {
  return (
    <IconBase name="hand" durationMs={420} luminous={HandLuminous} {...props}>
      <g class="st-ic-hand-palm">
        <path
          class="st-ic-body"
          d="M6 12C5.2 12 4.5 12.6 4.5 13.5C4.5 14 4.8 14.5 5.2 14.9L8.2 18.3C9.4 19.8 11.1 21 13 21C16 21 18 18.5 18 15V10C18 9.2 17.3 8.5 16.5 8.5C15.7 8.5 15 9.2 15 10V6C15 5.2 14.3 4.5 13.5 4.5C12.7 4.5 12 5.2 12 6V4.5C12 3.7 11.3 3 10.5 3C9.7 3 9 3.7 9 4.5V6C9 5.2 8.3 4.5 7.5 4.5C6.7 4.5 6 5.2 6 6V12Z"
          stroke-linejoin="round"
        />
        <path class="st-ic-detail" d="M9 6V11M12 6V11M15 10V11" stroke-linecap="round" />
      </g>
    </IconBase>
  );
}

/** Angled block eraser tool with baseline wipe feedback. */
export function EraserIcon(props: StudiaIconProps) {
  return (
    <IconBase name="eraser" durationMs={420} luminous={EraserLuminous} {...props}>
      <path class="st-ic-stroke-muted st-ic-eraser-line" d="M12 20H20" stroke-linecap="round" />
      <g class="st-ic-eraser-body">
        <path
          class="st-ic-body"
          d="M14.5 4.5C15.3 3.7 16.6 3.7 17.4 4.5L19.5 6.6C20.3 7.4 20.3 8.7 19.5 9.5L9.5 19.5C9.1 19.9 8.6 20 8 20H6.5C5.9 20 5.4 19.8 5 19.4L3.5 17.9C2.7 17.1 2.7 15.8 3.5 15L14.5 4.5Z"
          stroke-linejoin="round"
        />
        <path class="st-ic-detail" d="M9 10L14 15" stroke-linecap="round" />
      </g>
    </IconBase>
  );
}

/** Freeform lasso selection loop with knot and trailing rope. */
export function LassoIcon(props: StudiaIconProps) {
  return (
    <IconBase name="lasso" durationMs={440} luminous={LassoLuminous} {...props}>
      <path
        class="st-ic-body st-ic-lasso-loop"
        d="M5 10C5 6.8 8.2 4.5 12.2 4.5C16.2 4.5 19.5 6.8 19.5 10C19.5 13.2 16.2 15.5 12.2 15.5C8.2 15.5 5 13.2 5 10Z"
      />
      <path
        class="st-ic-stroke st-ic-lasso-tail"
        d="M9 16.5C9 18.5 7.5 19.8 5.5 20"
        stroke-linecap="round"
      />
      <circle class="st-ic-cut" cx="9" cy="15.5" r="1.5" />
    </IconBase>
  );
}

/** Interlocking orthogonal brackets for image crop and snap framing. */
export function CropIcon(props: StudiaIconProps) {
  return (
    <IconBase name="crop" durationMs={380} luminous={CropLuminous} {...props}>
      <path
        class="st-ic-stroke"
        d="M6 3V16C6 17.1 6.9 18 8 18H21"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-stroke-muted"
        d="M3 6H16C17.1 6 18 6.9 18 8V21"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Open dual-blade scissors for splitting PDF pages and trimming clips. */
export function ScissorsIcon(props: StudiaIconProps) {
  return (
    <IconBase name="scissors" durationMs={400} luminous={ScissorsLuminous} {...props}>
      <g class="st-ic-scissors-a">
        <circle class="st-ic-body" cx="6" cy="7" r="3" />
        <path class="st-ic-stroke" d="M8.2 9.1L20 18" stroke-linecap="round" />
      </g>
      <g class="st-ic-scissors-b">
        <circle class="st-ic-body" cx="6" cy="17" r="3" />
        <path class="st-ic-stroke" d="M8.2 14.9L20 6" stroke-linecap="round" />
      </g>
    </IconBase>
  );
}

/** Rubber seal stamp hovering above a stamped ink baseline for watermarking. */
export function StampIcon(props: StudiaIconProps) {
  return (
    <IconBase name="stamp" durationMs={400} luminous={StampLuminous} {...props}>
      <path class="st-ic-stroke-muted st-ic-stamp-line" d="M4 20H20" stroke-linecap="round" />
      <g class="st-ic-stamp-head">
        <path class="st-ic-body" d="M9 12L10 8.5A3 3 0 1 1 14 8.5L15 12" stroke-linejoin="round" />
        <rect class="st-ic-body" x="4" y="12" width="16" height="4" rx="2" />
      </g>
    </IconBase>
  );
}
