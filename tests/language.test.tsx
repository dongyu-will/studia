import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { StudiaProvider } from "../src/provider";
import { OptionItem, OptionList, ReviewBar } from "../src/study";

describe("study feedback labels", () => {
  it.each(["mobile", "desktop"] as const)(
    "localizes %s feedback and keeps unspecified defaults",
    (platform) => {
      const html = renderToString(() => (
        <StudiaProvider platform={platform}>
          <OptionList mode="multiple" value={["a", "b"]} correctValues={["b", "c"]} revealed>
            <OptionItem value="a" label="A" statusLabels={{ incorrect: "Incorrect" }} />
            <OptionItem value="b" label="B" statusLabels={{ correct: "Correct" }} />
            <OptionItem value="c" label="C" />
          </OptionList>
          <ReviewBar
            revealed
            ratingsLabel="Mastery rating"
            ratings={[{ value: "again", label: "Again" }]}
          />
        </StudiaProvider>
      ));
      expect(html).toContain("Incorrect");
      expect(html).toContain("Correct");
      expect(html).toContain("漏选");
      expect(html).toContain('aria-label="Mastery rating"');
      expect(html).not.toContain("statusLabels=");
    },
  );
});
