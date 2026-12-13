import { nextIconUid } from "./uid";

/** Cobalt-azure hand overlapping translucent cyan-indigo wrist cuff with sky-periwinkle seam bloom. */
export function ThumbsUpLuminous() {
  const uid = nextIconUid();
  const clipHand = `${uid}-thumb-clip`;
  const gradCuff = `${uid}-thumb-cuff`;
  const gradHand = `${uid}-thumb-hand`;
  const gradSeam = `${uid}-thumb-seam`;

  const handD =
    "M6.2 9.8L9.0 4.0C9.45 3.15 10.75 3.25 11.0 4.18L11.45 6.4C11.55 6.9 11.48 7.42 11.25 7.88L10.9 8.6H15.0C16.22 8.6 17.1 9.75 16.8 10.93L15.72 15.15C15.46 16.12 14.58 16.8 13.58 16.8H7.4C6.74 16.8 6.2 16.26 6.2 15.6V9.8Z";

  return (
    <>
      <defs>
        <clipPath id={clipHand}>
          <path d={handD} />
        </clipPath>
        <linearGradient
          id={gradCuff}
          x1="2.8"
          y1="9.2"
          x2="6.2"
          y2="16.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#6366F1" />
        </linearGradient>
        <linearGradient
          id={gradHand}
          x1="7"
          y1="3.5"
          x2="16.8"
          y2="16.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="55%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <radialGradient id={gradSeam} cx="6.8" cy="12.5" r="4.6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.86" />
          <stop offset="55%" stop-color="#C4B5FD" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#C4B5FD" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect
        x="2.8"
        y="9.2"
        width="3.4"
        height="7.6"
        rx="1.2"
        fill={`url(#${gradCuff})`}
        fill-opacity="0.92"
      />
      <g class="st-ic-thumb-hand">
        <path d={handD} fill={`url(#${gradHand})`} />
        <g clip-path={`url(#${clipHand})`}>
          <circle cx="6.8" cy="12.5" r="4.6" fill={`url(#${gradSeam})`} />
        </g>
      </g>
    </>
  );
}

/** Docs-inspired azure note card with overlapping cyan-indigo sheen and frosted text bars. */
export function NoteLuminous() {
  const uid = nextIconUid();
  const clipPage = `${uid}-note-clip`;
  const gradBase = `${uid}-note-base`;
  const gradSheen = `${uid}-note-sheen`;
  const gradBloom = `${uid}-note-bloom`;

  return (
    <>
      <defs>
        <clipPath id={clipPage}>
          <rect x="4" y="3" width="12" height="14" rx="2.4" />
        </clipPath>
        <linearGradient id={gradBase} x1="4" y1="3" x2="16" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="52%" stop-color="#2563EB" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <linearGradient id={gradSheen} x1="5" y1="3" x2="15" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#818CF8" stop-opacity="0.58" />
        </linearGradient>
        <radialGradient id={gradBloom} cx="13.5" cy="5.2" r="7.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.82" />
          <stop offset="55%" stop-color="#A5B4FC" stop-opacity="0.32" />
          <stop offset="100%" stop-color="#A5B4FC" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect x="4" y="3" width="12" height="14" rx="2.4" fill={`url(#${gradBase})`} />
      <g clip-path={`url(#${clipPage})`}>
        <path
          d="M9.5 1.5C13.8 2.2 17.2 5.4 17.5 10.6C13.5 11.4 9.2 9.8 6.8 5.8C5.9 4.3 6.6 2.1 9.5 1.5Z"
          fill={`url(#${gradSheen})`}
        />
        <circle cx="13.5" cy="5.2" r="7.5" fill={`url(#${gradBloom})`} />
      </g>
      <path
        class="st-ic-note-l1"
        d="M6.8 7.4H13.2"
        stroke="#FFFFFF"
        stroke-opacity="0.94"
        stroke-width="1.6"
        stroke-linecap="round"
      />
      <path
        class="st-ic-note-l2"
        d="M6.8 10.4H13.2"
        stroke="#E0F2FE"
        stroke-opacity="0.86"
        stroke-width="1.6"
        stroke-linecap="round"
      />
      <path
        class="st-ic-note-l3"
        d="M6.8 13.4H10.4"
        stroke="#BAE6FD"
        stroke-opacity="0.82"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </>
  );
}

/** Frosted sky-indigo drafting board with glowing cobalt-violet curve and warm amber-coral stylus. */
export function ScratchpadLuminous() {
  const uid = nextIconUid();
  const clipBoard = `${uid}-scr-clip`;
  const gradBoard = `${uid}-scr-board`;
  const gradRim = `${uid}-scr-rim`;
  const gradCurve = `${uid}-scr-curve`;
  const gradPen = `${uid}-scr-pen`;
  const gradNib = `${uid}-scr-nib`;

  return (
    <g transform="translate(0 0.5)">
      <defs>
        <clipPath id={clipBoard}>
          <rect x="2.4" y="4.8" width="14.0" height="11.6" rx="2.4" />
        </clipPath>
        <linearGradient
          id={gradBoard}
          x1="2.4"
          y1="4.8"
          x2="16.4"
          y2="16.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.62" />
          <stop offset="55%" stop-color="#93C5FD" stop-opacity="0.48" />
          <stop offset="100%" stop-color="#A5B4FC" stop-opacity="0.54" />
        </linearGradient>
        <linearGradient
          id={gradRim}
          x1="2.4"
          y1="4.8"
          x2="16.4"
          y2="16.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#6366F1" />
        </linearGradient>
        <linearGradient
          id={gradCurve}
          x1="5.2"
          y1="11"
          x2="11.8"
          y2="13.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#2563EB" />
          <stop offset="100%" stop-color="#7C3AED" />
        </linearGradient>
        <linearGradient
          id={gradPen}
          x1="17.4"
          y1="2.8"
          x2="10.5"
          y2="9.9"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FF8A00" />
          <stop offset="100%" stop-color="#FF4D6D" />
        </linearGradient>
        <radialGradient id={gradNib} cx="11.2" cy="9.2" r="4.2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FBCFE8" stop-opacity="0.88" />
          <stop offset="60%" stop-color="#C4B5FD" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#C4B5FD" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect x="2.4" y="4.8" width="14.0" height="11.6" rx="2.4" fill={`url(#${gradBoard})`} />
      <g clip-path={`url(#${clipBoard})`}>
        <circle cx="11.2" cy="9.2" r="4.2" fill={`url(#${gradNib})`} />
      </g>
      <path
        d="M11.6 4.8H4.8C3.47 4.8 2.4 5.87 2.4 7.2V14.0C2.4 15.33 3.47 16.4 4.8 16.4H14.0C15.33 16.4 16.4 15.33 16.4 14.0V9.6"
        fill="none"
        stroke={`url(#${gradRim})`}
        stroke-width="1.55"
        stroke-linecap="round"
      />
      <path
        class="st-ic-lum-scratch-curve"
        pathLength="1"
        d="M5.2 12.6C6.4 10.8 7.8 10.8 8.8 12.6C9.6 13.8 10.8 13.8 11.8 12.6"
        fill="none"
        stroke={`url(#${gradCurve})`}
        stroke-width="1.75"
        stroke-linecap="round"
      />
      <path
        class="st-ic-scratch-pen"
        d="M15.4 3.0C15.9 2.5 16.7 2.5 17.2 3.0C17.7 3.5 17.7 4.3 17.2 4.8L12.6 9.4L10.5 9.9L11.0 7.8L15.4 3.0Z"
        fill={`url(#${gradPen})`}
      />
    </g>
  );
}

/** Keep-inspired gold bulb overlapping amber-coral base with warm rose-pink third-color bloom. */
export function LightbulbLuminous() {
  const uid = nextIconUid();
  const clipGlass = `${uid}-bulb-clip`;
  const gradGlass = `${uid}-bulb-glass`;
  const gradBase = `${uid}-bulb-base`;
  const gradBloom = `${uid}-bulb-bloom`;
  const gradSpec = `${uid}-bulb-spec`;

  const glassD =
    "M10 2.8C6.9 2.8 4.4 5.25 4.4 8.3C4.4 10.25 5.42 11.96 6.95 12.95C7.35 13.22 7.6 13.66 7.6 14.14V14.4H12.4V14.14C12.4 13.66 12.65 13.22 13.05 12.95C14.58 11.96 15.6 10.25 15.6 8.3C15.6 5.25 13.1 2.8 10 2.8Z";

  return (
    <>
      <defs>
        <clipPath id={clipGlass}>
          <path d={glassD} />
        </clipPath>
        <linearGradient
          id={gradGlass}
          x1="6"
          y1="3"
          x2="14"
          y2="14.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FFE85C" />
          <stop offset="52%" stop-color="#FFB800" />
          <stop offset="100%" stop-color="#FF9500" />
        </linearGradient>
        <linearGradient
          id={gradBase}
          x1="10"
          y1="12.5"
          x2="10"
          y2="17.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FF8A00" />
          <stop offset="100%" stop-color="#FF4D6D" />
        </linearGradient>
        <radialGradient id={gradBloom} cx="10" cy="13.5" r="5.6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFF0F5" stop-opacity="0.96" />
          <stop offset="44%" stop-color="#FF7EB3" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#FF7EB3" stop-opacity="0" />
        </radialGradient>
        <radialGradient id={gradSpec} cx="7.4" cy="6.1" r="3.4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect x="7.8" y="15.7" width="4.4" height="1.7" rx="0.85" fill={`url(#${gradBase})`} />
      <g class="st-ic-bulb-glass">
        <path d={glassD} fill={`url(#${gradGlass})`} />
        <g clip-path={`url(#${clipGlass})`}>
          <ellipse cx="10" cy="14.5" rx="3.4" ry="2.6" fill={`url(#${gradBase})`} opacity="0.55" />
          <circle cx="10" cy="13.5" r="5.6" fill={`url(#${gradBloom})`} />
          <circle cx="7.4" cy="6.1" r="3.4" fill={`url(#${gradSpec})`} />
          <rect
            x="8.2"
            y="12.65"
            width="3.6"
            height="1.45"
            rx="0.725"
            fill="#FFF7FA"
            opacity="0.92"
          />
        </g>
      </g>
    </>
  );
}

/** Translucent sky-violet OCR card with sapphire-cyan corner brackets and luminous scan sweep. */
export function SnapScanLuminous() {
  const uid = nextIconUid();
  const clipInner = `${uid}-scan-clip`;
  const gradInner = `${uid}-scan-inner`;
  const gradFrame = `${uid}-scan-frame`;
  const gradLine = `${uid}-scan-line`;
  const gradSweep = `${uid}-scan-sweep`;

  return (
    <>
      <defs>
        <clipPath id={clipInner}>
          <rect x="5.8" y="6.2" width="8.4" height="7.6" rx="1.8" />
        </clipPath>
        <linearGradient
          id={gradInner}
          x1="5.8"
          y1="6.2"
          x2="14.2"
          y2="13.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.52" />
          <stop offset="100%" stop-color="#818CF8" stop-opacity="0.62" />
        </linearGradient>
        <linearGradient id={gradFrame} x1="3" y1="3" x2="17" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0EA5E9" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradLine}
          x1="4.6"
          y1="10"
          x2="15.4"
          y2="10"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#22D3EE" />
          <stop offset="50%" stop-color="#0284C7" />
          <stop offset="100%" stop-color="#6366F1" />
        </linearGradient>
        <radialGradient id={gradSweep} cx="10" cy="10" r="4.6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.88" />
          <stop offset="55%" stop-color="#67E8F9" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#67E8F9" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect x="5.8" y="6.2" width="8.4" height="7.6" rx="1.8" fill={`url(#${gradInner})`} />
      <g clip-path={`url(#${clipInner})`}>
        <circle cx="10" cy="10" r="4.6" fill={`url(#${gradSweep})`} />
      </g>
      <path
        class="st-ic-lum-scan-frame"
        d="M3.0 6.8V5.2C3.0 3.98 3.98 3.0 5.2 3.0H6.8M13.2 3.0H14.8C16.02 3.0 17.0 3.98 17.0 5.2V6.8M17.0 13.2V14.8C17.0 16.02 16.02 17.0 14.8 17.0H13.2M6.8 17.0H5.2C3.98 17.0 3.0 16.02 3.0 14.8V13.2"
        fill="none"
        stroke={`url(#${gradFrame})`}
        stroke-width="1.85"
        stroke-linecap="round"
      />
      <path
        class="st-ic-lum-scan-line"
        d="M4.6 10.0H15.4"
        fill="none"
        stroke={`url(#${gradLine})`}
        stroke-width="1.8"
        stroke-linecap="round"
      />
    </>
  );
}

/** Coral-magenta voice capsule overlapping warm amber-rose stand with pink base bloom. */
export function MicLuminous() {
  const uid = nextIconUid();
  const clipHead = `${uid}-mic-clip`;
  const gradHead = `${uid}-mic-head`;
  const gradStand = `${uid}-mic-stand`;
  const gradBloom = `${uid}-mic-bloom`;

  return (
    <>
      <defs>
        <clipPath id={clipHead}>
          <rect x="7.4" y="2.8" width="5.2" height="8.6" rx="2.6" />
        </clipPath>
        <linearGradient
          id={gradHead}
          x1="7.4"
          y1="2.8"
          x2="12.6"
          y2="11.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="55%" stop-color="#FF3B30" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient
          id={gradStand}
          x1="5.2"
          y1="9.6"
          x2="14.8"
          y2="17.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FF8A00" />
          <stop offset="100%" stop-color="#EC4899" />
        </linearGradient>
        <radialGradient id={gradBloom} cx="10" cy="10.2" r="3.4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFE4E6" stop-opacity="0.92" />
          <stop offset="55%" stop-color="#FDA4AF" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#FDA4AF" stop-opacity="0" />
        </radialGradient>
      </defs>

      <path
        d="M5.2 9.6C5.2 12.25 7.35 14.4 10 14.4C12.65 14.4 14.8 12.25 14.8 9.6M10 14.4V17.2M7.6 17.2H12.4"
        fill="none"
        stroke={`url(#${gradStand})`}
        stroke-width="1.8"
        stroke-linecap="round"
      />
      <g class="st-ic-mic-head">
        <rect x="7.4" y="2.8" width="5.2" height="8.6" rx="2.6" fill={`url(#${gradHead})`} />
        <g clip-path={`url(#${clipHead})`}>
          <circle cx="10" cy="10.2" r="3.4" fill={`url(#${gradBloom})`} />
        </g>
      </g>
    </>
  );
}
