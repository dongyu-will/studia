let seq = 0;

/** Returns a per-instance unique SVG defs ID prefix across concurrent mounts and SSR renders. */
export function nextIconUid(): string {
  seq += 1;
  return `st-ic-${seq}`;
}
