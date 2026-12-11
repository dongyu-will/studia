import {
  createTimelineController,
  Timeline as UiTimeline,
  TimelineConnector as UiTimelineConnector,
  TimelineDescription as UiTimelineDescription,
  TimelineItem as UiTimelineItem,
  TimelineMarker as UiTimelineMarker,
  TimelineTime as UiTimelineTime,
  TimelineTitle as UiTimelineTitle,
  type TimelineApi,
  type TimelineConnectorState,
  type TimelineController,
  type TimelineDescriptionState,
  type TimelineItemProps as UiTimelineItemProps,
  type TimelineItemState,
  type TimelineMarkerState,
  type TimelineOptions,
  type TimelineOrientation,
  type TimelineState,
  type TimelineStatus,
  type TimelineTimeState,
  type TimelineTitleState,
} from "@ui-sdk/solid/timeline";
import { omit } from "solid-js";

export type TimelineMarkerTone = "default" | "accent" | "success" | "warning" | "destructive";

export interface TimelineProps extends Omit<Parameters<typeof UiTimeline>[0], "class"> {
  class?: string;
}

export function Timeline(props: TimelineProps) {
  const rest = omit(props, "class");

  return (
    <UiTimeline
      {...rest}
      class={() => (props.class ? `st-timeline ${props.class}` : "st-timeline")}
    />
  );
}

export interface TimelineItemProps extends Omit<Parameters<typeof UiTimelineItem>[0], "class"> {
  class?: string;
}

export function TimelineItem(props: TimelineItemProps) {
  const rest = omit(props, "class");

  return (
    <UiTimelineItem
      {...rest}
      class={() =>
        props.class
          ? `st-timeline-item st-focus-ring ${props.class}`
          : "st-timeline-item st-focus-ring"
      }
    />
  );
}

export interface TimelineMarkerProps extends Omit<Parameters<typeof UiTimelineMarker>[0], "class"> {
  tone?: TimelineMarkerTone;
  class?: string;
}

export function TimelineMarker(props: TimelineMarkerProps) {
  const rest = omit(props, "tone", "class");

  return (
    <UiTimelineMarker
      {...rest}
      data-tone={props.tone ?? "default"}
      class={() => (props.class ? `st-timeline-marker ${props.class}` : "st-timeline-marker")}
    />
  );
}

export interface TimelineConnectorProps extends Omit<
  Parameters<typeof UiTimelineConnector>[0],
  "class"
> {
  class?: string;
}

export function TimelineConnector(props: TimelineConnectorProps) {
  const rest = omit(props, "class");

  return (
    <UiTimelineConnector
      {...rest}
      class={() => (props.class ? `st-timeline-connector ${props.class}` : "st-timeline-connector")}
    />
  );
}

export interface TimelineTimeProps extends Omit<Parameters<typeof UiTimelineTime>[0], "class"> {
  class?: string;
}

export function TimelineTime(props: TimelineTimeProps) {
  const rest = omit(props, "class");

  return (
    <UiTimelineTime
      {...rest}
      class={() => (props.class ? `st-timeline-time ${props.class}` : "st-timeline-time")}
    />
  );
}

export interface TimelineTitleProps extends Omit<Parameters<typeof UiTimelineTitle>[0], "class"> {
  class?: string;
}

export function TimelineTitle(props: TimelineTitleProps) {
  const rest = omit(props, "class");

  return (
    <UiTimelineTitle
      {...rest}
      class={() => (props.class ? `st-timeline-title ${props.class}` : "st-timeline-title")}
    />
  );
}

export interface TimelineDescriptionProps extends Omit<
  Parameters<typeof UiTimelineDescription>[0],
  "class"
> {
  class?: string;
}

export function TimelineDescription(props: TimelineDescriptionProps) {
  const rest = omit(props, "class");

  return (
    <UiTimelineDescription
      {...rest}
      class={() =>
        props.class ? `st-timeline-description ${props.class}` : "st-timeline-description"
      }
    />
  );
}

export {
  createTimelineController,
  type TimelineApi,
  type TimelineConnectorState,
  type TimelineController,
  type TimelineDescriptionState,
  type TimelineItemState,
  type TimelineMarkerState,
  type TimelineOptions,
  type TimelineOrientation,
  type TimelineState,
  type TimelineStatus,
  type TimelineTimeState,
  type TimelineTitleState,
  type UiTimelineItemProps,
};
