import { nextIconUid } from "./uid";

/** Azure-indigo person silhouette. */
export function UserLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-user`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <circle
        cx="12"
        cy="8"
        r="4"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
      />
      <path
        class="st-ic-user-shoulders"
        d="M4 20C4 16.7 7.6 14 12 14C16.4 14 20 16.7 20 20"
        fill={`url(#${grad})`}
        fill-opacity="0.22"
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Circular indigo-azure badge with pure white inner profile glyph. */
export function UserCircleLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-usercirc`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #0EA5E9)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
      </defs>

      <circle
        cx="12"
        cy="12"
        r="9"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
      />
      <circle cx="12" cy="9.5" r="2.5" fill="#FFFFFF" />
      <path
        d="M7.2 18.2C8.3 15.9 10 14.8 12 14.8C14 14.8 15.7 15.9 16.8 18.2"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Crimson exit arrow emerging from slate-indigo doorway frame. */
export function SignOutLuminous() {
  const uid = nextIconUid();
  const gradDoor = `${uid}-so-door`;
  const gradArrow = `${uid}-so-arr`;

  return (
    <>
      <defs>
        <linearGradient id={gradDoor} x1="4" y1="4" x2="11" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#64748B" />
          <stop offset="100%" stop-color="#475569" />
        </linearGradient>
        <linearGradient
          id={gradArrow}
          x1="10"
          y1="8"
          x2="20"
          y2="16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <path
        d="M11 4H6C4.9 4 4 4.9 4 6V18C4 19.1 4.9 20 6 20H11"
        fill="none"
        stroke={`url(#${gradDoor})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="st-ic-signout-arrow">
        <path
          d="M10 12H20M16 8L20 12L16 16"
          fill="none"
          stroke={`url(#${gradArrow})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Azure-cobalt speech bubble with pure white interior text lines. */
export function ChatLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-chat`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="4" y1="4" x2="21" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <path
        d="M6 4H18C19.7 4 21 5.3 21 7V14C21 15.7 19.7 17 18 17H9L4 20.5V7C4 5.3 5.3 4 6 4Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-chat-lines"
        d="M8 9H16M8 13H13"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Emerald-teal image frame with glowing amber sun dot and white landscape contour. */
export function ImageLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-img`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="3" y1="4" x2="21" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>

      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="3"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
      />
      <circle cx="8.5" cy="9" r="1.5" fill="#FDE047" />
      <path
        class="st-ic-image-hills"
        d="M5 18L10 13L13 16L16.5 11.5L20 17"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Indigo-cobalt document sheet with crisp folded corner and white text rules. */
export function FileTextLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-file`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="5" y1="3" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
      </defs>

      <path
        d="M7 3H14L19 8V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V5C5 3.9 5.9 3 7 3Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path d="M14 3V8H19" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" />
      <path
        d="M9 12H15M9 16H13"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Teal-to-cobalt folded document sheet framing a glowing sun dot and white mountain peak. */
export function FileImageLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-file-img`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="5" y1="3" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>

      <path
        d="M7 3H14L19 8V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V5C5 3.9 5.9 3 7 3Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path d="M14 3V8H19" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" />
      <circle cx="9.5" cy="11" r="1.3" fill="#FDE047" />
      <path
        class="st-ic-file-img-hills"
        d="M6.5 19L13 13L18.5 18.5"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Warm amber-gold folder with crisp white crease line. */
export function FolderLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-folder`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="3" y1="4" x2="21" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
      </defs>

      <path
        d="M3 6C3 4.9 3.9 4 5 4H9L11 6H19C20.1 6 21 6.9 21 8V18C21 19.1 20.1 20 19 20H5C3.9 20 3 19.1 3 18V6Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path d="M3 10H21" fill="none" stroke="#FFFFFF" stroke-width="2" />
    </>
  );
}

/** Indigo-cyan three-row bulleted table of contents. */
export function TocLuminous() {
  const uid = nextIconUid();
  const gradDots = `${uid}-toc-d`;
  const gradLines = `${uid}-toc-l`;

  return (
    <>
      <defs>
        <linearGradient id={gradDots} x1="4" y1="5" x2="6" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#6366F1" />
        </linearGradient>
        <linearGradient id={gradLines} x1="9" y1="6" x2="20" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
      </defs>

      <circle cx="5" cy="6" r="1.2" fill={`url(#${gradDots})`} />
      <circle cx="5" cy="12" r="1.2" fill={`url(#${gradDots})`} />
      <circle cx="5" cy="18" r="1.2" fill={`url(#${gradDots})`} />
      <path
        d="M9 6H20M9 12H20M9 18H20"
        fill="none"
        stroke={`url(#${gradLines})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Violet-magenta neural brain silhouette with crisp white sulci folds. */
export function BrainLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-brain`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A855F7" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
      </defs>

      <path
        d="M12 5C9.5 3.5 6 4.8 6 8C4.3 8.5 3.5 10.2 4 12C3.5 14 4.8 16 6.8 16.5C7 18.8 9.2 20.2 12 19.5C14.8 20.2 17 18.8 17.2 16.5C19.2 16 20.5 14 20 12C20.5 10.2 19.7 8.5 18 8C18 4.8 14.5 3.5 12 5Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path d="M12 5V19" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" />
      <path
        d="M8 9.5C8 11 9.5 11.5 10 11.5M16 9.5C16 11 14.5 11.5 14 11.5M8 14.5C9 14.5 10 14 10 13M16 14.5C15 14.5 14 14 14 13"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Radiant golden-amber primary sparkle with violet accent glint. */
export function SparkleLuminous() {
  const uid = nextIconUid();
  const gradMain = `${uid}-spk-main`;
  const gradMini = `${uid}-spk-mini`;

  return (
    <>
      <defs>
        <linearGradient id={gradMain} x1="3" y1="3" x2="17" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#F97316" />
        </linearGradient>
        <linearGradient id={gradMini} x1="17" y1="3" x2="21" y2="7" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F472B6" />
          <stop offset="100%" stop-color="#A855F7" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-sparkle-main"
        d="M10 3L12.2 9.8L17 12L12.2 14.2L10 21L7.8 14.2L3 12L7.8 9.8L10 3Z"
        fill={`url(#${gradMain})`}
        stroke={`url(#${gradMain})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-sparkle-mini"
        d="M19 3V7M17 5H21"
        fill="none"
        stroke={`url(#${gradMini})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Coral-crimson waving pennant on indigo-slate mast. */
export function FlagLuminous() {
  const uid = nextIconUid();
  const gradFlag = `${uid}-flg-body`;
  const gradPole = `${uid}-flg-pole`;

  return (
    <>
      <defs>
        <linearGradient id={gradFlag} x1="5" y1="4" x2="19" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient id={gradPole} x1="5" y1="3" x2="5" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#64748B" />
          <stop offset="100%" stop-color="#334155" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-flag-wave"
        d="M5 4H19L16 9L19 14H5V4Z"
        fill={`url(#${gradFlag})`}
        stroke={`url(#${gradFlag})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M5 3V21"
        fill="none"
        stroke={`url(#${gradPole})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Brushed cyan-azure diamond gem with crisp white facet creases. */
export function DiamondLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-diam`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="3" y1="4" x2="21" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <path
        d="M6 4H18L21 9L12 20L3 9L6 4Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M3 9H21M9 4L8 9L12 20L16 9L15 4"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Saturated indigo-violet isometric cube with white structural seams. */
export function CubeLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-cube`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
      </defs>

      <path
        d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M4 7.5L12 12L20 7.5M12 12V21"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Radiant golden-amber three-peak crown above solid pedestal line. */
export function CrownLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-crown`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="3" y1="5" x2="21" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-crown-body"
        d="M3 16L5 7L9.5 11L12 5L14.5 11L19 7L21 16H3Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M4 19H20"
        fill="none"
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Stacked golden-amber coins for billing and credit balance badges. */
export function CoinsLuminous() {
  const uid = nextIconUid();
  const gradBack = `${uid}-coins-b`;
  const gradFront = `${uid}-coins-f`;

  return (
    <>
      <defs>
        <linearGradient id={gradBack} x1="10" y1="4" x2="20" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
        <linearGradient
          id={gradFront}
          x1="4"
          y1="10"
          x2="14"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FDE047" />
          <stop offset="100%" stop-color="#F59E0B" />
        </linearGradient>
      </defs>

      <circle
        class="st-ic-coins-back"
        cx="15"
        cy="9"
        r="5"
        fill={`url(#${gradBack})`}
        stroke={`url(#${gradBack})`}
        stroke-width="2"
      />
      <g class="st-ic-coins-front">
        <circle
          cx="9"
          cy="15"
          r="5"
          fill={`url(#${gradFront})`}
          stroke={`url(#${gradFront})`}
          stroke-width="2"
        />
        <path d="M9 13V17" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" />
      </g>
    </>
  );
}

/** Deep obsidian hexagonal badge with glowing violet rim and white-to-lilac dual chevrons. */
export function LevelUpLuminous() {
  const uid = nextIconUid();
  const gradFill = `${uid}-lvlup-f`;
  const gradStroke = `${uid}-lvlup-s`;

  return (
    <>
      <defs>
        <linearGradient id={gradFill} x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#1B0F36" />
          <stop offset="100%" stop-color="#0A0518" />
        </linearGradient>
        <linearGradient
          id={gradStroke}
          x1="3"
          y1="2"
          x2="21"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#A855F7" />
          <stop offset="100%" stop-color="#7C3AED" />
        </linearGradient>
      </defs>

      <path
        d="M12 2L21 7V17L12 22L3 17V7L12 2Z"
        fill={`url(#${gradFill})`}
        stroke={`url(#${gradStroke})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M7.2 16.8L12 12L16.8 16.8"
        fill="none"
        stroke="#C084FC"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M7.2 11.4L12 6.6L16.8 11.4"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Deep midnight-navy heater shield with cobalt-sky rim and bold symmetric two-plume wings. */
export function WingsShieldLuminous() {
  const uid = nextIconUid();
  const gradShield = `${uid}-ws-sh`;
  const gradRim = `${uid}-ws-rim`;
  const gradLeft = `${uid}-ws-wl`;
  const gradRight = `${uid}-ws-wr`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradShield}
          x1="4"
          y1="3"
          x2="20"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#172540" />
          <stop offset="100%" stop-color="#0B1220" />
        </linearGradient>
        <linearGradient id={gradRim} x1="4" y1="3" x2="20" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradLeft}
          x1="6.5"
          y1="6.5"
          x2="11.4"
          y2="17.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradRight}
          x1="12.6"
          y1="6.5"
          x2="17.5"
          y2="17.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="100%" stop-color="#EFF6FF" />
        </linearGradient>
      </defs>

      <path
        d="M4 3H20V16L12 22L4 16Z"
        fill={`url(#${gradShield})`}
        stroke={`url(#${gradRim})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M11.2 9.2Q9.2 7 6.5 6.5Q7.5 10.2 10.6 11.6L10.7 12.9Q8.6 12.1 7 11.5Q8.2 15.2 11.2 17.2Q11.4 13.4 11.2 9.2Z"
        fill={`url(#${gradLeft})`}
      />
      <path
        d="M12.8 9.2Q14.8 7 17.5 6.5Q16.5 10.2 13.4 11.6L13.3 12.9Q15.4 12.1 17 11.5Q15.8 15.2 12.8 17.2Q12.6 13.4 12.8 9.2Z"
        fill={`url(#${gradRight})`}
      />
    </>
  );
}

/** Azure-cobalt academy hall with amber crest dot. */
export function UniversityLuminous() {
  const uid = nextIconUid();
  const gradRoof = `${uid}-univ-roof`;
  const gradCol = `${uid}-univ-col`;
  const gradAccent = `${uid}-univ-acc`;

  return (
    <>
      <defs>
        <linearGradient id={gradRoof} x1="3" y1="4" x2="21" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #1D4ED8)" />
        </linearGradient>
        <linearGradient id={gradCol} x1="4" y1="9" x2="20" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradAccent}
          x1="11"
          y1="6"
          x2="13"
          y2="8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#F97316" />
        </linearGradient>
      </defs>
      <rect x="5" y="9" width="14" height="8" fill="var(--st-icon-accent-soft, #DBEAFE)" />
      <rect x="6" y="10" width="2" height="7" rx="0.8" fill={`url(#${gradCol})`} />
      <rect x="11" y="10" width="2" height="7" rx="0.8" fill={`url(#${gradCol})`} />
      <rect x="16" y="10" width="2" height="7" rx="0.8" fill={`url(#${gradCol})`} />
      <path
        d="M3 9L12 4L21 9H3Z"
        fill={`url(#${gradRoof})`}
        stroke={`url(#${gradRoof})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <circle cx="12" cy="7.2" r="1.1" fill={`url(#${gradAccent})`} />
      <path
        d="M4 17H20"
        fill="none"
        stroke={`url(#${gradCol})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        d="M3 20H21"
        fill="none"
        stroke={`url(#${gradRoof})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Azure catalog card paired with amber magnifying lens. */
export function MajorLookupLuminous() {
  const uid = nextIconUid();
  const gradCard = `${uid}-ml-card`;
  const gradLens = `${uid}-ml-lens`;

  return (
    <>
      <defs>
        <linearGradient id={gradCard} x1="3" y1="3" x2="17" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={gradLens}
          x1="11"
          y1="11"
          x2="21"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="3"
        width="14"
        height="17"
        rx="3"
        fill={`url(#${gradCard})`}
        stroke={`url(#${gradCard})`}
        stroke-width="2"
      />
      <rect x="5.5" y="6" width="8.5" height="2" rx="1" fill="#FFFFFF" />
      <rect x="5.5" y="10" width="5" height="2" rx="1" fill="#FFFFFF" fill-opacity="0.78" />
      <g class="st-ic-search-group">
        <path
          d="M18 18L21 21"
          fill="none"
          stroke={`url(#${gradLens})`}
          stroke-width="2"
          stroke-linecap="round"
        />
        <circle
          cx="15"
          cy="15"
          r="4"
          fill="#FFFFFF"
          stroke={`url(#${gradLens})`}
          stroke-width="2"
        />
      </g>
    </>
  );
}

/** Indigo mortarboard cap and azure mentor bust. */
export function MentorLuminous() {
  const uid = nextIconUid();
  const gradHead = `${uid}-mt-head`;
  const gradBody = `${uid}-mt-body`;
  const gradCap = `${uid}-mt-cap`;
  const gradTassel = `${uid}-mt-tas`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradHead}
          x1="8.5"
          y1="7"
          x2="15.5"
          y2="14"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <linearGradient id={gradBody} x1="5" y1="15" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient id={gradCap} x1="5" y1="3" x2="19" y2="9" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#4F46E5" />
          <stop offset="100%" stop-color="#3730A3" />
        </linearGradient>
        <linearGradient
          id={gradTassel}
          x1="19"
          y1="6"
          x2="19"
          y2="10"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#F97316" />
        </linearGradient>
      </defs>
      <circle
        cx="12"
        cy="10.5"
        r="3.5"
        fill={`url(#${gradHead})`}
        stroke={`url(#${gradHead})`}
        stroke-width="2"
      />
      <path
        class="st-ic-user-shoulders"
        d="M5 21C5 17.7 8.1 15 12 15C15.9 15 19 17.7 19 21Z"
        fill={`url(#${gradBody})`}
        stroke={`url(#${gradBody})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M9.8 15.5L12 18L14.2 15.5"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M12 3L19 6L12 9L5 6L12 3Z"
        fill={`url(#${gradCap})`}
        stroke={`url(#${gradCap})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M19 6V10"
        fill="none"
        stroke={`url(#${gradTassel})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Azure resume sheet with white portrait bust and amber name bar. */
export function ResumeLuminous() {
  const uid = nextIconUid();
  const gradSheet = `${uid}-res-sheet`;
  const gradName = `${uid}-res-name`;

  return (
    <>
      <defs>
        <linearGradient id={gradSheet} x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={gradName}
          x1="12.5"
          y1="7"
          x2="17.3"
          y2="9"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#F97316" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="3"
        width="16"
        height="18"
        rx="3"
        fill={`url(#${gradSheet})`}
        stroke={`url(#${gradSheet})`}
        stroke-width="2"
      />
      <circle cx="9" cy="8" r="1.5" fill="#FFFFFF" />
      <path
        d="M7 11.8C7.5 10.6 8.2 10.2 9 10.2C9.8 10.2 10.5 10.6 11 11.8"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
      <rect x="12.5" y="7" width="4.8" height="2" rx="1" fill={`url(#${gradName})`} />
      <rect x="12.5" y="10" width="3.5" height="2" rx="1" fill="#FFFFFF" fill-opacity="0.78" />
      <rect x="6.5" y="14" width="11" height="2" rx="1" fill="#FFFFFF" />
      <rect x="6.5" y="17" width="7.5" height="2" rx="1" fill="#FFFFFF" fill-opacity="0.75" />
    </>
  );
}

/** Azure mail envelope with crisp white flap fold. */
export function MailLuminous() {
  const uid = nextIconUid();
  const gradBody = `${uid}-mail-body`;

  return (
    <>
      <defs>
        <linearGradient id={gradBody} x1="3" y1="5" x2="21" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="3"
        fill={`url(#${gradBody})`}
        stroke={`url(#${gradBody})`}
        stroke-width="2"
      />
      <path
        d="M4 8L12 13L20 8"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Azure rounded telephone handset. */
export function PhoneLuminous() {
  const uid = nextIconUid();
  const gradBody = `${uid}-phone-body`;

  return (
    <>
      <defs>
        <linearGradient id={gradBody} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <path
        d="M6 4H9C9.5 4 10 4.4 10.2 4.9L11 7.5C11.2 8 11 8.5 10.5 8.8L9 10A11 11 0 0 0 14 15L15.2 13.5C15.5 13 16 12.8 16.5 13L19.1 13.8C19.6 14 20 14.5 20 15V18C20 19.1 19.1 20 18 20C10.3 19.5 4.5 13.7 4 6C4 4.9 4.9 4 6 4Z"
        fill={`url(#${gradBody})`}
        stroke={`url(#${gradBody})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Amber medal badge suspended from azure-indigo ribbon. */
export function AwardLuminous() {
  const uid = nextIconUid();
  const gradRibbon = `${uid}-aw-rib`;
  const gradMedal = `${uid}-aw-med`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradRibbon}
          x1="7"
          y1="14"
          x2="17"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient id={gradMedal} x1="7" y1="4" x2="17" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#F97316" />
        </linearGradient>
      </defs>
      <path
        d="M9 14L7 21L12 18.5L17 21L15 14Z"
        fill={`url(#${gradRibbon})`}
        stroke={`url(#${gradRibbon})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <circle
        cx="12"
        cy="9"
        r="5"
        fill={`url(#${gradMedal})`}
        stroke={`url(#${gradMedal})`}
        stroke-width="2"
      />
      <circle cx="12" cy="9" r="2.2" fill="#FFFFFF" />
    </>
  );
}
