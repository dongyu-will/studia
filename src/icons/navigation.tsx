import { IconBase } from "./IconBase";
import {
  BankLuminous,
  FilterLuminous,
  ListLuminous,
  ReviewLuminous,
  SearchLuminous,
  SettingsLuminous,
} from "./luminousNavigation";
import type { StudiaIconProps } from "./types";

/** Question bank vault represented by layered peeking question cards. */
export function BankIcon(props: StudiaIconProps) {
  return (
    <IconBase name="bank" durationMs={440} luminous={BankLuminous} {...props}>
      <path
        class="st-ic-bank-top"
        d="M5.8 5.4V4.5C5.8 3.67 6.47 3.0 7.3 3.0H12.7C13.53 3.0 14.2 3.67 14.2 4.5V5.4Z"
      />
      <path
        class="st-ic-bank-mid"
        d="M4.2 8.0V6.8C4.2 5.97 4.87 5.3 5.7 5.3H14.3C15.13 5.3 15.8 5.97 15.8 6.8V8.0Z"
      />
      <rect
        class="st-ic-body st-ic-bank-front"
        x="2.8"
        y="8.0"
        width="14.4"
        height="9.0"
        rx="2.4"
      />
      <rect class="st-ic-cut st-ic-bank-notch" x="7.6" y="11.7" width="4.8" height="1.6" rx="0.8" />
    </IconBase>
  );
}

/** FSRS spaced-repetition review loop with central memory card and continuous loading spin. */
export function ReviewIcon(props: StudiaIconProps) {
  return (
    <IconBase name="review" durationMs={520} luminous={ReviewLuminous} {...props}>
      <circle class="st-ic-halo" cx="10" cy="10" r="6.8" />
      <g class="st-ic-review-cycle">
        <path
          class="st-ic-stroke st-ic-review-top"
          d="M4.2 8.2A6.5 6.5 0 0 1 15.8 7.5M13.5 7.7H16.1V5.1"
        />
        <path
          class="st-ic-stroke-muted st-ic-review-low"
          d="M15.8 11.8A6.5 6.5 0 0 1 4.2 12.5M6.5 12.3H3.9V14.9"
        />
      </g>
      <rect
        class="st-ic-detail st-ic-review-card"
        x="7.5"
        y="7.9"
        width="5.0"
        height="4.2"
        rx="1.25"
      />
    </IconBase>
  );
}

/** Question list folder sleeve with tabbed back and sliding front pocket. */
export function ListIcon(props: StudiaIconProps) {
  return (
    <IconBase name="list" durationMs={400} luminous={ListLuminous} {...props}>
      <path
        class="st-ic-tint st-ic-list-back"
        d="M2.8 5.7C2.8 4.37 3.87 3.3 5.2 3.3H8.1C8.74 3.3 9.35 3.58 9.77 4.06L10.6 5.0H14.8C16.13 5.0 17.2 6.07 17.2 7.4V14.3C17.2 15.63 16.13 16.7 14.8 16.7H5.2C3.87 16.7 2.8 15.63 2.8 14.3V5.7Z"
      />
      <rect
        class="st-ic-body st-ic-list-front"
        x="2.8"
        y="7.3"
        width="14.4"
        height="9.4"
        rx="2.3"
      />
      <circle class="st-ic-cut" cx="6.1" cy="10.4" r="0.85" />
      <rect class="st-ic-cut" x="8.1" y="9.7" width="6.4" height="1.4" rx="0.7" />
      <circle class="st-ic-cut" cx="6.1" cy="13.6" r="0.85" />
      <rect class="st-ic-cut" x="8.1" y="12.9" width="4.5" height="1.4" rx="0.7" />
    </IconBase>
  );
}

/** Settings rounded-hex precision nut that rotates 60° on activation. */
export function SettingsIcon(props: StudiaIconProps) {
  return (
    <IconBase name="settings" durationMs={480} luminous={SettingsLuminous} {...props}>
      <path
        class="st-ic-body st-ic-settings-hex"
        d="M9.0 3.2C9.62 2.84 10.38 2.84 11.0 3.2L15.4 5.74C16.02 6.1 16.4 6.76 16.4 7.47V12.53C16.4 13.24 16.02 13.9 15.4 14.26L11.0 16.8C10.38 17.16 9.62 17.16 9.0 16.8L4.6 14.26C3.98 13.9 3.6 13.24 3.6 12.53V7.47C3.6 6.76 3.98 6.1 4.6 5.74L9.0 3.2Z"
      />
      <circle class="st-ic-settings-hole" cx="10" cy="10" r="2.5" />
    </IconBase>
  );
}

/** Optical search lens with gentle zoom-tilt nudge. */
export function SearchIcon(props: StudiaIconProps) {
  return (
    <IconBase name="search" durationMs={400} luminous={SearchLuminous} {...props}>
      <g transform="translate(-0.15 -0.15)">
        <g class="st-ic-search-group">
          <circle class="st-ic-search-lens" cx="9" cy="9" r="5.5" />
          <path class="st-ic-search-handle" d="M13.1 13.1L16.8 16.8" stroke-linecap="round" />
        </g>
      </g>
    </IconBase>
  );
}

/** Modern 3-bar tapered filter with staggered horizontal settle. */
export function FilterIcon(props: StudiaIconProps) {
  return (
    <IconBase name="filter" durationMs={420} luminous={FilterLuminous} {...props}>
      <rect
        class="st-ic-filter-bar st-ic-filter-1"
        x="3.0"
        y="4.15"
        width="14.0"
        height="2.1"
        rx="1.05"
      />
      <rect
        class="st-ic-filter-bar st-ic-filter-2"
        x="5.2"
        y="8.95"
        width="9.6"
        height="2.1"
        rx="1.05"
      />
      <rect
        class="st-ic-filter-bar st-ic-filter-3"
        x="7.4"
        y="13.75"
        width="5.2"
        height="2.1"
        rx="1.05"
      />
    </IconBase>
  );
}
