import { IconBase } from "./IconBase";
import {
  CalculatorLuminous,
  ContrastLuminous,
  DatabaseLuminous,
  DownloadLuminous,
  EyeLuminous,
  EyeOffLuminous,
  LayersLuminous,
  LockLuminous,
  MapPinLuminous,
  MoonLuminous,
  PaletteLuminous,
  ShieldLuminous,
  ShuffleLuminous,
  SlidersLuminous,
  SunLuminous,
} from "./luminousUtility";
import type { StudiaIconProps } from "./types";

/** Download dock tray with crisp bold U-tray and downward arrow drop feedback. */
export function DownloadIcon(props: StudiaIconProps) {
  return (
    <IconBase name="download" durationMs={440} luminous={DownloadLuminous} {...props}>
      <path
        class="st-ic-stroke"
        d="M3 14.64V17.76C3 19.36 4.64 21 6.24 21H17.76C19.36 21 21 19.36 21 17.76V14.64"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="st-ic-download-arrow">
        <path
          class="st-ic-stroke"
          d="M12 3.36V14.88M7.68 10.56L12 14.88L16.32 10.56"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Clean full-scale shuffle arrows for random practice order without background box clutter. */
export function ShuffleIcon(props: StudiaIconProps) {
  return (
    <IconBase name="shuffle" durationMs={420} luminous={ShuffleLuminous} {...props}>
      <path
        class="st-ic-stroke-muted st-ic-shuffle-b"
        d="M3.84 17H6.48C8.16 17 9.24 15.48 10.44 13.92M13.56 10.08C14.76 8.52 15.84 7 17.52 7H20.16M17.28 4.32L20.16 7L17.28 10.08"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-stroke st-ic-shuffle-a"
        d="M3.84 7H6.48C8.88 7 10.2 9.72 12 12C13.8 14.28 15.12 17 17.52 17H20.16M17.28 13.92L20.16 17L17.28 19.68"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Visibility / preview eye icon with crisp high-contrast contour, iris, and center pupil. */
export function EyeIcon(props: StudiaIconProps) {
  return (
    <IconBase name="eye" durationMs={420} luminous={EyeLuminous} {...props}>
      <g class="st-ic-eye-group">
        <path
          class="st-ic-body"
          d="M2.64 12C4.8 7.44 8.16 5.28 12 5.28C15.84 5.28 19.2 7.44 21.36 12C19.2 16.56 15.84 18.72 12 18.72C8.16 18.72 4.8 16.56 2.64 12Z"
        />
        <circle class="st-ic-tint" cx="12" cy="12" r="3.36" />
        <circle class="st-ic-cut" cx="12" cy="12" r="1.38" />
      </g>
    </IconBase>
  );
}

/** Hidden / masked visibility eye-off icon paired with EyeIcon, featuring muted iris and diagonal slash. */
export function EyeOffIcon(props: StudiaIconProps) {
  return (
    <IconBase name="eye-off" durationMs={420} luminous={EyeOffLuminous} {...props}>
      <g class="st-ic-eye-group">
        <path
          class="st-ic-body"
          d="M2.64 12C4.8 7.44 8.16 5.28 12 5.28C15.84 5.28 19.2 7.44 21.36 12C19.2 16.56 15.84 18.72 12 18.72C8.16 18.72 4.8 16.56 2.64 12Z"
        />
        <circle class="st-ic-stroke-muted" cx="12" cy="12" r="3.12" />
      </g>
      <path
        class="st-ic-stroke st-ic-eye-slash"
        pathLength="1"
        d="M4 4L20 20"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Security padlock icon with crisp shackle, lock body, and keyhole. */
export function LockIcon(props: StudiaIconProps) {
  return (
    <IconBase name="lock" durationMs={440} luminous={LockLuminous} {...props}>
      <path
        class="st-ic-stroke st-ic-lock-shackle"
        d="M8 10.08V7.2C8 4.94 9.74 3.12 12 3.12C14.26 3.12 16 4.94 16 7.2V10.08"
        stroke-linecap="round"
      />
      <rect class="st-ic-body" x="4" y="10" width="16" height="11" rx="3.12" />
      <circle class="st-ic-cut" cx="12" cy="14.64" r="1.44" />
      <path class="st-ic-cut-stroke" d="M12 15.84V17.76" stroke-linecap="round" />
    </IconBase>
  );
}

/** Basic controls / slider adjustment icon featuring three clean rails and bold knobs. */
export function SlidersIcon(props: StudiaIconProps) {
  return (
    <IconBase name="sliders" durationMs={460} luminous={SlidersLuminous} {...props}>
      <path class="st-ic-stroke-muted" d="M3.6 6H20.4" stroke-linecap="round" />
      <circle class="st-ic-body st-ic-slider-1" cx="8.16" cy="6" r="2.22" />
      <path class="st-ic-stroke-muted" d="M3.6 12H20.4" stroke-linecap="round" />
      <circle class="st-ic-body st-ic-slider-2" cx="15.84" cy="12" r="2.22" />
      <path class="st-ic-stroke-muted" d="M3.6 18H20.4" stroke-linecap="round" />
      <circle class="st-ic-body st-ic-slider-3" cx="10.32" cy="18" r="2.22" />
    </IconBase>
  );
}

/** Stacked optical glass layers icon for surfaces, depth, and translucent material states. */
export function LayersIcon(props: StudiaIconProps) {
  return (
    <IconBase name="layers" durationMs={460} luminous={LayersLuminous} {...props}>
      <path
        class="st-ic-stroke-muted st-ic-layers-bot"
        d="M3.36 16.32L12 20.4L20.64 16.32"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-stroke st-ic-layers-mid"
        d="M3.36 12.24L12 16.32L20.64 12.24"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path class="st-ic-body st-ic-layers-top" d="M12 3.36L20.64 7.44L12 11.52L3.36 7.44Z" />
    </IconBase>
  );
}

/** Security shield icon with checkmark for admin console and moderation controls. */
export function ShieldIcon(props: StudiaIconProps) {
  return (
    <IconBase name="shield" durationMs={440} luminous={ShieldLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M12 3L19 6V12C19 16.5 16 19.6 12 21C8 19.6 5 16.5 5 12V6L12 3Z"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-cut-stroke st-ic-shield-check"
        pathLength="1"
        d="M9 12L11 14L15 10"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Stacked cylinder database icon for storage, sync, and local backup controls. */
export function DatabaseIcon(props: StudiaIconProps) {
  return (
    <IconBase name="database" durationMs={440} luminous={DatabaseLuminous} {...props}>
      <path class="st-ic-body" d="M5 6V18A7 3 0 0 0 19 18V6" stroke-linejoin="round" />
      <path class="st-ic-detail" d="M5 12A7 3 0 0 0 19 12" stroke-linecap="round" />
      <path class="st-ic-tint st-ic-db-top" d="M5 6A7 3 0 1 0 19 6A7 3 0 1 0 5 6Z" />
    </IconBase>
  );
}

/** Sun icon with rotating rays for light theme toggles. */
export function SunIcon(props: StudiaIconProps) {
  return (
    <IconBase name="sun" durationMs={460} luminous={SunLuminous} {...props}>
      <circle class="st-ic-body st-ic-sun-core" cx="12" cy="12" r="4" />
      <g class="st-ic-sun-rays">
        <path
          class="st-ic-stroke"
          d="M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7 7M18.4 5.6L17 7M5.6 18.4L7 17M18.4 18.4L17 17"
          stroke-linecap="round"
        />
      </g>
    </IconBase>
  );
}

/** Crescent moon icon for dark theme toggles. */
export function MoonIcon(props: StudiaIconProps) {
  return (
    <IconBase name="moon" durationMs={440} luminous={MoonLuminous} {...props}>
      <path
        class="st-ic-body st-ic-moon-body"
        d="M20 14A8.2 8.2 0 1 1 10 4A7.2 7.2 0 0 0 20 14Z"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Score calculator icon with display screen, keypad grid, and wide equals bar. */
export function CalculatorIcon(props: StudiaIconProps) {
  return (
    <IconBase name="calculator" durationMs={400} luminous={CalculatorLuminous} {...props}>
      <rect class="st-ic-body" x="5" y="3" width="14" height="18" rx="3" />
      <rect class="st-ic-cut" x="8" y="6" width="8" height="3" rx="1" />
      <rect class="st-ic-cut" x="8" y="11" width="2" height="2" rx="0.6" />
      <rect class="st-ic-cut" x="11" y="11" width="2" height="2" rx="0.6" />
      <rect class="st-ic-cut" x="14" y="11" width="2" height="2" rx="0.6" />
      <rect class="st-ic-cut" x="8" y="15" width="2" height="2" rx="0.6" />
      <rect class="st-ic-cut" x="11" y="15" width="5" height="2" rx="0.8" />
    </IconBase>
  );
}

/** Location map pin icon for campus, city, and address metadata. */
export function MapPinIcon(props: StudiaIconProps) {
  return (
    <IconBase name="map-pin" durationMs={400} luminous={MapPinLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M12 21C12 21 19 15.2 19 10A7 7 0 1 0 5 10C5 15.2 12 21 12 21Z"
        stroke-linejoin="round"
      />
      <circle class="st-ic-cut" cx="12" cy="10" r="2" />
    </IconBase>
  );
}

/** Artist palette icon for accent color and theme customization controls. */
export function PaletteIcon(props: StudiaIconProps) {
  return (
    <IconBase name="palette" durationMs={420} luminous={PaletteLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M12 3C7 3 3 6.8 3 11.5C3 16.2 6.8 20 11.5 20C13 20 14 19.2 14 18C14 17.4 13.8 17 13.4 16.6C13 16.2 12.8 15.8 12.8 15.3C12.8 14 13.5 13 14.5 13H17C19.2 13 21 11.7 21 9.5C21 5.9 17 3 12 3Z"
        stroke-linejoin="round"
      />
      <circle class="st-ic-cut" cx="8" cy="11.5" r="1.3" />
      <circle class="st-ic-cut" cx="9.6" cy="7.7" r="1.3" />
      <circle class="st-ic-cut" cx="13.8" cy="7.3" r="1.3" />
      <circle class="st-ic-cut" cx="16.7" cy="10.2" r="1.25" />
    </IconBase>
  );
}

/** Split circle contrast icon for monochrome print preview and contrast toggles. */
export function ContrastIcon(props: StudiaIconProps) {
  return (
    <IconBase name="contrast" durationMs={420} luminous={ContrastLuminous} {...props}>
      <circle class="st-ic-body" cx="12" cy="12" r="9" />
      <path class="st-ic-cut" d="M12 3A9 9 0 0 1 12 21Z" />
    </IconBase>
  );
}
