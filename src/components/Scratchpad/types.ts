export type ScratchpadTheme = "light" | "dark";

export type ScratchpadTool = "pen" | "eraser" | "lasso" | "pan";

export type ScratchpadPaper = "blank" | "dot" | "grid";

export interface ScratchpadPoint {
  x: number;
  y: number;
  p?: number;
}

export interface ScratchpadStroke {
  id: string;
  tool?: "pen" | "eraser";
  colorId: string;
  size: number;
  points: ScratchpadPoint[];
}

export interface ScratchpadBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface ScratchpadExportBounds {
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
}

export type ScratchpadColorResolver = (colorId: string, theme: ScratchpadTheme) => string;

export function defaultResolveScratchpadColor(colorId: string, theme: ScratchpadTheme): string {
  if (colorId === "ink") {
    return theme === "dark" ? "#f4f4f6" : "#1d1d1f";
  }
  if (
    colorId.startsWith("#") ||
    colorId.startsWith("rgb") ||
    colorId.startsWith("hsl") ||
    colorId.startsWith("oklch") ||
    colorId.startsWith("var(")
  ) {
    return colorId;
  }
  return theme === "dark" ? "#f4f4f6" : "#1d1d1f";
}

export function hasInkStrokes(strokes: readonly ScratchpadStroke[]): boolean {
  return strokes.some((stroke) => stroke.tool !== "eraser" && stroke.points.length > 0);
}
