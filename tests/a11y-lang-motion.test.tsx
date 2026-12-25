import { renderToString } from "@solidjs/web";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { QuickNoteCard, TrendCard } from "../src/cards";
import { ErrorBoundaryFallback, SidebarShell } from "../src/components/Shell";
import { FileDropzone } from "../src/media";
import { StudiaProvider } from "../src/provider";
import { DEFAULT_MASTERY_RATINGS, FSRS_FOUR_RATINGS, ReviewBar } from "../src/study";

describe("WCAG 3.1.2 language of parts & reduced-motion CSS guards", () => {
  it("tags unoverridden zh-CN defaults with lang='zh-CN' and omits lang when overridden", () => {
    const defaultHtml = renderToString(() => (
      <StudiaProvider>
        <SidebarShell
          collapsed={false}
          onCollapsedChange={() => {}}
          brand={<span>S</span>}
          title="Studia"
          fixed={false}
        >
          <span>Nav</span>
        </SidebarShell>
      </StudiaProvider>
    ));
    expect(defaultHtml).toContain('aria-label="主导航"');
    expect(defaultHtml).toContain('lang="zh-CN"');

    const overriddenHtml = renderToString(() => (
      <StudiaProvider>
        <SidebarShell
          collapsed={false}
          onCollapsedChange={() => {}}
          brand={<span>S</span>}
          title="Studia"
          expandLabel="Expand sidebar"
          collapseLabel="Collapse sidebar"
          navAriaLabel="Primary navigation"
          fixed={false}
        >
          <span>Nav</span>
        </SidebarShell>
      </StudiaProvider>
    ));
    expect(overriddenHtml).toContain('aria-label="Primary navigation"');
    expect(overriddenHtml).not.toContain('lang="zh-CN"');
  });

  it("tags unoverridden en defaults with lang='en' and FSRS/mastery ratings with their respective langs", () => {
    const html = renderToString(() => (
      <StudiaProvider>
        <ErrorBoundaryFallback error={new Error("Boom")} onReset={() => {}} />
        <FileDropzone />
        <QuickNoteCard />
        <TrendCard title="Trend" value="0" points={[]} />
        <ReviewBar revealed ratings={FSRS_FOUR_RATINGS} />
        <ReviewBar revealed ratings={DEFAULT_MASTERY_RATINGS} />
      </StudiaProvider>
    ));

    expect(html).toMatch(/<h2[^>]*lang="en"[^>]*>Something went wrong<\/h2>/);
    expect(html).toContain('lang="en">Drop files here</div>');
    expect(html).toContain('lang="en">Quick note</span>');
    expect(html).toMatch(/<div[^>]*lang="en"[^>]*>No data<\/div>/);
    expect(html).toContain('lang="en">Again</span>');
    expect(html).toContain('lang="zh-CN">不会</span>');
  });

  it("removes infinite reduced-motion breathing loops in icons-motion.css and disables .st-toast-progress under reduced motion", () => {
    const iconsMotionCss = readFileSync(resolve("src/styles/icons-motion.css"), "utf8");
    expect(iconsMotionCss).not.toContain("st-ai-breathe-reduced");
    expect(iconsMotionCss).not.toContain("st-lum-breathe-reduced");

    const surfacesShellCss = readFileSync(resolve("src/styles/surfaces-shell.css"), "utf8");
    expect(surfacesShellCss).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\.st-toast-progress\s*\{[\s\S]*?animation:\s*none\s*!important;/,
    );
  });
});
