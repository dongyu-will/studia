import { nextIconUid } from "./uid";

/** Crisp emerald diagnostics panel with pure white capability pulse line and bright peak dot. */
export function DiagnosticsLuminous() {
  const uid = nextIconUid();
  const gradFrame = `${uid}-dg-frame`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradFrame}
          x1="2.88"
          y1="3.6"
          x2="21.12"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#10B981" />
          <stop offset="100%" stop-color="#047857" />
        </linearGradient>
      </defs>

      <rect x="3" y="4" width="18" height="16" rx="3.36" fill={`url(#${gradFrame})`} />
      <path
        class="st-ic-diag-line"
        pathLength="1"
        d="M5.04 13H7.92L10.32 7.68L13.44 16.32L16.08 11H18.96"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle class="st-ic-diag-dot" cx="18" cy="6.96" r="1.44" fill="#FDE047" />
    </>
  );
}

/** Crisp teal-cyan central question graph hub connected to indigo, azure, and amber satellites. */
export function QuestionGraphLuminous() {
  const uid = nextIconUid();
  const gradEdge = `${uid}-qg-edge`;
  const gradCore = `${uid}-qg-core`;
  const gradN1 = `${uid}-qg-n1`;
  const gradN2 = `${uid}-qg-n2`;
  const gradN3 = `${uid}-qg-n3`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradEdge}
          x1="5.76"
          y1="6"
          x2="18.48"
          y2="18.72"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient
          id={gradCore}
          x1="8.64"
          y1="8.64"
          x2="15.36"
          y2="15.36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient
          id={gradN1}
          x1="3.24"
          y1="3.48"
          x2="8.28"
          y2="8.52"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient
          id={gradN2}
          x1="16.08"
          y1="3.84"
          x2="20.88"
          y2="8.64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient
          id={gradN3}
          x1="14.16"
          y1="16.32"
          x2="18.96"
          y2="21.12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
      </defs>

      <path
        d="M12 12L5.76 6M12 12L18.48 6.24M12 12L16.56 18.72"
        fill="none"
        stroke={`url(#${gradEdge})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle class="st-ic-qgraph-n1" cx="5.76" cy="6" r="2.52" fill={`url(#${gradN1})`} />
      <circle class="st-ic-qgraph-n2" cx="18.48" cy="6.24" r="2.4" fill={`url(#${gradN2})`} />
      <circle class="st-ic-qgraph-n3" cx="16.56" cy="18.72" r="2.4" fill={`url(#${gradN3})`} />
      <circle class="st-ic-qgraph-core" cx="12" cy="12" r="3.36" fill={`url(#${gradCore})`} />
      <circle cx="12" cy="12" r="1.2" fill="#FFFFFF" />
    </>
  );
}

/** Crisp dual-sheet comparison pairing cobalt official lines with emerald supplementary check. */
export function SolutionCompareLuminous() {
  const uid = nextIconUid();
  const gradLeft = `${uid}-sc-left`;
  const gradRight = `${uid}-sc-right`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradLeft}
          x1="2.64"
          y1="3.6"
          x2="10.8"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <linearGradient
          id={gradRight}
          x1="13.2"
          y1="3.6"
          x2="21.36"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#10B981" />
          <stop offset="100%" stop-color="#059669" />
        </linearGradient>
      </defs>

      <g class="st-ic-compare-l">
        <rect x="3" y="4" width="8" height="16" rx="2.4" fill={`url(#${gradLeft})`} />
        <path
          d="M4.8 10H8.64M4.8 14H8.64"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
      <g class="st-ic-compare-r">
        <rect x="13" y="4" width="8" height="16" rx="2.4" fill={`url(#${gradRight})`} />
        <path
          d="M15.12 12.24L16.68 13.92L19.56 10.32"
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

/** Crisp indigo-violet AI chat bubble with pure white clock hands and pivot dot. */
export function AiHistoryLuminous() {
  const uid = nextIconUid();
  const gradBubble = `${uid}-ah-bubble`;

  const bubbleD =
    "M2.88 10.56C2.88 6.24 6.48 3.12 12 3.12C17.52 3.12 21.12 6.24 21.12 10.8C21.12 15.36 17.52 18.48 12 18.48C10.62 18.48 9.3 18.26 8.1 17.9L3.96 20.64L4.92 16.2C3.62 14.78 2.88 12.82 2.88 10.56Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradBubble}
          x1="2.88"
          y1="3.12"
          x2="21.12"
          y2="20.64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
      </defs>

      <path d={bubbleD} fill={`url(#${gradBubble})`} />
      <g class="st-ic-aihist-hands">
        <path
          d="M12 7.44V11.28L15.12 13.08"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="12" cy="11.28" r="1.26" fill="#FFFFFF" />
      </g>
    </>
  );
}

/** Crisp crimson calendar card with deeper header band, twin pins, and pure white date pill. */
export function CalendarLuminous() {
  const uid = nextIconUid();
  const clipCard = `${uid}-cal-clip`;
  const gradCard = `${uid}-cal-card`;
  const gradHeader = `${uid}-cal-head`;
  const gradPins = `${uid}-cal-pins`;

  return (
    <g class="st-ic-cal-group">
      <defs>
        <clipPath id={clipCard}>
          <rect x="3" y="5" width="18" height="16" rx="3.36" />
        </clipPath>
        <linearGradient
          id={gradCard}
          x1="3.12"
          y1="5.04"
          x2="20.88"
          y2="20.64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F43F5E" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient
          id={gradHeader}
          x1="3.12"
          y1="5.04"
          x2="20.88"
          y2="10.08"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#E11D48" />
          <stop offset="100%" stop-color="#9F1239" />
        </linearGradient>
        <linearGradient
          id={gradPins}
          x1="7.68"
          y1="2.88"
          x2="16.32"
          y2="6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <rect x="3" y="5" width="18" height="16" rx="3.36" fill={`url(#${gradCard})`} />
      <g clip-path={`url(#${clipCard})`}>
        <rect x="3" y="5" width="18" height="5" fill={`url(#${gradHeader})`} />
      </g>
      <path
        d="M8 2.88V6M16 2.88V6"
        fill="none"
        stroke={`url(#${gradPins})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <rect class="st-ic-cal-dot" x="10" y="13" width="4" height="4" rx="1.32" fill="#FFFFFF" />
    </g>
  );
}

/** Crisp orange stopwatch dial with coral crown and pure white sweep hand. */
export function TimerLuminous() {
  const uid = nextIconUid();
  const gradDial = `${uid}-tm-dial`;
  const gradCrown = `${uid}-tm-crown`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradDial}
          x1="4.8"
          y1="6"
          x2="19.2"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
        <linearGradient
          id={gradCrown}
          x1="9.6"
          y1="3.12"
          x2="19.68"
          y2="6.72"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F97316" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-timer-crown"
        d="M9.6 3H14.4M12 3V5.76"
        fill="none"
        stroke={`url(#${gradCrown})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        d="M18 6.72L19.68 5.04"
        fill="none"
        stroke={`url(#${gradCrown})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle cx="12" cy="13.44" r="7.56" fill={`url(#${gradDial})`} />
      <path
        class="st-ic-timer-hand"
        d="M12 13.44V9.12"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle cx="12" cy="13.44" r="1.32" fill="#FFFFFF" />
    </>
  );
}
