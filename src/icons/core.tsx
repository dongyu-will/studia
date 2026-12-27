import { IconBase } from "./IconBase";
import {
  AiLuminous,
  BellLuminous,
  CopyLuminous,
  HomeLuminous,
  KnowledgeLuminous,
  StarLuminous,
} from "./luminousCore";
import type { StudiaIconProps } from "./types";

/** Home navigation icon with layered arch door and subtle entrance hop. */
export function HomeIcon(props: StudiaIconProps) {
  return (
    <IconBase name="home" durationMs={380} luminous={HomeLuminous} {...props}>
      <g class="st-ic-home-group">
        <path
          class="st-ic-body st-ic-home-body"
          d="M12 3C12.46 3 12.9 3.17 13.25 3.48L20.21 9.7C20.71 10.16 21 10.8 21 11.5V18A3 3 0 0 1 18 21H15V15.5A2.1 2.1 0 0 0 12.9 13H11.1A2.1 2.1 0 0 0 9 15.5V21H6A3 3 0 0 1 3 18V11.5C3 10.8 3.29 10.16 3.79 9.7L10.75 3.48C11.1 3.17 11.54 3 12 3Z"
        />
        <rect class="st-ic-tint st-ic-home-door" x="10" y="15" width="4" height="6" rx="1.4" />
      </g>
    </IconBase>
  );
}

/** Favorite / star icon with celebratory pop and top glint rays. */
export function StarIcon(props: StudiaIconProps) {
  return (
    <IconBase name="star" durationMs={440} luminous={StarLuminous} {...props}>
      <g class="st-ic-star-rays" stroke-width="2" stroke-linecap="round">
        <line x1="12" y1="1.3" x2="12" y2="1.7" />
        <line x1="19.4" y1="5.2" x2="18.6" y2="6" />
        <line x1="4.6" y1="5.2" x2="5.4" y2="6" />
      </g>
      <path
        class="st-ic-body st-ic-star-body"
        d="M11.17 4.52C11.5 3.83 12.5 3.83 12.83 4.52L14.34 8.01C14.5 8.33 14.84 8.55 15.21 8.6L19.17 9.16C19.99 9.28 20.31 10.25 19.73 10.79L16.84 13.5C16.58 13.75 16.46 14.09 16.52 14.44L17.21 18.28C17.35 19.06 16.5 19.66 15.76 19.29L12.46 17.62C12.18 17.46 11.82 17.46 11.54 17.62L8.24 19.29C7.5 19.66 6.65 19.06 6.79 18.28L7.48 14.44C7.54 14.09 7.42 13.75 7.16 13.5L4.27 10.79C3.69 10.25 4.01 9.28 4.83 9.16L8.79 8.6C9.16 8.55 9.5 8.33 9.66 8.01Z"
      />
    </IconBase>
  );
}

/** Tri-Lens AI icon supporting unified cyclic 3-lobe swap on activation and loading. */
export function AiIcon(props: StudiaIconProps) {
  return (
    <IconBase name="ai" durationMs={800} luminous={AiLuminous} {...props}>
      <g class="st-ic-ai-group">
        <circle class="st-ic-ai-lobe st-ic-ai-lobe-3" cx="7.94" cy="15.12" r="4.68" />
        <circle class="st-ic-ai-lobe st-ic-ai-lobe-2" cx="16.06" cy="15.12" r="4.68" />
        <circle class="st-ic-ai-lobe st-ic-ai-lobe-1" cx="12" cy="8.1" r="4.68" />
      </g>
    </IconBase>
  );
}

/** Notification bell with damped bell-body + phase-lagged clapper swing. */
export function BellIcon(props: StudiaIconProps) {
  return (
    <IconBase name="bell" durationMs={600} luminous={BellLuminous} {...props}>
      <path
        class="st-ic-detail st-ic-bell-clapper"
        d="M9.5 18.6C9.9 20.1 10.86 21 12 21C13.14 21 14.1 20.1 14.5 18.6Z"
      />
      <path
        class="st-ic-body st-ic-bell-body"
        d="M12 3C12.78 3 13 3.54 13 4.32V4.72C16.62 5.26 19 7.96 19 11.38V14C19 14.84 19.06 15.66 19.66 16.26L20.22 16.82C20.74 17.34 20.38 18 19.64 18H4.36C3.62 18 3.26 17.34 3.78 16.82L4.34 16.26C4.94 15.66 5 14.84 5 14V11.38C5 7.96 7.38 5.26 11 4.72V4.32C11 3.54 11.22 3 12 3Z"
      />
    </IconBase>
  );
}

/** Copy action icon that tucks the back sheet and draws a checkmark on active state. */
export function CopyIcon(props: StudiaIconProps) {
  return (
    <IconBase name="copy" durationMs={420} luminous={CopyLuminous} {...props}>
      <rect class="st-ic-tint st-ic-copy-back" x="9" y="3" width="11" height="13" rx="2.76" />
      <rect class="st-ic-body st-ic-copy-front" x="4" y="7" width="11" height="13" rx="2.76" />
      <path
        class="st-ic-copy-check"
        pathLength="1"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M6.96 14.16L9 16.2L12.84 11.88"
      />
    </IconBase>
  );
}

/** Knowledge e-book icon with articulated pages and sliding bookmark ribbon. */
export function KnowledgeIcon(props: StudiaIconProps) {
  return (
    <IconBase name="knowledge" durationMs={420} luminous={KnowledgeLuminous} {...props}>
      <path
        class="st-ic-body st-ic-book-l"
        d="M12 6C10.08 4.44 7.32 4 4.32 4.36C3.6 4.46 3 5.06 3 5.78V17C3 17.78 3.78 18.38 4.56 18.3C7.38 17.98 10.02 18.46 12 19.88V6Z"
      />
      <path
        class="st-ic-book-r"
        d="M12 6C13.92 4.44 16.68 4 19.68 4.36C20.4 4.46 21 5.06 21 5.78V17C21 17.78 20.22 18.38 19.44 18.3C16.62 17.98 13.98 18.46 12 19.88V6Z"
      />
      <path class="st-ic-book-ribbon" d="M15 5H18V10.5L16.5 9.3L15 10.5V5Z" />
    </IconBase>
  );
}
