import type { SelectOptions } from "@ui-sdk/solid/select";
import type { ResolvedPlatform } from "../../provider";

export type SelectPresentation = "auto" | "popover" | "sheet";

export function resolveSelectPresentation(
  explicit: SelectOptions["presentation"] | undefined,
  platform: ResolvedPlatform,
): "popover" | "sheet" {
  if (explicit === "popover" || explicit === "sheet") {
    return explicit;
  }
  return platform === "mobile" ? "sheet" : "popover";
}
