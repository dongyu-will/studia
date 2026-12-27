import { renderToString } from "@solidjs/web";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { QuickNoteCard, TrendCard } from "../src/cards";
import { Sheet, SheetClose, SheetContent } from "../src/components/Sheet/Sheet";
import { AppBootScreen, ErrorBoundaryFallback, SidebarShell } from "../src/components/Shell";
import { AppToastHost } from "../src/components/Toast/AppToast";
import { FileDropzone } from "../src/media";
import { StudiaProvider } from "../src/provider";
import { AttemptBarcode, InlineTimerControl } from "../src/study";

describe("WCAG 3.1.2 language of parts & reduced-motion CSS guards", () => {
  it("tags leaf zh-CN controls without stamping lang='zh-CN' onto consumer-wrapping containers", () => {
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
        <AppToastHost />
      </StudiaProvider>
    ));
    expect(defaultHtml).toContain('aria-label="主导航"');
    expect(defaultHtml).not.toMatch(/<nav[^>]*lang="zh-CN"/);
    expect(defaultHtml).toMatch(/<button[^>]*aria-label="收起侧栏"[^>]*lang="zh-CN"/);
    expect(defaultHtml).not.toMatch(/st-toast-region[^>]*lang="zh-CN"/);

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

  it("preserves caller-provided lang on SheetClose while defaulting icon-only close buttons to en", () => {
    const html = renderToString(() => (
      <StudiaProvider>
        <Sheet open>
          <SheetContent>
            <SheetClose icon />
            <SheetClose icon lang="fr" />
          </SheetContent>
        </Sheet>
      </StudiaProvider>
    ));

    expect(html).toMatch(/aria-label="Close sheet"[^>]*lang="en"/);
    expect(html).toMatch(/aria-label="Close sheet"[^>]*lang="fr"/);
  });

  it("tags unoverridden en defaults with lang='en' and study widget defaults with lang='zh-CN'", () => {
    const html = renderToString(() => (
      <StudiaProvider>
        <ErrorBoundaryFallback error={new Error("Boom")} onReset={() => {}} />
        <AppBootScreen graceMs={0} fullScreen={false} />
        <FileDropzone />
        <QuickNoteCard />
        <TrendCard title="Trend" value="0" points={[]} />
        <InlineTimerControl elapsedSec={12} paused onTogglePause={() => {}} onReset={() => {}} />
        <AttemptBarcode
          entries={[{ id: "1", dateKey: "2026-12-14", tone: "success", durationSec: 45 }]}
        />
      </StudiaProvider>
    ));

    expect(html).toMatch(/<h2[^>]*lang="en"[^>]*>Something went wrong<\/h2>/);
    expect(html).toContain('lang="en">Loading…</span>');
    expect(html).toContain('lang="en">Drop files here</div>');
    expect(html).toContain('lang="en">Quick note</span>');
    expect(html).toMatch(/<div[^>]*lang="en"[^>]*>No data<\/div>/);
    expect(html).toMatch(/aria-label="继续计时"[^>]*lang="zh-CN"/);
    expect(html).toMatch(/aria-label="练习时长与掌握条形码"[^>]*lang="zh-CN"/);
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
