import { IconBase } from "./IconBase";
import {
  ArrowDownLuminous,
  ArrowLeftLuminous,
  ArrowUpLuminous,
  CheckLuminous,
  ChevronDownLuminous,
  ChevronLeftLuminous,
  ChevronRightLuminous,
  CloseLuminous,
  CollapseLuminous,
  ExpandLuminous,
  ExternalLinkLuminous,
  GripVerticalLuminous,
  LinkLuminous,
  MenuLuminous,
  MinusLuminous,
  MoreVerticalLuminous,
  PlusLuminous,
  RedoLuminous,
  UndoLuminous,
} from "./luminousUi";
import type { StudiaIconProps } from "./types";

/** Left-pointing chevron for step-back pagination and carousel navigation. */
export function ChevronLeftIcon(props: StudiaIconProps) {
  return (
    <IconBase name="chevron-left" durationMs={320} luminous={ChevronLeftLuminous} {...props}>
      <path
        class="st-ic-stroke st-ic-chev-l"
        d="M15 5L8 12L15 19"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Right-pointing chevron for forward navigation and accordion disclosures. */
export function ChevronRightIcon(props: StudiaIconProps) {
  return (
    <IconBase name="chevron-right" durationMs={320} luminous={ChevronRightLuminous} {...props}>
      <path
        class="st-ic-stroke st-ic-chev-r"
        d="M9 5L16 12L9 19"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Down-pointing chevron for menu triggers and dropdown disclosures. */
export function ChevronDownIcon(props: StudiaIconProps) {
  return (
    <IconBase name="chevron-down" durationMs={320} luminous={ChevronDownLuminous} {...props}>
      <path
        class="st-ic-stroke st-ic-chev-d"
        d="M5 9L12 16L19 9"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Back / return horizontal left arrow. */
export function ArrowLeftIcon(props: StudiaIconProps) {
  return (
    <IconBase name="arrow-left" durationMs={340} luminous={ArrowLeftLuminous} {...props}>
      <g class="st-ic-arrow-l">
        <path
          class="st-ic-stroke"
          d="M19 12H5M11 6L5 12L11 18"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Upward arrow for send / scroll-to-top actions. */
export function ArrowUpIcon(props: StudiaIconProps) {
  return (
    <IconBase name="arrow-up" durationMs={340} luminous={ArrowUpLuminous} {...props}>
      <g class="st-ic-arrow-u">
        <path
          class="st-ic-stroke"
          d="M12 19V5M6 11L12 5L18 11"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Downward arrow for scroll-to-bottom and expand-below prompts. */
export function ArrowDownIcon(props: StudiaIconProps) {
  return (
    <IconBase name="arrow-down" durationMs={340} luminous={ArrowDownLuminous} {...props}>
      <g class="st-ic-arrow-d">
        <path
          class="st-ic-stroke"
          d="M12 5V19M6 13L12 19L18 13"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Open-in-full-stage or external window arrow breaking out of corner box. */
export function ExternalLinkIcon(props: StudiaIconProps) {
  return (
    <IconBase name="external-link" durationMs={360} luminous={ExternalLinkLuminous} {...props}>
      <path
        class="st-ic-stroke-muted"
        d="M14 5H7C5.3 5 4 6.3 4 8V17C4 18.7 5.3 20 7 20H16C17.7 20 19 18.7 19 17V10"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="st-ic-ext-arrow">
        <path
          class="st-ic-stroke"
          d="M14 4H20V10M20 4L11 13"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Outward diagonal fullscreen / expand arrows. */
export function ExpandIcon(props: StudiaIconProps) {
  return (
    <IconBase name="expand" durationMs={360} luminous={ExpandLuminous} {...props}>
      <g class="st-ic-expand-tr">
        <path
          class="st-ic-stroke"
          d="M14 4H20V10M20 4L14 10"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <g class="st-ic-expand-bl">
        <path
          class="st-ic-stroke"
          d="M10 20H4V14M4 20L10 14"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Inward diagonal exit-fullscreen / collapse arrows. */
export function CollapseIcon(props: StudiaIconProps) {
  return (
    <IconBase name="collapse" durationMs={360} luminous={CollapseLuminous} {...props}>
      <g class="st-ic-collapse-tr">
        <path
          class="st-ic-stroke"
          d="M20 4L14 10M14 5V10H19"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <g class="st-ic-collapse-bl">
        <path
          class="st-ic-stroke"
          d="M4 20L10 14M5 14H10V19"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Curved U-turn left arrow for step-by-step undo actions. */
export function UndoIcon(props: StudiaIconProps) {
  return (
    <IconBase name="undo" durationMs={360} luminous={UndoLuminous} {...props}>
      <g class="st-ic-undo">
        <path
          class="st-ic-stroke"
          d="M9 5L4 10L9 15"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          class="st-ic-stroke"
          d="M4 10H14C17.3 10 20 12.7 20 16C20 17.7 18.7 19 17 19H11"
          stroke-linecap="round"
        />
      </g>
    </IconBase>
  );
}

/** Curved U-turn right arrow mirroring UndoIcon for step-by-step redo actions. */
export function RedoIcon(props: StudiaIconProps) {
  return (
    <IconBase name="redo" durationMs={360} luminous={RedoLuminous} {...props}>
      <g class="st-ic-redo">
        <path
          class="st-ic-stroke"
          d="M15 5L20 10L15 15"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          class="st-ic-stroke"
          d="M20 10H10C6.7 10 4 12.7 4 16C4 17.7 5.3 19 7 19H13"
          stroke-linecap="round"
        />
      </g>
    </IconBase>
  );
}

/** Crisp symmetric dismiss / close cross (×). */
export function CloseIcon(props: StudiaIconProps) {
  return (
    <IconBase name="close" durationMs={320} luminous={CloseLuminous} {...props}>
      <path class="st-ic-stroke st-ic-close" d="M6 6L18 18M18 6L6 18" stroke-linecap="round" />
    </IconBase>
  );
}

/** Symmetric add / zoom-in plus glyph (+). */
export function PlusIcon(props: StudiaIconProps) {
  return (
    <IconBase name="plus" durationMs={320} luminous={PlusLuminous} {...props}>
      <path class="st-ic-stroke st-ic-plus" d="M12 5V19M5 12H19" stroke-linecap="round" />
    </IconBase>
  );
}

/** Crisp horizontal minus / zoom-out bar (−). */
export function MinusIcon(props: StudiaIconProps) {
  return (
    <IconBase name="minus" durationMs={300} luminous={MinusLuminous} {...props}>
      <path class="st-ic-stroke" d="M5 12H19" stroke-linecap="round" />
    </IconBase>
  );
}

/** Clean standalone checkmark for selected options and confirmation chips. */
export function CheckIcon(props: StudiaIconProps) {
  return (
    <IconBase name="check" durationMs={360} luminous={CheckLuminous} {...props}>
      <path
        class="st-ic-stroke st-ic-check-mark"
        pathLength="1"
        d="M5 12.5L9.5 17L19 7"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Vertical 3-dot overflow menu ellipsis aligned to horizontal center. */
export function MoreVerticalIcon(props: StudiaIconProps) {
  return (
    <IconBase name="more-vertical" durationMs={320} luminous={MoreVerticalLuminous} {...props}>
      <circle class="st-ic-cut" cx="12" cy="6" r="1.5" />
      <circle class="st-ic-cut" cx="12" cy="12" r="1.5" />
      <circle class="st-ic-cut" cx="12" cy="18" r="1.5" />
    </IconBase>
  );
}

/** Six-dot vertical drag handle for sortable cards and sidebar rows. */
export function GripVerticalIcon(props: StudiaIconProps) {
  return (
    <IconBase name="grip-vertical" durationMs={320} luminous={GripVerticalLuminous} {...props}>
      <circle class="st-ic-cut" cx="9" cy="6" r="1.4" />
      <circle class="st-ic-cut" cx="15" cy="6" r="1.4" />
      <circle class="st-ic-cut" cx="9" cy="12" r="1.4" />
      <circle class="st-ic-cut" cx="15" cy="12" r="1.4" />
      <circle class="st-ic-cut" cx="9" cy="18" r="1.4" />
      <circle class="st-ic-cut" cx="15" cy="18" r="1.4" />
    </IconBase>
  );
}

/** Diagonal interlocking chain links for copy-link and association actions. */
export function LinkIcon(props: StudiaIconProps) {
  return (
    <IconBase name="link" durationMs={380} luminous={LinkLuminous} {...props}>
      <path class="st-ic-stroke-muted" d="M10 14L14 10" stroke-linecap="round" />
      <path
        class="st-ic-stroke"
        d="M10.5 16.5L8.5 18.5C7.3 19.7 5.3 19.7 4.1 18.5C2.9 17.3 2.9 15.3 4.1 14.1L7.1 11.1C8.3 9.9 10.3 9.9 11.5 11.1"
        stroke-linecap="round"
      />
      <path
        class="st-ic-stroke"
        d="M13.5 7.5L15.5 5.5C16.7 4.3 18.7 4.3 19.9 5.5C21.1 6.7 21.1 8.7 19.9 9.9L16.9 12.9C15.7 14.1 13.7 14.1 12.5 12.9"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Three-bar navigation menu icon. */
export function MenuIcon(props: StudiaIconProps) {
  return (
    <IconBase name="menu" durationMs={320} luminous={MenuLuminous} {...props}>
      <path class="st-ic-stroke" d="M4 6H20M4 12H20M4 18H20" stroke-linecap="round" />
    </IconBase>
  );
}
