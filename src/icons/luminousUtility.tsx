import { nextIconUid } from "./uid";

/** Crisp indigo-cobalt download dock U-tray with vibrant azure descending arrow. */
export function DownloadLuminous() {
  const uid = nextIconUid();
  const gradTray = `${uid}-dn-tray`;
  const gradArrow = `${uid}-dn-arrow`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradTray}
          x1="3.36"
          y1="14.64"
          x2="20.64"
          y2="20.64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #6366F1)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={gradArrow}
          x1="12"
          y1="3.36"
          x2="12"
          y2="14.88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <path
        d="M3 14.64V17.76C3 19.36 4.64 21 6.24 21H17.76C19.36 21 21 19.36 21 17.76V14.64"
        fill="none"
        stroke={`url(#${gradTray})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="st-ic-download-arrow">
        <path
          d="M12 3.36V14.88M7.68 10.56L12 14.88L16.32 10.56"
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

/** Crisp bare crossing violet-pink and cyan-cobalt shuffle arrows. */
export function ShuffleLuminous() {
  const uid = nextIconUid();
  const gradA = `${uid}-shuf-a`;
  const gradB = `${uid}-shuf-b`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradB}
          x1="3.84"
          y1="16.8"
          x2="20.16"
          y2="7.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#A855F7" />
          <stop offset="100%" stop-color="#EC4899" />
        </linearGradient>
        <linearGradient
          id={gradA}
          x1="3.84"
          y1="7.2"
          x2="20.16"
          y2="16.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#06B6D4" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-shuffle-b"
        d="M3.84 17H6.48C8.16 17 9.24 15.48 10.44 13.92M13.56 10.08C14.76 8.52 15.84 7 17.52 7H20.16M17.28 4.32L20.16 7L17.28 10.08"
        fill="none"
        stroke={`url(#${gradB})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-shuffle-a"
        d="M3.84 7H6.48C8.88 7 10.2 9.72 12 12C13.8 14.28 15.12 17 17.52 17H20.16M17.28 13.92L20.16 17L17.28 19.68"
        fill="none"
        stroke={`url(#${gradA})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Crisp teal-azure eye contour with bold gradient iris and solid white center pupil. */
export function EyeLuminous() {
  const uid = nextIconUid();
  const gradSclera = `${uid}-eye-sclera`;
  const gradIris = `${uid}-eye-iris`;

  const eyeD =
    "M2.64 12C4.8 7.44 8.16 5.28 12 5.28C15.84 5.28 19.2 7.44 21.36 12C19.2 16.56 15.84 18.72 12 18.72C8.16 18.72 4.8 16.56 2.64 12Z";

  return (
    <g class="st-ic-eye-group">
      <defs>
        <linearGradient
          id={gradSclera}
          x1="2.64"
          y1="5.28"
          x2="21.36"
          y2="18.72"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradIris}
          x1="7.64"
          y1="7.64"
          x2="16.36"
          y2="16.36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#0EA5E9" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
      </defs>

      <path
        d={eyeD}
        fill={`url(#${gradSclera})`}
        fill-opacity="0.1"
        stroke={`url(#${gradSclera})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <circle cx="12" cy="12" r="4.36" fill={`url(#${gradIris})`} />
      <circle cx="12" cy="12" r="1.26" fill="#FFFFFF" />
    </g>
  );
}

/** Crisp teal-azure hidden eye contour with soft iris ring and bold indigo diagonal slash. */
export function EyeOffLuminous() {
  const uid = nextIconUid();
  const gradSclera = `${uid}-eyeoff-sclera`;
  const gradSlash = `${uid}-eyeoff-slash`;

  const eyeD =
    "M2.64 12C4.8 7.44 8.16 5.28 12 5.28C15.84 5.28 19.2 7.44 21.36 12C19.2 16.56 15.84 18.72 12 18.72C8.16 18.72 4.8 16.56 2.64 12Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradSclera}
          x1="2.64"
          y1="5.28"
          x2="21.36"
          y2="18.72"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient id={gradSlash} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0EA5E9" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
      </defs>

      <g class="st-ic-eye-group">
        <path
          d={eyeD}
          fill={`url(#${gradSclera})`}
          fill-opacity="0.1"
          stroke={`url(#${gradSclera})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <circle
          cx="12"
          cy="12"
          r="3.12"
          fill="#0EA5E9"
          fill-opacity="0.14"
          stroke="#0EA5E9"
          stroke-opacity="0.55"
          stroke-width="2"
        />
      </g>
      <path
        class="st-ic-eye-slash"
        pathLength="1"
        d="M4 4L20 20"
        fill="none"
        stroke={`url(#${gradSlash})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Crisp indigo-shackled amber-orange padlock with pure white keyhole. */
export function LockLuminous() {
  const uid = nextIconUid();
  const gradBody = `${uid}-lock-body`;
  const gradShackle = `${uid}-lock-shackle`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradShackle}
          x1="7.92"
          y1="3.12"
          x2="16.08"
          y2="10.08"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
        <linearGradient id={gradBody} x1="3" y1="9" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-lock-shackle"
        d="M8 10.08V7.2C8 4.94 9.74 3.12 12 3.12C14.26 3.12 16 4.94 16 7.2V10.08"
        fill="none"
        stroke={`url(#${gradShackle})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <rect x="3" y="9" width="18" height="13" rx="4.12" fill={`url(#${gradBody})`} />
      <circle cx="12" cy="14.64" r="1.44" fill="#FFFFFF" />
      <path
        d="M12 15.84V17.76"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Crisp three-rail control sliders with cobalt, teal, and indigo solid circular knobs. */
export function SlidersLuminous() {
  const uid = nextIconUid();
  const gradTrack = `${uid}-sl-track`;
  const gradK1 = `${uid}-sl-k1`;
  const gradK2 = `${uid}-sl-k2`;
  const gradK3 = `${uid}-sl-k3`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradTrack}
          x1="3.6"
          y1="12"
          x2="20.4"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-mid, #60A5FA)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #6366F1)" />
        </linearGradient>
        <linearGradient
          id={gradK1}
          x1="4.94"
          y1="2.78"
          x2="11.38"
          y2="9.22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={gradK2}
          x1="12.62"
          y1="8.78"
          x2="19.06"
          y2="15.22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #14B8A6)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-alt-end, #0284C7)" />
        </linearGradient>
        <linearGradient
          id={gradK3}
          x1="7.1"
          y1="14.78"
          x2="13.54"
          y2="21.22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-mid, #818CF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4338CA)" />
        </linearGradient>
      </defs>

      <path
        d="M3.6 6H20.4M3.6 12H20.4M3.6 18H20.4"
        fill="none"
        stroke={`url(#${gradTrack})`}
        stroke-opacity="0.55"
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle class="st-ic-slider-1" cx="8.16" cy="6" r="3.22" fill={`url(#${gradK1})`} />
      <circle class="st-ic-slider-2" cx="15.84" cy="12" r="3.22" fill={`url(#${gradK2})`} />
      <circle class="st-ic-slider-3" cx="10.32" cy="18" r="3.22" fill={`url(#${gradK3})`} />
    </>
  );
}

/** Crisp stacked teal, azure, and indigo glass planes representing optical material layers. */
export function LayersLuminous() {
  const uid = nextIconUid();
  const gradTop = `${uid}-ly-top`;
  const gradMid = `${uid}-ly-mid`;
  const gradBot = `${uid}-ly-bot`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradTop}
          x1="3.36"
          y1="3.36"
          x2="20.64"
          y2="11.52"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient
          id={gradMid}
          x1="3.36"
          y1="12.24"
          x2="20.64"
          y2="16.32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradBot}
          x1="3.36"
          y1="16.32"
          x2="20.64"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-layers-bot"
        d="M3.36 16.32L12 20.4L20.64 16.32"
        fill="none"
        stroke={`url(#${gradBot})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-layers-mid"
        d="M3.36 12.24L12 16.32L20.64 12.24"
        fill="none"
        stroke={`url(#${gradMid})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-layers-top"
        d="M12 3.36L20.64 7.44L12 11.52L3.36 7.44Z"
        fill={`url(#${gradTop})`}
        stroke={`url(#${gradTop})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Indigo-cobalt security shield with crisp white verification checkmark. */
export function ShieldLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-shield`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="5" y1="3" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
      </defs>

      <path
        d="M12 3L19 6V12C19 16.5 16 19.6 12 21C8 19.6 5 16.5 5 12V6L12 3Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-shield-check"
        pathLength="1"
        d="M9 12L11 14L15 10"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Teal-cobalt stacked database cylinder with luminous cyan top disk. */
export function DatabaseLuminous() {
  const uid = nextIconUid();
  const gradBody = `${uid}-db-body`;
  const gradTop = `${uid}-db-top`;

  return (
    <>
      <defs>
        <linearGradient id={gradBody} x1="5" y1="6" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient id={gradTop} x1="5" y1="3" x2="19" y2="9" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#5EEAD4" />
          <stop offset="100%" stop-color="#0EA5E9" />
        </linearGradient>
      </defs>

      <path
        d="M5 6V18A7 3 0 0 0 19 18V6Z"
        fill={`url(#${gradBody})`}
        stroke={`url(#${gradBody})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M5 12A7 3 0 0 0 19 12"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        class="st-ic-db-top"
        d="M5 6A7 3 0 1 0 19 6A7 3 0 1 0 5 6Z"
        fill={`url(#${gradTop})`}
        stroke={`url(#${gradTop})`}
        stroke-width="2"
      />
    </>
  );
}

/** Golden-amber sun core surrounded by warm solar rays. */
export function SunLuminous() {
  const uid = nextIconUid();
  const gradCore = `${uid}-sun-core`;
  const gradRays = `${uid}-sun-rays`;

  return (
    <>
      <defs>
        <linearGradient id={gradCore} x1="8" y1="8" x2="16" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
        <linearGradient id={gradRays} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#F97316" />
        </linearGradient>
      </defs>

      <circle
        class="st-ic-sun-core"
        cx="12"
        cy="12"
        r="4"
        fill={`url(#${gradCore})`}
        stroke={`url(#${gradCore})`}
        stroke-width="2"
      />
      <g class="st-ic-sun-rays">
        <path
          d="M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7 7M18.4 5.6L17 7M5.6 18.4L7 17M18.4 18.4L17 17"
          fill="none"
          stroke={`url(#${gradRays})`}
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Indigo-violet crescent moon for dark appearance state. */
export function MoonLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-moon`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-moon-body"
        d="M20 14A8.2 8.2 0 1 1 10 4A7.2 7.2 0 0 0 20 14Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Azure calculator shell with frosted display and amber equals bar. */
export function CalculatorLuminous() {
  const uid = nextIconUid();
  const gradBody = `${uid}-calc-body`;
  const gradDisplay = `${uid}-calc-disp`;
  const gradEquals = `${uid}-calc-eq`;

  return (
    <>
      <defs>
        <linearGradient id={gradBody} x1="5" y1="3" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={gradDisplay}
          x1="8"
          y1="6"
          x2="16"
          y2="9"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="100%" stop-color="var(--st-icon-accent-soft, #DBEAFE)" />
        </linearGradient>
        <linearGradient
          id={gradEquals}
          x1="11"
          y1="15"
          x2="16"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#F97316" />
        </linearGradient>
      </defs>
      <rect
        x="5"
        y="3"
        width="14"
        height="18"
        rx="3"
        fill={`url(#${gradBody})`}
        stroke={`url(#${gradBody})`}
        stroke-width="2"
      />
      <rect x="8" y="6" width="8" height="3" rx="1" fill={`url(#${gradDisplay})`} />
      <rect x="8" y="11" width="2" height="2" rx="0.6" fill="#FFFFFF" />
      <rect x="11" y="11" width="2" height="2" rx="0.6" fill="#FFFFFF" />
      <rect x="14" y="11" width="2" height="2" rx="0.6" fill="#FFFFFF" />
      <rect x="8" y="15" width="2" height="2" rx="0.6" fill="#FFFFFF" />
      <rect x="11" y="15" width="5" height="2" rx="0.8" fill={`url(#${gradEquals})`} />
    </>
  );
}

/** Azure map pin marker with white center dot. */
export function MapPinLuminous() {
  const uid = nextIconUid();
  const gradPin = `${uid}-pin`;

  return (
    <>
      <defs>
        <linearGradient id={gradPin} x1="5" y1="3" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <path
        d="M12 21C12 21 19 15.2 19 10A7 7 0 1 0 5 10C5 15.2 12 21 12 21Z"
        fill={`url(#${gradPin})`}
        stroke={`url(#${gradPin})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <circle cx="12" cy="10" r="2.2" fill="#FFFFFF" />
    </>
  );
}

/** Azure palette silhouette with vivid pigment dots. */
export function PaletteLuminous() {
  const uid = nextIconUid();
  const gradBody = `${uid}-pal-body`;

  return (
    <>
      <defs>
        <linearGradient id={gradBody} x1="3" y1="3" x2="21" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <path
        d="M12 3C7 3 3 6.8 3 11.5C3 16.2 6.8 20 11.5 20C13 20 14 19.2 14 18C14 17.4 13.8 17 13.4 16.6C13 16.2 12.8 15.8 12.8 15.3C12.8 14 13.5 13 14.5 13H17C19.2 13 21 11.7 21 9.5C21 5.9 17 3 12 3Z"
        fill={`url(#${gradBody})`}
        stroke={`url(#${gradBody})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <circle cx="8" cy="11.5" r="1.4" fill="#FBBF24" />
      <circle cx="9.6" cy="7.7" r="1.4" fill="#FB7185" />
      <circle cx="13.8" cy="7.3" r="1.4" fill="#34D399" />
      <circle cx="16.7" cy="10.2" r="1.3" fill="#FFFFFF" />
    </>
  );
}

/** Split circle contrast badge filled on the right arc. */
export function ContrastLuminous() {
  const uid = nextIconUid();
  const gradFill = `${uid}-ct-fill`;

  return (
    <>
      <defs>
        <linearGradient id={gradFill} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="var(--st-icon-accent-soft, #DBEAFE)"
        stroke={`url(#${gradFill})`}
        stroke-width="2"
      />
      <path d="M12 3A9 9 0 0 1 12 21Z" fill={`url(#${gradFill})`} />
    </>
  );
}
