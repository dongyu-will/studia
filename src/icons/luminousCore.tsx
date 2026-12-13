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
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="100%" stop-color="#DBEAFE" />
        </linearGradient>
      </defs>

      <path
        d={houseD}
        fill={`url(#${gradBody})`}
        stroke={`url(#${gradBody})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <rect x="10" y="15" width="4" height="7" rx="1.4" fill={`url(#${gradDoor})`} />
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
    "M11 3.81C11.4 2.95 12.6 2.95 13 3.81L14.8 8.14C15 8.54 15.4 8.81 15.84 8.88L20.59 9.56C21.57 9.72 21.95 10.92 21.26 11.6L17.79 14.96C17.48 15.27 17.34 15.69 17.42 16.12L18.24 20.89C18.4 21.86 17.38 22.61 16.51 22.14L12.55 20.06C12.21 19.88 11.79 19.88 11.45 20.06L7.49 22.14C6.62 22.61 5.6 21.86 5.76 20.89L6.58 16.12C6.66 15.69 6.52 15.27 6.21 14.96L2.74 11.6C2.05 10.92 2.43 9.72 3.41 9.56L8.16 8.88C8.6 8.81 9 8.54 9.2 8.14Z";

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
          <path d="M12 12L22.4 9.2L19.2 22.8L9.6 20.2L12 12Z" fill={`url(#${gradFacet})`} />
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
          <circle cx="12" cy="8.1" r="5.68" />
        </clipPath>
        <clipPath id={clipLeft}>
          <circle cx="7.94" cy="15.12" r="5.68" />
        </clipPath>
        <clipPath id={clipTopLeft} clip-path={`url(#${clipTop})`}>
          <circle cx="7.94" cy="15.12" r="5.68" />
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
        r="5.68"
        fill={`url(#${gradLeft})`}
      />
      <circle
        class="st-ic-lum-lobe st-ic-lum-lobe-2"
        cx="16.06"
        cy="15.12"
        r="5.68"
        fill={`url(#${gradRight})`}
      />
      <circle
        class="st-ic-lum-lobe st-ic-lum-lobe-1"
        cx="12"
        cy="8.1"
        r="5.68"
        fill={`url(#${gradTop})`}
      />

      <g class="st-ic-lum-ai-overlaps">
        <g clip-path={`url(#${clipTop})`}>
          <circle cx="7.94" cy="15.12" r="5.68" fill="#38BDF8" />
          <circle cx="16.06" cy="15.12" r="5.68" fill="#A855F7" />
        </g>
        <g clip-path={`url(#${clipLeft})`}>
          <circle cx="16.06" cy="15.12" r="5.68" fill="#818CF8" />
        </g>
        <g clip-path={`url(#${clipTopLeft})`}>
          <circle cx="16.06" cy="15.12" r="5.68" fill="#FFFFFF" />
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
    "M12 2C13.2 2 14 2.8 14 3.9V4.1C17.6 4.8 20 7.7 20 11.4V14C20 14.6 20.08 15.2 20.5 15.62L21.08 16.2C22 17.12 21.35 19 19.8 19H4.2C2.65 19 2 17.12 2.92 16.2L3.5 15.62C3.92 15.2 4 14.6 4 14V11.4C4 7.7 6.4 4.8 10 4.1V3.9C10 2.8 10.8 2 12 2Z";

  return (
    <>
      <defs>
        <clipPath id={clipBell}>
          <path d={bellD} />
        </clipPath>
        <linearGradient id={gradBody} x1="6" y1="2" x2="18" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F43F5E" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient
          id={gradClapper}
          x1="9.6"
          y1="17"
          x2="14.4"
          y2="22"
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
        stroke={`url(#${gradClapper})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <g class="st-ic-bell-body">
        <path d={bellD} fill={`url(#${gradBody})`} />
        <g clip-path={`url(#${clipBell})`}>
          <rect x="2" y="17" width="20" height="2" fill={`url(#${gradClapper})`} />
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
        <linearGradient id={gradBack} x1="8" y1="2" x2="21" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient id={gradFront} x1="3" y1="6" x2="16" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#10B981" />
          <stop offset="100%" stop-color="#059669" />
        </linearGradient>
      </defs>

      <rect
        class="st-ic-lum-copy-back"
        x="8"
        y="2"
        width="13"
        height="15"
        rx="3.76"
        fill={`url(#${gradBack})`}
      />
      <rect x="3" y="6" width="13" height="15" rx="3.76" fill={`url(#${gradFront})`} />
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
          y1="4"
          x2="16.5"
          y2="10.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F97316" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <g class="st-ic-lum-book-l">
        <path
          d={leftD}
          fill={`url(#${gradLeft})`}
          stroke={`url(#${gradLeft})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
      </g>
      <g class="st-ic-lum-book-r">
        <path
          d={rightD}
          fill={`url(#${gradRight})`}
          stroke={`url(#${gradRight})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path d="M15 4H18V10.5L16.5 9.3L15 10.5V4Z" fill={`url(#${gradRibbon})`} />
      </g>
    </>
  );
}
