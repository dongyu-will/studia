import { renderToString } from "@solidjs/web";
import { MenuItem } from "@ui-sdk/solid/menu";
import { describe, expect, it } from "vitest";
import {
  FilterChipBar,
  MobileDrawerHeader,
  MobileGlassIconButton,
  MobileGlassMenuTrigger,
  MobileGlassSurface,
  MobileListGroup,
  MobileListRow,
  MobilePushDrawer,
  MobilePushDrawerOutlet,
  MobileSearchPill,
  MobileSectionHeader,
  MobileSheet,
  MobileSubpage,
  MobileTabBar,
  MobileTriggerMenu,
} from "../src/mobile";
import { StudiaProvider } from "../src/provider";

describe("studia-ui/mobile", () => {
  it("renders liquid glass surfaces, buttons, tab bar, search pill, and morphing menu trigger", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="mobile">
        <MobileGlassSurface interactive data-testid="glass-surface">
          <span>Glass</span>
        </MobileGlassSurface>
        <MobileGlassIconButton aria-label="Add item">+</MobileGlassIconButton>
        <MobileTriggerMenu
          align="end"
          trigger={<MobileGlassMenuTrigger aria-label="Menu" icon={<span>M</span>} busy />}
        >
          <MenuItem value="a">Action A</MenuItem>
        </MobileTriggerMenu>
        <MobileSearchPill
          value=""
          onValueChange={() => {}}
          placeholder="Search..."
          ariaLabel="Search"
        />
        <MobileTabBar
          ariaLabel="Navigation"
          activeId="home"
          items={[
            {
              id: "home",
              label: "Home",
              href: "#/",
              badgeCount: 120,
              renderIcon: () => <span>H</span>,
            },
            {
              id: "bank",
              label: "Bank",
              href: "#/bank",
              renderIcon: () => <span>B</span>,
            },
          ]}
        />
      </StudiaProvider>
    ));

    expect(html).toContain("st-mobile-glass");
    expect(html).toContain("st-mobile-glass-interactive");
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("st-mobile-search-pill");
    expect(html).toContain("st-loupe");
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("99+");
  });

  it("renders inset grouped lists, drawer headers, filter chips, and subpage chrome", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="mobile">
        <MobileSubpage title="Account" backLabel="Back" onBack={() => {}}>
          <MobileDrawerHeader title="Lists" count={4} />
          <MobileSectionHeader title="Recent" meta="2 items" />
          <MobileListGroup>
            <MobileListRow title="Calculus" subtitle="12 items" onClick={() => {}} />
          </MobileListGroup>
          <FilterChipBar
            ariaLabel="Filters"
            items={[
              { id: "all", label: "All", active: true, onClick: () => {} },
              { id: "warn", label: "Due", active: true, tone: "warning", onClick: () => {} },
            ]}
          />
        </MobileSubpage>
      </StudiaProvider>
    ));

    expect(html).toContain("Account");
    expect(html).toContain("st-mobile-top-float");
    expect(html).toContain("st-mobile-subpage-header");
    expect(html).toContain("st-mobile-glass");
    expect(html).not.toContain("h-dvh min-h-0 w-full flex-col overflow-hidden");
    expect(html).toContain("Lists");
    expect(html).toContain("Calculus");
    expect(html).toContain("st-scroll-fade-x");
    expect(html).toContain("All");
    expect(html).toContain("Due");
  });

  it("renders MobileSheet with title, subtitle, and scroll body", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="mobile">
        <MobileSheet
          open
          onOpenChange={() => {}}
          ariaLabel="Quick settings"
          title="Settings"
          subtitle="Appearance & exam target"
          expandable
        >
          <div>Sheet content</div>
        </MobileSheet>
      </StudiaProvider>
    ));

    expect(html).toContain("st-mobile-sheet-surface");
    expect(html).toContain("st-sheet-inset");
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('class="st-sheet-body"');
    expect(html).toContain("Settings");
    expect(html).toContain("Appearance &amp; exam target");
    expect(html).toContain("Sheet content");
  });

  it("allows opting out of modal isolation on MobileSheet", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="mobile">
        <MobileSheet open modal="trap-focus" onOpenChange={() => {}} ariaLabel="Non-modal sheet">
          <div>Sheet body</div>
        </MobileSheet>
      </StudiaProvider>
    ));

    expect(html).not.toContain('aria-modal="true"');
  });

  it("applies MobileSheet body classes to the scroll container independently of the surface", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="mobile">
        <MobileSheet
          open
          onOpenChange={() => {}}
          ariaLabel="Topics"
          class="topic-sheet"
          bodyClass={["flex flex-col", { "gap-2": true, hidden: false }]}
        >
          <span>Topic list</span>
        </MobileSheet>
      </StudiaProvider>
    ));

    expect(html).toContain("st-mobile-sheet-surface st-sheet-inset topic-sheet");
    expect(html).toContain('class="st-sheet-body flex flex-col gap-2"');
  });

  it("renders MobilePushDrawer and MobilePushDrawerOutlet with left side and accessible title", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="mobile">
        <MobilePushDrawer
          open
          onOpenChange={() => {}}
          ariaLabel="Navigation drawer"
          drawer={<nav>Drawer links</nav>}
        >
          <div>Stage content</div>
          <MobilePushDrawerOutlet class="custom-outlet">Floating header</MobilePushDrawerOutlet>
        </MobilePushDrawer>
      </StudiaProvider>
    ));

    expect(html).toContain("st-mobile-shell-viewport");
    expect(html).toContain("st-mobile-push-drawer");
    expect(html).toContain("st-mobile-push-stage");
    expect(html).toContain('data-side="left"');
    expect(html).toContain("Navigation drawer");
    expect(html).toContain("Drawer links");
    expect(html).toContain("Stage content");
    expect(html).toContain("custom-outlet");
    expect(html).toContain("Floating header");
  });
});
