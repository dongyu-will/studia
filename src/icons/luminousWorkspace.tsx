import { nextIconUid } from "./uid";

/** Crisp teal-cyan community curators with indigo secondary figure and warm amber badge. */
export function CommunityLuminous() {
  const uid = nextIconUid();
  const gradFront = `${uid}-cm-front`;
  const gradBack = `${uid}-cm-back`;
  const gradBadge = `${uid}-cm-badge`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradBack}
          x1="14.4"
          y1="6"
          x2="20.64"
          y2="18.24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient
          id={gradFront}
          x1="3.12"
          y1="5.04"
          x2="15.12"
          y2="19.68"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#0369A1" />
        </linearGradient>
        <linearGradient
          id={gradBadge}
          x1="18"
          y1="3.36"
          x2="20.88"
          y2="6.24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#F59E0B" />
        </linearGradient>
      </defs>

      <circle cx="16.56" cy="8.4" r="2.46" fill={`url(#${gradBack})`} />
      <path
        d="M14.64 18H20.64C20.64 15.66 18.84 13.92 16.56 13.92"
        fill="none"
        stroke={`url(#${gradBack})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <g class="st-ic-comm-front">
        <circle cx="9.12" cy="7.92" r="2.88" fill={`url(#${gradFront})`} />
        <path
          d="M3.12 19.68C3.12 16.38 5.76 13.8 9.12 13.8C12.48 13.8 15.12 16.38 15.12 19.68Z"
          fill={`url(#${gradFront})`}
        />
      </g>
      <circle class="st-ic-comm-badge" cx="19.44" cy="4.8" r="1.5" fill={`url(#${gradBadge})`} />
    </>
  );
}

/** Crisp indigo-violet token import dock with bold azure descending arrow. */
export function ImportCodeLuminous() {
  const uid = nextIconUid();
  const gradTray = `${uid}-ic-tray`;
  const gradArrow = `${uid}-ic-arrow`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradTray}
          x1="3.36"
          y1="14.4"
          x2="20.64"
          y2="20.64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="100%" stop-color="#4338CA" />
        </linearGradient>
        <linearGradient
          id={gradArrow}
          x1="12"
          y1="3.12"
          x2="12"
          y2="13.92"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
      </defs>

      <path
        d="M3 14.4V17.76C3 19.36 4.64 21 6.24 21H17.76C19.36 21 21 19.36 21 17.76V14.4"
        fill="none"
        stroke={`url(#${gradTray})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="st-ic-import-arrow">
        <path
          d="M12 3.12V13.44M7.92 9.6L12 13.68L16.08 9.6"
          fill="none"
          stroke={`url(#${gradArrow})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <path
        d="M8.88 17H15.12"
        fill="none"
        stroke={`url(#${gradTray})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Crisp cobalt printer body with sky feed paper and high-contrast output page. */
export function PrintLuminous() {
  const uid = nextIconUid();
  const gradBody = `${uid}-pr-body`;
  const gradPaper = `${uid}-pr-paper`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradBody}
          x1="2.88"
          y1="7.44"
          x2="21.12"
          y2="16.32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
        <linearGradient
          id={gradPaper}
          x1="6.24"
          y1="2.88"
          x2="17.76"
          y2="7.44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#93C5FD" />
          <stop offset="100%" stop-color="#60A5FA" />
        </linearGradient>
      </defs>

      <rect x="6" y="3" width="12" height="5" rx="1.32" fill={`url(#${gradPaper})`} />
      <rect x="3" y="7" width="18" height="9" rx="2.64" fill={`url(#${gradBody})`} />
      <circle cx="17.28" cy="10.8" r="1.08" fill="#FFFFFF" />
      <g class="st-ic-print-sheet">
        <rect
          x="6"
          y="13"
          width="12"
          height="8"
          rx="1.68"
          fill="#FFFFFF"
          stroke="#2563EB"
          stroke-width="2"
        />
        <path
          d="M8.64 17H15.36"
          fill="none"
          stroke="#2563EB"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Crisp amber-orange pushpin with sharp steel needle. */
export function PinLuminous() {
  const uid = nextIconUid();
  const gradPin = `${uid}-pin-head`;
  const gradNeedle = `${uid}-pin-tip`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradPin}
          x1="7.44"
          y1="9.36"
          x2="20.64"
          y2="9.84"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
        <linearGradient
          id={gradNeedle}
          x1="10.92"
          y1="13.08"
          x2="3.84"
          y2="20.16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#EA580C" />
          <stop offset="100%" stop-color="#B45309" />
        </linearGradient>
      </defs>

      <g class="st-ic-pin-body">
        <path
          d="M10.92 13.08L3.84 20.16"
          fill="none"
          stroke={`url(#${gradNeedle})`}
          stroke-width="2"
          stroke-linecap="round"
        />
        <path
          d="M14.16 3.36L20.64 9.84L17.88 11.4L15.36 13.92L14.64 16.56L7.44 9.36L10.08 8.64L12.6 6.12L14.16 3.36Z"
          fill={`url(#${gradPin})`}
        />
        <path
          d="M12.6 6.12L17.88 11.4"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}

/** Crisp 4-tile asymmetric Bento layout grid in indigo, azure, teal, and cobalt. */
export function LayoutGridLuminous() {
  const uid = nextIconUid();
  const gradA = `${uid}-lg-a`;
  const gradB = `${uid}-lg-b`;
  const gradC = `${uid}-lg-c`;
  const gradD = `${uid}-lg-d`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradA}
          x1="2.88"
          y1="3.12"
          x2="13.2"
          y2="10.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#818CF8" />
          <stop offset="100%" stop-color="#4F46E5" />
        </linearGradient>
        <linearGradient
          id={gradB}
          x1="15.36"
          y1="3.12"
          x2="21.12"
          y2="10.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient
          id={gradC}
          x1="2.88"
          y1="13.2"
          x2="8.64"
          y2="20.88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0D9488" />
        </linearGradient>
        <linearGradient
          id={gradD}
          x1="10.8"
          y1="13.2"
          x2="21.12"
          y2="20.88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#60A5FA" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
      </defs>

      <rect
        class="st-ic-bento-1"
        x="3"
        y="3"
        width="10"
        height="8"
        rx="2.4"
        fill={`url(#${gradA})`}
      />
      <rect
        class="st-ic-bento-2"
        x="15"
        y="3"
        width="6"
        height="8"
        rx="2.4"
        fill={`url(#${gradB})`}
      />
      <rect
        class="st-ic-bento-3"
        x="3"
        y="13"
        width="6"
        height="8"
        rx="2.4"
        fill={`url(#${gradC})`}
      />
      <rect
        class="st-ic-bento-4"
        x="11"
        y="13"
        width="10"
        height="8"
        rx="2.4"
        fill={`url(#${gradD})`}
      />
    </>
  );
}

/** Crisp full-scale Command (⌘) glyph in vibrant azure-cobalt gradient. */
export function ShortcutLuminous() {
  const uid = nextIconUid();
  const gradCmd = `${uid}-sc-cmd`;

  return (
    <>
      <defs>
        <linearGradient
          id={gradCmd}
          x1="3.84"
          y1="3.6"
          x2="20.16"
          y2="20.4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#1D4ED8" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-keycap"
        d="M9 9.12V6.24C9 4.78 7.94 3.6 6.48 3.6C5.02 3.6 3.84 4.78 3.84 6.24C3.84 7.7 5.02 9 6.48 9H17.52C18.98 9 20.16 7.7 20.16 6.24C20.16 4.78 18.98 3.6 17.52 3.6C16.06 3.6 15 4.78 15 6.24V17.76C15 19.22 16.06 20.4 17.52 20.4C18.98 20.4 20.16 19.22 20.16 17.76C20.16 16.3 18.98 15 17.52 15H6.48C5.02 15 3.84 16.3 3.84 17.76C3.84 19.22 5.02 20.4 6.48 20.4C7.94 20.4 9 19.22 9 17.76V9.12Z"
        fill="none"
        stroke={`url(#${gradCmd})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}
