import { IconBase } from "./IconBase";
import {
  BrainLuminous,
  ChatLuminous,
  CoinsLuminous,
  CrownLuminous,
  CubeLuminous,
  DiamondLuminous,
  FileTextLuminous,
  FlagLuminous,
  FolderLuminous,
  ImageLuminous,
  LevelUpLuminous,
  SignOutLuminous,
  SparkleLuminous,
  TocLuminous,
  UserCircleLuminous,
  UserLuminous,
  WingsShieldLuminous,
} from "./luminousContent";
import type { StudiaIconProps } from "./types";

/** Minimalist person avatar silhouette for authors, tutors, and learners. */
export function UserIcon(props: StudiaIconProps) {
  return (
    <IconBase name="user" durationMs={380} luminous={UserLuminous} {...props}>
      <circle class="st-ic-body" cx="12" cy="8" r="4" />
      <path
        class="st-ic-body st-ic-user-shoulders"
        d="M4 20C4 16.7 7.6 14 12 14C16.4 14 20 16.7 20 20"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Framed circular profile avatar icon for account triggers and switcher entries. */
export function UserCircleIcon(props: StudiaIconProps) {
  return (
    <IconBase name="user-circle" durationMs={400} luminous={UserCircleLuminous} {...props}>
      <circle class="st-ic-body" cx="12" cy="12" r="9" />
      <circle class="st-ic-cut" cx="12" cy="9.5" r="2.5" />
      <path
        class="st-ic-cut-stroke"
        d="M7.2 18.2C8.3 15.9 10 14.8 12 14.8C14 14.8 15.7 15.9 16.8 18.2"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Sign-out doorframe with exiting right-pointing arrow. */
export function SignOutIcon(props: StudiaIconProps) {
  return (
    <IconBase name="sign-out" durationMs={420} luminous={SignOutLuminous} {...props}>
      <path
        class="st-ic-stroke"
        d="M11 4H6C4.9 4 4 4.9 4 6V18C4 19.1 4.9 20 6 20H11"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="st-ic-signout-arrow">
        <path
          class="st-ic-stroke"
          d="M10 12H20M16 8L20 12L16 16"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </IconBase>
  );
}

/** Dialogue / feedback speech bubble with two crisp text lines. */
export function ChatIcon(props: StudiaIconProps) {
  return (
    <IconBase name="chat" durationMs={400} luminous={ChatLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M6 4H18C19.7 4 21 5.3 21 7V14C21 15.7 19.7 17 18 17H9L4 20.5V7C4 5.3 5.3 4 6 4Z"
        stroke-linejoin="round"
      />
      <path class="st-ic-cut-stroke st-ic-chat-lines" d="M8 9H16M8 13H13" stroke-linecap="round" />
    </IconBase>
  );
}

/** Framed picture / screenshot attachment icon with mountain contour and sun dot. */
export function ImageIcon(props: StudiaIconProps) {
  return (
    <IconBase name="image" durationMs={400} luminous={ImageLuminous} {...props}>
      <rect class="st-ic-body" x="3" y="4" width="18" height="16" rx="3" />
      <circle class="st-ic-cut" cx="8.5" cy="9" r="1.5" />
      <path
        class="st-ic-cut-stroke st-ic-image-hills"
        d="M5 18L10 13L13 16L16.5 11.5L20 17"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Document / source excerpt sheet with folded corner and crisp body lines. */
export function FileTextIcon(props: StudiaIconProps) {
  return (
    <IconBase name="file-text" durationMs={400} luminous={FileTextLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M7 3H14L19 8V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V5C5 3.9 5.9 3 7 3Z"
        stroke-linejoin="round"
      />
      <path class="st-ic-detail" d="M14 3V8H19" stroke-linejoin="round" />
      <path class="st-ic-cut-stroke" d="M9 12H15M9 16H13" stroke-linecap="round" />
    </IconBase>
  );
}

/** Directory folder icon for nested question list and bank organization. */
export function FolderIcon(props: StudiaIconProps) {
  return (
    <IconBase name="folder" durationMs={400} luminous={FolderLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M3 6C3 4.9 3.9 4 5 4H9L11 6H19C20.1 6 21 6.9 21 8V18C21 19.1 20.1 20 19 20H5C3.9 20 3 19.1 3 18V6Z"
        stroke-linejoin="round"
      />
      <path class="st-ic-detail" d="M3 10H21" />
    </IconBase>
  );
}

/** Three-row bulleted outline representing chapter table of contents. */
export function TocIcon(props: StudiaIconProps) {
  return (
    <IconBase name="toc" durationMs={380} luminous={TocLuminous} {...props}>
      <circle class="st-ic-cut" cx="5" cy="6" r="1.2" />
      <circle class="st-ic-cut" cx="5" cy="12" r="1.2" />
      <circle class="st-ic-cut" cx="5" cy="18" r="1.2" />
      <path class="st-ic-stroke" d="M9 6H20M9 12H20M9 18H20" stroke-linecap="round" />
    </IconBase>
  );
}

/** Symmetric dual-hemisphere brain icon representing deep AI reasoning mode. */
export function BrainIcon(props: StudiaIconProps) {
  return (
    <IconBase name="brain" durationMs={440} luminous={BrainLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M12 5C9.5 3.5 6 4.8 6 8C4.3 8.5 3.5 10.2 4 12C3.5 14 4.8 16 6.8 16.5C7 18.8 9.2 20.2 12 19.5C14.8 20.2 17 18.8 17.2 16.5C19.2 16 20.5 14 20 12C20.5 10.2 19.7 8.5 18 8C18 4.8 14.5 3.5 12 5Z"
        stroke-linejoin="round"
      />
      <path class="st-ic-detail" d="M12 5V19" stroke-linecap="round" />
      <path
        class="st-ic-cut-stroke"
        d="M8 9.5C8 11 9.5 11.5 10 11.5M16 9.5C16 11 14.5 11.5 14 11.5M8 14.5C9 14.5 10 14 10 13M16 14.5C15 14.5 14 14 14 13"
        stroke-linecap="round"
      />
    </IconBase>
  );
}

/** Asymmetric four-point sparkle pair for fresh highlights and smart suggestions. */
export function SparkleIcon(props: StudiaIconProps) {
  return (
    <IconBase name="sparkle" durationMs={440} luminous={SparkleLuminous} {...props}>
      <path
        class="st-ic-body st-ic-sparkle-main"
        d="M10 3L12.2 9.8L17 12L12.2 14.2L10 21L7.8 14.2L3 12L7.8 9.8L10 3Z"
        stroke-linejoin="round"
      />
      <path class="st-ic-tint st-ic-sparkle-mini" d="M19 3V7M17 5H21" stroke-linecap="round" />
    </IconBase>
  );
}

/** Vertical mast and pennant flag for list emblems and milestone tags. */
export function FlagIcon(props: StudiaIconProps) {
  return (
    <IconBase name="flag" durationMs={400} luminous={FlagLuminous} {...props}>
      <path
        class="st-ic-body st-ic-flag-wave"
        d="M5 4H19L16 9L19 14H5V4Z"
        stroke-linejoin="round"
      />
      <path class="st-ic-stroke" d="M5 3V21" stroke-linecap="round" />
    </IconBase>
  );
}

/** Faceted gem diamond for high-value curated question lists. */
export function DiamondIcon(props: StudiaIconProps) {
  return (
    <IconBase name="diamond" durationMs={400} luminous={DiamondLuminous} {...props}>
      <path class="st-ic-body" d="M6 4H18L21 9L12 20L3 9L6 4Z" stroke-linejoin="round" />
      <path class="st-ic-detail" d="M3 9H21M9 4L8 9L12 20L16 9L15 4" stroke-linejoin="round" />
    </IconBase>
  );
}

/** Isometric 3D cube with crisp inner meridian lines for spatial/algebra lists. */
export function CubeIcon(props: StudiaIconProps) {
  return (
    <IconBase name="cube" durationMs={420} luminous={CubeLuminous} {...props}>
      <path
        class="st-ic-body"
        d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
        stroke-linejoin="round"
      />
      <path class="st-ic-detail" d="M4 7.5L12 12L20 7.5M12 12V21" stroke-linejoin="round" />
    </IconBase>
  );
}

/** Three-peak crown emblem for challenge / mastery list badges. */
export function CrownIcon(props: StudiaIconProps) {
  return (
    <IconBase name="crown" durationMs={420} luminous={CrownLuminous} {...props}>
      <path
        class="st-ic-body st-ic-crown-body"
        d="M3 16L5 7L9.5 11L12 5L14.5 11L19 7L21 16H3Z"
        stroke-linejoin="round"
      />
      <path class="st-ic-stroke" d="M4 19H20" stroke-linecap="round" />
    </IconBase>
  );
}

/** Stacked coins icon for billing, wallet, and credit balance controls. */
export function CoinsIcon(props: StudiaIconProps) {
  return (
    <IconBase name="coins" durationMs={420} luminous={CoinsLuminous} {...props}>
      <circle class="st-ic-tint st-ic-coins-back" cx="15" cy="9" r="5" />
      <g class="st-ic-coins-front">
        <circle class="st-ic-body" cx="9" cy="15" r="5" />
        <path class="st-ic-cut-stroke" d="M9 13V17" stroke-linecap="round" />
      </g>
    </IconBase>
  );
}

/** Hexagonal progression badge with dual upward chevrons for core mastery lists. */
export function LevelUpIcon(props: StudiaIconProps) {
  return (
    <IconBase name="level-up" durationMs={420} luminous={LevelUpLuminous} {...props}>
      <path class="st-ic-body" d="M12 2L21 7V17L12 22L3 17V7L12 2Z" stroke-linejoin="round" />
      <path
        class="st-ic-cut-stroke"
        d="M7.2 11.4L12 6.6L16.8 11.4"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-stroke-muted"
        d="M7.2 16.8L12 12L16.8 16.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}

/** Cross-divided heater shield with layered winged emblem for comprehensive catalog lists. */
export function WingsShieldIcon(props: StudiaIconProps) {
  return (
    <IconBase name="wings-shield" durationMs={440} luminous={WingsShieldLuminous} {...props}>
      <path class="st-ic-body" d="M3 4H21V17L12 22L3 17Z" stroke-linejoin="round" />
      <path class="st-ic-stroke-muted" d="M12 4V22M3 11H21" />
      <path
        d="M10.7 7.6Q7.8 3.9 4.4 0.9Q5.4 5.1 9.8 8.8L9.6 9.8Q5.6 6.8 1.8 4Q3.9 8.3 9.4 11.6L9.2 12.6Q5.4 10.3 1.5 7.8Q4 11.8 9.2 14.3L9.1 15.2Q5.9 13.5 2.3 11.7Q4.9 15.1 9.1 16.9L9.2 17.7Q6.6 16.6 4.2 15.4Q6.5 17.9 9.2 18.4Q9.1 13 10.7 7.6ZM12.6 19.3Q15.2 21.1 17.9 22.6Q15.7 20.2 13.9 18.5Z"
        fill="currentColor"
        fill-opacity="0.38"
      />
      <path
        class="st-ic-cut"
        d="M11.6 7.6Q15.2 3.8 19.6 0.9Q18.2 5.1 12.6 8.8L12.4 9.8Q17.4 6.8 22.2 4Q19.9 8.3 12.2 11.6L12 12.6Q17.4 10.3 22.5 7.8Q19.8 11.8 11.9 14.3L11.8 15.2Q16.8 13.5 21.7 11.7Q18.8 15.1 11.7 16.9L11.6 17.7Q15.6 16.6 19.8 15.4Q16.6 18.4 11.4 19.4Q8.8 21.2 6.1 22.6Q8.5 20.2 10.1 18.4Q10 13 11.6 7.6Z"
      />
    </IconBase>
  );
}
