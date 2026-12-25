export {
  detectSvgBackdropSupport,
  evaluateOpticsSupport,
  type BrowserCapabilityInput,
} from "../internal/opticsCapability";
export {
  buildLiquidGlassMaps,
  computeLiquidGlassSample,
  type LiquidGlassMapResult,
  type LiquidGlassSample,
  type LiquidGlassSampleParams,
} from "./refraction";
export {
  computeLiquidStretch,
  isSpringSettled,
  SPRING_PRESETS,
  stepSpring,
  type LiquidStretchResult,
  type SpringConfig,
  type SpringState,
  type SpringStepResult,
} from "./spring";
