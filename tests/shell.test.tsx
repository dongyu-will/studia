import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  EmptyState,
  ErrorBoundaryFallback,
  PageHeader,
  StatusDot,
  SurfaceCard,
} from "../src/components/Shell";
import { StudiaProvider } from "../src/provider";

describe("studia-ui/shell", () => {
  it("renders PageHeader, SurfaceCard, EmptyState (desktop & compact), StatusDot, and ErrorBoundaryFallback", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <PageHeader title="Bank" chapter="Calculus" subtitle="120 items" overlay />
        <StatusDot tone="warning" label="Offline mode" />
        <StatusDot tone="success" label="Ready" dotOnly />
        <SurfaceCard padded="md" radius="2xl">
          <span>Card content</span>
        </SurfaceCard>
        <EmptyState title="No items" badge="Empty" description="Nothing found yet." />
        <EmptyState compact title="Empty mobile" description="Compact mobile card." />
        <ErrorBoundaryFallback error={new Error("Boom")} onReset={() => {}} fullScreen />
      </StudiaProvider>
    ));

    expect(html).toContain("st-header-frost");
    expect(html).toContain("Bank");
    expect(html).toContain("Offline mode");
    expect(html).toContain('aria-label="Ready"');
    expect(html).toContain("Card content");
    expect(html).toContain("Nothing found yet.");
    expect(html).toContain("Compact mobile card.");
    expect(html).toContain("Boom");
    expect(html).toContain("Retry");
  });
});
