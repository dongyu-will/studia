import { IconBase } from "./IconBase";
import {
  CompressLuminous,
  EditLuminous,
  MergeLuminous,
  ParagraphFormatLuminous,
  RefreshLuminous,
  SendLuminous,
  ShareLuminous,
  SidebarLuminous,
  TrashLuminous,
  UploadLuminous,
} from "./luminousActions";
import type { StudiaIconProps } from "./types";

/** Edit pencil icon with tilted nib dip and progressive baseline draw. */
export function EditIcon(props: StudiaIconProps) {
  return (
    <IconBase name="edit" durationMs={440} luminous={EditLuminous} {...props}>
      <path
        class="st-ic-detail st-ic-edit-line"
        pathLength="1"
        d="M3.84 20H20.16"
        stroke-linecap="round"
      />
      <g class="st-ic-edit-pen">
        <path
          class="st-ic-body"
          d="M15.48 4.08C16.38 3.18 17.82 3.18 18.72 4.08L19.92 5.28C20.82 6.18 20.82 7.62 19.92 8.52L10.08 18.36L4.8 19.44L5.88 14.16L15.48 4.08Z"
        />
        <path class="st-ic-detail" d="M13.44 6.12L17.88 10.56" stroke-linecap="round" />
      </g>
    </IconBase>
  );
}

/** Delete bin icon with pivoted lid tilt animation. */
export function TrashIcon(props: StudiaIconProps) {
  return (
    <IconBase name="trash" durationMs={440} luminous={TrashLuminous} {...props}>
      <g class="st-ic-trash-lid">
        <path
          class="st-ic-detail"
          d="M9 6V4.92C9 4.19 9.71 4 10.44 4H13.56C14.29 4 15 4.19 15 4.92V6"
          stroke-linecap="round"
        />
        <path class="st-ic-stroke" d="M4.32 6H19.68" stroke-linecap="round" />
      </g>
      <path
        class="st-ic-body"
        d="M6 7H18L17.04 18.12C16.9 19.54 15.71 21 14.28 21H9.72C8.29 21 7.1 19.54 6.96 18.12L6 7Z"
      />
      <path class="st-ic-cut-stroke" d="M10 10.56V16.56M14 10.56V16.56" stroke-linecap="round" />
    </IconBase>
  );
}

/** Refresh / sync clockwise arrow supporting one-shot spin and continuous loading rotation. */
export function RefreshIcon(props: StudiaIconProps) {
  return (
    <IconBase name="refresh" durationMs={520} luminous={RefreshLuminous} {...props}>
      <circle class="st-ic-halo" cx="12" cy="12" r="8.04" />
      <g class="st-ic-refresh-ring">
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

/** Share network icon with staggered satellite node pulse. */
export function ShareIcon(props: StudiaIconProps) {
  return (
    <IconBase name="share" durationMs={440} luminous={ShareLuminous} {...props}>
      <path
        class="st-ic-stroke-muted"
        d="M9.12 10.68L15.24 7.2M9.12 13.32L15.24 16.8"
        stroke-linecap="round"
      />
      <circle class="st-ic-body" cx="6.48" cy="12" r="2.88" />
      <circle class="st-ic-tint st-ic-share-node-1" cx="17.52" cy="6" r="2.64" />
      <circle class="st-ic-tint st-ic-share-node-2" cx="17.52" cy="18" r="2.64" />
    </IconBase>
  );
}

/** Upload tray icon with upward arrow lift. */
export function UploadIcon(props: StudiaIconProps) {
  return (
    <IconBase name="upload" durationMs={440} luminous={UploadLuminous} {...props}>
      <rect class="st-ic-halo" x="4" y="15" width="16" height="6" rx="2.4" />
      <path
        class="st-ic-stroke"
        d="M4 14.64V17.28C4 18.88 5.12 20 6.72 20H17.28C18.88 20 20 18.88 20 17.28V14.64"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="st-ic-upload-arrow">
        <path
          class="st-ic-stroke"
          d="M12 14.88V4.56M7.68 8.64L12 4.32L16.32 8.64"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Sidebar layout toggle icon with sliding left navigation rail. */
export function SidebarIcon(props: StudiaIconProps) {
  return (
    <IconBase name="sidebar" durationMs={420} luminous={SidebarLuminous} {...props}>
      <rect class="st-ic-body" x="3" y="4" width="18" height="16" rx="3.36" />
      <path
        class="st-ic-sidebar-rail"
        d="M6.48 4H9V20H6.48C4.62 20 3 18.42 3 16.56V7.44C3 5.58 4.62 4 6.48 4Z"
      />
      <path class="st-ic-stroke st-ic-sidebar-divider" d="M9 4.32V19.68" />
      <path
        class="st-ic-cut-stroke st-ic-sidebar-rail"
        d="M5.52 9H6.96M5.52 12H6.96"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Paragraph formatting icon depicting an indented first line and aligned body strokes. */
export function ParagraphFormatIcon(props: StudiaIconProps) {
  return (
    <IconBase
      name="paragraph-format"
      durationMs={400}
      luminous={ParagraphFormatLuminous}
      {...props}
    >
      <path
        class="st-ic-detail st-ic-format-indent"
        d="M4 5L7 7L4 9"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path class="st-ic-stroke st-ic-format-l1" d="M11 7H20" stroke-linecap="round" />
      <path class="st-ic-stroke st-ic-format-l2" d="M4 13H20" stroke-linecap="round" />
      <path class="st-ic-stroke-muted st-ic-format-l3" d="M4 19H16" stroke-linecap="round" />
    </IconBase>
  );
}

/** Crisp paper-plane icon for sending mail, feedback, and submissions. */
export function SendIcon(props: StudiaIconProps) {
  return (
    <IconBase name="send" durationMs={400} luminous={SendLuminous} {...props}>
      <g class="st-ic-send-plane">
        <path class="st-ic-body" d="M21 3L3 10L10 14L14 21L21 3Z" stroke-linejoin="round" />
        <path class="st-ic-detail" d="M21 3L10 14" stroke-linecap="round" />
      </g>
    </IconBase>
  );
}

/** Converging dual streams merging into a single output arrow for combining documents. */
export function MergeIcon(props: StudiaIconProps) {
  return (
    <IconBase name="merge" durationMs={420} luminous={MergeLuminous} {...props}>
      <path
        class="st-ic-stroke-muted st-ic-merge-r"
        d="M19 4V6C19 10 12 10 12 14"
        stroke-linecap="round"
      />
      <path class="st-ic-stroke st-ic-merge-l" d="M5 4V6C5 10 12 10 12 14" stroke-linecap="round" />
      <g class="st-ic-merge-out">
        <path
          class="st-ic-stroke"
          d="M12 14V20M8 16L12 20L16 16"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Opposing vertical arrows compressing a central sheet for file and PDF reduction. */
export function CompressIcon(props: StudiaIconProps) {
  return (
    <IconBase name="compress" durationMs={400} luminous={CompressLuminous} {...props}>
      <path class="st-ic-stroke-muted st-ic-compress-bar" d="M4 12H20" stroke-linecap="round" />
      <g class="st-ic-compress-top">
        <path
          class="st-ic-stroke"
          d="M12 2V7M9 4L12 7L15 4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <g class="st-ic-compress-bot">
        <path
          class="st-ic-stroke"
          d="M12 22V17M9 20L12 17L15 20"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}
