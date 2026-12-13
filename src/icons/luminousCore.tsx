import { nextIconUid } from "./uid";

/** Crisp azure house with sharp indigo doorway arch. */
export function HomeLuminous() {
  const uid = nextIconUid();
  const gradBody = `${uid}-home-body`;
  const gradDoor = `${uid}-home-door`;

  const houseD =
    "M12 3C12.46 3 12.9 3.17 13.25 3.48L20.21 9.7C20.71 10.16 21 10.8 21 11.5V18A3 3 0 0 1 18 21H15V15.5A2.1 2.1 0 0 0 12.9 13H11.1A2.1 2.1 0 0 0 9 15.5V21H6A3 3 0 0 1 3 18V11.5C3 10.8 3.29 10.16 3.79 9.7L10.75 3.48C11.1 3.17 11.54 3 12 3Z";

  return (
    <g class="st-ic-home-group">
      <defs>
        <linearGradient
          id={gradBody}
          x1="3.6"
          y1="3.6"
          x2="20.4"
          y2="21.6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <linearGradient
          id={gradDoor}
          x1="12"
          y1="14.4"
          x2="12"
          y2="21.6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="100%" stop-color="#DBEAFE" />
        </linearGradient>
      </defs>

      <path d={houseD} fill={`url(#${gradBody})`} />
      <rect x="10" y="15" width="4" height="6" rx="1.4" fill={`url(#${gradDoor})`} />
    </g>
  );
}

/** Crisp gold-amber star with subtle coral facet and clean top glint rays. */
export function StarLuminous() {
  const uid = nextIconUid();
  const clipStar = `${uid}-star-clip`;
  const gradBody = `${uid}-star-body`;
  const gradFacet = `${uid}-star-facet`;

  const starD =
    "M11.1 4.7C11.46 3.92 12.54 3.92 12.9 4.7L14.52 8.6C14.7 8.96 15.06 9.2 15.46 9.26L19.74 9.88C20.62 10.02 20.96 11.1 20.34 11.71L17.22 14.74C16.94 15.02 16.81 15.4 16.88 15.79L17.62 20.08C17.77 20.96 16.85 21.63 16.06 21.21L12.5 19.34C12.19 19.17 11.81 19.17 11.5 19.34L7.94 21.21C7.15 21.63 6.23 20.96 6.38 20.08L7.12 15.79C7.19 15.4 7.06 15.02 6.78 14.74L3.66 11.71C3.04 11.1 3.38 10.02 4.26 9.88L8.54 9.26C8.94 9.2 9.3 8.96 9.48 8.6Z";

  return (
    <>
      <defs>
        <clipPath id={clipStar}>
          <path d={starD} />
        </clipPath>
        <linearGradient
          id={gradBody}
          x1="4.8"
          y1="3.6"
          x2="18"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#F59E0B" />
        </linearGradient>
        <linearGradient
          id={gradFacet}
          x1="13.2"
          y1="7.2"
          x2="19.2"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F97316" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#EA580C" stop-opacity="0.82" />
        </linearGradient>
      </defs>

      <g class="st-ic-lum-star-rays" stroke="#F59E0B" stroke-width="2" stroke-linecap="round">
        <line x1="12" y1="2" x2="12" y2="3" />
        <line x1="20" y1="6" x2="19" y2="7" />
        <line x1="4" y1="6" x2="5" y2="7" />
      </g>
      <g class="st-ic-star-body">
        <path d={starD} fill={`url(#${gradBody})`} />
        <g clip-path={`url(#${clipStar})`}>
          <path d="M12 12L21.6 9.5L18.72 22L9.84 19.5L12 12Z" fill={`url(#${gradFacet})`} />
        </g>
      </g>
    </>
  );
}

/** Tri-Lens AI with sharp Venn intersections and cyclic lobe swap when loading. */
export function AiLuminous() {
  const uid = nextIconUid();
  const clipTop = `${uid}-ai-top`;
  const clipLeft = `${uid}-ai-left`;
  const clipTopLeft = `${uid}-ai-tl`;
  const gradTop = `${uid}-ai-g-top`;
  const gradLeft = `${uid}-ai-g-left`;
  const gradRight = `${uid}-ai-g-right`;

  return (
    <g class="st-ic-ai-group">
      <defs>
        <clipPath id={clipTop}>
          <circle cx="12" cy="8.1" r="4.68" />
        </clipPath>
        <clipPath id={clipLeft}>
          <circle cx="7.94" cy="15.12" r="4.68" />
        </clipPath>
        <clipPath id={clipTopLeft} clip-path={`url(#${clipTop})`}>
          <circle cx="7.94" cy="15.12" r="4.68" />
        </clipPath>
        <linearGradient
          id={gradTop}
          x1="0.1"
          y1="0.05"
          x2="0.9"
          y2="0.95"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stop-color="#38BDF8" />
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
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient
          id={gradRight}
          x1="0.1"
          y1="0.05"
          x2="0.9"
          y2="0.95"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stop-color="#8B5CF6" />
          <stop offset="100%" stop-color="#EC4899" />
        </linearGradient>
      </defs>

      <circle
        class="st-ic-lum-lobe st-ic-lum-lobe-3"
        cx="7.94"
        cy="15.12"
        r="4.68"
        fill={`url(#${gradLeft})`}
      />
      <circle
        class="st-ic-lum-lobe st-ic-lum-lobe-2"
        cx="16.06"
        cy="15.12"
        r="4.68"
        fill={`url(#${gradRight})`}
      />
      <circle
        class="st-ic-lum-lobe st-ic-lum-lobe-1"
        cx="12"
        cy="8.1"
        r="4.68"
        fill={`url(#${gradTop})`}
      />

      <g class="st-ic-lum-ai-overlaps">
        <g clip-path={`url(#${clipTop})`}>
          <circle cx="7.94" cy="15.12" r="4.68" fill="#38BDF8" />
          <circle cx="16.06" cy="15.12" r="4.68" fill="#A855F7" />
        </g>
        <g clip-path={`url(#${clipLeft})`}>
          <circle cx="16.06" cy="15.12" r="4.68" fill="#818CF8" />
        </g>
        <g clip-path={`url(#${clipTopLeft})`}>
          <circle cx="16.06" cy="15.12" r="4.68" fill="#FFFFFF" />
        </g>
      </g>
    </g>
  );
}

/** Crisp crimson bell with warm amber-gold clapper. */
export function BellLuminous() {
  const uid = nextIconUid();
  const clipBell = `${uid}-bell-clip`;
  const gradBody = `${uid}-bell-body`;
  const gradClapper = `${uid}-bell-clapper`;

  const bellD =
    "M12 3C12.78 3 13 3.54 13 4.32V4.72C16.62 5.26 19 7.96 19 11.38V14C19 14.84 19.06 15.66 19.66 16.26L20.22 16.82C20.74 17.34 20.38 18 19.64 18H4.36C3.62 18 3.26 17.34 3.78 16.82L4.34 16.26C4.94 15.66 5 14.84 5 14V11.38C5 7.96 7.38 5.26 11 4.72V4.32C11 3.54 11.22 3 12 3Z";

  return (
    <>
      <defs>
        <clipPath id={clipBell}>
          <path d={bellD} />
        </clipPath>
        <linearGradient
          id={gradBody}
          x1="6"
          y1="3.6"
          x2="18"
          y2="18"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F43F5E" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient
          id={gradClapper}
          x1="9.6"
          y1="17"
          x2="14.4"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-bell-clapper"
        d="M9.5 18.6C9.9 20.1 10.86 21 12 21C13.14 21 14.1 20.1 14.5 18.6Z"
        fill={`url(#${gradClapper})`}
      />
      <g class="st-ic-bell-body">
        <path d={bellD} fill={`url(#${gradBody})`} />
        <g clip-path={`url(#${clipBell})`}>
          <rect x="3" y="16" width="18" height="2" fill={`url(#${gradClapper})`} />
        </g>
      </g>
    </>
  );
}

/** Crisp emerald-mint front sheet overlapping deep azure back sheet with white check hook. */
export function CopyLuminous() {
  const uid = nextIconUid();
  const gradBack = `${uid}-copy-back`;
  const gradFront = `${uid}-copy-front`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradBack}
          x1="8.64"
          y1="3.36"
          x2="19.8"
          y2="16.32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient
          id={gradFront}
          x1="4.2"
          y1="7.44"
          x2="15.36"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#10B981" />
          <stop offset="100%" stop-color="#059669" />
        </linearGradient>
      </defs>

      <rect
        class="st-ic-lum-copy-back"
        x="9"
        y="3"
        width="11"
        height="13"
        rx="2.76"
        fill={`url(#${gradBack})`}
      />
      <rect x="4" y="7" width="11" height="13" rx="2.76" fill={`url(#${gradFront})`} />
      <path
        class="st-ic-lum-copy-check"
        pathLength="1"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M6.96 14.16L9 16.2L12.84 11.88"
      />
    </>
  );
}

/** Crisp cobalt & sky open book pages with high-contrast coral bookmark ribbon. */
export function KnowledgeLuminous() {
  const uid = nextIconUid();
  const gradLeft = `${uid}-book-l`;
  const gradRight = `${uid}-book-r`;
  const gradRibbon = `${uid}-book-ribbon`;

  const leftD =
    "M12 6C10.08 4.44 7.32 4 4.32 4.36C3.6 4.46 3 5.06 3 5.78V17C3 17.78 3.78 18.38 4.56 18.3C7.38 17.98 10.02 18.46 12 19.88V6Z";
  const rightD =
    "M12 6C13.92 4.44 16.68 4 19.68 4.36C20.4 4.46 21 5.06 21 5.78V17C21 17.78 20.22 18.38 19.44 18.3C16.62 17.98 13.98 18.46 12 19.88V6Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradLeft}
          x1="3.12"
          y1="4.4"
          x2="12"
          y2="19.88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <linearGradient
          id={gradRight}
          x1="12"
          y1="4.4"
          x2="20.88"
          y2="19.88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient
          id={gradRibbon}
          x1="16.5"
          y1="5"
          x2="16.5"
          y2="10.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F97316" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <g class="st-ic-lum-book-l">
        <path d={leftD} fill={`url(#${gradLeft})`} />
      </g>
      <g class="st-ic-lum-book-r">
        <path d={rightD} fill={`url(#${gradRight})`} />
        <path d="M15 5H18V10.5L16.5 9.3L15 10.5V5Z" fill={`url(#${gradRibbon})`} />
      </g>
    </>
  );
}
