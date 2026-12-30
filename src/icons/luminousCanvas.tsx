import { nextIconUid } from "./uid";

/** Crisp cobalt stylus pen with coral-pink endcap and white collar band. */
export function PenLuminous() {
  const uid = nextIconUid();
  const gradShaft = `${uid}-pen-shaft`;
  const gradCap = `${uid}-pen-cap`;

  return (
    <>
      <defs>
        <linearGradient id={gradShaft} x1="4" y1="20" x2="20" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient id={gradCap} x1="14" y1="4" x2="20" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <g class="st-ic-pen-tool">
        <path
          d="M16 4C16.9 3.1 18.4 3.1 19.3 4L20 4.7C20.9 5.6 20.9 7.1 20 8L9 19L4 20L5 15L16 4Z"
          fill={`url(#${gradShaft})`}
          stroke={`url(#${gradShaft})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M16 4C16.9 3.1 18.4 3.1 19.3 4L20 4.7C20.9 5.6 20.9 7.1 20 8L17.5 10.5L13.5 6.5Z"
          fill={`url(#${gradCap})`}
          stroke={`url(#${gradCap})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M13.5 6.5L17.5 10.5"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Teal-cyan open panning hand with crisp white finger dividers. */
export function HandLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-hand`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="5" y1="3" x2="18" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>

      <g class="st-ic-hand-palm">
        <path
          d="M6 12C5.2 12 4.5 12.6 4.5 13.5C4.5 14 4.8 14.5 5.2 14.9L8.2 18.3C9.4 19.8 11.1 21 13 21C16 21 18 18.5 18 15V10C18 9.2 17.3 8.5 16.5 8.5C15.7 8.5 15 9.2 15 10V6C15 5.2 14.3 4.5 13.5 4.5C12.7 4.5 12 5.2 12 6V4.5C12 3.7 11.3 3 10.5 3C9.7 3 9 3.7 9 4.5V6C9 5.2 8.3 4.5 7.5 4.5C6.7 4.5 6 5.2 6 6V12Z"
          fill={`url(#${grad})`}
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M9 6V11M12 6V11M15 10V11"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Two-tone amber-pink block eraser over soft baseline. */
export function EraserLuminous() {
  const uid = nextIconUid();
  const gradBody = `${uid}-er-body`;
  const gradSleeve = `${uid}-er-sleeve`;
  const gradLine = `${uid}-er-line`;

  return (
    <>
      <defs>
        <linearGradient id={gradBody} x1="3" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#F97316" />
        </linearGradient>
        <linearGradient
          id={gradSleeve}
          x1="3"
          y1="10"
          x2="14"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradLine}
          x1="12"
          y1="20"
          x2="20"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-eraser-line"
        d="M12 20H20"
        fill="none"
        stroke={`url(#${gradLine})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-eraser-body">
        <path
          d="M14.5 4.5C15.3 3.7 16.6 3.7 17.4 4.5L19.5 6.6C20.3 7.4 20.3 8.7 19.5 9.5L9.5 19.5C9.1 19.9 8.6 20 8 20H6.5C5.9 20 5.4 19.8 5 19.4L3.5 17.9C2.7 17.1 2.7 15.8 3.5 15L14.5 4.5Z"
          fill={`url(#${gradBody})`}
          stroke={`url(#${gradBody})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M9 10L14 15L9.5 19.5C9.1 19.9 8.6 20 8 20H6.5C5.9 20 5.4 19.8 5 19.4L3.5 17.9C2.7 17.1 2.7 15.8 3.5 15L9 10Z"
          fill={`url(#${gradSleeve})`}
          stroke={`url(#${gradSleeve})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M9 10L14 15"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Indigo-violet lasso selection loop with glowing amber knot. */
export function LassoLuminous() {
  const uid = nextIconUid();
  const gradLoop = `${uid}-las-loop`;
  const gradKnot = `${uid}-las-knot`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradLoop}
          x1="5"
          y1="4.5"
          x2="19.5"
          y2="15.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient
          id={gradKnot}
          x1="5.5"
          y1="14"
          x2="10.5"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#6366F1" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-lasso-loop"
        d="M5 10C5 6.8 8.2 4.5 12.2 4.5C16.2 4.5 19.5 6.8 19.5 10C19.5 13.2 16.2 15.5 12.2 15.5C8.2 15.5 5 13.2 5 10Z"
        fill="#6366F1"
        fill-opacity="0.16"
        stroke={`url(#${gradLoop})`}
        stroke-width="2"
      />
      <path
        class="st-ic-lasso-tail"
        d="M9 16.5C9 18.5 7.5 19.8 5.5 20"
        fill="none"
        stroke={`url(#${gradKnot})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle cx="9" cy="15.5" r="1.5" fill={`url(#${gradKnot})`} />
    </>
  );
}

/** Interlocking sky-cobalt and teal-emerald crop brackets. */
export function CropLuminous() {
  const uid = nextIconUid();
  const gradA = `${uid}-crop-a`;
  const gradB = `${uid}-crop-b`;

  return (
    <>
      <defs>
        <linearGradient id={gradA} x1="6" y1="3" x2="21" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient id={gradB} x1="3" y1="6" x2="18" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #2DD4BF)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-alt-end, #0284C7)" />
        </linearGradient>
      </defs>

      <path
        d="M6 3V16C6 17.1 6.9 18 8 18H21"
        fill="none"
        stroke={`url(#${gradA})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M3 6H16C17.1 6 18 6.9 18 8V21"
        fill="none"
        stroke={`url(#${gradB})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Azure-to-indigo dual-blade scissors with crisp translucent grip rings. */
export function ScissorsLuminous() {
  const uid = nextIconUid();
  const gradBlade = `${uid}-sci-blade`;
  const gradRing = `${uid}-sci-ring`;

  return (
    <>
      <defs>
        <linearGradient id={gradBlade} x1="8" y1="6" x2="20" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient id={gradRing} x1="3" y1="4" x2="9" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #6366F1)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <g class="st-ic-scissors-a">
        <circle
          cx="6"
          cy="7"
          r="3"
          fill={`url(#${gradRing})`}
          fill-opacity="0.2"
          stroke={`url(#${gradRing})`}
          stroke-width="2"
        />
        <path
          d="M8.2 9.1L20 18"
          fill="none"
          stroke={`url(#${gradBlade})`}
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
      <g class="st-ic-scissors-b">
        <circle
          cx="6"
          cy="17"
          r="3"
          fill={`url(#${gradRing})`}
          fill-opacity="0.2"
          stroke={`url(#${gradRing})`}
          stroke-width="2"
        />
        <path
          d="M8.2 14.9L20 6"
          fill="none"
          stroke={`url(#${gradBlade})`}
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Warm amber-and-coral seal stamp hovering above an ink baseline. */
export function StampLuminous() {
  const uid = nextIconUid();
  const gradHandle = `${uid}-stp-handle`;
  const gradBase = `${uid}-stp-base`;
  const gradLine = `${uid}-stp-line`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradHandle}
          x1="9"
          y1="3"
          x2="15"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#F97316" />
        </linearGradient>
        <linearGradient id={gradBase} x1="4" y1="12" x2="20" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
        <linearGradient id={gradLine} x1="4" y1="20" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-stamp-line"
        d="M4 20H20"
        fill="none"
        stroke={`url(#${gradLine})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-stamp-head">
        <path
          d="M9 12L10 8.5A3 3 0 1 1 14 8.5L15 12"
          fill={`url(#${gradHandle})`}
          stroke={`url(#${gradHandle})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <rect
          x="4"
          y="12"
          width="16"
          height="4"
          rx="2"
          fill={`url(#${gradBase})`}
          stroke={`url(#${gradBase})`}
          stroke-width="2"
        />
      </g>
    </>
  );
}
