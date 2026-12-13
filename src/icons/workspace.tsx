import { IconBase } from "./IconBase";
import {
  CommunityLuminous,
  ImportCodeLuminous,
  LayoutGridLuminous,
  PinLuminous,
  PrintLuminous,
  ShortcutLuminous,
} from "./luminousWorkspace";
import type { StudiaIconProps } from "./types";

/** Community curated collections icon with dual member silhouettes and star accent. */
export function CommunityIcon(props: StudiaIconProps) {
  return (
    <IconBase name="community" durationMs={440} luminous={CommunityLuminous} {...props}>
      <circle class="st-ic-tint" cx="16.56" cy="8.4" r="2.4" />
      <path
        class="st-ic-stroke-muted"
        d="M15.12 18H20.64C20.64 15.78 18.84 14.04 16.56 14.04"
        stroke-linecap="round"
      />
      <g class="st-ic-comm-front">
        <circle class="st-ic-body" cx="9.12" cy="7.92" r="2.88" />
        <path
          class="st-ic-body"
          d="M3.12 19.68C3.12 16.38 5.76 13.8 9.12 13.8C12.48 13.8 15.12 16.38 15.12 19.68Z"
        />
      </g>
      <circle class="st-ic-cut st-ic-comm-badge" cx="19.44" cy="4.8" r="1.38" />
    </IconBase>
  );
}

/** Share-code import dock with clean bold U-tray and descending arrow. */
export function ImportCodeIcon(props: StudiaIconProps) {
  return (
    <IconBase name="import-code" durationMs={440} luminous={ImportCodeLuminous} {...props}>
      <path
        class="st-ic-stroke"
        d="M3 14.4V17.76C3 19.36 4.64 21 6.24 21H17.76C19.36 21 21 19.36 21 17.76V14.4"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="st-ic-import-arrow">
        <path
          class="st-ic-stroke"
          d="M12 3.12V13.44M7.92 9.6L12 13.68L16.08 9.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <path class="st-ic-cut-stroke" d="M8.88 17H15.12" stroke-linecap="round" />
    </IconBase>
  );
}

/** Print question list icon with clean paper feed, chassis, and emerging printed page. */
export function PrintIcon(props: StudiaIconProps) {
  return (
    <IconBase name="print" durationMs={440} luminous={PrintLuminous} {...props}>
      <rect class="st-ic-tint" x="6" y="3" width="12" height="5" rx="1.32" />
      <rect class="st-ic-body" x="3" y="7" width="18" height="9" rx="2.64" />
      <g class="st-ic-print-sheet">
        <rect class="st-ic-body" x="6" y="13" width="12" height="8" rx="1.68" />
        <path class="st-ic-cut-stroke" d="M8.64 17H15.36" stroke-linecap="round" />
      </g>
    </IconBase>
  );
}

/** Angled pushpin icon for pinning formulas, questions, or split reference panes. */
export function PinIcon(props: StudiaIconProps) {
  return (
    <IconBase name="pin" durationMs={440} luminous={PinLuminous} {...props}>
      <g class="st-ic-pin-body">
        <path
          class="st-ic-body"
          d="M14.16 3.36L20.64 9.84L17.88 11.4L15.36 13.92L14.64 16.56L7.44 9.36L10.08 8.64L12.6 6.12L14.16 3.36Z"
        />
        <path class="st-ic-stroke" d="M10.92 13.08L3.84 20.16" stroke-linecap="round" />
      </g>
    </IconBase>
  );
}

/** Four-tile asymmetric Bento grid icon matching customizable workspace widget layouts. */
export function LayoutGridIcon(props: StudiaIconProps) {
  return (
    <IconBase name="layout-grid" durationMs={460} luminous={LayoutGridLuminous} {...props}>
      <rect class="st-ic-body st-ic-bento-1" x="3" y="3" width="10" height="8" rx="2.4" />
      <rect class="st-ic-tint st-ic-bento-2" x="15" y="3" width="6" height="8" rx="2.4" />
      <rect class="st-ic-tint st-ic-bento-3" x="3" y="13" width="6" height="8" rx="2.4" />
      <rect class="st-ic-body st-ic-bento-4" x="11" y="13" width="10" height="8" rx="2.4" />
    </IconBase>
  );
}

/** Keyboard shortcut icon featuring the clean full-scale Command (⌘) glyph. */
export function ShortcutIcon(props: StudiaIconProps) {
  return (
    <IconBase name="shortcut" durationMs={420} luminous={ShortcutLuminous} {...props}>
      <path
        class="st-ic-stroke st-ic-keycap"
        d="M9 9.12V6.24C9 4.78 7.94 3.6 6.48 3.6C5.02 3.6 3.84 4.78 3.84 6.24C3.84 7.7 5.02 9 6.48 9H17.52C18.98 9 20.16 7.7 20.16 6.24C20.16 4.78 18.98 3.6 17.52 3.6C16.06 3.6 15 4.78 15 6.24V17.76C15 19.22 16.06 20.4 17.52 20.4C18.98 20.4 20.16 19.22 20.16 17.76C20.16 16.3 18.98 15 17.52 15H6.48C5.02 15 3.84 16.3 3.84 17.76C3.84 19.22 5.02 20.4 6.48 20.4C7.94 20.4 9 19.22 9 17.76V9.12Z"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </IconBase>
  );
}
