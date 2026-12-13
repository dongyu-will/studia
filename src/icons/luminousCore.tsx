import { nextIconUid } from "./uid";

/** Azure house with translucent violet-indigo doorway arch and periwinkle bloom. */
export function HomeLuminous() {
  const uid = nextIconUid();
  const clipHouse = `${uid}-home-clip`;
  const gradBody = `${uid}-home-body`;
  const gradRoof = `${uid}-home-roof`;
  const gradDoor = `${uid}-home-door`;
  const gradBloom = `${uid}-home-bloom`;

  const houseD =
    "M10 2.9C10.38 2.9 10.75 3.04 11.04 3.3L16.84 8.5C17.26 8.88 17.5 9.42 17.5 9.99V15.5A2.5 2.5 0 0 1 15 18H12.5V13.75A1.75 1.75 0 0 0 10.75 12H9.25A1.75 1.75 0 0 0 7.5 13.75V18H5A2.5 2.5 0 0 1 2.5 15.5V9.99C2.5 9.42 2.74 8.88 3.16 8.5L8.96 3.3C9.25 3.04 9.62 2.9 10 2.9Z";

  return (
    <g transform="translate(0 -0.45)">
      <g class="st-ic-home-group">
        <defs>
          <clipPath id={clipHouse}>
            <path d={houseD} />
          </clipPath>
          <linearGradient
            id={gradBody}
            x1="3"
            y1="3"
            x2="17"
            y2="18"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stop-color="#60A5FA" />
            <stop offset="55%" stop-color="#3B82F6" />
            <stop offset="100%" stop-color="#2563EB" />
          </linearGradient>
          <linearGradient
            id={gradRoof}
            x1="4"
            y1="3"
            x2="15"
            y2="11"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.82" />
            <stop offset="100%" stop-color="#818CF8" stop-opacity="0.32" />
          </linearGradient>
          <linearGradient
            id={gradDoor}
            x1="10"
            y1="12"
            x2="10"
            y2="18"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stop-color="#818CF8" />
            <stop offset="100%" stop-color="#6366F1" />
          </linearGradient>
          <radialGradient id={gradBloom} cx="10" cy="13.8" r="5.2" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#C4B5FD" stop-opacity="0.9" />
            <stop offset="55%" stop-color="#93C5FD" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#93C5FD" stop-opacity="0" />
          </radialGradient>
        </defs>

        <path d={houseD} fill={`url(#${gradBody})`} />
        <g clip-path={`url(#${clipHouse})`}>
          <path d="M10 2.5L18.2 9.4L14.5 11.4L6.2 6.8L10 2.5Z" fill={`url(#${gradRoof})`} />
          <circle cx="10" cy="13.8" r="5.2" fill={`url(#${gradBloom})`} />
        </g>
        <rect x="8.6" y="13.4" width="2.8" height="4.6" rx="1.15" fill={`url(#${gradDoor})`} />
        <rect
          x="9.25"
          y="14.2"
          width="1.5"
          height="3.2"
          rx="0.75"
          fill="#EEF2FF"
          fill-opacity="0.85"
        />
      </g>
    </g>
  );
}

/** Gold star with warm coral-rose facet, peach-pink core bloom, and glint rays. */
export function StarLuminous() {
  const uid = nextIconUid();
  const clipStar = `${uid}-star-clip`;
  const gradBody = `${uid}-star-body`;
  const gradFacet = `${uid}-star-facet`;
  const gradCore = `${uid}-star-core`;

  const starD =
    "M9.25 3.5C9.55 2.85 10.45 2.85 10.75 3.5L12.1 6.75C12.25 7.05 12.55 7.25 12.88 7.3L16.45 7.82C17.18 7.93 17.47 8.83 16.95 9.34L14.35 11.87C14.12 12.1 14.01 12.42 14.07 12.74L14.68 16.32C14.81 17.05 14.04 17.61 13.38 17.26L10.42 15.7C10.16 15.56 9.84 15.56 9.58 15.7L6.62 17.26C5.96 17.61 5.19 17.05 5.32 16.32L5.93 12.74C5.99 12.42 5.88 12.1 5.65 11.87L3.05 9.34C2.53 8.83 2.82 7.93 3.55 7.82L7.12 7.3C7.45 7.25 7.75 7.05 7.9 6.75Z";

  return (
    <>
      <defs>
        <clipPath id={clipStar}>
          <path d={starD} />
        </clipPath>
        <linearGradient id={gradBody} x1="4" y1="3" x2="15" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFE85C" />
          <stop offset="52%" stop-color="#FFB800" />
          <stop offset="100%" stop-color="#FF8A00" />
        </linearGradient>
        <linearGradient
          id={gradFacet}
          x1="11"
          y1="6"
          x2="16"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FF6B6B" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#FF4D8D" stop-opacity="0.82" />
        </linearGradient>
        <radialGradient id={gradCore} cx="10" cy="10.8" r="4.8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFF0F5" stop-opacity="0.92" />
          <stop offset="50%" stop-color="#FF9EBB" stop-opacity="0.58" />
          <stop offset="100%" stop-color="#FF9EBB" stop-opacity="0" />
        </radialGradient>
      </defs>

      <g class="st-ic-lum-star-rays" stroke="#F59E0B" stroke-width="1.4" stroke-linecap="round">
        <line x1="10" y1="1.1" x2="10" y2="2.2" />
        <line x1="17.2" y1="4.8" x2="16.2" y2="5.5" />
        <line x1="2.8" y1="4.8" x2="3.8" y2="5.5" />
      </g>
      <g class="st-ic-star-body">
        <path d={starD} fill={`url(#${gradBody})`} />
        <g clip-path={`url(#${clipStar})`}>
          <path d="M10 9.6L18 7.5L15.6 18L8.2 15.8L10 9.6Z" fill={`url(#${gradFacet})`} />
          <circle cx="10" cy="10.8" r="4.8" fill={`url(#${gradCore})`} />
        </g>
      </g>
    </>
  );
}

/** Tri-Lens AI with clipped pairwise third-color blooms and cyclic lobe swap when loading. */
export function AiLuminous() {
  const uid = nextIconUid();
  const clipTop = `${uid}-ai-top`;
  const clipLeft = `${uid}-ai-left`;
  const clipTopLeft = `${uid}-ai-tl`;
  const gradTop = `${uid}-ai-g-top`;
  const gradLeft = `${uid}-ai-g-left`;
  const gradRight = `${uid}-ai-g-right`;
  const gradCenter = `${uid}-ai-g-center`;

  return (
    <g class="st-ic-ai-group">
      <defs>
        <clipPath id={clipTop}>
          <circle cx="10" cy="6.75" r="3.9" />
        </clipPath>
        <clipPath id={clipLeft}>
          <circle cx="6.62" cy="12.6" r="3.9" />
        </clipPath>
        <clipPath id={clipTopLeft} clip-path={`url(#${clipTop})`}>
          <circle cx="6.62" cy="12.6" r="3.9" />
        </clipPath>
        <linearGradient
          id={gradTop}
          x1="0.1"
          y1="0.05"
          x2="0.9"
          y2="0.95"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradLeft}
          x1="0.1"
          y1="0.05"
          x2="0.9"
          y2="0.95"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stop-color="#22D3EE" />
          <stop offset="100%" stop-color="#0EA5E9" />
        </linearGradient>
        <linearGradient
          id={gradRight}
          x1="0.1"
          y1="0.05"
          x2="0.9"
          y2="0.95"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stop-color="#A855F7" />
          <stop offset="100%" stop-color="#EC4899" />
        </linearGradient>
        <radialGradient id={gradCenter} cx="10" cy="10.65" r="3.0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95" />
          <stop offset="55%" stop-color="#E0F2FE" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#E0F2FE" stop-opacity="0" />
        </radialGradient>
      </defs>

      <circle
        class="st-ic-lum-lobe st-ic-lum-lobe-3"
        cx="6.62"
        cy="12.6"
        r="3.9"
        fill={`url(#${gradLeft})`}
        fill-opacity="0.92"
      />
      <circle
        class="st-ic-lum-lobe st-ic-lum-lobe-2"
        cx="13.38"
        cy="12.6"
        r="3.9"
        fill={`url(#${gradRight})`}
        fill-opacity="0.9"
      />
      <circle
        class="st-ic-lum-lobe st-ic-lum-lobe-1"
        cx="10"
        cy="6.75"
        r="3.9"
        fill={`url(#${gradTop})`}
        fill-opacity="0.94"
      />

      <g class="st-ic-lum-ai-overlaps">
        <g clip-path={`url(#${clipTop})`}>
          <circle cx="6.62" cy="12.6" r="3.9" fill="#67E8F9" fill-opacity="0.72" />
          <circle cx="13.38" cy="12.6" r="3.9" fill="#E879F9" fill-opacity="0.72" />
        </g>
        <g clip-path={`url(#${clipLeft})`}>
          <circle cx="13.38" cy="12.6" r="3.9" fill="#C4B5FD" fill-opacity="0.78" />
        </g>
        <g clip-path={`url(#${clipTopLeft})`}>
          <circle cx="13.38" cy="12.6" r="3.9" fill={`url(#${gradCenter})`} />
        </g>
      </g>
    </g>
  );
}

/** Coral-crimson bell with warm amber-gold rim and peach-rose mouth bloom. */
export function BellLuminous() {
  const uid = nextIconUid();
  const clipBell = `${uid}-bell-clip`;
  const gradBody = `${uid}-bell-body`;
  const gradClapper = `${uid}-bell-clapper`;
  const gradBloom = `${uid}-bell-bloom`;

  const bellD =
    "M10 2.5C10.65 2.5 11.1 2.95 11.1 3.6V4.1C13.85 4.55 15.6 6.8 15.6 9.65V12.1C15.6 12.8 15.88 13.48 16.38 13.98L16.85 14.45C17.28 14.88 16.98 15.6 16.37 15.6H3.63C3.02 15.6 2.72 14.88 3.15 14.45L3.62 13.98C4.12 13.48 4.4 12.8 4.4 12.1V9.65C4.4 6.8 6.15 4.55 8.9 4.1V3.6C8.9 2.95 9.35 2.5 10 2.5Z";

  return (
    <g transform="translate(0 -0.3)">
      <defs>
        <clipPath id={clipBell}>
          <path d={bellD} />
        </clipPath>
        <linearGradient
          id={gradBody}
          x1="5"
          y1="3"
          x2="15"
          y2="15.6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FF6B6B" />
          <stop offset="52%" stop-color="#FF3B30" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient
          id={gradClapper}
          x1="8"
          y1="15"
          x2="12"
          y2="18.1"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FFB800" />
          <stop offset="100%" stop-color="#FF7A00" />
        </linearGradient>
        <radialGradient id={gradBloom} cx="10" cy="14.8" r="5.6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFE4E6" stop-opacity="0.92" />
          <stop offset="50%" stop-color="#FDA4AF" stop-opacity="0.58" />
          <stop offset="100%" stop-color="#FDA4AF" stop-opacity="0" />
        </radialGradient>
      </defs>

      <path
        class="st-ic-bell-clapper"
        d="M7.9 16.3C8.25 17.5 9.05 18.1 10 18.1C10.95 18.1 11.75 17.5 12.1 16.3Z"
        fill={`url(#${gradClapper})`}
      />
      <g class="st-ic-bell-body">
        <path d={bellD} fill={`url(#${gradBody})`} />
        <g clip-path={`url(#${clipBell})`}>
          <rect
            x="2.6"
            y="13.4"
            width="14.8"
            height="2.8"
            fill={`url(#${gradClapper})`}
            opacity="0.52"
          />
          <circle cx="10" cy="14.8" r="5.6" fill={`url(#${gradBloom})`} />
        </g>
      </g>
    </g>
  );
}

/** Emerald-mint front sheet overlapping translucent teal-cyan back sheet with seafoam bloom. */
export function CopyLuminous() {
  const uid = nextIconUid();
  const clipFront = `${uid}-copy-clip`;
  const gradBack = `${uid}-copy-back`;
  const gradFront = `${uid}-copy-front`;
  const gradOverlap = `${uid}-copy-overlap`;

  return (
    <>
      <defs>
        <clipPath id={clipFront}>
          <rect x="3.5" y="6.2" width="9.3" height="10.8" rx="2.3" />
        </clipPath>
        <linearGradient
          id={gradBack}
          x1="7.2"
          y1="2.8"
          x2="16.5"
          y2="13.6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0EA5E9" />
        </linearGradient>
        <linearGradient
          id={gradFront}
          x1="3.5"
          y1="6.2"
          x2="12.8"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#34D399" />
          <stop offset="55%" stop-color="#10B981" />
          <stop offset="100%" stop-color="#059669" />
        </linearGradient>
        <radialGradient id={gradOverlap} cx="11.2" cy="7.4" r="5.2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#99F6E4" stop-opacity="0.88" />
          <stop offset="55%" stop-color="#5EEAD4" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#5EEAD4" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect
        class="st-ic-lum-copy-back"
        x="7.2"
        y="2.8"
        width="9.3"
        height="10.8"
        rx="2.3"
        fill={`url(#${gradBack})`}
        fill-opacity="0.86"
      />
      <rect x="3.5" y="6.2" width="9.3" height="10.8" rx="2.3" fill={`url(#${gradFront})`} />
      <g clip-path={`url(#${clipFront})`}>
        <circle cx="11.2" cy="7.4" r="5.2" fill={`url(#${gradOverlap})`} />
      </g>
      <path
        class="st-ic-lum-copy-check"
        pathLength="1"
        stroke="#FFFFFF"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M5.8 11.8L7.5 13.5L10.7 9.9"
      />
    </>
  );
}

/** Cobalt left page + translucent sky-cyan right page with periwinkle spine bloom and coral ribbon. */
export function KnowledgeLuminous() {
  const uid = nextIconUid();
  const clipLeft = `${uid}-book-clip-l`;
  const clipRight = `${uid}-book-clip-r`;
  const gradLeft = `${uid}-book-l`;
  const gradRight = `${uid}-book-r`;
  const gradRibbon = `${uid}-book-ribbon`;
  const gradSpine = `${uid}-book-spine`;

  const leftD =
    "M10 5.4C8.4 4.1 6.1 3.7 3.6 4.0C3.0 4.08 2.6 4.58 2.6 5.18V14.6C2.6 15.25 3.15 15.75 3.8 15.68C6.15 15.42 8.35 15.82 10 17.0V5.4Z";
  const rightD =
    "M10 5.4C11.6 4.1 13.9 3.7 16.4 4.0C17.0 4.08 17.4 4.58 17.4 5.18V14.6C17.4 15.25 16.85 15.75 16.2 15.68C13.85 15.42 11.65 15.82 10 17.0V5.4Z";

  return (
    <g transform="translate(0 -0.45)">
      <defs>
        <clipPath id={clipLeft}>
          <path d={leftD} />
        </clipPath>
        <clipPath id={clipRight}>
          <path d={rightD} />
        </clipPath>
        <linearGradient
          id={gradLeft}
          x1="2.6"
          y1="4"
          x2="10"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradRight}
          x1="10"
          y1="4"
          x2="17.4"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient
          id={gradRibbon}
          x1="13.6"
          y1="4.3"
          x2="13.6"
          y2="9.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FF8A00" />
          <stop offset="100%" stop-color="#FF4D6D" />
        </linearGradient>
        <radialGradient id={gradSpine} cx="10" cy="10.8" r="4.8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.82" />
          <stop offset="55%" stop-color="#A5B4FC" stop-opacity="0.35" />
          <stop offset="100%" stop-color="#A5B4FC" stop-opacity="0" />
        </radialGradient>
      </defs>

      <g class="st-ic-lum-book-l">
        <path d={leftD} fill={`url(#${gradLeft})`} />
        <g clip-path={`url(#${clipLeft})`}>
          <circle cx="10" cy="10.8" r="4.8" fill={`url(#${gradSpine})`} />
        </g>
      </g>
      <g class="st-ic-lum-book-r">
        <path d={rightD} fill={`url(#${gradRight})`} fill-opacity="0.88" />
        <g clip-path={`url(#${clipRight})`}>
          <circle cx="10" cy="10.8" r="4.8" fill={`url(#${gradSpine})`} />
        </g>
        <path d="M12.3 4.3H14.9V9.2L13.6 8.2L12.3 9.2V4.3Z" fill={`url(#${gradRibbon})`} />
      </g>
    </g>
  );
}
