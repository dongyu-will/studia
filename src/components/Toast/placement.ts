import type { ResolvedPlatform } from "../../provider";

export type ToastSide = "top" | "bottom";
export type ToastAlign = "start" | "center" | "end";

export function resolveToastPlacement(
  platform: ResolvedPlatform,
  side?: ToastSide,
  align?: ToastAlign,
): { side: ToastSide; align: ToastAlign } {
  return {
    side: side ?? (platform === "mobile" ? "top" : "bottom"),
    align: align ?? (platform === "mobile" ? "center" : "end"),
  };
}
