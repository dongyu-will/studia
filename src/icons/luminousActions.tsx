import { nextIconUid } from "./uid";

/** Crisp azure pencil with sharp coral eraser tip and saturated baseline. */
export function EditLuminous() {
  const uid = nextIconUid();
  const gradShaft = `${uid}-edit-shaft`;
  const gradEraser = `${uid}-edit-eraser`;
  const gradLine = `${uid}-edit-line`;

  const penD =
    "M15.48 4.08C16.38 3.18 17.82 3.18 18.72 4.08L19.92 5.28C20.82 6.18 20.82 7.62 19.92 8.52L10.08 18.36L4.8 19.44L5.88 14.16L15.48 4.08Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradShaft}
          x1="4.8"
          y1="19.44"
          x2="19.92"
          y2="4.08"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #3B82F6)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #1D4ED8)" />
        </linearGradient>
        <linearGradient
          id={gradEraser}
          x1="13.8"
          y1="3.36"
          x2="20.64"
          y2="10.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient
          id={gradLine}
          x1="3.84"
          y1="19.92"
          x2="20.16"
          y2="19.92"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-mid, #0EA5E9)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-edit-line"
        pathLength="1"
        d="M3.84 20H20.16"
        fill="none"
        stroke={`url(#${gradLine})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-edit-pen">
        <path
          d={penD}
          fill={`url(#${gradShaft})`}
          stroke={`url(#${gradShaft})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M15.48 4.08C16.38 3.18 17.82 3.18 18.72 4.08L19.92 5.28C20.82 6.18 20.82 7.62 19.92 8.52L17.88 10.56L13.44 6.12Z"
          fill={`url(#${gradEraser})`}
          stroke={`url(#${gradEraser})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M13.44 6.12L17.88 10.56"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Crisp crimson bin with orange-rose lid and opaque white vertical ribs. */
export function TrashLuminous() {
  const uid = nextIconUid();
  const gradBin = `${uid}-trash-bin`;
  const gradLid = `${uid}-trash-lid`;

  const binD =
    "M6 7H18L17.04 18.12C16.9 19.54 15.71 21 14.28 21H9.72C8.29 21 7.1 19.54 6.96 18.12L6 7Z";

  return (
    <>
      <defs>
        <linearGradient
          id={gradBin}
          x1="6"
          y1="6.72"
          x2="18"
          y2="20.64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F43F5E" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
        <linearGradient
          id={gradLid}
          x1="4.32"
          y1="3.6"
          x2="19.68"
          y2="6.72"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F97316" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <path
        d={binD}
        fill={`url(#${gradBin})`}
        stroke={`url(#${gradBin})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M10 10.56V16.56M14 10.56V16.56"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-trash-lid">
        <path
          d="M9 6V4.92C9 4.19 9.71 4 10.44 4H13.56C14.29 4 15 4.19 15 4.92V6"
          fill="none"
          stroke={`url(#${gradLid})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M4.32 6H19.68"
          fill="none"
          stroke={`url(#${gradLid})`}
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Crisp azure-to-indigo circular sync arrow. */
export function RefreshLuminous() {
  const uid = nextIconUid();
  const gradRing = `${uid}-ref-ring`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradRing}
          x1="4.08"
          y1="4.08"
          x2="19.92"
          y2="19.92"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #0EA5E9)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
      </defs>

      <g class="st-ic-refresh-ring">
        <path
          d="M18.72 8.16A7.8 7.8 0 1 0 19.56 13.92M19 4.56V8H15.6"
          fill="none"
          stroke={`url(#${gradRing})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Crisp teal hub connected to solid azure and emerald share nodes. */
export function ShareLuminous() {
  const uid = nextIconUid();
  const gradLink = `${uid}-share-link`;
  const gradHub = `${uid}-share-hub`;
  const gradTop = `${uid}-share-top`;
  const gradLow = `${uid}-share-low`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradLink}
          x1="6.48"
          y1="12"
          x2="17.52"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#0D9488" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient
          id={gradHub}
          x1="2.6"
          y1="8.12"
          x2="10.36"
          y2="15.88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#0D9488" />
        </linearGradient>
        <linearGradient
          id={gradTop}
          x1="13.88"
          y1="2.36"
          x2="21.16"
          y2="9.64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradLow}
          x1="13.88"
          y1="14.36"
          x2="21.16"
          y2="21.64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#10B981" />
          <stop offset="100%" stop-color="#059669" />
        </linearGradient>
      </defs>

      <path
        d="M9.12 10.68L15.24 7.2M9.12 13.32L15.24 16.8"
        fill="none"
        stroke={`url(#${gradLink})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle cx="6.48" cy="12" r="3.88" fill={`url(#${gradHub})`} />
      <g class="st-ic-share-node-1">
        <circle cx="17.52" cy="6" r="3.64" fill={`url(#${gradTop})`} />
      </g>
      <g class="st-ic-share-node-2">
        <circle cx="17.52" cy="18" r="3.64" fill={`url(#${gradLow})`} />
      </g>
    </>
  );
}

/** Crisp indigo-cobalt dock U-tray with bold azure rising arrow. */
export function UploadLuminous() {
  const uid = nextIconUid();
  const gradTray = `${uid}-up-tray`;
  const gradArrow = `${uid}-up-arrow`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradTray}
          x1="3.84"
          y1="14.64"
          x2="20.16"
          y2="20.16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #6366F1)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={gradArrow}
          x1="12"
          y1="4.08"
          x2="12"
          y2="15.12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <path
        d="M4 14.64V17.28C4 18.88 5.12 20 6.72 20H17.28C18.88 20 20 18.88 20 17.28V14.64"
        fill="none"
        stroke={`url(#${gradTray})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="st-ic-upload-arrow">
        <path
          d="M12 14.88V4.56M7.68 8.64L12 4.32L16.32 8.64"
          fill="none"
          stroke={`url(#${gradArrow})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Crisp indigo-violet sidebar frame with deep contrast left rail and white handles. */
export function SidebarLuminous() {
  const uid = nextIconUid();
  const clipFrame = `${uid}-sb-clip`;
  const gradFrame = `${uid}-sb-frame`;
  const gradRail = `${uid}-sb-rail`;

  return (
    <>
      <defs>
        <clipPath id={clipFrame}>
          <rect x="2" y="3" width="20" height="18" rx="4.36" />
        </clipPath>
        <linearGradient id={gradFrame} x1="9" y1="3" x2="22" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
        <linearGradient id={gradRail} x1="2" y1="3" x2="9" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#4338CA" />
          <stop offset="100%" stop-color="#312E81" />
        </linearGradient>
      </defs>

      <rect x="2" y="3" width="20" height="18" rx="4.36" fill={`url(#${gradFrame})`} />
      <g clip-path={`url(#${clipFrame})`}>
        <g class="st-ic-sidebar-rail">
          <rect x="2" y="3" width="7" height="18" fill={`url(#${gradRail})`} />
          <path
            d="M4.8 9H6.4M4.8 12H6.4"
            fill="none"
            stroke="#FFFFFF"
            stroke-width="2"
            stroke-linecap="round"
          />
        </g>
      </g>
    </>
  );
}

/** Crisp azure-to-indigo paragraph format lines with a highlighted first-line indent arrow. */
export function ParagraphFormatLuminous() {
  const uid = nextIconUid();
  const gradIndent = `${uid}-fmt-indent`;
  const gradLines = `${uid}-fmt-lines`;

  return (
    <>
      <defs>
        <linearGradient id={gradIndent} x1="4" y1="5" x2="7" y2="9" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient id={gradLines} x1="4" y1="7" x2="20" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #6366F1)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-format-indent"
        d="M4 5L7 7L4 9"
        fill="none"
        stroke={`url(#${gradIndent})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-format-l1"
        d="M11 7H20"
        fill="none"
        stroke={`url(#${gradLines})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        d="M4 13H20"
        fill="none"
        stroke={`url(#${gradLines})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        d="M4 19H16"
        fill="none"
        stroke={`url(#${gradLines})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Azure-to-indigo paper plane with crisp shaded lower wing and white center fold. */
export function SendLuminous() {
  const uid = nextIconUid();
  const gradMain = `${uid}-send-main`;
  const gradWing = `${uid}-send-wing`;

  return (
    <>
      <defs>
        <linearGradient id={gradMain} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient id={gradWing} x1="10" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #6366F1)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #1D4ED8)" />
        </linearGradient>
      </defs>

      <g class="st-ic-send-plane">
        <path
          d="M21 3L3 10L10 14L14 21L21 3Z"
          fill={`url(#${gradMain})`}
          stroke={`url(#${gradMain})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M21 3L10 14L14 21L21 3Z"
          fill={`url(#${gradWing})`}
          stroke={`url(#${gradWing})`}
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M19 5L10 14"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Teal-to-cobalt converging merge branches uniting into a bold downward output arrow. */
export function MergeLuminous() {
  const uid = nextIconUid();
  const gradRight = `${uid}-merge-r`;
  const gradLeft = `${uid}-merge-l`;
  const gradOut = `${uid}-merge-out`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradRight}
          x1="19"
          y1="4"
          x2="12"
          y2="14"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#6366F1" />
        </linearGradient>
        <linearGradient id={gradLeft} x1="5" y1="4" x2="12" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient id={gradOut} x1="8" y1="14" x2="16" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-merge-r"
        d="M19 4V6C19 10 12 10 12 14"
        fill="none"
        stroke={`url(#${gradRight})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        class="st-ic-merge-l"
        d="M5 4V6C5 10 12 10 12 14"
        fill="none"
        stroke={`url(#${gradLeft})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-merge-out">
        <path
          d="M12 14V20M8 16L12 20L16 16"
          fill="none"
          stroke={`url(#${gradOut})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Indigo-violet opposing arrows squeezing a bright cyan central sheet divider. */
export function CompressLuminous() {
  const uid = nextIconUid();
  const gradBar = `${uid}-cmp-bar`;
  const gradArrow = `${uid}-cmp-arr`;

  return (
    <>
      <defs>
        <linearGradient id={gradBar} x1="4" y1="12" x2="20" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
        <linearGradient id={gradArrow} x1="9" y1="2" x2="15" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-compress-bar"
        d="M4 12H20"
        fill="none"
        stroke={`url(#${gradBar})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-compress-top">
        <path
          d="M12 2V7M9 4L12 7L15 4"
          fill="none"
          stroke={`url(#${gradArrow})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <g class="st-ic-compress-bot">
        <path
          d="M12 22V17M9 20L12 17L15 20"
          fill="none"
          stroke={`url(#${gradArrow})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}
