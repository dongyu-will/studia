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
      <g transform="translate(0 -0.45)">
        <g class="st-ic-home-group">
          <path
            class="st-ic-body st-ic-home-body"
            d="M10 2.9C10.38 2.9 10.75 3.04 11.04 3.3L16.84 8.5C17.26 8.88 17.5 9.42 17.5 9.99V15.5A2.5 2.5 0 0 1 15 18H12.5V13.75A1.75 1.75 0 0 0 10.75 12H9.25A1.75 1.75 0 0 0 7.5 13.75V18H5A2.5 2.5 0 0 1 2.5 15.5V9.99C2.5 9.42 2.74 8.88 3.16 8.5L8.96 3.3C9.25 3.04 9.62 2.9 10 2.9Z"
          />
          <rect
            class="st-ic-tint st-ic-home-door"
            x="8.6"
            y="13.4"
            width="2.8"
            height="4.6"
            rx="1.15"
          />
        </g>
      </g>
    </IconBase>
  );
}

/** Favorite / star icon with celebratory pop and top glint rays. */
export function StarIcon(props: StudiaIconProps) {
  return (
    <IconBase name="star" durationMs={440} luminous={StarLuminous} {...props}>
      <g class="st-ic-star-rays" stroke-width="1.4" stroke-linecap="round">
        <line x1="10" y1="1.1" x2="10" y2="2.2" />
        <line x1="17.2" y1="4.8" x2="16.2" y2="5.5" />
        <line x1="2.8" y1="4.8" x2="3.8" y2="5.5" />
      </g>
      <path
        class="st-ic-body st-ic-star-body"
        d="M9.25 3.5C9.55 2.85 10.45 2.85 10.75 3.5L12.1 6.75C12.25 7.05 12.55 7.25 12.88 7.3L16.45 7.82C17.18 7.93 17.47 8.83 16.95 9.34L14.35 11.87C14.12 12.1 14.01 12.42 14.07 12.74L14.68 16.32C14.81 17.05 14.04 17.61 13.38 17.26L10.42 15.7C10.16 15.56 9.84 15.56 9.58 15.7L6.62 17.26C5.96 17.61 5.19 17.05 5.32 16.32L5.93 12.74C5.99 12.42 5.88 12.1 5.65 11.87L3.05 9.34C2.53 8.83 2.82 7.93 3.55 7.82L7.12 7.3C7.45 7.25 7.75 7.05 7.9 6.75Z"
      />
    </IconBase>
  );
}

/** Tri-Lens AI icon supporting unified cyclic 3-lobe swap on activation and loading. */
export function AiIcon(props: StudiaIconProps) {
  return (
    <IconBase name="ai" durationMs={800} luminous={AiLuminous} {...props}>
      <g class="st-ic-ai-group">
        <circle class="st-ic-ai-lobe st-ic-ai-lobe-3" cx="6.62" cy="12.6" r="3.9" />
        <circle class="st-ic-ai-lobe st-ic-ai-lobe-2" cx="13.38" cy="12.6" r="3.9" />
        <circle class="st-ic-ai-lobe st-ic-ai-lobe-1" cx="10" cy="6.75" r="3.9" />
      </g>
    </IconBase>
  );
}

/** Notification bell with damped bell-body + phase-lagged clapper swing. */
export function BellIcon(props: StudiaIconProps) {
  return (
    <IconBase name="bell" durationMs={600} luminous={BellLuminous} {...props}>
      <g transform="translate(0 -0.3)">
        <path
          class="st-ic-detail st-ic-bell-clapper"
          d="M7.9 16.3C8.25 17.5 9.05 18.1 10 18.1C10.95 18.1 11.75 17.5 12.1 16.3Z"
        />
        <path
          class="st-ic-body st-ic-bell-body"
          d="M10 2.5C10.65 2.5 11.1 2.95 11.1 3.6V4.1C13.85 4.55 15.6 6.8 15.6 9.65V12.1C15.6 12.8 15.88 13.48 16.38 13.98L16.85 14.45C17.28 14.88 16.98 15.6 16.37 15.6H3.63C3.02 15.6 2.72 14.88 3.15 14.45L3.62 13.98C4.12 13.48 4.4 12.8 4.4 12.1V9.65C4.4 6.8 6.15 4.55 8.9 4.1V3.6C8.9 2.95 9.35 2.5 10 2.5Z"
        />
      </g>
    </IconBase>
  );
}

/** Copy action icon that tucks the back sheet and draws a checkmark on active state. */
export function CopyIcon(props: StudiaIconProps) {
  return (
    <IconBase name="copy" durationMs={420} luminous={CopyLuminous} {...props}>
      <rect class="st-ic-tint st-ic-copy-back" x="7.2" y="2.8" width="9.3" height="10.8" rx="2.3" />
      <rect
        class="st-ic-body st-ic-copy-front"
        x="3.5"
        y="6.2"
        width="9.3"
        height="10.8"
        rx="2.3"
      />
      <path
        class="st-ic-copy-check"
        pathLength="1"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M5.8 11.8L7.5 13.5L10.7 9.9"
      />
    </IconBase>
  );
}

/** Knowledge e-book icon with articulated pages and sliding bookmark ribbon. */
export function KnowledgeIcon(props: StudiaIconProps) {
  return (
    <IconBase name="knowledge" durationMs={420} luminous={KnowledgeLuminous} {...props}>
      <g transform="translate(0 -0.45)">
        <path
          class="st-ic-body st-ic-book-l"
          d="M10 5.4C8.4 4.1 6.1 3.7 3.6 4.0C3.0 4.08 2.6 4.58 2.6 5.18V14.6C2.6 15.25 3.15 15.75 3.8 15.68C6.15 15.42 8.35 15.82 10 17.0V5.4Z"
        />
        <path
          class="st-ic-book-r"
          d="M10 5.4C11.6 4.1 13.9 3.7 16.4 4.0C17.0 4.08 17.4 4.58 17.4 5.18V14.6C17.4 15.25 16.85 15.75 16.2 15.68C13.85 15.42 11.65 15.82 10 17.0V5.4Z"
        />
        <path class="st-ic-book-ribbon" d="M12.3 4.3H14.9V9.2L13.6 8.2L12.3 9.2V4.3Z" />
      </g>
    </IconBase>
  );
}
