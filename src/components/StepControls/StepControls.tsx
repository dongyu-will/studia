export interface StepLiveRegionProps {
  message: string;
  class?: string;
}

/** Visually hidden polite live region for discrete keyboard and single-pointer step updates. */
export function StepLiveRegion(props: StepLiveRegionProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      aria-atomic="true"
      class={["sr-only", props.class === "st-sr-only" ? undefined : "st-sr-only", props.class]}
    >
      {props.message}
    </span>
  );
}
