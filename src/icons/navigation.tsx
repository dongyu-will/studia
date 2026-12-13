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
        d="M7 6.48V5.4C7 4.4 7.76 4 8.76 4H15.24C16.24 4 17 4.4 17 5.4V6.48Z"
      />
      <path
        class="st-ic-bank-mid"
        d="M5 9.6V8.16C5 7.16 5.84 6 6.84 6H17.16C18.16 6 19 7.16 19 8.16V9.6Z"
      />
      <rect class="st-ic-body st-ic-bank-front" x="3" y="10" width="18" height="11" rx="2.88" />
      <rect class="st-ic-cut st-ic-bank-notch" x="9" y="14" width="6" height="2" rx="1" />
    </IconBase>
  );
}

/** Spaced-repetition flashcard deck with tilted back card and crisp mastery checkmark. */
export function ReviewIcon(props: StudiaIconProps) {
  return (
    <IconBase name="review" durationMs={480} luminous={ReviewLuminous} {...props}>
      <g class="st-ic-review-back">
        <rect
          class="st-ic-tint"
          transform="rotate(-11 12 12.6)"
          x="4.08"
          y="5.52"
          width="15.12"
          height="12.24"
          rx="2.88"
        />
      </g>
      <g class="st-ic-review-front">
        <rect class="st-ic-body st-ic-review-card" x="4" y="7" width="16" height="12" rx="3" />
        <path
          class="st-ic-cut-stroke st-ic-review-check"
          pathLength="1"
          d="M8.76 13.68L11.04 15.96L15.6 11.28"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Question list folder sleeve with tabbed back and sliding front pocket. */
export function ListIcon(props: StudiaIconProps) {
  return (
    <IconBase name="list" durationMs={400} luminous={ListLuminous} {...props}>
      <path
        class="st-ic-tint st-ic-list-back"
        d="M3 6.84C3 5.24 4.64 4 6.24 4H9.72C10.49 4 11.22 4.3 11.72 4.87L12.72 6H17.76C19.36 6 21 7.28 21 8.88V17.16C21 18.76 19.36 20 17.76 20H6.24C4.64 20 3 18.76 3 17.16V6.84Z"
      />
      <rect class="st-ic-body st-ic-list-front" x="3" y="9" width="18" height="11" rx="2.76" />
      <circle class="st-ic-cut" cx="7.32" cy="12.48" r="1.02" />
      <rect class="st-ic-cut" x="9.72" y="11.64" width="7.68" height="1.68" rx="0.84" />
      <circle class="st-ic-cut" cx="7.32" cy="16.32" r="1.02" />
      <rect class="st-ic-cut" x="9.72" y="15.48" width="5.4" height="1.68" rx="0.84" />
    </IconBase>
  );
}

/** Settings rounded-hex precision nut that rotates 60° on activation. */
export function SettingsIcon(props: StudiaIconProps) {
  return (
    <IconBase name="settings" durationMs={480} luminous={SettingsLuminous} {...props}>
      <path
        class="st-ic-body st-ic-settings-hex"
        d="M10.8 3.84C11.54 3.41 12.46 3.41 13.2 3.84L18.48 6.89C19.22 7.32 20 8.11 20 8.96V15.04C20 15.89 19.22 16.68 18.48 17.11L13.2 20.16C12.46 20.59 11.54 20.59 10.8 20.16L5.52 17.11C4.78 16.68 4 15.89 4 15.04V8.96C4 8.11 4.78 7.32 5.52 6.89L10.8 3.84Z"
      />
      <circle class="st-ic-settings-hole" cx="12" cy="12" r="3" />
    </IconBase>
  );
}

/** Optical search lens with gentle zoom-tilt nudge. */
export function SearchIcon(props: StudiaIconProps) {
  return (
    <IconBase name="search" durationMs={400} luminous={SearchLuminous} {...props}>
      <g class="st-ic-search-group">
        <circle class="st-ic-search-lens" cx="10.5" cy="10.5" r="6.5" />
        <path class="st-ic-search-handle" d="M15.1 15.1L20 20" stroke-linecap="round" />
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
        x="3.6"
        y="4.98"
        width="16.8"
        height="2.52"
        rx="1.26"
      />
      <rect
        class="st-ic-filter-bar st-ic-filter-2"
        x="6.24"
        y="10.74"
        width="11.52"
        height="2.52"
        rx="1.26"
      />
      <rect
        class="st-ic-filter-bar st-ic-filter-3"
        x="8.88"
        y="16.5"
        width="6.24"
        height="2.52"
        rx="1.26"
      />
    </IconBase>
  );
}
