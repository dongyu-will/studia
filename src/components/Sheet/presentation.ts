import type { DrawerSide } from "@ui-sdk/solid/drawer";
import type { ResolvedPlatform } from "../../provider";

/**
 * Resolves the Sheet edge automatically by platform:
 * - explicit `side` always wins
 * - `'mobile'` resolves to `'bottom'` (thumb-accessible draggable sheet)
 * - `'desktop'` resolves to `'right'` (inspector/utility drawer)
 */
export function resolveSheetSide(
  side: DrawerSide | undefined,
  platform: ResolvedPlatform,
): DrawerSide {
  if (side) {
    return side;
  }
  return platform === "mobile" ? "bottom" : "right";
}
