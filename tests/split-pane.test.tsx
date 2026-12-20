import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { SplitPane, SplitPaneHandle, SplitPanePanel, StudiaProvider } from "../src/index";

describe("SplitPane", () => {
  it("renders horizontal split pane on desktop with separator and tooltip handle", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <SplitPane defaultLayout={[48, 52]} resetLayout={[48, 52]}>
          <SplitPanePanel id="left" minSize={30} maxSize={70}>
            Stem
          </SplitPanePanel>
          <SplitPaneHandle aria-label="Resize study panes" tooltip="Double-click to reset" />
          <SplitPanePanel id="right" minSize={30} maxSize={70}>
            Scratchpad
          </SplitPanePanel>
        </SplitPane>
      </StudiaProvider>
    ));

    expect(html).toContain("st-split-pane");
    expect(html).toContain('data-stacked="false"');
    expect(html).toContain('role="separator"');
    expect(html).toContain('aria-label="Resize study panes"');
    expect(html).toContain("st-split-pane-grip");
    expect(html).toContain("Stem");
    expect(html).toContain("Scratchpad");
  });

  it("stacks automatically on mobile platform and disables dragging", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="mobile">
        <SplitPane defaultLayout={[50, 50]}>
          <SplitPanePanel id="a">Top</SplitPanePanel>
          <SplitPaneHandle aria-label="Resize mobile" />
          <SplitPanePanel id="b">Bottom</SplitPanePanel>
        </SplitPane>
      </StudiaProvider>
    ));

    expect(html).toContain('data-stacked="true"');
    expect(html).toContain("data-disabled");
  });

  it("respects explicit stacked overrides on desktop and mobile", () => {
    const desktopStacked = renderToString(() => (
      <StudiaProvider platform="desktop">
        <SplitPane stacked defaultLayout={[50, 50]}>
          <SplitPanePanel id="a">A</SplitPanePanel>
          <SplitPaneHandle aria-label="Resize" />
          <SplitPanePanel id="b">B</SplitPanePanel>
        </SplitPane>
      </StudiaProvider>
    ));
    expect(desktopStacked).toContain('data-stacked="true"');
    expect(desktopStacked).toContain("data-disabled");

    const mobileSplit = renderToString(() => (
      <StudiaProvider platform="mobile">
        <SplitPane stacked={false} defaultLayout={[50, 50]}>
          <SplitPanePanel id="a">A</SplitPanePanel>
          <SplitPaneHandle aria-label="Resize" />
          <SplitPanePanel id="b">B</SplitPanePanel>
        </SplitPane>
      </StudiaProvider>
    ));
    expect(mobileSplit).toContain('data-stacked="false"');
  });
});
