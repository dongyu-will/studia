import type { JSX } from "@solidjs/web";
import {
  createResizableController,
  Resizable,
  ResizableHandle,
  ResizablePanel,
  resizableStorageKey,
  type ResizableChangeOptions,
  type ResizableController,
  type ResizableHandleState,
  type ResizableLayoutChangeDetails,
  type ResizableLayoutChangeReason,
  type ResizableLayoutCommitDetails,
  type ResizablePanelState,
  type ResizableSize,
  type ResizableState,
  type ResizableStorage,
} from "@ui-sdk/solid/resizable";
import { createContext, createMemo, omit, Show, useContext, type Accessor } from "solid-js";
import { callEventHandler, forwardComposedRef } from "../../internal/compose";
import { useStudia } from "../../provider";
import { createStepAnnouncer, StepLiveRegion, StepPairControl } from "../StepControls";
import { HintTooltip, nonButtonTooltipProps } from "../Tooltip/Tooltip";

export const createSplitPaneController = createResizableController;
export const splitPaneStorageKey = resizableStorageKey;

export type SplitPaneOrientation = "horizontal" | "vertical";
export type SplitPaneController = ResizableController;
export type SplitPaneChangeOptions = ResizableChangeOptions;
export type SplitPaneSize = ResizableSize;
export type SplitPaneStorage = ResizableStorage;
export type SplitPaneState = ResizableState;
export type SplitPanePanelState = ResizablePanelState;
export type SplitPaneHandleState = ResizableHandleState;
export type SplitPaneLayoutChangeDetails = ResizableLayoutChangeDetails;
export type SplitPaneLayoutCommitDetails = ResizableLayoutCommitDetails;
export type SplitPaneLayoutChangeReason = ResizableLayoutChangeReason;

interface SplitPaneContextValue {
  stacked: Accessor<boolean>;
  disabled: Accessor<boolean>;
  orientation: Accessor<SplitPaneOrientation>;
  step: Accessor<number>;
  hasResetLayout: Accessor<boolean>;
  resetToDefault: (event?: Event) => void;
  stepHandle: (handleIndex: number, delta: number, event?: Event) => void;
}

const SplitPaneContext = createContext<SplitPaneContextValue>();

function mergeClass<S>(
  base: string,
  custom: JSX.ClassValue | ((state: S) => JSX.ClassValue) | undefined,
  state: S,
): JSX.ClassValue {
  if (custom === undefined) return base;
  return [base, typeof custom === "function" ? custom(state) : custom];
}

export type SplitPaneProps = Omit<Parameters<typeof Resizable>[0], "onReset"> & {
  /** Overrides automatic mobile single-column stacking (`platform === "mobile"`). */
  stacked?: boolean;
  /** Target percentages applied when double-clicking or pressing Enter on a handle. Defaults to `defaultLayout`. */
  resetLayout?: readonly number[];
  /** Called after a handle reset restores the panes to `resetLayout ?? defaultLayout`. */
  onReset?: (layout: number[], event?: Event) => void;
};

/**
 * Adaptive split-pane layout powered by `@ui-sdk/solid/resizable`.
 * Supports pointer dragging, keyboard stepping, single-pointer step controls, optional persistence,
 * double-click/Enter reset to default proportions, and automatic single-column stacking on mobile viewports.
 */
export function SplitPane(props: SplitPaneProps) {
  const studia = useStudia();
  const fallbackController = createResizableController();
  const announcer = createStepAnnouncer();
  const activeController = () => props.controller ?? fallbackController;
  const stacked = createMemo(() =>
    props.stacked !== undefined ? props.stacked : studia.platform() === "mobile",
  );
  const disabled = createMemo(() => Boolean(props.disabled) || stacked());
  const orientation = createMemo<SplitPaneOrientation>(() => props.orientation ?? "horizontal");
  const step = createMemo(() => props.step ?? 2);
  const resetTarget = createMemo(() => props.resetLayout ?? props.defaultLayout);
  const hasResetLayout = createMemo(() => Boolean(resetTarget()?.length));

  const resetToDefault = (event?: Event) => {
    const target = resetTarget();
    if (!target?.length) return;
    const next = [...target];
    activeController().setLayout(next, { reason: "imperative" });
    props.onReset?.(next, event);
    announcer.announce(`Panes reset to ${next.map((v) => `${Math.round(v)}%`).join(" / ")}`);
  };

  const stepHandle = (handleIndex: number, delta: number) => {
    if (disabled()) return;
    const current = activeController().getLayout();
    if (current.length < handleIndex + 2) return;
    const next = [...current];
    next[handleIndex] = current[handleIndex] + delta;
    next[handleIndex + 1] = current[handleIndex + 1] - delta;
    if (activeController().setLayout(next, { reason: "imperative" })) {
      const applied = activeController().getLayout();
      announcer.announce(`Pane layout ${applied.map((v) => `${Math.round(v)}%`).join(" / ")}`);
    }
  };

  const rest = omit(
    props,
    "stacked",
    "resetLayout",
    "onReset",
    "class",
    "controller",
    "disabled",
    "step",
    "largeStep",
    "onLayoutChange",
  );

  return (
    <SplitPaneContext
      value={{ stacked, disabled, orientation, step, hasResetLayout, resetToDefault, stepHandle }}
    >
      <StepLiveRegion message={announcer.message()} />
      <Resizable
        {...rest}
        controller={activeController()}
        disabled={disabled()}
        step={step()}
        largeStep={props.largeStep ?? 10}
        data-stacked={stacked() ? "true" : "false"}
        onLayoutChange={(next, details) => {
          if (details.reason === "handle-reset" && hasResetLayout()) {
            details.cancel();
            resetToDefault(details.event);
            return;
          }
          props.onLayoutChange?.(next, details);
        }}
        class={(state) => mergeClass("st-split-pane", props.class, state)}
      />
    </SplitPaneContext>
  );
}

export type SplitPanePanelProps = Parameters<typeof ResizablePanel>[0];

export function SplitPanePanel(props: SplitPanePanelProps) {
  const rest = omit(props, "class");
  return (
    <ResizablePanel
      {...rest}
      class={(state) => mergeClass("st-split-pane-panel", props.class, state)}
    />
  );
}

export type SplitPaneHandleProps = Parameters<typeof ResizableHandle>[0] & {
  /** Optional hover/focus tooltip shown on the handle. */
  tooltip?: string;
  /** Resets panes to `resetLayout ?? defaultLayout` on double-click or Enter (default: `true`). */
  resetOnDoubleClick?: boolean;
  /** Extra classes applied to the default grabber pill when `children` is omitted. */
  gripClass?: string;
  /** Show single-pointer step buttons alongside the drag handle (default: `true`). */
  showStepControls?: boolean;
  /** Accessible label for the shrink-first-pane step button. */
  shrinkLabel?: string;
  /** Accessible label for the expand-first-pane step button. */
  expandLabel?: string;
  /** Accessible label for the reset-layout step button. */
  resetLabel?: string;
};

export function SplitPaneHandle(props: SplitPaneHandleProps) {
  const ctx = useContext(SplitPaneContext);
  let handleEl: HTMLDivElement | undefined;
  const rest = omit(
    props,
    "tooltip",
    "resetOnDoubleClick",
    "gripClass",
    "showStepControls",
    "shrinkLabel",
    "expandLabel",
    "resetLabel",
    "class",
    "children",
    "aria-label",
    "onDblClick",
    "onKeyDown",
    "ref",
  );

  const resolveHandleIndex = () => {
    if (!handleEl) return 0;
    const root = handleEl.closest('[data-slot="resizable"]');
    if (!root) return 0;
    const handles = Array.from(root.querySelectorAll('[data-slot="resizable-handle"]')).filter(
      (el) => el.closest('[data-slot="resizable"]') === root,
    );
    const idx = handles.indexOf(handleEl);
    return idx >= 0 ? idx : 0;
  };

  const isVertical = () => ctx?.orientation() === "vertical";
  const isDisabled = () => Boolean(props.disabled) || Boolean(ctx?.disabled());

  const renderHandle = (tooltipProps?: Record<string, unknown>) => (
    <ResizableHandle
      {...tooltipProps}
      {...rest}
      ref={forwardComposedRef(
        () => props.ref as JSX.Ref<HTMLDivElement> | undefined,
        (el: HTMLDivElement) => {
          handleEl = el;
        },
      )}
      aria-label={props["aria-label"] ?? "Resize panes"}
      onDblClick={(event) => {
        callEventHandler(props.onDblClick, event);
        if (event.defaultPrevented) return;
        if (props.resetOnDoubleClick !== false && ctx?.hasResetLayout()) {
          event.preventDefault();
          ctx.resetToDefault(event);
        }
      }}
      onKeyDown={(event) => {
        callEventHandler(props.onKeyDown, event);
        if (event.defaultPrevented) return;
        if (
          event.key === "Enter" &&
          event.target === event.currentTarget &&
          !isDisabled() &&
          props.resetOnDoubleClick !== false &&
          ctx?.hasResetLayout()
        ) {
          event.preventDefault();
          ctx.resetToDefault(event);
        }
      }}
      class={(state) => mergeClass("st-split-pane-handle", props.class, state)}
    >
      {props.children === undefined ? (
        <span aria-hidden="true" class={["st-split-pane-grip", props.gripClass]} />
      ) : (
        props.children
      )}
    </ResizableHandle>
  );

  return (
    <div
      class="st-split-pane-handle-shell"
      data-orientation={isVertical() ? "vertical" : "horizontal"}
    >
      <Show when={props.tooltip} fallback={renderHandle()}>
        {(label) => (
          <HintTooltip label={label()} render={(tp) => renderHandle(nonButtonTooltipProps(tp))} />
        )}
      </Show>
      <Show when={props.showStepControls !== false && !ctx?.stacked()}>
        <StepPairControl
          ariaLabel={`${props["aria-label"] ?? "Resize panes"} controls`}
          orientation={isVertical() ? "horizontal" : "vertical"}
          iconStyle={isVertical() ? "vertical-arrows" : "horizontal-arrows"}
          decreaseLabel={
            props.shrinkLabel ?? (isVertical() ? "Shrink top pane" : "Shrink left pane")
          }
          increaseLabel={
            props.expandLabel ?? (isVertical() ? "Expand top pane" : "Expand left pane")
          }
          resetLabel={
            props.resetOnDoubleClick !== false && ctx?.hasResetLayout()
              ? (props.resetLabel ?? "Reset pane layout")
              : undefined
          }
          decreaseDisabled={isDisabled()}
          increaseDisabled={isDisabled()}
          resetDisabled={isDisabled()}
          onDecrease={(event) => ctx?.stepHandle(resolveHandleIndex(), -ctx.step(), event)}
          onIncrease={(event) => ctx?.stepHandle(resolveHandleIndex(), ctx.step(), event)}
          onReset={
            props.resetOnDoubleClick !== false && ctx?.hasResetLayout()
              ? (event) => ctx.resetToDefault(event)
              : undefined
          }
          stopKeyboardPropagation
          class="st-split-pane-steppers"
        />
      </Show>
    </div>
  );
}
