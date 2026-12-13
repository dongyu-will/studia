import { nextIconUid } from "./uid";

/** Three-tier translucent vault cards with clipped periwinkle top-edge bloom. */
export function BankLuminous() {
  const uid = nextIconUid();
  const clipFront = `${uid}-bank-clip`;
  const gradTop = `${uid}-bank-top`;
  const gradMid = `${uid}-bank-mid`;
  const gradFront = `${uid}-bank-front`;
  const gradOverlap = `${uid}-bank-overlap`;

  return (
    <>
      <defs>
        <clipPath id={clipFront}>
          <rect x="2.8" y="8.0" width="14.4" height="9.0" rx="2.4" />
        </clipPath>
        <linearGradient id={gradTop} x1="6" y1="3" x2="14" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#0EA5E9" />
        </linearGradient>
        <linearGradient
          id={gradMid}
          x1="4.2"
          y1="5.3"
          x2="15.8"
          y2="8.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient id={gradFront} x1="3" y1="8" x2="17" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <radialGradient id={gradOverlap} cx="10" cy="7.6" r="6.8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#C4B5FD" stop-opacity="0.88" />
          <stop offset="55%" stop-color="#60A5FA" stop-opacity="0.42" />
          <stop offset="100%" stop-color="#60A5FA" stop-opacity="0" />
        </radialGradient>
      </defs>

      <path
        class="st-ic-lum-bank-top"
        d="M5.8 5.6V4.5C5.8 3.67 6.47 3.0 7.3 3.0H12.7C13.53 3.0 14.2 3.67 14.2 4.5V5.6Z"
        fill={`url(#${gradTop})`}
      />
      <path
        class="st-ic-lum-bank-mid"
        d="M4.2 8.4V6.8C4.2 5.97 4.87 5.3 5.7 5.3H14.3C15.13 5.3 15.8 5.97 15.8 6.8V8.4Z"
        fill={`url(#${gradMid})`}
        fill-opacity="0.92"
      />
      <rect x="2.8" y="8.0" width="14.4" height="9.0" rx="2.4" fill={`url(#${gradFront})`} />
      <g clip-path={`url(#${clipFront})`}>
        <ellipse cx="10" cy="8.2" rx="6.6" ry="3.2" fill={`url(#${gradOverlap})`} />
      </g>
      <rect x="7.6" y="11.7" width="4.8" height="1.6" rx="0.8" fill="#F0F9FF" fill-opacity="0.94" />
    </>
  );
}

/** Dual-arc spaced-repetition loop with frosted halo and emerald-cyan memory card. */
export function ReviewLuminous() {
  const uid = nextIconUid();
  const gradHalo = `${uid}-rev-halo`;
  const gradTop = `${uid}-rev-top`;
  const gradLow = `${uid}-rev-low`;
  const gradCard = `${uid}-rev-card`;

  return (
    <>
      <defs>
        <radialGradient id={gradHalo} cx="10" cy="10" r="6.8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.22" />
          <stop offset="70%" stop-color="#6366F1" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#6366F1" stop-opacity="0.06" />
        </radialGradient>
        <linearGradient
          id={gradTop}
          x1="4"
          y1="3.5"
          x2="16"
          y2="8.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#22D3EE" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradLow}
          x1="4"
          y1="11.5"
          x2="16"
          y2="16.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient
          id={gradCard}
          x1="7.5"
          y1="7.9"
          x2="12.5"
          y2="12.1"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#34D399" />
          <stop offset="100%" stop-color="#0EA5E9" />
        </linearGradient>
      </defs>

      <circle cx="10" cy="10" r="6.8" fill={`url(#${gradHalo})`} />
      <g class="st-ic-review-cycle">
        <path
          d="M4.2 8.2A6.5 6.5 0 0 1 15.8 7.5M13.5 7.7H16.1V5.1"
          fill="none"
          stroke={`url(#${gradTop})`}
          stroke-width="1.85"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M15.8 11.8A6.5 6.5 0 0 1 4.2 12.5M6.5 12.3H3.9V14.9"
          fill="none"
          stroke={`url(#${gradLow})`}
          stroke-opacity="0.86"
          stroke-width="1.85"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <rect x="7.5" y="7.9" width="5.0" height="4.2" rx="1.25" fill={`url(#${gradCard})`} />
      <rect
        x="8.35"
        y="8.6"
        width="2.2"
        height="0.9"
        rx="0.45"
        fill="#ECFEFF"
        fill-opacity="0.78"
      />
    </>
  );
}

/** Tabbed indigo folder overlapping sapphire-indigo pocket with orchid top-lip bloom. */
export function ListLuminous() {
  const uid = nextIconUid();
  const clipFront = `${uid}-list-clip`;
  const gradBack = `${uid}-list-back`;
  const gradFront = `${uid}-list-front`;
  const gradLip = `${uid}-list-lip`;

  return (
    <>
      <defs>
        <clipPath id={clipFront}>
          <rect x="2.8" y="7.3" width="14.4" height="9.4" rx="2.3" />
        </clipPath>
        <linearGradient
          id={gradBack}
          x1="2.8"
          y1="3.3"
          x2="17.2"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient
          id={gradFront}
          x1="2.8"
          y1="7.3"
          x2="17.2"
          y2="16.7"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="55%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
        <radialGradient id={gradLip} cx="9.2" cy="7.3" r="7.2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#DDD6FE" stop-opacity="0.92" />
          <stop offset="52%" stop-color="#C084FC" stop-opacity="0.46" />
          <stop offset="100%" stop-color="#C084FC" stop-opacity="0" />
        </radialGradient>
      </defs>

      <path
        class="st-ic-lum-list-back"
        d="M2.8 5.7C2.8 4.37 3.87 3.3 5.2 3.3H8.1C8.74 3.3 9.35 3.58 9.77 4.06L10.6 5.0H14.8C16.13 5.0 17.2 6.07 17.2 7.4V14.3C17.2 15.63 16.13 16.7 14.8 16.7H5.2C3.87 16.7 2.8 15.63 2.8 14.3V5.7Z"
        fill={`url(#${gradBack})`}
        fill-opacity="0.9"
      />
      <rect x="2.8" y="7.3" width="14.4" height="9.4" rx="2.3" fill={`url(#${gradFront})`} />
      <g clip-path={`url(#${clipFront})`}>
        <ellipse cx="9.2" cy="7.5" rx="7.2" ry="3.0" fill={`url(#${gradLip})`} />
      </g>
      <circle cx="6.1" cy="10.4" r="0.85" fill="#EEF2FF" fill-opacity="0.94" />
      <rect x="8.1" y="9.7" width="6.4" height="1.4" rx="0.7" fill="#EEF2FF" fill-opacity="0.92" />
      <circle cx="6.1" cy="13.6" r="0.85" fill="#EEF2FF" fill-opacity="0.78" />
      <rect x="8.1" y="12.9" width="4.5" height="1.4" rx="0.7" fill="#EEF2FF" fill-opacity="0.76" />
    </>
  );
}

/** Sapphire-indigo rounded hex nut with translucent cyan facet and frosted center ring. */
export function SettingsLuminous() {
  const uid = nextIconUid();
  const clipHex = `${uid}-set-clip`;
  const gradHex = `${uid}-set-hex`;
  const gradFacet = `${uid}-set-facet`;
  const gradHalo = `${uid}-set-halo`;

  const hexD =
    "M9.0 3.2C9.62 2.84 10.38 2.84 11.0 3.2L15.4 5.74C16.02 6.1 16.4 6.76 16.4 7.47V12.53C16.4 13.24 16.02 13.9 15.4 14.26L11.0 16.8C10.38 17.16 9.62 17.16 9.0 16.8L4.6 14.26C3.98 13.9 3.6 13.24 3.6 12.53V7.47C3.6 6.76 3.98 6.1 4.6 5.74L9.0 3.2Z";

  return (
    <>
      <defs>
        <clipPath id={clipHex}>
          <path d={hexD} />
        </clipPath>
        <linearGradient
          id={gradHex}
          x1="3.6"
          y1="3"
          x2="16.4"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="55%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
        <linearGradient
          id={gradFacet}
          x1="3.5"
          y1="3.2"
          x2="13"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#A78BFA" stop-opacity="0.35" />
        </linearGradient>
        <radialGradient id={gradHalo} cx="10" cy="10" r="4.6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.85" />
          <stop offset="65%" stop-color="#C4B5FD" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#C4B5FD" stop-opacity="0" />
        </radialGradient>
      </defs>

      <g class="st-ic-settings-hex">
        <path d={hexD} fill={`url(#${gradHex})`} />
        <g clip-path={`url(#${clipHex})`}>
          <path d="M3 2.5H13.6L8.2 12.2L3 13.5V2.5Z" fill={`url(#${gradFacet})`} />
          <circle cx="10" cy="10" r="4.6" fill={`url(#${gradHalo})`} />
        </g>
      </g>
      <circle cx="10" cy="10" r="2.55" fill="#F8FAFC" fill-opacity="0.94" />
    </>
  );
}

/** Crystal-blue optical lens with sapphire-cyan rim, specular arc, and indigo handle. */
export function SearchLuminous() {
  const uid = nextIconUid();
  const gradLens = `${uid}-srch-lens`;
  const gradRim = `${uid}-srch-rim`;
  const gradHandle = `${uid}-srch-handle`;

  return (
    <g transform="translate(-0.15 -0.15)">
      <g class="st-ic-search-group">
        <defs>
          <radialGradient id={gradLens} cx="7.4" cy="7.4" r="7.2" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.72" />
            <stop offset="55%" stop-color="#38BDF8" stop-opacity="0.4" />
            <stop offset="100%" stop-color="#6366F1" stop-opacity="0.32" />
          </radialGradient>
          <linearGradient id={gradRim} x1="4" y1="4" x2="14" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#0EA5E9" />
            <stop offset="100%" stop-color="#2563EB" />
          </linearGradient>
          <linearGradient
            id={gradHandle}
            x1="12.8"
            y1="12.8"
            x2="17"
            y2="17"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stop-color="#3B82F6" />
            <stop offset="100%" stop-color="#4F46E5" />
          </linearGradient>
        </defs>

        <circle
          cx="9"
          cy="9"
          r="5.5"
          fill={`url(#${gradLens})`}
          stroke={`url(#${gradRim})`}
          stroke-width="1.8"
        />
        <path
          d="M6.2 7.2A3.2 3.2 0 0 1 9.6 5.6"
          fill="none"
          stroke="#FFFFFF"
          stroke-opacity="0.82"
          stroke-width="1.25"
          stroke-linecap="round"
        />
        <path
          d="M13.1 13.1L16.8 16.8"
          fill="none"
          stroke={`url(#${gradHandle})`}
          stroke-width="2.15"
          stroke-linecap="round"
        />
      </g>
    </g>
  );
}

/** Three tapered luminous filter pills stepping from sapphire-cyan to indigo-periwinkle. */
export function FilterLuminous() {
  const uid = nextIconUid();
  const grad1 = `${uid}-flt-1`;
  const grad2 = `${uid}-flt-2`;
  const grad3 = `${uid}-flt-3`;

  return (
    <>
      <defs>
        <linearGradient
          id={grad1}
          x1="3"
          y1="4.15"
          x2="17"
          y2="6.25"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={grad2}
          x1="5.2"
          y1="8.95"
          x2="14.8"
          y2="11.05"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient
          id={grad3}
          x1="7.4"
          y1="13.75"
          x2="12.6"
          y2="15.85"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#A78BFA" />
          <stop offset="100%" stop-color="#6366F1" />
        </linearGradient>
      </defs>

      <rect
        class="st-ic-lum-filter-1"
        x="3.0"
        y="4.15"
        width="14.0"
        height="2.1"
        rx="1.05"
        fill={`url(#${grad1})`}
      />
      <rect
        class="st-ic-lum-filter-2"
        x="5.2"
        y="8.95"
        width="9.6"
        height="2.1"
        rx="1.05"
        fill={`url(#${grad2})`}
      />
      <rect
        class="st-ic-lum-filter-3"
        x="7.4"
        y="13.75"
        width="5.2"
        height="2.1"
        rx="1.05"
        fill={`url(#${grad3})`}
      />
    </>
  );
}
