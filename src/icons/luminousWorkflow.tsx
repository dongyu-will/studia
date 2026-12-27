import { nextIconUid } from "./uid";

/** Crisp indigo-violet radical (√) with vibrant azure variable (x) over a soft radicand wash. */
export function FormulaLuminous() {
  const uid = nextIconUid();
  const gradRadical = `${uid}-fm-rad`;
  const gradVar = `${uid}-fm-var`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradRadical}
          x1="2"
          y1="4"
          x2="22"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
        <linearGradient id={gradVar} x1="14" y1="11" x2="20" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0EA5E9" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
      </defs>

      <rect x="12" y="8" width="9" height="11" rx="2" fill="#6366F1" fill-opacity="0.12" />
      <path
        class="st-ic-formula-sym"
        pathLength="1"
        d="M3 13H5L8 19L11 5H21"
        fill="none"
        stroke={`url(#${gradRadical})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-formula-var"
        d="M14 11L20 17M20 11L14 17"
        fill="none"
        stroke={`url(#${gradVar})`}
        stroke-width="2"
        stroke-linecap="round"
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
          <rect x="2" y="2" width="20" height="20" rx="4.36" />
        </clipPath>
        <linearGradient id={gradCover} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F43F5E" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient id={gradSpine} x1="2" y1="2" x2="7" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#BE123C" />
          <stop offset="100%" stop-color="#9F1239" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="20" height="20" rx="4.36" fill={`url(#${gradCover})`} />
      <g clip-path={`url(#${clipBook})`}>
        <rect x="2" y="2" width="5" height="20" fill={`url(#${gradSpine})`} />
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
        <linearGradient id={gradSheet} x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #1D4ED8)" />
        </linearGradient>
      </defs>

      <rect x="3" y="2" width="18" height="20" rx="4.12" fill={`url(#${gradSheet})`} />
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
          <rect x="2" y="3" width="20" height="18" rx="4.12" />
        </clipPath>
        <linearGradient id={gradLeft} x1="2" y1="3" x2="13" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <linearGradient
          id={gradRight}
          x1="13"
          y1="3"
          x2="22"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>

      <rect x="2" y="3" width="20" height="18" rx="4.12" fill={`url(#${gradLeft})`} />
      <g clip-path={`url(#${clipFrame})`}>
        <rect
          class="st-ic-split-right"
          x="13"
          y="3"
          width="9"
          height="18"
          fill={`url(#${gradRight})`}
        />
        <path d="M13 3V21" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="butt" />
      </g>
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

/** Crisp top/bottom stacked workspace: deep cobalt top pane + vibrant teal bottom pane. */
export function StackViewLuminous() {
  const uid = nextIconUid();
  const clipFrame = `${uid}-st-clip`;
  const gradTop = `${uid}-st-top`;
  const gradBottom = `${uid}-st-bottom`;

  return (
    <>
      <defs>
        <clipPath id={clipFrame}>
          <rect x="2" y="3" width="20" height="18" rx="4.12" />
        </clipPath>
        <linearGradient id={gradTop} x1="2" y1="3" x2="22" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <linearGradient
          id={gradBottom}
          x1="2"
          y1="12"
          x2="22"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>

      <rect x="2" y="3" width="20" height="18" rx="4.12" fill={`url(#${gradTop})`} />
      <g clip-path={`url(#${clipFrame})`}>
        <rect
          class="st-ic-stack-bottom"
          x="2"
          y="12"
          width="20"
          height="9"
          fill={`url(#${gradBottom})`}
        />
        <path d="M2 12H22" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="butt" />
      </g>
      <path d="M7 8H13" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" />
    </>
  );
}

/** Warm amber-orange annotation callout bubble anchored over a highlighted reading passage. */
export function AnnotateLuminous() {
  const uid = nextIconUid();
  const gradBubble = `${uid}-an-bubble`;
  const gradAnchor = `${uid}-an-anchor`;
  const gradRest = `${uid}-an-rest`;

  const bubbleD = "M6 3H18C19.1 3 20 3.9 20 5V13C20 14.1 19.1 15 18 15H8L4 18V5C4 3.9 4.9 3 6 3Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradBubble}
          x1="4"
          y1="3"
          x2="20"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
        <linearGradient
          id={gradAnchor}
          x1="5"
          y1="21"
          x2="12"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
        <linearGradient
          id={gradRest}
          x1="16"
          y1="21"
          x2="20"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
      </defs>

      <rect x="3" y="19" width="11" height="4" rx="1.5" fill="#F59E0B" fill-opacity="0.22" />
      <path
        class="st-ic-annotate-anchor"
        pathLength="1"
        d="M5 21H12"
        fill="none"
        stroke={`url(#${gradAnchor})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        d="M16 21H20"
        fill="none"
        stroke={`url(#${gradRest})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-annotate-bubble">
        <path
          d={bubbleD}
          fill={`url(#${gradBubble})`}
          stroke={`url(#${gradBubble})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          class="st-ic-annotate-l1"
          d="M8 7H16"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
        <path
          class="st-ic-annotate-l2"
          d="M8 11H13"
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

export function RemoveFromListLuminous() {
  const uid = nextIconUid();
  const paint = `url(#${uid})`;
  return (
    <>
      <defs>
        <linearGradient id={uid} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-system-orange)" />
          <stop offset="100%" stop-color="var(--st-system-red)" />
        </linearGradient>
      </defs>
      <path
        stroke="var(--st-accent-text)"
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        d="M3 5H4M3 12H4M3 19H4"
      />
      <path
        stroke="var(--st-accent-text)"
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        d="M8 5H21M8 12H11M8 19H10"
      />
      <path fill={paint} d="M13 16A5 5 0 1 0 23 16A5 5 0 1 0 13 16Z" />
      <path
        class="st-ic-remove-row"
        stroke="white"
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        d="M16 16H20"
      />
    </>
  );
}

export function ReviewMarkLuminous() {
  const uid = nextIconUid();
  const paint = `url(#${uid})`;
  return (
    <>
      <defs>
        <linearGradient id={uid} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-system-blue)" />
          <stop offset="100%" stop-color="var(--st-system-indigo)" />
        </linearGradient>
      </defs>
      <path
        stroke="var(--st-accent-text)"
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        d="M17 8V5Q17 3 15 3H6Q4 3 4 5V21L10 17"
      />
      <g class="st-ic-review-mark-loop">
        <path
          stroke={paint}
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
          d="M12 15A5 5 0 1 1 14 21M12 12V15H15"
        />
      </g>
    </>
  );
}
