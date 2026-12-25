import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { AppToastHost, createToaster } from "../src/components/Toast/Toast";
import { resolveToastPlacement } from "../src/components/Toast/placement";
import { StudiaProvider } from "../src/provider";

describe("resolveToastPlacement", () => {
  it("uses bottom-end on desktop and top-center on mobile by default", () => {
    expect(resolveToastPlacement("desktop")).toEqual({ side: "bottom", align: "end" });
    expect(resolveToastPlacement("mobile")).toEqual({ side: "top", align: "center" });
  });

  it("preserves explicit side and align overrides", () => {
    expect(resolveToastPlacement("mobile", "bottom", "start")).toEqual({
      side: "bottom",
      align: "start",
    });
    expect(resolveToastPlacement("desktop", "top")).toEqual({
      side: "top",
      align: "end",
    });
    expect(resolveToastPlacement("desktop", undefined, "center")).toEqual({
      side: "bottom",
      align: "center",
    });
  });
});

describe("AppToastHost SSR", () => {
  it("renders AppToastHost on desktop and mobile", () => {
    const toaster = createToaster({ duration: 3000 });
    const desktopHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <AppToastHost toaster={toaster} ariaLabel="Notifications" />
      </StudiaProvider>
    ));
    const mobileHtml = renderToString(() => (
      <StudiaProvider platform="mobile">
        <AppToastHost toaster={toaster} ariaLabel="Notifications" />
      </StudiaProvider>
    ));
    expect(desktopHtml).toContain("st-toast-region-floating");
    expect(mobileHtml).toContain("st-toast-region-mobile");
  });
});
