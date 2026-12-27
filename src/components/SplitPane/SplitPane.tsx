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
import { callEventHandler } from "../../internal/compose";
import { useStudia } from "../../provider";
import { createStepAnnouncer, StepLiveRegion } from "../StepControls";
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
  hasResetLayout: Accessor<boolean>;
  resetToDefault: (event?: Event) => void;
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
 * Supports pointer dragging, keyboard stepping, optional persistence,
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
    <SplitPaneContext value={{ stacked, disabled, hasResetLayout, resetToDefault }}>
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
};

export function SplitPaneHandle(props: SplitPaneHandleProps) {
  const ctx = useContext(SplitPaneContext);
  const rest = omit(
    props,
    "tooltip",
    "resetOnDoubleClick",
    "gripClass",
    "class",
    "children",
    "aria-label",
    "onDblClick",
    "onKeyDown",
  );

  const isDisabled = () => Boolean(props.disabled) || Boolean(ctx?.disabled());

  const renderHandle = (tooltipProps?: Record<string, unknown>) => (
    <ResizableHandle
      {...tooltipProps}
      {...rest}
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
    <Show when={props.tooltip} fallback={renderHandle()}>
      {(label) => (
        <HintTooltip label={label()} render={(tp) => renderHandle(nonButtonTooltipProps(tp))} />
      )}
    </Show>
  );
}
