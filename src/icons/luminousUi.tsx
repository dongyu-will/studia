import { nextIconUid } from "./uid";

/** Azure-indigo left chevron. */
export function ChevronLeftLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-chl`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="8" y1="5" x2="15" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <path
        class="st-ic-chev-l"
        d="M15 5L8 12L15 19"
        fill="none"
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Azure-indigo right chevron. */
export function ChevronRightLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-chr`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="9" y1="5" x2="16" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <path
        class="st-ic-chev-r"
        d="M9 5L16 12L9 19"
        fill="none"
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Azure-indigo down chevron. */
export function ChevronDownLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-chd`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="5" y1="9" x2="19" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <path
        class="st-ic-chev-d"
        d="M5 9L12 16L19 9"
        fill="none"
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Azure-cobalt left navigation arrow. */
export function ArrowLeftLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-al`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="5" y1="6" x2="19" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #0EA5E9)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <g class="st-ic-arrow-l">
        <path
          d="M19 12H5M11 6L5 12L11 18"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Sky-cobalt upward arrow. */
export function ArrowUpLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-au`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="6" y1="5" x2="18" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <g class="st-ic-arrow-u">
        <path
          d="M12 19V5M6 11L12 5L18 11"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Sky-indigo downward arrow. */
export function ArrowDownLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-ad`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="6" y1="5" x2="18" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
      </defs>
      <g class="st-ic-arrow-d">
        <path
          d="M12 5V19M6 13L12 19L18 13"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** External window breakout arrow with slate-indigo frame. */
export function ExternalLinkLuminous() {
  const uid = nextIconUid();
  const gradBox = `${uid}-ext-box`;
  const gradArr = `${uid}-ext-arr`;

  return (
    <>
      <defs>
        <linearGradient id={gradBox} x1="4" y1="5" x2="19" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#64748B" />
          <stop offset="100%" stop-color="#475569" />
        </linearGradient>
        <linearGradient id={gradArr} x1="11" y1="4" x2="20" y2="13" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <path
        d="M14 5H7C5.3 5 4 6.3 4 8V17C4 18.7 5.3 20 7 20H16C17.7 20 19 18.7 19 17V10"
        fill="none"
        stroke={`url(#${gradBox})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="st-ic-ext-arrow">
        <path
          d="M14 4H20V10M20 4L11 13"
          fill="none"
          stroke={`url(#${gradArr})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Teal-cyan diagonal outward expand arrows. */
export function ExpandLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-exp`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>
      <g class="st-ic-expand-tr">
        <path
          d="M14 4H20V10M20 4L14 10"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <g class="st-ic-expand-bl">
        <path
          d="M10 20H4V14M4 20L10 14"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Teal-azure diagonal inward collapse arrows. */
export function CollapseLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-col`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>
      <g class="st-ic-collapse-tr">
        <path
          d="M20 4L14 10M14 5V10H19"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <g class="st-ic-collapse-bl">
        <path
          d="M4 20L10 14M5 14H10V19"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Azure-indigo U-turn undo arrow. */
export function UndoLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-undo`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="4" y1="5" x2="20" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
      </defs>
      <g class="st-ic-undo">
        <path
          d="M9 5L4 10L9 15"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M4 10H14C17.3 10 20 12.7 20 16C20 17.7 18.7 19 17 19H11"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Azure-indigo U-turn redo arrow mirroring UndoLuminous. */
export function RedoLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-redo`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="20" y1="5" x2="4" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
      </defs>
      <g class="st-ic-redo">
        <path
          d="M15 5L20 10L15 15"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M20 10H10C6.7 10 4 12.7 4 16C4 17.7 5.3 19 7 19H13"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Coral-crimson crisp dismiss cross. */
export function CloseLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-close`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="6" y1="6" x2="18" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>
      <path
        class="st-ic-close"
        d="M6 6L18 18M18 6L6 18"
        fill="none"
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Sky-cobalt symmetric plus sign. */
export function PlusLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-plus`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="5" y1="5" x2="19" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <path
        class="st-ic-plus"
        d="M12 5V19M5 12H19"
        fill="none"
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Azure horizontal minus bar. */
export function MinusLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-minus`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="5" y1="12" x2="19" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <path
        d="M5 12H19"
        fill="none"
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Crisp emerald-teal checkmark. */
export function CheckLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-check`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="5" y1="7" x2="19" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#34D399" />
          <stop offset="100%" stop-color="#059669" />
        </linearGradient>
      </defs>
      <path
        class="st-ic-check-mark"
        pathLength="1"
        d="M5 12.5L9.5 17L19 7"
        fill="none"
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Azure-indigo vertical 3-dot overflow menu ellipsis. */
export function MoreVerticalLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-morev`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="12" y1="6" x2="12" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="6" r="1.5" fill={`url(#${grad})`} />
      <circle cx="12" cy="12" r="1.5" fill={`url(#${grad})`} />
      <circle cx="12" cy="18" r="1.5" fill={`url(#${grad})`} />
    </>
  );
}

/** Indigo-slate 2x3 vertical drag handle dots. */
export function GripVerticalLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-gripv`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="9" y1="6" x2="15" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #6366F1)" />
        </linearGradient>
      </defs>
      <circle cx="9" cy="6" r="1.4" fill={`url(#${grad})`} />
      <circle cx="15" cy="6" r="1.4" fill={`url(#${grad})`} />
      <circle cx="9" cy="12" r="1.4" fill={`url(#${grad})`} />
      <circle cx="15" cy="12" r="1.4" fill={`url(#${grad})`} />
      <circle cx="9" cy="18" r="1.4" fill={`url(#${grad})`} />
      <circle cx="15" cy="18" r="1.4" fill={`url(#${grad})`} />
    </>
  );
}

/** Teal-cobalt interlocking chain link. */
export function LinkLuminous() {
  const uid = nextIconUid();
  const gradA = `${uid}-lnk-a`;
  const gradB = `${uid}-lnk-b`;

  return (
    <>
      <defs>
        <linearGradient id={gradA} x1="3" y1="11" x2="11" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient id={gradB} x1="12" y1="4" x2="21" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
      </defs>
      <path
        d="M10 14L14 10"
        fill="none"
        stroke={`url(#${gradA})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        d="M10.5 16.5L8.5 18.5C7.3 19.7 5.3 19.7 4.1 18.5C2.9 17.3 2.9 15.3 4.1 14.1L7.1 11.1C8.3 9.9 10.3 9.9 11.5 11.1"
        fill="none"
        stroke={`url(#${gradA})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        d="M13.5 7.5L15.5 5.5C16.7 4.3 18.7 4.3 19.9 5.5C21.1 6.7 21.1 8.7 19.9 9.9L16.9 12.9C15.7 14.1 13.7 14.1 12.5 12.9"
        fill="none"
        stroke={`url(#${gradB})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Three-bar navigation menu icon. */
export function MenuLuminous() {
  const uid = nextIconUid();
  const gradBar = `${uid}-menu-bar`;

  return (
    <>
      <defs>
        <linearGradient id={gradBar} x1="4" y1="6" x2="20" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <path
        d="M4 6H20M4 12H20M4 18H20"
        fill="none"
        stroke={`url(#${gradBar})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}
