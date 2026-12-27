import { nextIconUid } from "./uid";

/** Crisp azure info badge with pure white inner stem and dot. */
export function InfoLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-info`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <circle
        cx="12"
        cy="12"
        r="9"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
      />
      <path
        class="st-ic-info-stem"
        d="M12 11V16"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle cx="12" cy="8" r="1.2" fill="#FFFFFF" />
    </>
  );
}

/** Warm amber-orange warning triangle with pure white exclamation glyph. */
export function WarningLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-warn`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="3" y1="3" x2="21" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FBBF24" />
          <stop offset="100%" stop-color="#EA580C" />
        </linearGradient>
      </defs>

      <path
        d="M10.4 4.2L3.2 17.4C2.5 18.7 3.4 20 4.9 20H19.1C20.6 20 21.5 18.7 20.8 17.4L13.6 4.2C12.9 2.9 11.1 2.9 10.4 4.2Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <g class="st-ic-warning-mark">
        <path d="M12 9V13" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" />
        <circle cx="12" cy="16.5" r="1.15" fill="#FFFFFF" />
      </g>
    </>
  );
}

/** Crimson-rose critical alert circle with crisp white exclamation mark. */
export function WarningCircleLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-warncirc`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <circle
        cx="12"
        cy="12"
        r="9"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
      />
      <g class="st-ic-warning-mark">
        <path d="M12 8V12" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" />
        <circle cx="12" cy="16" r="1.2" fill="#FFFFFF" />
      </g>
    </>
  );
}

/** Emerald-teal completion circle with crisp white checkmark. */
export function CheckCircleLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-chkcirc`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#34D399" />
          <stop offset="100%" stop-color="#059669" />
        </linearGradient>
      </defs>

      <circle
        cx="12"
        cy="12"
        r="9"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
      />
      <path
        class="st-ic-check-mark"
        pathLength="1"
        d="M8.5 12.2L11 14.7L15.8 9.5"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Saturated azure-indigo play triangle. */
export function PlayLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-play`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="7" y1="4" x2="19" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-play-tri"
        d="M7 5.2C7 4.4 7.9 3.9 8.6 4.4L19 11.1C19.6 11.5 19.6 12.5 19 12.9L8.6 19.6C7.9 20.1 7 19.6 7 18.8V5.2Z"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Saturated indigo-blue dual pause bars. */
export function PauseLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-pause`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="6" y1="4" x2="18" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
      </defs>

      <rect
        class="st-ic-pause-bar"
        x="6"
        y="4"
        width="4"
        height="16"
        rx="1.5"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
      />
      <rect
        class="st-ic-pause-bar"
        x="14"
        y="4"
        width="4"
        height="16"
        rx="1.5"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
      />
    </>
  );
}

/** Saturated coral-crimson rounded stop square. */
export function StopLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-stop`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="5" y1="5" x2="19" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <rect
        class="st-ic-stop-box"
        x="5"
        y="5"
        width="14"
        height="14"
        rx="3"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
      />
    </>
  );
}

/** Cobalt-cyan video circle with crisp white centered play triangle. */
export function PlayCircleLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-playcirc`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #0EA5E9)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #1D4ED8)" />
        </linearGradient>
      </defs>

      <circle
        cx="12"
        cy="12"
        r="9"
        fill={`url(#${grad})`}
        stroke={`url(#${grad})`}
        stroke-width="2"
      />
      <path
        class="st-ic-play-tri"
        d="M10 8.8C10 8.3 10.6 8 11 8.3L16 11.5C16.4 11.7 16.4 12.3 16 12.5L11 15.7C10.6 16 10 15.7 10 15.2V8.8Z"
        fill="#FFFFFF"
      />
    </>
  );
}

/** Crisp azure counter-clockwise reset arc over soft ambient disc. */
export function RotateCcwLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-rccw`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #0EA5E9)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
      </defs>

      <circle
        cx="12"
        cy="12"
        r="8"
        fill="var(--st-icon-accent-start, #3B82F6)"
        fill-opacity="0.1"
      />
      <g class="st-ic-rotate-ccw">
        <path
          d="M5.28 8.16A7.8 7.8 0 1 1 4.44 13.92M5 4.56V8H8.4"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Crisp indigo-cyan clockwise redo arc over soft ambient disc. */
export function RotateCwLuminous() {
  const uid = nextIconUid();
  const grad = `${uid}-rcw`;

  return (
    <>
      <defs>
        <linearGradient id={grad} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #4F46E5)" />
        </linearGradient>
      </defs>

      <circle
        cx="12"
        cy="12"
        r="8"
        fill="var(--st-icon-accent-start, #4F46E5)"
        fill-opacity="0.1"
      />
      <g class="st-ic-rotate-cw">
        <path
          d="M18.72 8.16A7.8 7.8 0 1 0 19.56 13.92M19 4.56V8H15.6"
          fill="none"
          stroke={`url(#${grad})`}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  );
}

/** Crisp teal-emerald double checkmarks for read-all confirmation. */
export function CheckDoubleLuminous() {
  const uid = nextIconUid();
  const gradBack = `${uid}-chk2-b`;
  const gradFront = `${uid}-chk2-f`;

  return (
    <>
      <defs>
        <linearGradient id={gradBack} x1="3" y1="8" x2="15" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="100%" stop-color="#0D9488" />
        </linearGradient>
        <linearGradient
          id={gradFront}
          x1="10"
          y1="8"
          x2="21"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="#34D399" />
          <stop offset="100%" stop-color="#059669" />
        </linearGradient>
      </defs>

      <path
        d="M3 13L7 17L15 8"
        fill="none"
        stroke={`url(#${gradBack})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-check-mark"
        pathLength="1"
        d="M10.5 14.5L13 17L21 8"
        fill="none"
        stroke={`url(#${gradFront})`}
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  );
}

/** Crisp azure-cobalt acoustic speaker with layered teal-sky sound waves. */
export function VolumeLuminous() {
  const uid = nextIconUid();
  const gradCone = `${uid}-vol-cone`;
  const gradWave1 = `${uid}-vol-w1`;
  const gradWave2 = `${uid}-vol-w2`;

  return (
    <>
      <defs>
        <linearGradient id={gradCone} x1="3" y1="5" x2="11" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--st-icon-accent-start, #0EA5E9)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-end, #2563EB)" />
        </linearGradient>
        <linearGradient
          id={gradWave1}
          x1="14"
          y1="8"
          x2="16"
          y2="16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-mid, #2DD4BF)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-start, #0EA5E9)" />
        </linearGradient>
        <linearGradient
          id={gradWave2}
          x1="17"
          y1="5"
          x2="21"
          y2="19"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stop-color="var(--st-icon-accent-alt-start, #38BDF8)" />
          <stop offset="100%" stop-color="var(--st-icon-accent-alt-end, #4F46E5)" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-vol-cone"
        d="M11 5L6 9H4C3.45 9 3 9.45 3 10V14C3 14.55 3.45 15 4 15H6L11 19V5Z"
        fill={`url(#${gradCone})`}
        stroke={`url(#${gradCone})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        class="st-ic-vol-wave-1"
        d="M14.6 8.5A5 5 0 0 1 14.6 15.5"
        fill="none"
        stroke={`url(#${gradWave1})`}
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        class="st-ic-vol-wave-2"
        d="M17.6 5.4A9.5 9.5 0 0 1 17.6 18.6"
        fill="none"
        stroke={`url(#${gradWave2})`}
        stroke-width="2"
        stroke-linecap="round"
      />
    </>
  );
}

/** Muted slate speaker cone paired with a crisp crimson-rose cross mark. */
export function VolumeOffLuminous() {
  const uid = nextIconUid();
  const gradCone = `${uid}-voloff-cone`;
  const gradMute = `${uid}-voloff-x`;

  return (
    <>
      <defs>
        <linearGradient id={gradCone} x1="3" y1="5" x2="11" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#64748B" />
          <stop offset="100%" stop-color="#475569" />
        </linearGradient>
        <linearGradient id={gradMute} x1="15" y1="9" x2="20" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FB7185" />
          <stop offset="100%" stop-color="#E11D48" />
        </linearGradient>
      </defs>

      <path
        class="st-ic-vol-cone"
        d="M11 5L6 9H4C3.45 9 3 9.45 3 10V14C3 14.55 3.45 15 4 15H6L11 19V5Z"
        fill={`url(#${gradCone})`}
        stroke={`url(#${gradCone})`}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <g class="st-ic-vol-mute">
        <path
          d="M15 9.5L20 14.5M20 9.5L15 14.5"
          fill="none"
          stroke={`url(#${gradMute})`}
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </>
  );
}
