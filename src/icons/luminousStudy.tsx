import { nextIconUid } from "./uid";

/** Crisp deep indigo squircle overlapped by teal facet with pure white integral glyph. */
export function CalculusLuminous() {
  const uid = nextIconUid();
  const clipBadge = `${uid}-calc-clip`;
  const gradBadge = `${uid}-calc-badge`;
  const gradShard = `${uid}-calc-shard`;

  return (
    <>
      <defs>
        <clipPath id={clipBadge}>
          <rect x="2" y="2" width="20" height="20" rx="6" />
        </clipPath>
        <linearGradient
          id={gradBadge}
          x1="3.12"
          y1="3.12"
          x2="20.88"
          y2="20.88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
        <linearGradient
          id={gradShard}
          x1="19.8"
          y1="3.6"
          x2="6"
          y2="19.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#14B8A6" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0.32" />
        </linearGradient>
      </defs>

      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        fill={`url(#${gradBadge})`}
        stroke={`url(#${gradBadge})`}
        stroke-width="2"
      />
      <g clip-path={`url(#${clipBadge})`}>
        <path
          d="M21 2.64V14.88C16.92 15.72 12.72 17.76 9.36 21H2.64C5.88 13.68 12.48 7.08 21 2.64Z"
          fill={`url(#${gradShard})`}
        />
      </g>
      <path
        d="M16 9H17.4M6.6 15H8"
        stroke="#FFFFFF"
        stroke-opacity="0.88"
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        class="st-ic-lum-calc-int"
        pathLength="1"
        d="M13.6 6.8C12.8 6.3 12.4 7.1 12.3 8.5L11.7 15.5C11.6 16.9 11.2 17.7 10.4 17.2"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Crisp teal-azure-indigo Gaussian distribution bell curve with clean translucent fill. */
export function ProbabilityLuminous() {
  const uid = nextIconUid();
  const gradArea = `${uid}-prob-area`;
  const gradCurve = `${uid}-prob-curve`;

  const areaD =
    "M3.6 18.72C6.24 18.72 7.68 15.6 9 10.56C9.96 6.96 10.8 4.8 12 4.8C13.2 4.8 14.04 6.96 15 10.56C16.32 15.6 17.76 18.72 20.4 18.72Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradArea}
          x1="3.6"
          y1="4.8"
          x2="20.4"
          y2="18.72"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#14B8A6" stop-opacity="0.22" />
          <stop offset="50%" stop-color="#0EA5E9" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#6366F1" stop-opacity="0.24" />
        </linearGradient>
        <linearGradient
          id={gradCurve}
          x1="3.6"
          y1="18.72"
          x2="20.4"
          y2="18.72"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#0D9488" />
          <stop offset="50%" stop-color="#0284C7" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
      </defs>

      <path d={areaD} fill={`url(#${gradArea})`} />
      <path
        d="M3.12 19H20.88M12 5.52V18.72"
        fill="none"
        stroke="#0EA5E9"
        stroke-opacity="0.52"
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        class="st-ic-lum-prob-curve"
        pathLength="1"
        d="M3.6 18.72C6.24 18.72 7.68 15.6 9 10.56C9.96 6.96 10.8 4.8 12 4.8C13.2 4.8 14.04 6.96 15 10.56C16.32 15.6 17.76 18.72 20.4 18.72"
        fill="none"
        stroke={`url(#${gradCurve})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Crisp sapphire-indigo matrix brackets with clean diagonal focus nodes. */
export function LinearAlgebraLuminous() {
  const uid = nextIconUid();
  const gradBrackets = `${uid}-la-brackets`;
  const gradDiag = `${uid}-la-diag`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradBrackets}
          x1="3.6"
          y1="3.84"
          x2="20.4"
          y2="20.16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#0EA5E9" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient
          id={gradDiag}
          x1="7.2"
          y1="7.2"
          x2="16.8"
          y2="16.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#0284C7" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
      </defs>

      <rect x="5" y="5" width="14" height="14" rx="2.5" fill="#6366F1" fill-opacity="0.1" />
      <path
        d="M6.72 4H5.28C4.36 4 4 4.6 4 5.52V18.48C4 19.4 4.36 20 5.28 20H6.72M17.28 4H18.72C19.64 4 20 4.6 20 5.52V18.48C20 19.4 19.64 20 18.72 20H17.28"
        fill="none"
        stroke={`url(#${gradBrackets})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g fill="#818CF8" fill-opacity="0.72">
        <circle cx="14.88" cy="8.88" r="1.68" />
        <circle cx="9.12" cy="15.12" r="1.68" />
      </g>
      <g fill={`url(#${gradDiag})`}>
        <circle cx="9.12" cy="8.88" r="1.98" />
        <circle cx="14.88" cy="15.12" r="1.98" />
      </g>
    </>
  );
}

/** Crisp emerald-azure rewind clock arc and bold hour/minute hands. */
export function StudyHistoryLuminous() {
  const uid = nextIconUid();
  const gradArc = `${uid}-hist-arc`;
  const gradHands = `${uid}-hist-hands`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradArc}
          x1="4.08"
          y1="4.8"
          x2="20.04"
          y2="20.04"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#10B981" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient
          id={gradHands}
          x1="12"
          y1="8.16"
          x2="14.88"
          y2="13.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#059669" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-lum-history-arc"
        d="M5.16 8.16A8.04 8.04 0 1 1 4.44 14.88M4 4.92V9H7.68"
        fill="none"
        stroke={`url(#${gradArc})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M12 8.16V12.12L14.88 13.8"
        fill="none"
        stroke={`url(#${gradHands})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Crisp concentric azure and indigo target rings with solid coral-orange bullseye. */
export function TargetLuminous() {
  const uid = nextIconUid();
  const gradOuter = `${uid}-tgt-outer`;
  const gradMid = `${uid}-tgt-mid`;
  const gradCore = `${uid}-tgt-core`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradOuter}
          x1="3.6"
          y1="3.6"
          x2="20.4"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={gradMid}
          x1="6.96"
          y1="6.96"
          x2="17.04"
          y2="17.04"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #60A5FA)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-alt-end, #4F46E5)" />
        </linearGradient>
        <linearGradient
          id={gradCore}
          x1="9.6"
          y1="9.6"
          x2="14.4"
          y2="14.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F97316" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <circle
        class="st-ic-target-3"
        cx="12"
        cy="12"
        r="8.52"
        fill="var(--st-icon-accent-start, #3B82F6)"
        fill-opacity="0.1"
        stroke={`url(#${gradOuter})`}
        stroke-width="2"
      />
      <circle
        class="st-ic-target-2"
        cx="12"
        cy="12"
        r="5.16"
        fill="var(--st-icon-accent-alt-start, #6366F1)"
        fill-opacity="0.14"
        stroke={`url(#${gradMid})`}
        stroke-width="2"
      />
      <circle class="st-ic-target-1" cx="12" cy="12" r="2.34" fill={`url(#${gradCore})`} />
    </>
  );
}

/** Crisp orange-to-crimson flame silhouette with sharp sunlit gold inner core. */
export function FlameLuminous() {
  const uid = nextIconUid();
  const gradOuter = `${uid}-flame-outer`;
  const gradInner = `${uid}-flame-inner`;

  const outerD =
    "M12.48 3.12C13.08 6.48 17.76 8.64 18.72 13.2C19.44 17.04 16.44 20.64 12 20.64C7.68 20.64 5.04 17.4 5.4 13.44C5.64 10.92 7.08 9.12 8.4 7.8C8.52 9.72 9.72 10.56 10.56 9.96C10.2 7.2 10.92 4.92 12.48 3.12Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradOuter}
          x1="12"
          y1="2.12"
          x2="12"
          y2="21.64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="50%" stop-color="#EA580C" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient
          id={gradInner}
          x1="12"
          y1="13.44"
          x2="12"
          y2="19.92"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FEF08A" />
          <stop offset="100%" stop-color="#FBBF24" />
        </linearGradient>
      </defs>

      <path
        d={outerD}
        fill={`url(#${gradOuter})`}
        stroke={`url(#${gradOuter})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-lum-flame-inner"
        d="M12.12 13.44C13.68 14.64 14.52 15.96 14.4 17.52C14.28 18.96 13.2 19.92 12 19.92C10.56 19.92 9.6 18.84 9.72 17.4C9.84 15.84 10.8 14.64 12.12 13.44Z"
        fill={`url(#${gradInner})`}
      />
    </>
  );
}

export function PomodoroLuminous() {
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
        stroke={paint}
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        fill={paint}
        fill-opacity="0.15"
        d="M12 7C6 5 3 9 3 14C3 19 7 21 12 21C17 21 21 19 21 14C21 9 18 5 12 7Z"
      />
      <path
        stroke="var(--st-success)"
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        d="M8 4L12 7L16 4M12 7V2"
      />
      <path
        class="st-ic-pomodoro-hand"
        stroke={paint}
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        d="M12 10V14L15 16"
      />
    </>
  );
}

export function HeatmapLuminous() {
  const uid = nextIconUid();
  const paint = `url(#${uid})`;
  return (
    <>
      <defs>
        <linearGradient id={uid} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-system-teal)" />
          <stop offset="100%" stop-color="var(--st-system-green)" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="3"
        width="5"
        height="5"
        rx="1"
        fill="var(--st-system-teal)"
        fill-opacity="0.32"
      />
      <rect
        x="10"
        y="3"
        width="5"
        height="5"
        rx="1"
        fill="var(--st-system-green)"
        fill-opacity="0.68"
      />
      <rect x="17" y="3" width="5" height="5" rx="1" fill={paint} />
      <rect
        x="3"
        y="10"
        width="5"
        height="5"
        rx="1"
        fill="var(--st-system-green)"
        fill-opacity="0.68"
      />
      <rect x="10" y="10" width="5" height="5" rx="1" fill={paint} />
      <rect
        x="17"
        y="10"
        width="5"
        height="5"
        rx="1"
        fill="var(--st-system-teal)"
        fill-opacity="0.32"
      />
      <rect
        x="3"
        y="17"
        width="5"
        height="5"
        rx="1"
        fill="var(--st-system-teal)"
        fill-opacity="0.32"
      />
      <rect
        x="10"
        y="17"
        width="5"
        height="5"
        rx="1"
        fill="var(--st-system-green)"
        fill-opacity="0.68"
      />
      <rect x="17" y="17" width="5" height="5" rx="1" fill={paint} />
    </>
  );
}

export function ProgressLuminous() {
  const uid = nextIconUid();
  const paint = `url(#${uid})`;
  return (
    <>
      <defs>
        <linearGradient id={uid} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-system-teal)" />
          <stop offset="100%" stop-color="var(--st-system-blue)" />
        </linearGradient>
      </defs>
      <path
        stroke="var(--st-system-green)"
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        d="M10 3A9 9 0 0 0 3 10M3 14A9 9 0 0 0 10 21"
      />
      <path
        class="st-ic-progress-arc"
        stroke={paint}
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        d="M14 3C18 4 21 7 21 12C21 17 18 20 14 21"
        pathLength="1"
      />
      <path
        stroke={paint}
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        d="M8 12L11 15L16 9"
      />
    </>
  );
}

/** Crisp teal-emerald vocabulary wordbook with luminous paper trough and white "A" glyph. */
export function VocabLuminous() {
  const uid = nextIconUid();
  const gradCover = `${uid}-vocab-cover`;
  const gradSpine = `${uid}-vocab-spine`;

  return (
    <>
      <defs>
        <linearGradient id={gradCover} x1="4" y1="3" x2="20" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#007A7C" />
        </linearGradient>
        <linearGradient
          id={gradSpine}
          x1="4"
          y1="17"
          x2="20"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#0D9488" />
          <stop offset="100%" stop-color="#115E59" />
        </linearGradient>
      </defs>

      <path d="M5 17H19.5V21H6C4.9 21 4 20.1 4 19C4 17.9 4.9 17 5 17Z" fill="#CCFBF1" />
      <path
        class="st-ic-vocab-cover"
        d="M6 3H18C19.1 3 20 3.9 20 5V17H6C4.9 17 4 17.9 4 19V5C4 3.9 4.9 3 6 3Z"
        fill={`url(#${gradCover})`}
        stroke={`url(#${gradCover})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M4 19C4 20.1 4.9 21 6 21H20"
        fill="none"
        stroke={`url(#${gradSpine})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-vocab-letter">
        <path
          d="M8.2 13.6L12 6.4L15.8 13.6M9.1 12H14.9"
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

/** Crisp accent-linked bilingual "文 / A" luminous strokes with exact duotone grid parity. */
export function TranslateLuminous() {
  const uid = nextIconUid();
  const gradZh = `${uid}-tr-zh`;
  const gradEn = `${uid}-tr-en`;

  return (
    <>
      <defs>
        <linearGradient id={gradZh} x1="3" y1="3" x2="13" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient id={gradEn} x1="13" y1="11" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #2DD4BF)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-alt-end, #0D9488)" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-translate-zh"
        d="M8 3V6M3 6H13M10.6 6C9.9 9.5 7.7 12.3 4 14M5.4 6C6.1 9.5 8.3 12.3 12 14"
        fill="none"
        stroke={`url(#${gradZh})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-translate-en"
        d="M13 21L17 11L21 21M14.2 18H19.8"
        fill="none"
        stroke={`url(#${gradEn})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}
