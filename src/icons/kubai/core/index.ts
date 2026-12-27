// Forked from kubai-icons (MIT) — Copyright (c) 2026 Kubai087 and the Kubai Icons contributors
// Framework-free pure TypeScript core for Kubai Icons inside Studia.

export {
  CSS_EDGE,
  CSS_FILL,
  CSS_WHITE,
  REF,
  VARIANTS,
  cssTint,
  hex,
  mute,
  palette,
  portableShadow,
  rgb,
  soften,
  tint,
  usesEdge,
} from "./color";
export {
  DUO_BACK,
  DUO_DURATION,
  DUO_STEP,
  DUO_VIEWBOX,
  animateDuotone,
  duo,
  duoDuration,
  duoMarkup,
  duoPose,
  type DuoMarkupOptions,
} from "./duotone";
export { PLACEHOLDER, VIEWBOX, badgeStyle, icon, toSvg, uid } from "./icon";
export {
  LINE_INKS,
  LINE_STROKE,
  LINE_VARIANTS,
  LINE_VIEWBOX,
  animateLine,
  line,
  lineGeo,
  lineIconMarkup,
  lineMarkup,
  lineStill,
  lineStroke,
  lineVariant,
  shapedMarkup,
  type LineMarkupOptions,
  type LineStillOptions,
} from "./line";
export {
  EFFECTS,
  attach,
  impulse,
  scalePath,
  settle,
  transform,
  type KubaiLineEffectDef,
  type KubaiLineMotionHandle,
  type KubaiLinePose,
} from "./line-motion";
export { DURATION, EASE, PHASE, bezier, interp, unease } from "./motion";
export { animate, bindTrigger, setVariant, triggerHost, type AnimateOptions } from "./runtime";
export { parseSvgFragment } from "./svg-ast";
export type {
  KubaiController,
  KubaiDuoCutShape,
  KubaiDuoDef,
  KubaiDuoLayer,
  KubaiDuoMove,
  KubaiDuoPoseValues,
  KubaiIconData,
  KubaiLineClipRule,
  KubaiLineCut,
  KubaiLineDef,
  KubaiLineEffect,
  KubaiLineExtraShape,
  KubaiLineLayer,
  KubaiLineSnapshot,
  KubaiLineVariant,
  KubaiSvgChild,
  KubaiSvgElementNode,
  KubaiSvgOptions,
  KubaiTrigger,
  KubaiVariant,
} from "./types";
