import { nextIconUid } from "./uid";

/** Crisp indigo-cobalt formula reference card with pure white summation symbol. */
export function FormulaLuminous() {
  const uid = nextIconUid();
  const gradCard = `${uid}-fm-card`;

  return (
    <>
      <defs>
        <linearGradient id={gradCard} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
      </defs>

      <rect x="3" y="3" width="18" height="18" rx="3.6" fill={`url(#${gradCard})`} />
      <path
        class="st-ic-formula-sym"
        pathLength="1"
        d="M16.08 7H8.16L12.6 12L8.16 17H16.08"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Crisp crimson-rose mistake notebook with deep spine and pure white cross marker. */
export function MistakesLuminous() {
  const uid = nextIconUid();
  const clipBook = `${uid}-mk-clip`;
  const gradCover = `${uid}-mk-cover`;
  const gradSpine = `${uid}-mk-spine`;

  return (
    <>
      <defs>
        <clipPath id={clipBook}>
          <rect x="3" y="3" width="18" height="18" rx="3.36" />
        </clipPath>
        <linearGradient id={gradCover} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F43F5E" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient
          id={gradSpine}
          x1="3"
          y1="3"
          x2="7.2"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#BE123C" />
          <stop offset="100%" stop-color="#9F1239" />
        </linearGradient>
      </defs>

      <rect x="3" y="3" width="18" height="18" rx="3.36" fill={`url(#${gradCover})`} />
      <g clip-path={`url(#${clipBook})`}>
        <rect x="3" y="3" width="4" height="18" fill={`url(#${gradSpine})`} />
      </g>
      <g class="st-ic-mistakes-x">
        <path
          d="M11.04 9.12L16.56 14.88M16.56 9.12L11.04 14.88"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Crisp azure-cobalt exam paper sheet with pure white title bar and checked rows. */
export function ExamPaperLuminous() {
  const uid = nextIconUid();
  const gradSheet = `${uid}-ex-sheet`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradSheet}
          x1="3.6"
          y1="2.64"
          x2="20.4"
          y2="21.36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
      </defs>

      <rect x="4" y="3" width="16" height="18" rx="3.12" fill={`url(#${gradSheet})`} />
      <rect x="7.2" y="6" width="9.6" height="2.4" rx="1.2" fill="#FFFFFF" />
      <g class="st-ic-paper-lines">
        <path
          d="M7.2 12H16.8"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
        <path
          d="M7.2 16.44L8.76 17.88L11.28 15.24M13.44 17H16.8"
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

/** Crisp dual-pane split workspace: deep cobalt left pane + vibrant teal right pane. */
export function SplitViewLuminous() {
  const uid = nextIconUid();
  const clipFrame = `${uid}-sp-clip`;
  const gradLeft = `${uid}-sp-left`;
  const gradRight = `${uid}-sp-right`;

  return (
    <>
      <defs>
        <clipPath id={clipFrame}>
          <rect x="3" y="4" width="18" height="16" rx="3.12" />
        </clipPath>
        <linearGradient
          id={gradLeft}
          x1="2.64"
          y1="4.08"
          x2="12.96"
          y2="19.92"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <linearGradient
          id={gradRight}
          x1="12.96"
          y1="4.08"
          x2="21.36"
          y2="19.92"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>

      <g clip-path={`url(#${clipFrame})`}>
        <rect x="3" y="4" width="18" height="16" fill={`url(#${gradLeft})`} />
        <rect
          class="st-ic-split-right"
          x="13"
          y="4"
          width="8"
          height="16"
          fill={`url(#${gradRight})`}
        />
      </g>
      <path
        d="M13 4.32V19.68"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="butt"
      />
      <path
        d="M6 9H9.84M6 13H9.84"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Crisp amber-orange highlighter nib above three distinct azure academic underline dashes. */
export function AnnotateLuminous() {
  const uid = nextIconUid();
  const gradPen = `${uid}-an-pen`;
  const gradLine = `${uid}-an-line`;

  const penD =
    "M14.64 3.48C15.48 2.64 16.86 2.64 17.7 3.48L19.2 4.98C20.04 5.82 20.04 7.2 19.2 8.04L11.28 15.96L5.76 16.92L6.72 11.4L14.64 3.48Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradPen}
          x1="5.76"
          y1="16.92"
          x2="19.8"
          y2="2.88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
        <linearGradient
          id={gradLine}
          x1="3.36"
          y1="20.16"
          x2="20.64"
          y2="20.16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-annotate-line"
        d="M3.36 20H6.48M10.32 20H13.68M17.52 20H20.64"
        fill="none"
        stroke={`url(#${gradLine})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-annotate-pen">
        <path d={penD} fill={`url(#${gradPen})`} />
        <path
          d="M12.48 5.64L17.04 10.2"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Crisp crimson-rose prohibition ring with bold diagonal slash. */
export function SuspendLuminous() {
  const uid = nextIconUid();
  const gradRing = `${uid}-su-ring`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradRing}
          x1="3.84"
          y1="3.84"
          x2="20.16"
          y2="20.16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <circle cx="12" cy="12" r="8.16" fill="none" stroke={`url(#${gradRing})`} stroke-width="2" />
      <path
        class="st-ic-suspend-slash"
        pathLength="1"
        d="M6.36 6.36L17.64 17.64"
        fill="none"
        stroke={`url(#${gradRing})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}
