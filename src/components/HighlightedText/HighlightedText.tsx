import { matchRanges, matchSegments, type MatchRange } from "@ui-sdk/solid/text-match";
import { createMemo, For, Show } from "solid-js";

export interface HighlightedTextProps {
  text: string;
  query: string;
  mode?: "contains" | "startsWith" | "fuzzy";
  markClass?: string;
}

export function HighlightedText(props: HighlightedTextProps) {
  const segments = createMemo(() => {
    const query = props.query.trim();
    if (!query) return null;
    const mode = props.mode ?? "contains";
    if (!/\s/.test(query)) {
      const ranges = matchRanges(props.text, query, mode);
      return ranges.length ? matchSegments(props.text, ranges) : null;
    }
    const terms = new Set(query.split(/\s+/));
    const ranges: MatchRange[] = [];
    for (const term of terms) {
      for (const range of matchRanges(props.text, term, mode)) ranges.push(range);
    }
    if (!ranges.length) return null;
    ranges.sort((a, b) => a.start - b.start || a.end - b.end);
    const merged: MatchRange[] = [];
    for (const range of ranges) {
      const last = merged.at(-1);
      if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
      else merged.push(range);
    }
    return matchSegments(props.text, merged);
  });

  return (
    <Show when={segments()} fallback={props.text}>
      {(matches) => (
        <For each={matches()}>
          {(part) => (
            <Show when={part.match} fallback={part.text}>
              <mark
                class={
                  props.markClass ??
                  "rounded-sm bg-st-accent-bg px-0.5 font-semibold text-st-foreground"
                }
              >
                {part.text}
              </mark>
            </Show>
          )}
        </For>
      )}
    </Show>
  );
}
