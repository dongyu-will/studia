import type { JSX } from "@solidjs/web";
import { createUndoStack } from "@ui-sdk/core";
import { Field, FieldLabel } from "@ui-sdk/solid/field";
import { cropImage } from "@ui-sdk/solid/image";
import {
  createImageCropperController,
  type ImageCrop,
  ImageCropper,
  type ImageCropperHandlePosition,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
} from "@ui-sdk/solid/image-cropper";
import { Label } from "@ui-sdk/solid/label";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/solid/slider";
import { Switch, SwitchThumb } from "@ui-sdk/solid/switch";
import { Toggle } from "@ui-sdk/solid/toggle";
import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import { Button } from "../Button/Button";
import { DialogDescription, DialogTitle } from "../Dialog/Dialog";
import { SegmentedOptions } from "../SegmentedControl/SegmentedControl";
import {
  createStepAnnouncer,
  StepDirectionalPad,
  StepLiveRegion,
  StepPairControl,
} from "../StepControls";
import {
  type DocumentPreviewCache,
  type DocumentScanPreset,
  drawWhiteoutStrokes,
  exportProcessedCanvasBlob,
  loadBlobToCanvas,
  renderProcessedCanvas,
  type WhiteoutPoint,
  type WhiteoutStroke,
} from "./processor";

const CROP_HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;

const BRUSH_RATIOS = { sm: 0.014, md: 0.026, lg: 0.044 } as const;
type BrushSizeId = keyof typeof BRUSH_RATIOS;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function RotateCwSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18.7 8.2A7.8 7.8 0 1 0 19.6 14M19 4.6V8h-3.4" />
    </svg>
  );
}

function EraserSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 20h8M14.5 4.5a2 2 0 0 1 2.9 0l2.1 2.1a2 2 0 0 1 0 2.9l-10 10c-.4.4-.9.5-1.5.5H6.5c-.6 0-1.1-.2-1.5-.6l-1.5-1.5a2 2 0 0 1 0-2.9l11-10.5Z" />
    </svg>
  );
}

function UndoSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M9 5 4 10l5 5M4 10h10a6 6 0 1 1 0 9h-3" />
    </svg>
  );
}

function ArrowLeftSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export interface DocumentCropResult {
  blob: Blob;
  documentTone?: Exclude<DocumentScanPreset, "original">;
}

export interface DocumentImageCropperLabels {
  stepCrop?: string;
  stepEnhance?: string;
  cropDescription?: string;
  enhanceDescription?: string;
  cropAriaLabel?: string;
  cropImageAlt?: string;
  selectionAriaLabel?: string;
  selectionRoleDescription?: string;
  selectionValueText?: (crop: ImageCrop) => string;
  handleAriaLabels?: Partial<Record<ImageCropperHandlePosition, string>>;
  handleRoleDescription?: string;
  handleValueText?: (crop: ImageCrop, position: ImageCropperHandlePosition) => string;
  rotate?: string;
  moveCropControlsLabel?: string;
  moveCropLeft?: string;
  moveCropRight?: string;
  moveCropUp?: string;
  moveCropDown?: string;
  cropWidthControlsLabel?: string;
  decreaseCropWidth?: string;
  increaseCropWidth?: string;
  cropHeightControlsLabel?: string;
  decreaseCropHeight?: string;
  increaseCropHeight?: string;
  cancel?: string;
  skip?: string;
  confirm?: string;
  cropping?: string;
  preparing?: string;
  nextStep?: string;
  exporting?: string;
  backToCrop?: string;
  previewAriaLabel?: string;
  presetsAriaLabel?: string;
  presetOriginal?: string;
  presetCleanWhite?: string;
  presetSharpBw?: string;
  removeColorInk?: string;
  whiteoutBrush?: string;
  strengthLabel?: string;
  whiteoutActiveHint?: string;
  whiteoutCountHint?: (count: number) => string;
  brushSizeAriaLabel?: string;
  brushSmall?: string;
  brushMedium?: string;
  brushLarge?: string;
  undo?: string;
  clearWhiteout?: string;
  cropFailedWarning?: string;
  loadFailedWarning?: string;
  exportFailedWarning?: string;
}

export interface DocumentImageCropperProps {
  src: string;
  file: Blob;
  title: string;
  enableDocumentTools?: boolean;
  defaultPreset?: DocumentScanPreset;
  confirmLabel?: string;
  skipLabel?: string;
  cancelLabel?: string;
  onConfirm: (result: DocumentCropResult) => void;
  onSkipOriginal: () => void;
  onCancel: () => void;
  onWarn?: (message: string) => void;
  isRequestCurrent?: (src: string) => boolean;
  rotateIcon?: JSX.Element;
  eraserIcon?: JSX.Element;
  undoIcon?: JSX.Element;
  backIcon?: JSX.Element;
  labels?: DocumentImageCropperLabels;
}

/** Two-step document cropper with rotation, adaptive scan enhancement, color-ink suppression, and undoable whiteout brush. */
export function DocumentImageCropper(props: DocumentImageCropperProps) {
  const cropper = createImageCropperController();

  const [step, setStep] = createSignal<"crop" | "enhance">("crop");
  const [advancing, setAdvancing] = createSignal(false);
  const [exporting, setExporting] = createSignal(false);

  const [sourceCanvas, setSourceCanvas] = createSignal<HTMLCanvasElement | null>(null);
  const [previewSourceCanvas, setPreviewSourceCanvas] = createSignal<HTMLCanvasElement | null>(
    null,
  );

  const [preset, setPreset] = createSignal<DocumentScanPreset>("clean-white");
  const [strength, setStrength] = createSignal(50);
  const [removeColorInk, setRemoveColorInk] = createSignal(false);

  const [whiteoutActive, setWhiteoutActive] = createSignal(false);
  const [brushSize, setBrushSize] = createSignal<BrushSizeId>("md");
  const [strokes, setStrokes] = createSignal<WhiteoutStroke[]>([]);
  const [canUndo, setCanUndo] = createSignal(false);
  const [activeStroke, setActiveStroke] = createSignal<WhiteoutStroke | null>(null);
  const [cropBox, setCropBox] = createSignal<ImageCrop | null>(null);
  const announcer = createStepAnnouncer();

  const undoStack = createUndoStack<WhiteoutStroke[]>([], { limit: 40 });

  const [displayCanvasEl, setDisplayCanvasEl] = createSignal<HTMLCanvasElement | undefined>(
    undefined,
    { ownedWrite: true },
  );
  let enhancedCacheCanvas: HTMLCanvasElement | null = null;
  const previewCache: DocumentPreviewCache = {
    sourceCanvas: null,
    prepared: null,
    outputImageData: null,
  };
  let activePointerId: number | null = null;
  let draftPoints: WhiteoutPoint[] = [];

  function clearPreviewCache() {
    enhancedCacheCanvas = null;
    previewCache.sourceCanvas = null;
    previewCache.prepared = null;
    previewCache.outputImageData = null;
  }

  createEffect(
    () => ({
      src: props.src,
      defaultPreset: props.defaultPreset ?? "clean-white",
    }),
    (next) => {
      setStep("crop");
      setAdvancing(false);
      setExporting(false);
      setSourceCanvas(null);
      setPreviewSourceCanvas(null);
      setPreset(next.defaultPreset);
      setStrength(50);
      setRemoveColorInk(false);
      setWhiteoutActive(false);
      setBrushSize("md");
      setStrokes([]);
      setCanUndo(false);
      setActiveStroke(null);
      setCropBox(null);
      announcer.clear();
      undoStack.reset([]);
      clearPreviewCache();
      activePointerId = null;
      draftPoints = [];
    },
  );

  createEffect(
    () => ({
      ready: step() === "enhance",
      canvas: displayCanvasEl(),
      previewSrc: previewSourceCanvas(),
      preset: preset(),
      strength: strength(),
      removeColorInk: removeColorInk(),
      committedStrokes: strokes(),
      liveStroke: activeStroke(),
    }),
    (state) => {
      if (!state.ready || !state.previewSrc || !state.canvas) return;

      const rafId = requestAnimationFrame(() => {
        const canvas = state.canvas;
        if (!canvas || !state.previewSrc) return;
        const w = state.previewSrc.width;
        const h = state.previewSrc.height;
        if (w <= 0 || h <= 0) return;

        if (!enhancedCacheCanvas) {
          enhancedCacheCanvas = document.createElement("canvas");
        }

        const sig = `${w}x${h}:${state.preset}:${state.strength}:${state.removeColorInk}`;
        if (enhancedCacheCanvas.dataset.sig !== sig) {
          renderProcessedCanvas(
            state.previewSrc,
            enhancedCacheCanvas,
            {
              preset: state.preset,
              strength: state.strength,
              removeColorInk: state.removeColorInk,
            },
            [],
            previewCache,
          );
          enhancedCacheCanvas.dataset.sig = sig;
        }

        if (canvas.width !== w) canvas.width = w;
        if (canvas.height !== h) canvas.height = h;
        const dstCtx = canvas.getContext("2d");
        if (!dstCtx) return;

        dstCtx.clearRect(0, 0, w, h);
        dstCtx.drawImage(enhancedCacheCanvas, 0, 0);
        const allStrokes = state.liveStroke
          ? [...state.committedStrokes, state.liveStroke]
          : state.committedStrokes;
        drawWhiteoutStrokes(dstCtx, w, h, allStrokes);
      });

      return () => cancelAnimationFrame(rafId);
    },
  );

  onCleanup(() => {
    clearPreviewCache();
  });

  const isStillCurrent = (reqSrc: string) =>
    props.isRequestCurrent ? props.isRequestCurrent(reqSrc) : props.src === reqSrc;

  async function handleConfirmCropOnly() {
    if (advancing()) return;
    const current = cropper.getCrop();
    if (!current || current.width < 8 || current.height < 8) {
      props.onConfirm({ blob: props.file });
      return;
    }

    setAdvancing(true);
    try {
      const cropped = await cropImage(props.src, current, { type: "image/png" });
      props.onConfirm({ blob: cropped });
    } catch {
      props.onWarn?.(props.labels?.cropFailedWarning ?? "Crop failed; kept original image");
      props.onConfirm({ blob: props.file });
    } finally {
      setAdvancing(false);
    }
  }

  async function handleAdvanceToEnhance() {
    if (advancing()) return;
    const reqSrc = props.src;
    const reqFile = props.file;
    setAdvancing(true);
    try {
      const current = cropper.getCrop();
      let workingBlob: Blob = reqFile;
      if (current && current.width >= 8 && current.height >= 8) {
        try {
          workingBlob = await cropImage(reqSrc, current, { type: "image/png" });
        } catch {
          if (!isStillCurrent(reqSrc)) return;
          props.onWarn?.(props.labels?.cropFailedWarning ?? "Crop failed; kept original image");
          workingBlob = reqFile;
        }
      }
      if (!isStillCurrent(reqSrc)) return;

      const [fullCanvas, previewCanvas] = await Promise.all([
        loadBlobToCanvas(workingBlob, 1600),
        loadBlobToCanvas(workingBlob, 960),
      ]);
      if (!isStillCurrent(reqSrc)) return;

      clearPreviewCache();
      undoStack.reset([]);
      setStrokes([]);
      setCanUndo(false);
      setActiveStroke(null);
      setSourceCanvas(fullCanvas);
      setPreviewSourceCanvas(previewCanvas);
      setStep("enhance");
    } catch (err) {
      if (!isStillCurrent(reqSrc)) return;
      props.onWarn?.(
        err instanceof Error
          ? err.message
          : (props.labels?.loadFailedWarning ?? "Failed to load image; kept original"),
      );
      props.onConfirm({ blob: reqFile });
    } finally {
      setAdvancing(false);
    }
  }

  async function handleConfirmEnhance() {
    const src = sourceCanvas();
    if (!src || exporting()) return;
    const reqSrc = props.src;
    const reqFile = props.file;
    setExporting(true);
    try {
      const currentPreset = preset();
      const blob = await exportProcessedCanvasBlob(
        src,
        {
          preset: currentPreset,
          strength: strength(),
          removeColorInk: removeColorInk(),
        },
        strokes(),
      );
      if (!isStillCurrent(reqSrc)) return;
      props.onConfirm({
        blob,
        documentTone: currentPreset === "original" ? undefined : currentPreset,
      });
    } catch {
      if (!isStillCurrent(reqSrc)) return;
      props.onWarn?.(props.labels?.exportFailedWarning ?? "Export failed; kept original image");
      props.onConfirm({ blob: reqFile });
    } finally {
      setExporting(false);
    }
  }

  function getBrushRatio(): number {
    return BRUSH_RATIOS[brushSize()];
  }

  function getNormalizedPoint(event: PointerEvent): WhiteoutPoint | null {
    const canvas = displayCanvasEl();
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: clamp01((event.clientX - rect.left) / rect.width),
      y: clamp01((event.clientY - rect.top) / rect.height),
    };
  }

  function handleCanvasPointerDown(event: PointerEvent) {
    if (!whiteoutActive() || event.button !== 0 || activePointerId !== null) return;
    const pt = getNormalizedPoint(event);
    if (!pt) return;
    event.preventDefault();
    activePointerId = event.pointerId;
    draftPoints = [pt];
    displayCanvasEl()?.setPointerCapture(event.pointerId);
    setActiveStroke({
      points: [...draftPoints],
      radiusRatio: getBrushRatio(),
    });
  }

  function handleCanvasPointerMove(event: PointerEvent) {
    if (!whiteoutActive() || activePointerId !== event.pointerId) return;
    const pt = getNormalizedPoint(event);
    if (!pt) return;
    const last = draftPoints[draftPoints.length - 1];
    if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 0.004) return;
    draftPoints.push(pt);
    setActiveStroke({
      points: [...draftPoints],
      radiusRatio: getBrushRatio(),
    });
  }

  function finishStroke(event: PointerEvent) {
    if (activePointerId !== event.pointerId) return;
    const canvas = displayCanvasEl();
    if (canvas?.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    const radiusRatio = getBrushRatio();
    const finalPoints = [...draftPoints];
    activePointerId = null;
    draftPoints = [];
    setActiveStroke(null);
    if (finalPoints.length === 0) return;
    const nextStrokes = [...strokes(), { points: finalPoints, radiusRatio }];
    undoStack.record(nextStrokes);
    setStrokes(nextStrokes);
    setCanUndo(undoStack.canUndo());
    announcer.announce(
      props.labels?.whiteoutCountHint?.(nextStrokes.length) ?? `${nextStrokes.length} stroke(s)`,
    );
  }

  function handleUndoWhiteout() {
    const prev = undoStack.undo();
    if (prev !== undefined) {
      setStrokes(prev);
      setCanUndo(undoStack.canUndo());
      announcer.announce(
        props.labels?.whiteoutCountHint?.(prev.length) ?? `${prev.length} stroke(s)`,
      );
    }
  }

  function handleClearWhiteout() {
    if (strokes().length === 0) return;
    undoStack.record([]);
    setStrokes([]);
    setCanUndo(undoStack.canUndo());
    announcer.announce(props.labels?.whiteoutCountHint?.(0) ?? "0 stroke(s)");
  }

  const isDocTools = () => Boolean(props.enableDocumentTools);

  createEffect(
    () => ({
      enabled: isDocTools(),
      currentStep: step(),
      stepLabel:
        step() === "enhance"
          ? (props.labels?.stepEnhance ?? "2. Enhance & erase")
          : (props.labels?.stepCrop ?? "1. Crop & rotate"),
    }),
    (next, prev) => {
      if (prev === undefined || !next.enabled) return;
      if (next.currentStep !== prev.currentStep) {
        announcer.announce(next.stepLabel);
      }
    },
  );

  createEffect(
    () => ({
      busy: advancing(),
      label: isDocTools()
        ? (props.labels?.preparing ?? "Preparing...")
        : (props.labels?.cropping ?? "Cropping..."),
    }),
    (next, prev) => {
      if (prev === undefined) return;
      if (next.busy && !prev.busy) {
        announcer.announce(next.label);
      }
    },
  );

  createEffect(
    () => ({
      busy: exporting(),
      label: props.labels?.exporting ?? "Exporting...",
    }),
    (next, prev) => {
      if (prev === undefined) return;
      if (next.busy && !prev.busy) {
        announcer.announce(next.label);
      }
    },
  );

  const presetOptions = () => [
    { value: "original" as const, label: props.labels?.presetOriginal ?? "Original" },
    { value: "clean-white" as const, label: props.labels?.presetCleanWhite ?? "Clean white" },
    { value: "sharp-bw" as const, label: props.labels?.presetSharpBw ?? "Sharp B&W" },
  ];

  const brushOptions = () => [
    { value: "sm" as const, label: props.labels?.brushSmall ?? "S" },
    { value: "md" as const, label: props.labels?.brushMedium ?? "M" },
    { value: "lg" as const, label: props.labels?.brushLarge ?? "L" },
  ];

  const selectionValueText = () => {
    const fmt = props.labels?.selectionValueText;
    if (!fmt) return undefined;
    const cur = cropBox();
    return cur ? fmt(cur) : "";
  };

  const handleValueText = (position: ImageCropperHandlePosition) => {
    const fmt = props.labels?.handleValueText;
    if (!fmt) return undefined;
    const cur = cropBox();
    return cur ? fmt(cur, position) : "";
  };

  const CROP_STEP_PX = 16;

  function stepCropBounds(delta: { dx?: number; dy?: number; dw?: number; dh?: number }) {
    const cur = cropper.getCrop() ?? cropBox();
    if (!cur) return;
    const next: ImageCrop = {
      ...cur,
      x: Math.max(0, cur.x + (delta.dx ?? 0)),
      y: Math.max(0, cur.y + (delta.dy ?? 0)),
      width: Math.max(32, cur.width + (delta.dw ?? 0)),
      height: Math.max(32, cur.height + (delta.dh ?? 0)),
    };
    if (cropper.setCrop(next, { reason: "imperative" })) {
      const applied = cropper.getCrop() ?? next;
      announcer.announce(
        `Crop ${Math.round(applied.width)}×${Math.round(applied.height)} at ${Math.round(applied.x)}, ${Math.round(applied.y)}`,
      );
    }
  }

  return (
    <>
      <StepLiveRegion message={announcer.message()} class="st-sr-only" />
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2.5">
          <DialogTitle class="text-[15px] font-semibold tracking-[-0.015em] text-st-foreground">
            {props.title}
          </DialogTitle>
          <Show when={isDocTools()}>
            <div class="flex items-center gap-1.5 text-xs font-medium">
              <Show
                when={step() === "enhance"}
                fallback={
                  <span class="rounded-md bg-st-surface-subtle px-2 py-0.5 text-st-foreground">
                    {props.labels?.stepCrop ?? "1. Crop & rotate"}
                  </span>
                }
              >
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setStep("crop")}
                  class="px-1.5! text-st-subtle-foreground hover:text-st-foreground"
                >
                  {props.labels?.stepCrop ?? "1. Crop & rotate"}
                </Button>
              </Show>
              <span class="text-st-subtle-foreground" aria-hidden="true">
                /
              </span>
              <span
                class={[
                  "rounded-md px-2 py-0.5",
                  step() === "enhance"
                    ? "bg-st-surface-subtle text-st-foreground"
                    : "text-st-subtle-foreground",
                ]}
              >
                {props.labels?.stepEnhance ?? "2. Enhance & erase"}
              </span>
            </div>
          </Show>
        </div>
        <DialogDescription class="mt-0.5 text-xs text-st-muted">
          {isDocTools() && step() === "enhance"
            ? (props.labels?.enhanceDescription ??
              "Normalize paper lighting, filter colored ink, or paint whiteout over handwriting.")
            : (props.labels?.cropDescription ??
              "Drag to crop around a region, rotate 90 degrees, or keep the original image.")}
        </DialogDescription>
      </div>

      <Show
        when={isDocTools() && step() === "enhance"}
        fallback={
          <ImageCropper
            aria-label={props.labels?.cropAriaLabel ?? "Crop region"}
            src={props.src}
            controller={cropper}
            minWidth={32}
            minHeight={32}
            onCropChange={(next) => setCropBox(next)}
            class="st-dialog-scroll mt-3.5 flex min-h-0 max-w-none! flex-1 flex-col gap-3"
          >
            <ImageCropperViewport class="mx-auto max-h-[60dvh] w-full rounded-xl bg-st-surface-subtle">
              <ImageCropperImage alt={props.labels?.cropImageAlt ?? "Image to crop"} />
              <ImageCropperSelection
                aria-label={props.labels?.selectionAriaLabel}
                aria-roledescription={props.labels?.selectionRoleDescription}
                aria-valuetext={selectionValueText()}
              >
                <ImageCropperGrid />
              </ImageCropperSelection>
              <For each={CROP_HANDLES}>
                {(pos) => (
                  <ImageCropperHandle
                    position={pos}
                    aria-label={props.labels?.handleAriaLabels?.[pos]}
                    aria-roledescription={props.labels?.handleRoleDescription}
                    aria-valuetext={handleValueText(pos)}
                  />
                )}
              </For>
            </ImageCropperViewport>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div class="flex flex-wrap items-center gap-2">
                <ImageCropperRotate class="st-button st-button-sm st-button-secondary st-focus-ring gap-1.5 text-st-muted hover:text-st-foreground">
                  <Show when={props.rotateIcon} fallback={<RotateCwSvg />}>
                    {props.rotateIcon}
                  </Show>
                  <span>{props.labels?.rotate ?? "Rotate 90°"}</span>
                </ImageCropperRotate>

                <StepDirectionalPad
                  floating={false}
                  ariaLabel={props.labels?.moveCropControlsLabel ?? "Move crop selection"}
                  upLabel={props.labels?.moveCropUp ?? "Move crop up"}
                  downLabel={props.labels?.moveCropDown ?? "Move crop down"}
                  leftLabel={props.labels?.moveCropLeft ?? "Move crop left"}
                  rightLabel={props.labels?.moveCropRight ?? "Move crop right"}
                  onStep={(dx, dy) =>
                    stepCropBounds({ dx: dx * CROP_STEP_PX, dy: dy * CROP_STEP_PX })
                  }
                />

                <StepPairControl
                  ariaLabel={props.labels?.cropWidthControlsLabel ?? "Adjust crop width"}
                  iconStyle="plus-minus"
                  decreaseLabel={props.labels?.decreaseCropWidth ?? "Decrease crop width"}
                  increaseLabel={props.labels?.increaseCropWidth ?? "Increase crop width"}
                  onDecrease={() => stepCropBounds({ dw: -CROP_STEP_PX })}
                  onIncrease={() => stepCropBounds({ dw: CROP_STEP_PX })}
                />

                <StepPairControl
                  ariaLabel={props.labels?.cropHeightControlsLabel ?? "Adjust crop height"}
                  iconStyle="vertical-arrows"
                  decreaseLabel={props.labels?.decreaseCropHeight ?? "Decrease crop height"}
                  increaseLabel={props.labels?.increaseCropHeight ?? "Increase crop height"}
                  onDecrease={() => stepCropBounds({ dh: -CROP_STEP_PX })}
                  onIncrease={() => stepCropBounds({ dh: CROP_STEP_PX })}
                />
              </div>

              <div class="flex flex-wrap items-center justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => props.onCancel()}>
                  {props.cancelLabel ?? props.labels?.cancel ?? "Cancel"}
                </Button>
                <Button variant="secondary" size="sm" onClick={() => props.onSkipOriginal()}>
                  {props.skipLabel ?? props.labels?.skip ?? "Use original"}
                </Button>
                <Show
                  when={isDocTools()}
                  fallback={
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={advancing()}
                      onClick={() => void handleConfirmCropOnly()}
                    >
                      {advancing()
                        ? (props.labels?.cropping ?? "Cropping...")
                        : (props.confirmLabel ?? props.labels?.confirm ?? "Confirm")}
                    </Button>
                  }
                >
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={advancing()}
                    onClick={() => void handleAdvanceToEnhance()}
                  >
                    {advancing()
                      ? (props.labels?.preparing ?? "Preparing...")
                      : (props.labels?.nextStep ?? "Next: Enhance")}
                  </Button>
                </Show>
              </div>
            </div>
          </ImageCropper>
        }
      >
        <div class="st-dialog-scroll mt-3.5 flex min-h-0 flex-1 flex-col gap-3">
          <div class="flex min-h-48 items-center justify-center overflow-hidden rounded-xl bg-st-surface-subtle p-3">
            <canvas
              ref={(el) => {
                setDisplayCanvasEl(el);
              }}
              aria-label={props.labels?.previewAriaLabel ?? "Processed image preview"}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              class={[
                "max-h-[52dvh] w-auto max-w-full rounded-lg bg-st-surface shadow-2xs select-none",
                whiteoutActive() ? "touch-none cursor-crosshair" : "",
              ]}
            />
          </div>

          <div class="flex flex-col gap-2.5 rounded-xl bg-st-surface-subtle px-3.5 py-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
              <SegmentedOptions
                aria-label={props.labels?.presetsAriaLabel ?? "Scan preset"}
                value={preset()}
                onValueChange={setPreset}
                options={presetOptions()}
              />

              <div class="flex flex-wrap items-center gap-3">
                <Label class="flex cursor-pointer items-center gap-2 text-xs font-medium text-st-muted hover:text-st-foreground">
                  <Switch
                    aria-label={props.labels?.removeColorInk ?? "Remove colored ink"}
                    checked={removeColorInk()}
                    onCheckedChange={setRemoveColorInk}
                    class="shrink-0 transition-colors data-checked:border-st-accent data-checked:bg-st-accent"
                  >
                    <SwitchThumb class="transition-transform" />
                  </Switch>
                  <span>{props.labels?.removeColorInk ?? "Remove colored ink"}</span>
                </Label>

                <Toggle
                  pressed={whiteoutActive()}
                  onPressedChange={setWhiteoutActive}
                  data-size="sm"
                  class="st-toggle st-focus-ring bg-st-surface shadow-2xs"
                >
                  <Show when={props.eraserIcon} fallback={<EraserSvg />}>
                    {props.eraserIcon}
                  </Show>
                  <span>{props.labels?.whiteoutBrush ?? "Whiteout"}</span>
                </Toggle>
              </div>
            </div>

            <Show when={preset() !== "original"}>
              <Field class="flex items-center gap-3">
                <Slider
                  value={strength()}
                  onValueChange={setStrength}
                  min={0}
                  max={100}
                  step={2}
                  class="flex flex-1 items-center gap-3"
                >
                  <FieldLabel class="shrink-0 text-xs font-medium text-st-muted">
                    {props.labels?.strengthLabel ?? "Contrast"}
                  </FieldLabel>
                  <SliderControl class="flex h-5 flex-1 touch-none cursor-pointer items-center select-none">
                    <SliderTrack class="relative h-1.5 w-full overflow-hidden rounded-full bg-st-separator">
                      <SliderIndicator class="absolute h-full rounded-full bg-st-accent" />
                      <SliderThumb
                        aria-label={props.labels?.strengthLabel ?? "Contrast"}
                        class="st-focus-ring top-1/2 block size-4 -translate-y-1/2 rounded-full border border-st-border bg-st-surface shadow-sm transition-transform"
                      />
                    </SliderTrack>
                  </SliderControl>
                  <SliderValue class="w-8 shrink-0 text-right text-xs font-medium text-st-muted tabular-nums" />
                </Slider>
              </Field>
            </Show>

            <Show when={whiteoutActive() || strokes().length > 0}>
              <div class="flex flex-wrap items-center justify-between gap-2 border-t border-st-separator pt-2">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-medium text-st-subtle-foreground">
                    {whiteoutActive()
                      ? (props.labels?.whiteoutActiveHint ??
                        "Paint over ink or handwriting to erase")
                      : (props.labels?.whiteoutCountHint?.(strokes().length) ??
                        `${strokes().length} stroke(s)`)}
                  </span>
                  <Show when={whiteoutActive()}>
                    <SegmentedOptions
                      aria-label={props.labels?.brushSizeAriaLabel ?? "Brush size"}
                      value={brushSize()}
                      onValueChange={setBrushSize}
                      options={brushOptions()}
                    />
                  </Show>
                </div>

                <div class="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="xs"
                    disabled={!canUndo()}
                    onClick={handleUndoWhiteout}
                    leadingIcon={
                      <Show when={props.undoIcon} fallback={<UndoSvg />}>
                        {props.undoIcon}
                      </Show>
                    }
                    class="gap-1 text-st-muted hover:text-st-foreground"
                  >
                    {props.labels?.undo ?? "Undo"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="xs"
                    disabled={strokes().length === 0}
                    onClick={handleClearWhiteout}
                    class="text-st-muted hover:text-st-foreground"
                  >
                    {props.labels?.clearWhiteout ?? "Clear"}
                  </Button>
                </div>
              </div>
            </Show>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep("crop")}
              leadingIcon={
                <Show when={props.backIcon} fallback={<ArrowLeftSvg />}>
                  {props.backIcon}
                </Show>
              }
              class="gap-1.5 text-st-muted hover:text-st-foreground"
            >
              {props.labels?.backToCrop ?? "Re-crop"}
            </Button>

            <div class="flex flex-wrap items-center justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => props.onCancel()}>
                {props.cancelLabel ?? props.labels?.cancel ?? "Cancel"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={exporting()}
                onClick={() => props.onSkipOriginal()}
              >
                {props.skipLabel ?? props.labels?.skip ?? "Use original"}
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={exporting()}
                onClick={() => void handleConfirmEnhance()}
              >
                {exporting()
                  ? (props.labels?.exporting ?? "Exporting...")
                  : (props.confirmLabel ?? props.labels?.confirm ?? "Confirm")}
              </Button>
            </div>
          </div>
        </div>
      </Show>
    </>
  );
}
