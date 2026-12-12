import { renderToString } from "@solidjs/web";
import { expect, it } from "vitest";
import { HighlightedText } from "../src/components/HighlightedText/HighlightedText";

function render(query: string, mode?: "contains" | "startsWith" | "fuzzy") {
  return renderToString(() => (
    <HighlightedText text="Weekly notes" query={query} mode={mode} markClass="hit" />
  )).replace(/<!--.*?-->/g, "");
}

it("merges overlaps and repeated terms without losing the original spelling", () => {
  const html = render("notes Week weekly Week");
  expect(html.match(/<mark\b/g)).toHaveLength(2);
  expect(html).toContain('class="hit"');
  expect(html.replace(/<[^>]+>/g, "")).toBe("Weekly notes");
  expect(html).toContain(">Weekly</mark>");
  expect(html).toContain(">notes</mark>");
});

it("respects match modes, empty queries and missing terms", () => {
  for (const query of ["   ", "unrelated"]) expect(render(query)).toBe("Weekly notes");
  expect(render("notes")).toContain(">notes</mark>");
  expect(render("notes", "startsWith")).toBe("Weekly notes");
  expect(render("Wkn", "fuzzy")).toContain("<mark");
});
