import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { CommandDialog, CommandItem, CommandList } from "../src/components/Command/Command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogTitle,
} from "../src/components/Dialog/Dialog";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "../src/components/HoverCard/HoverCard";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../src/components/Menu/Menu";
import { RichInput } from "../src/components/RichInput/RichInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../src/components/Select/Select";
import { AppToastHost, createToaster, ToastRegion } from "../src/components/Toast/Toast";
import { StudiaProvider } from "../src/provider";

const SCOPE_ATTRS = [
  "data-theme",
  "data-platform",
  "data-material",
  "data-accent",
  "data-optics",
] as const;

describe("portaled overlay scope propagation", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    document.body.innerHTML = "";
  });

  function mountRaw(node: () => unknown) {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(node as () => never, host);
    cleanups.push(() => {
      dispose();
      host.remove();
    });
  }

  function assertNoScopeAttrs(el: Element | null, label: string) {
    expect(el, `${label} should render`).not.toBeNull();
    for (const attr of SCOPE_ATTRS) {
      expect(el!.hasAttribute(attr), `${label} should omit ${attr}`).toBe(false);
    }
  }

  function assertScopedAttrs(el: Element | null, label: string) {
    expect(el, `${label} should render`).not.toBeNull();
    expect(el!.getAttribute("data-theme"), `${label} data-theme`).toBe("dark");
    expect(el!.getAttribute("data-platform"), `${label} data-platform`).toBe("mobile");
    expect(el!.getAttribute("data-accent"), `${label} data-accent`).toBe("teal");
    expect(el!.hasAttribute("data-material"), `${label} data-material`).toBe(true);
    expect(el!.hasAttribute("data-optics"), `${label} data-optics`).toBe(true);
  }

  it("omits scope attributes on all 7 overlays and derived CommandDialog when unscoped", () => {
    const t1 = createToaster({ duration: 5000 });
    const t2 = createToaster({ duration: 5000 });

    mountRaw(() => (
      <>
        <Dialog open>
          <DialogBackdrop />
          <DialogContent>
            <DialogTitle>Unscoped Dialog</DialogTitle>
          </DialogContent>
        </Dialog>
        <Select open defaultValue="a">
          <SelectTrigger>
            <SelectValue placeholder="Pick" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">A</SelectItem>
          </SelectContent>
        </Select>
        <Menu open>
          <MenuTrigger>Open Menu</MenuTrigger>
          <MenuContent>
            <MenuItem>Item</MenuItem>
          </MenuContent>
        </Menu>
        <HoverCard open>
          <HoverCardTrigger>Hover</HoverCardTrigger>
          <HoverCardContent>Card body</HoverCardContent>
        </HoverCard>
        <ToastRegion toaster={t1} aria-label="Default Toasts" />
        <AppToastHost toaster={t2} ariaLabel="App Toasts" />
        <RichInput fields={[{ key: "tag", label: "Tag" }]} openOnFocus defaultValue="t" />
      </>
    ));

    t1("Hello");
    t2("Hello");
    flush();
    document.querySelector<HTMLInputElement>(".st-rich-input-control")?.focus();
    flush();
    assertNoScopeAttrs(document.querySelector(".st-dialog-backdrop"), "DialogBackdrop");
    assertNoScopeAttrs(document.querySelector(".st-dialog-content"), "DialogContent");
    assertNoScopeAttrs(document.querySelector(".st-select-content"), "SelectContent");
    assertNoScopeAttrs(document.querySelector(".st-menu-content"), "MenuContent");
    assertNoScopeAttrs(document.querySelector(".st-hover-card-content"), "HoverCardContent");
    assertNoScopeAttrs(document.querySelector('[aria-label="Default Toasts"]'), "ToastRegion");
    assertNoScopeAttrs(document.querySelector('[aria-label="App Toasts"]'), "AppToastHost");
    const richPopup = document.querySelector(".st-rich-input-content");
    if (richPopup) {
      assertNoScopeAttrs(richPopup, "RichInputContent");
    }

    mountRaw(() => (
      <CommandDialog open onOpenChange={() => {}} title="Commands">
        <CommandList>
          <CommandItem value="one">One</CommandItem>
        </CommandList>
      </CommandDialog>
    ));
    flush();
    const dialogs = document.querySelectorAll(".st-dialog-content");
    assertNoScopeAttrs(dialogs[dialogs.length - 1] ?? null, "CommandDialog");
  });

  it("propagates provider scope attributes to portaled overlays when scoped", () => {
    const t1 = createToaster({ duration: 5000 });
    const t2 = createToaster({ duration: 5000 });

    mountRaw(() => (
      <StudiaProvider appearance="dark" platform="mobile" accent="teal">
        <Dialog open>
          <DialogBackdrop />
          <DialogContent>
            <DialogTitle>Scoped Dialog</DialogTitle>
          </DialogContent>
        </Dialog>
        <Select open defaultValue="a">
          <SelectTrigger>
            <SelectValue placeholder="Pick" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">A</SelectItem>
          </SelectContent>
        </Select>
        <Menu open>
          <MenuTrigger>Open Menu</MenuTrigger>
          <MenuContent>
            <MenuItem>Item</MenuItem>
          </MenuContent>
        </Menu>
        <HoverCard open>
          <HoverCardTrigger>Hover</HoverCardTrigger>
          <HoverCardContent>Card body</HoverCardContent>
        </HoverCard>
        <ToastRegion toaster={t1} aria-label="Scoped Default Toasts" />
        <AppToastHost toaster={t2} ariaLabel="Scoped App Toasts" />
        <RichInput fields={[{ key: "tag", label: "Tag" }]} openOnFocus defaultValue="t" />
      </StudiaProvider>
    ));

    t1("Hello");
    t2("Hello");
    flush();
    document.querySelector<HTMLInputElement>(".st-rich-input-control")?.focus();
    flush();
    assertScopedAttrs(document.querySelector(".st-dialog-backdrop"), "DialogBackdrop");
    assertScopedAttrs(document.querySelector(".st-dialog-content"), "DialogContent");
    assertScopedAttrs(document.querySelector(".st-select-content"), "SelectContent");
    assertScopedAttrs(document.querySelector(".st-menu-content"), "MenuContent");
    assertScopedAttrs(document.querySelector(".st-hover-card-content"), "HoverCardContent");
    assertScopedAttrs(
      document.querySelector('[aria-label="Scoped Default Toasts"]'),
      "ToastRegion",
    );
    assertScopedAttrs(document.querySelector('[aria-label="Scoped App Toasts"]'), "AppToastHost");
    const richPopup = document.querySelector(".st-rich-input-content");
    if (richPopup) {
      assertScopedAttrs(richPopup, "RichInputContent");
    }
  });
});
