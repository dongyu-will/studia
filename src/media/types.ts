import type { JSX } from "@solidjs/web";

export interface MediaImageItem {
  id: string;
  url: string;
  name?: string;
  width?: number;
  height?: number;
  documentTone?: boolean | string;
}

export type MediaImageRenderer = (props: {
  item: MediaImageItem;
  index: number;
  alt: string;
  class?: JSX.HTMLAttributes<HTMLImageElement>["class"];
  darkAdapt?: boolean;
  onClick?: () => void;
}) => JSX.Element;
