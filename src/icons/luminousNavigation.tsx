import { nextIconUid } from "./uid";

/** Crisp three-tier vault stack in azure, indigo, and cobalt with white latch bar. */
export function BankLuminous() {
  const uid = nextIconUid();
  const gradTop = `${uid}-bank-top`;
  const gradMid = `${uid}-bank-mid`;
  const gradFront = `${uid}-bank-front`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradTop}
          x1="7.2"
          y1="3.6"
          x2="16.8"
          y2="7.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-soft, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-mid, #0284C7)" />
        </linearGradient>
        <linearGradient
          id={gradMid}
          x1="5.04"
          y1="6.36"
          x2="18.96"
          y2="10.56"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #818CF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-alt-end, #4F46E5)" />
        </linearGradient>
        <linearGradient id={gradFront} x1="2" y1="9" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #3B82F6)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #1D4ED8)" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-lum-bank-top"
        d="M7 6.72V5.4C7 4.4 7.76 4 8.76 4H15.24C16.24 4 17 4.4 17 5.4V6.72Z"
        fill={`url(#${gradTop})`}
        stroke={`url(#${gradTop})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-lum-bank-mid"
        d="M5 10.08V8.16C5 7.16 5.84 6 6.84 6H17.16C18.16 6 19 7.16 19 8.16V10.08Z"
        fill={`url(#${gradMid})`}
        stroke={`url(#${gradMid})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <rect x="2" y="9" width="20" height="13" rx="3.88" fill={`url(#${gradFront})`} />
      <rect x="9" y="14.5" width="6" height="2" rx="1" fill="#FFFFFF" />
    </>
  );
}

/** Crisp tilted flashcard deck with teal back card, azure front card, and white checkmark. */
export function ReviewLuminous() {
  const uid = nextIconUid();
  const gradBack = `${uid}-rev-back`;
  const gradFront = `${uid}-rev-front`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradBack}
          x1="4.1"
          y1="4.6"
          x2="20.3"
          y2="17.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #2DD4BF)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-alt-end, #0D9488)" />
        </linearGradient>
        <linearGradient id={gradFront} x1="3" y1="6" x2="21" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <g class="st-ic-review-back">
        <rect
          transform="rotate(-9 12 12.6)"
          x="4.1"
          y="4.6"
          width="16.2"
          height="13.2"
          rx="3.88"
          fill={`url(#${gradBack})`}
        />
      </g>
      <g class="st-ic-review-front">
        <rect x="3" y="6" width="18" height="14" rx="4" fill={`url(#${gradFront})`} />
        <path
          class="st-ic-review-check"
          pathLength="1"
          d="M8.8 13.2L11 15.4L15.4 10.8"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Crisp indigo tabbed folder overlapping cobalt pocket with opaque white checklist bars. */
export function ListLuminous() {
  const uid = nextIconUid();
  const gradBack = `${uid}-list-back`;
  const gradFront = `${uid}-list-front`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradBack}
          x1="3.36"
          y1="3.96"
          x2="20.64"
          y2="14.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient id={gradFront} x1="2" y1="8" x2="22" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-lum-list-back"
        d="M3 6.84C3 5.24 4.64 4 6.24 4H9.72C10.49 4 11.22 4.3 11.72 4.87L12.72 6H17.76C19.36 6 21 7.28 21 8.88V17.16C21 18.76 19.36 20 17.76 20H6.24C4.64 20 3 18.76 3 17.16V6.84Z"
        fill={`url(#${gradBack})`}
        stroke={`url(#${gradBack})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <rect x="2" y="8" width="20" height="13" rx="3.76" fill={`url(#${gradFront})`} />
      <circle cx="7.32" cy="12.48" r="1.08" fill="#FFFFFF" />
      <rect x="9.72" y="11.58" width="7.68" height="1.8" rx="0.9" fill="#FFFFFF" />
      <circle cx="7.32" cy="16.32" r="1.08" fill="#FFFFFF" />
      <rect x="9.72" y="15.42" width="5.4" height="1.8" rx="0.9" fill="#FFFFFF" />
    </>
  );
}

/** Crisp sapphire-indigo rounded hex nut with pure white center bore. */
export function SettingsLuminous() {
  const uid = nextIconUid();
  const gradHex = `${uid}-set-hex`;

  const hexD =
    "M10.8 3.84C11.54 3.41 12.46 3.41 13.2 3.84L18.48 6.89C19.22 7.32 20 8.11 20 8.96V15.04C20 15.89 19.22 16.68 18.48 17.11L13.2 20.16C12.46 20.59 11.54 20.59 10.8 20.16L5.52 17.11C4.78 16.68 4 15.89 4 15.04V8.96C4 8.11 4.78 7.32 5.52 6.89L10.8 3.84Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradHex}
          x1="4.32"
          y1="3.6"
          x2="19.68"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #3B82F6)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4338CA)" />
        </linearGradient>
      </defs>

      <g class="st-ic-settings-hex">
        <path
          d={hexD}
          fill={`url(#${gradHex})`}
          stroke={`url(#${gradHex})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
      </g>
      <circle cx="12" cy="12" r="3.18" fill="#FFFFFF" />
    </>
  );
}

/** Crisp azure-cobalt optical lens ring with subtle tint and bold handle. */
export function SearchLuminous() {
  const uid = nextIconUid();
  const gradRim = `${uid}-srch-rim`;
  const gradHandle = `${uid}-srch-handle`;

  return (
    <g class="st-ic-search-group">
      <defs>
        <linearGradient
          id={gradRim}
          x1="4.8"
          y1="4.8"
          x2="16.8"
          y2="16.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-mid, #0EA5E9)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={gradHandle}
          x1="15.1"
          y1="15.1"
          x2="20"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #2563EB)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4338CA)" />
        </linearGradient>
      </defs>

      <circle
        cx="10.5"
        cy="10.5"
        r="6.5"
        fill="var(--st-icon-accent-start, #38BDF8)"
        fill-opacity="0.14"
        stroke={`url(#${gradRim})`}
        stroke-width="2"
      />
      <path
        d="M15.1 15.1L20 20"
        fill="none"
        stroke={`url(#${gradHandle})`}
        stroke-width="2"
        stroke-linecap="round"
      />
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
          x1="3.6"
          y1="4.98"
          x2="20.4"
          y2="7.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={grad2}
          x1="6.24"
          y1="10.74"
          x2="17.76"
          y2="13.26"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-mid, #60A5FA)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
        <linearGradient
          id={grad3}
          x1="8.88"
          y1="16.5"
          x2="15.12"
          y2="19.02"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #A78BFA)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-alt-end, #6366F1)" />
        </linearGradient>
      </defs>

      <rect
        class="st-ic-lum-filter-1"
        x="3.6"
        y="4.98"
        width="16.8"
        height="2.52"
        rx="1.26"
        fill={`url(#${grad1})`}
      />
      <rect
        class="st-ic-lum-filter-2"
        x="6.24"
        y="10.74"
        width="11.52"
        height="2.52"
        rx="1.26"
        fill={`url(#${grad2})`}
      />
      <rect
        class="st-ic-lum-filter-3"
        x="8.88"
        y="16.5"
        width="6.24"
        height="2.52"
        rx="1.26"
        fill={`url(#${grad3})`}
      />
    </>
  );
}
