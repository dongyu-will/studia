import { nextIconUid } from "./uid";

/** Crisp azure hand overlapping deep indigo wrist cuff. */
export function ThumbsUpLuminous() {
  const uid = nextIconUid();
  const gradCuff = `${uid}-thumb-cuff`;
  const gradHand = `${uid}-thumb-hand`;

  const handD =
    "M7 11.76L10.8 4.8C11.34 3.78 12.9 3.9 13.2 5.02L13.74 7.68C13.86 8.28 13.78 8.9 13.5 9.46L13.08 10H18C19.46 10 20.52 11.7 20.16 13.12L18.86 18.18C18.55 19.34 17.5 20 16.3 20H8.88C8.09 20 7 19.51 7 18.72V11.76Z";

  return (
    <>
      <defs>
        <linearGradient id={gradCuff} x1="2" y1="10" x2="8" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-alt-end, #4F46E5)" />
        </linearGradient>
        <linearGradient
          id={gradHand}
          x1="7.5"
          y1="3.2"
          x2="21.16"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #3B82F6)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #1D4ED8)" />
        </linearGradient>
      </defs>

      <rect x="2" y="10" width="6" height="11" rx="2.2" fill={`url(#${gradCuff})`} />
      <g class="st-ic-thumb-hand">
        <path
          d={handD}
          fill={`url(#${gradHand})`}
          stroke={`url(#${gradHand})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Crisp cobalt note card with opaque white ruled text lines. */
export function NoteLuminous() {
  const uid = nextIconUid();
  const gradBase = `${uid}-note-base`;

  return (
    <>
      <defs>
        <linearGradient id={gradBase} x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #3B82F6)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #1D4ED8)" />
        </linearGradient>
      </defs>

      <rect x="4" y="2" width="16" height="20" rx="3.88" fill={`url(#${gradBase})`} />
      <path
        class="st-ic-note-l1"
        d="M8 8H16"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        class="st-ic-note-l2"
        d="M8 12H16"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        class="st-ic-note-l3"
        d="M8 16H12.5"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Crisp sky-indigo drafting board rim with bold cobalt curve and orange-coral stylus. */
export function ScratchpadLuminous() {
  const uid = nextIconUid();
  const gradRim = `${uid}-scr-rim`;
  const gradCurve = `${uid}-scr-curve`;
  const gradPen = `${uid}-scr-pen`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradRim}
          x1="2.88"
          y1="5.76"
          x2="20.64"
          y2="19.68"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-mid, #0EA5E9)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
        <linearGradient
          id={gradCurve}
          x1="6.24"
          y1="13.2"
          x2="14.16"
          y2="16.56"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #2563EB)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4338CA)" />
        </linearGradient>
        <linearGradient
          id={gradPen}
          x1="20.88"
          y1="3.36"
          x2="12.6"
          y2="11.88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
      </defs>

      <rect
        x="3"
        y="6"
        width="18"
        height="14"
        rx="2.88"
        fill="var(--st-icon-accent-start, #38BDF8)"
        fill-opacity="0.12"
      />
      <path
        d="M14 6H5.76C4.16 6 3 7.04 3 8.64V16.8C3 18.4 4.16 20 5.76 20H17.8C19.4 20 21 18.4 21 16.8V11.52"
        fill="none"
        stroke={`url(#${gradRim})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        class="st-ic-lum-scratch-curve"
        pathLength="1"
        d="M6.24 15.12C7.68 12.96 9.36 12.96 10.56 15.12C11.52 16.56 12.96 16.56 14.16 15.12"
        fill="none"
        stroke={`url(#${gradCurve})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        class="st-ic-scratch-pen"
        d="M18.48 3.6C19.08 3 20.04 3 20.64 3.6C21.24 4.2 21.24 5.16 20.64 5.76L15.12 11.28L12.6 11.88L13.2 9.36L18.48 3.6Z"
        fill={`url(#${gradPen})`}
        stroke={`url(#${gradPen})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Crisp amber-gold bulb overlapping warm orange-coral screw base with white filament bar. */
export function LightbulbLuminous() {
  const uid = nextIconUid();
  const gradGlass = `${uid}-bulb-glass`;
  const gradBase = `${uid}-bulb-base`;

  const glassD =
    "M12 3.36C8.28 3.36 5.28 6.3 5.28 9.96C5.28 12.3 6.5 14.35 8.34 15.54C8.82 15.86 9 16.39 9 16.97V17H15V16.97C15 16.39 15.18 15.86 15.66 15.54C17.5 14.35 18.72 12.3 18.72 9.96C18.72 6.3 15.72 3.36 12 3.36Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradGlass}
          x1="5.28"
          y1="2.36"
          x2="18.72"
          y2="18"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#F59E0B" />
        </linearGradient>
        <linearGradient
          id={gradBase}
          x1="8.5"
          y1="19.2"
          x2="15.5"
          y2="21.88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#EA580C" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <rect x="8.5" y="19.2" width="7" height="2.68" rx="1.34" fill={`url(#${gradBase})`} />
      <g class="st-ic-bulb-glass">
        <path
          d={glassD}
          fill={`url(#${gradGlass})`}
          stroke={`url(#${gradGlass})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <rect x="9.84" y="15" width="4.32" height="1.8" rx="0.9" fill="#FFFFFF" />
      </g>
    </>
  );
}

/** Crisp sky-cobalt OCR corner viewfinder with subtle inner crop card and sharp scan line. */
export function SnapScanLuminous() {
  const uid = nextIconUid();
  const gradFrame = `${uid}-scan-frame`;
  const gradLine = `${uid}-scan-line`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradFrame}
          x1="3.6"
          y1="3.6"
          x2="20.4"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #0EA5E9)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={gradLine}
          x1="5.52"
          y1="12"
          x2="18.48"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-mid, #06B6D4)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
      </defs>

      <rect
        x="7"
        y="7"
        width="10"
        height="10"
        rx="2.16"
        fill="var(--st-icon-accent-start, #38BDF8)"
        fill-opacity="0.16"
      />
      <path
        class="st-ic-lum-scan-frame"
        d="M4 8.16V6.24C4 4.78 4.78 4 6.24 4H8.16M15.84 4H17.76C19.22 4 20 4.78 20 6.24V8.16M20 15.84V17.76C20 19.22 19.22 20 17.76 20H15.84M8.16 20H6.24C4.78 20 4 19.22 4 17.76V15.84"
        fill="none"
        stroke={`url(#${gradFrame})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        class="st-ic-lum-scan-line"
        d="M5.52 12H18.48"
        fill="none"
        stroke={`url(#${gradLine})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Crisp crimson voice capsule over warm coral-orange stand. */
export function MicLuminous() {
  const uid = nextIconUid();
  const gradHead = `${uid}-mic-head`;
  const gradStand = `${uid}-mic-stand`;

  return (
    <>
      <defs>
        <linearGradient id={gradHead} x1="8" y1="2" x2="16" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F43F5E" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient
          id={gradStand}
          x1="6.24"
          y1="11.52"
          x2="17.76"
          y2="20.64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#EA580C" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <path
        d="M6.24 11.52C6.24 14.7 8.82 17.28 12 17.28C15.18 17.28 17.76 14.7 17.76 11.52M12 17.28V21M9.12 21H14.88"
        fill="none"
        stroke={`url(#${gradStand})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-mic-head">
        <rect x="8" y="2" width="8" height="12" rx="4" fill={`url(#${gradHead})`} />
      </g>
    </>
  );
}
