import { nextIconUid } from "./uid";

/** Deep indigo-violet squircle overlapped by teal-cyan shard with cerulean bloom and luminous integral. */
export function CalculusLuminous() {
  const uid = nextIconUid();
  const clipBadge = `${uid}-calc-clip`;
  const gradBadge = `${uid}-calc-badge`;
  const gradShard = `${uid}-calc-shard`;
  const gradBloom = `${uid}-calc-bloom`;

  return (
    <>
      <defs>
        <clipPath id={clipBadge}>
          <rect x="2.6" y="2.6" width="14.8" height="14.8" rx="4.2" />
        </clipPath>
        <linearGradient
          id={gradBadge}
          x1="2.6"
          y1="2.6"
          x2="17.4"
          y2="17.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
        <linearGradient
          id={gradShard}
          x1="16.5"
          y1="3"
          x2="5"
          y2="16.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.45" />
        </linearGradient>
        <radialGradient id={gradBloom} cx="10.2" cy="10" r="6.6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A5F3FC" stop-opacity="0.58" />
          <stop offset="60%" stop-color="#818CF8" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#818CF8" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect x="2.6" y="2.6" width="14.8" height="14.8" rx="4.2" fill={`url(#${gradBadge})`} />
      <g clip-path={`url(#${clipBadge})`}>
        <path
          d="M17.8 2.2V12.4C14.1 13.1 10.6 14.8 7.8 17.8H2.2C4.9 11.4 10.4 5.9 17.8 2.2Z"
          fill={`url(#${gradShard})`}
        />
        <circle cx="10.2" cy="10" r="6.6" fill={`url(#${gradBloom})`} />
        <path
          d="M12.2 4.9C11.0 4.3 9.9 5.0 9.6 6.6L8.2 13.4C7.9 15.0 6.8 15.7 5.6 15.1"
          stroke="#67E8F9"
          stroke-opacity="0.45"
          stroke-width="3.2"
          stroke-linecap="round"
        />
      </g>
      <path
        d="M12.4 6.2H14.6M5.4 13.8H7.6"
        stroke="#E0E7FF"
        stroke-opacity="0.82"
        stroke-width="1.5"
        stroke-linecap="round"
      />
      <path
        class="st-ic-lum-calc-int"
        pathLength="1"
        d="M12.2 4.9C11.0 4.3 9.9 5.0 9.6 6.6L8.2 13.4C7.9 15.0 6.8 15.7 5.6 15.1"
        stroke="#FFFFFF"
        stroke-width="1.85"
        stroke-linecap="round"
      />
    </>
  );
}

/** Teal-cyan-indigo Gaussian distribution area with sunlit aqua peak bloom and crisp bell curve. */
export function ProbabilityLuminous() {
  const uid = nextIconUid();
  const clipArea = `${uid}-prob-clip`;
  const gradArea = `${uid}-prob-area`;
  const gradPeak = `${uid}-prob-peak`;
  const gradCurve = `${uid}-prob-curve`;

  const areaD =
    "M3.0 15.6C5.2 15.6 6.4 13.0 7.5 8.8C8.3 5.8 9.0 4.0 10.0 4.0C11.0 4.0 11.7 5.8 12.5 8.8C13.6 13.0 14.8 15.6 17.0 15.6Z";

  return (
    <>
      <defs>
        <clipPath id={clipArea}>
          <path d={areaD} />
        </clipPath>
        <linearGradient
          id={gradArea}
          x1="3"
          y1="4.0"
          x2="17"
          y2="15.6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.58" />
          <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.5" />
          <stop offset="100%" stop-color="#6366F1" stop-opacity="0.56" />
        </linearGradient>
        <radialGradient id={gradPeak} cx="10" cy="6.8" r="5.2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A7F3D0" stop-opacity="0.86" />
          <stop offset="55%" stop-color="#67E8F9" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#67E8F9" stop-opacity="0" />
        </radialGradient>
        <linearGradient
          id={gradCurve}
          x1="3"
          y1="15.6"
          x2="17"
          y2="15.6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#0D9488" />
          <stop offset="50%" stop-color="#0284C7" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
      </defs>

      <path d={areaD} fill={`url(#${gradArea})`} />
      <g clip-path={`url(#${clipArea})`}>
        <circle cx="10" cy="6.8" r="5.2" fill={`url(#${gradPeak})`} />
      </g>
      <path
        d="M2.6 15.8H17.4M10 4.6V15.6"
        fill="none"
        stroke="#0EA5E9"
        stroke-opacity="0.42"
        stroke-width="1.3"
        stroke-linecap="round"
      />
      <path
        class="st-ic-lum-prob-curve"
        pathLength="1"
        d="M3.0 15.6C5.2 15.6 6.4 13.0 7.5 8.8C8.3 5.8 9.0 4.0 10.0 4.0C11.0 4.0 11.7 5.8 12.5 8.8C13.6 13.0 14.8 15.6 17.0 15.6"
        fill="none"
        stroke={`url(#${gradCurve})`}
        stroke-width="1.95"
        stroke-linecap="round"
      />
    </>
  );
}

/** Sapphire-indigo matrix field with cobalt-cyan brackets and luminous diagonal focus nodes. */
export function LinearAlgebraLuminous() {
  const uid = nextIconUid();
  const gradBg = `${uid}-la-bg`;
  const gradBrackets = `${uid}-la-brackets`;
  const gradDiag = `${uid}-la-diag`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradBg}
          x1="4.4"
          y1="3.9"
          x2="15.6"
          y2="16.1"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#6366F1" stop-opacity="0.32" />
        </linearGradient>
        <linearGradient
          id={gradBrackets}
          x1="3"
          y1="3.2"
          x2="17"
          y2="16.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#0EA5E9" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient id={gradDiag} x1="6" y1="6" x2="14" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#06B6D4" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
      </defs>

      <rect x="4.4" y="3.9" width="11.2" height="12.2" rx="2.2" fill={`url(#${gradBg})`} />
      <path
        d="M5.6 3.2H4.4C3.63 3.2 3.0 3.83 3.0 4.6V15.4C3.0 16.17 3.63 16.8 4.4 16.8H5.6M14.4 3.2H15.6C16.37 3.2 17.0 3.83 17.0 4.6V15.4C17.0 16.17 16.37 16.8 15.6 16.8H14.4"
        fill="none"
        stroke={`url(#${gradBrackets})`}
        stroke-width="1.8"
        stroke-linecap="round"
      />
      <g fill="#818CF8" fill-opacity="0.52">
        <circle cx="12.4" cy="7.4" r="1.35" />
        <circle cx="7.6" cy="12.6" r="1.35" />
      </g>
      <g fill={`url(#${gradDiag})`}>
        <circle cx="7.6" cy="7.4" r="1.55" />
        <circle cx="12.4" cy="12.6" r="1.55" />
      </g>
    </>
  );
}

/** Emerald-teal translucent clock disc with counter-clockwise rewind arc and mint center glow. */
export function StudyHistoryLuminous() {
  const uid = nextIconUid();
  const gradHalo = `${uid}-hist-halo`;
  const gradArc = `${uid}-hist-arc`;
  const gradHands = `${uid}-hist-hands`;

  return (
    <>
      <defs>
        <radialGradient id={gradHalo} cx="10" cy="10" r="6.7" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A7F3D0" stop-opacity="0.65" />
          <stop offset="65%" stop-color="#34D399" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0.16" />
        </radialGradient>
        <linearGradient
          id={gradArc}
          x1="3.4"
          y1="4"
          x2="16.7"
          y2="16.7"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#10B981" />
          <stop offset="100%" stop-color="#0EA5E9" />
        </linearGradient>
        <linearGradient
          id={gradHands}
          x1="10"
          y1="6.8"
          x2="12.4"
          y2="11.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#059669" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>

      <circle cx="10" cy="10" r="6.7" fill={`url(#${gradHalo})`} />
      <path
        class="st-ic-lum-history-arc"
        d="M4.3 6.8A6.7 6.7 0 1 1 3.7 12.4M3.4 4.1V7.1H6.4"
        fill="none"
        stroke={`url(#${gradArc})`}
        stroke-width="1.85"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M10 6.8V10.1L12.4 11.5"
        fill="none"
        stroke={`url(#${gradHands})`}
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Concentric translucent sapphire-indigo rings overlapping a warm coral-orange bullseye core. */
export function TargetLuminous() {
  const uid = nextIconUid();
  const gradOuter = `${uid}-tgt-outer`;
  const gradMid = `${uid}-tgt-mid`;
  const gradCore = `${uid}-tgt-core`;

  return (
    <>
      <defs>
        <radialGradient id={gradOuter} cx="10" cy="10" r="7.1" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#818CF8" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#3B82F6" stop-opacity="0.28" />
        </radialGradient>
        <radialGradient id={gradMid} cx="10" cy="10" r="4.3" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.46" />
          <stop offset="100%" stop-color="#6366F1" stop-opacity="0.54" />
        </radialGradient>
        <linearGradient id={gradCore} x1="8" y1="8" x2="12" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FF8A00" />
          <stop offset="100%" stop-color="#FF3B30" />
        </linearGradient>
      </defs>

      <circle class="st-ic-target-3" cx="10" cy="10" r="7.1" fill={`url(#${gradOuter})`} />
      <circle class="st-ic-target-2" cx="10" cy="10" r="4.3" fill={`url(#${gradMid})`} />
      <circle class="st-ic-target-1" cx="10" cy="10" r="2.05" fill={`url(#${gradCore})`} />
    </>
  );
}

/** Coral-red to amber flame with rose-magenta swirl, warm gold-white inner ember, and peach halo. */
export function FlameLuminous() {
  const uid = nextIconUid();
  const clipOuter = `${uid}-flame-clip`;
  const gradOuter = `${uid}-flame-outer`;
  const gradSwirl = `${uid}-flame-swirl`;
  const gradHalo = `${uid}-flame-halo`;
  const gradInner = `${uid}-flame-inner`;

  const outerD =
    "M10.4 2.6C10.9 5.4 14.8 7.2 15.6 11.0C16.2 14.2 13.7 17.2 10.0 17.2C6.4 17.2 4.2 14.5 4.5 11.2C4.7 9.1 5.9 7.6 7.0 6.5C7.1 8.1 8.1 8.8 8.8 8.3C8.5 6.0 9.1 4.1 10.4 2.6Z";

  return (
    <>
      <defs>
        <clipPath id={clipOuter}>
          <path d={outerD} />
        </clipPath>
        <linearGradient
          id={gradOuter}
          x1="10"
          y1="2.6"
          x2="10"
          y2="17.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FFB800" />
          <stop offset="48%" stop-color="#FF7A00" />
          <stop offset="100%" stop-color="#FF3B30" />
        </linearGradient>
        <radialGradient id={gradSwirl} cx="13.4" cy="14.2" r="5.8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FF4D8D" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#FF4D8D" stop-opacity="0" />
        </radialGradient>
        <radialGradient id={gradHalo} cx="10" cy="13.8" r="4.6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFE4E6" stop-opacity="0.78" />
          <stop offset="55%" stop-color="#FDA4AF" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#FDA4AF" stop-opacity="0" />
        </radialGradient>
        <linearGradient
          id={gradInner}
          x1="10"
          y1="11.2"
          x2="10"
          y2="16.6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FFFBEB" />
          <stop offset="55%" stop-color="#FDE047" />
          <stop offset="100%" stop-color="#FB923C" />
        </linearGradient>
      </defs>

      <path d={outerD} fill={`url(#${gradOuter})`} />
      <g clip-path={`url(#${clipOuter})`}>
        <circle cx="13.4" cy="14.2" r="5.8" fill={`url(#${gradSwirl})`} />
        <circle cx="10" cy="13.8" r="4.6" fill={`url(#${gradHalo})`} />
      </g>
      <path
        class="st-ic-lum-flame-inner"
        d="M10.1 11.2C11.4 12.2 12.1 13.3 12.0 14.6C11.9 15.8 11.0 16.6 10.0 16.6C8.8 16.6 8.0 15.7 8.1 14.5C8.2 13.2 9.0 12.2 10.1 11.2Z"
        fill={`url(#${gradInner})`}
      />
    </>
  );
}
