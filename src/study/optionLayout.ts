import { createSignal } from "solid-js";

export type OptionColumnsMode = 1 | 2 | "auto";

interface SavedInlineStyles {
  el: HTMLElement;
  flex: string;
  width: string;
  maxWidth: string;
  whiteSpace: string;
  overflow: string;
}

const [optionLayoutFontsVersion, setOptionLayoutFontsVersion] = createSignal(0);
let fontsReady = typeof document === "undefined" || document.fonts?.status === "loaded";
let fontTrackerAttached = false;

export { optionLayoutFontsVersion };

/** Tracks web font readiness once so auto column measurement re-runs after fonts settle. */
export function ensureOptionLayoutFontsTracked(): void {
  if (fontTrackerAttached || typeof document === "undefined" || !document.fonts?.ready) return;
  fontTrackerAttached = true;
  if (document.fonts.status === "loaded") {
    fontsReady = true;
    return;
  }
  void document.fonts.ready.then(() => {
    fontsReady = true;
    setOptionLayoutFontsVersion((v) => v + 1);
  });
}

export function isOptionLayoutFontsReady(): boolean {
  return fontsReady;
}

/** Resolves 1 or 2 columns from the measured container width and minimum two-column threshold. */
export function resolveAdaptiveOptionColumns(
  containerWidth: number,
  minTwoColWidth: number | null,
): 1 | 2 {
  if (
    containerWidth > 0 &&
    minTwoColWidth !== null &&
    Number.isFinite(minTwoColWidth) &&
    containerWidth >= minTwoColWidth
  ) {
    return 2;
  }
  return 1;
}

/**
 * Measures the minimum container width (px) needed to render option items in 2 columns
 * without wrapping or horizontal overflow.
 */
export function measureOptionListMinTwoColWidth(listEl: HTMLElement): number | null {
  const buttons = Array.from(listEl.querySelectorAll<HTMLElement>('[data-slot="option-item"]'));
  if (buttons.length < 2) return Number.POSITIVE_INFINITY;

  const contentEls: HTMLElement[] = [];
  for (const button of buttons) {
    const contentEl = button.querySelector<HTMLElement>(".st-option-content");
    if (!contentEl) return null;
    contentEls.push(contentEl);
  }

  const firstBtn = buttons[0];
  const btnStyle = getComputedStyle(firstBtn);
  const paddingX =
    (parseFloat(btnStyle.paddingLeft) || 0) + (parseFloat(btnStyle.paddingRight) || 0);
  const borderX =
    (parseFloat(btnStyle.borderLeftWidth) || 0) + (parseFloat(btnStyle.borderRightWidth) || 0);
  const flexGap = parseFloat(btnStyle.columnGap || btnStyle.gap) || 12;
  const markerWidth =
    firstBtn.querySelector<HTMLElement>(".st-option-marker")?.getBoundingClientRect().width ?? 26;

  let trailingWidth = 0;
  for (const button of buttons) {
    const trailingEl = button.querySelector<HTMLElement>(".st-option-trailing");
    if (trailingEl) {
      trailingWidth = Math.max(trailingWidth, trailingEl.getBoundingClientRect().width);
    }
  }
  const trailingChrome = trailingWidth > 0 ? trailingWidth + flexGap : 0;
  const optionChromePx = paddingX + borderX + markerWidth + flexGap + trailingChrome;

  const listStyle = getComputedStyle(listEl);
  const gridGap = parseFloat(listStyle.columnGap || listStyle.gap) || 10;

  const saved: SavedInlineStyles[] = [];
  let maxContentPx = 0;
  try {
    for (const el of contentEls) {
      saved.push({
        el,
        flex: el.style.flex,
        width: el.style.width,
        maxWidth: el.style.maxWidth,
        whiteSpace: el.style.whiteSpace,
        overflow: el.style.overflow,
      });
      el.style.flex = "0 0 auto";
      el.style.width = "max-content";
      el.style.maxWidth = "none";
      el.style.whiteSpace = "nowrap";
      el.style.overflow = "visible";
    }
    for (const el of contentEls) {
      const w = el.getBoundingClientRect().width;
      if (w > maxContentPx) maxContentPx = w;
    }
  } finally {
    for (const item of saved) {
      item.el.style.flex = item.flex;
      item.el.style.width = item.width;
      item.el.style.maxWidth = item.maxWidth;
      item.el.style.whiteSpace = item.whiteSpace;
      item.el.style.overflow = item.overflow;
    }
  }

  if (maxContentPx <= 0) return null;
  return Math.ceil(2 * (maxContentPx + optionChromePx + 12) + gridGap);
}
