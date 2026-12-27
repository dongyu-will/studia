import type { JSX } from "@solidjs/web";
import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  Avatar,
  AvatarFallback,
  AvatarPresetPicker,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  Dialog,
  DialogActionButton,
  DialogCancelButton,
  DialogCloseButton,
  DialogContent,
  DialogTitle,
  GroupPicker,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  LikeButton,
  RangeSelect,
  Select,
  SelectContent,
  SelectItem,
  SelectList,
  SelectTrigger,
  SelectValue,
  StudiaProvider,
} from "../src/index";

function renderInProvider(platform: "desktop" | "mobile", view: () => JSX.Element) {
  return renderToString(() => <StudiaProvider platform={platform}>{view()}</StudiaProvider>);
}

describe("extracted daguan-2.0 primitives", () => {
  it.each(["desktop", "mobile"] as const)(
    "renders Avatar, HoverCard trigger, and Command on %s",
    (platform) => {
      const html = renderInProvider(platform, () => (
        <div>
          <Avatar size="lg" shape="rounded">
            <AvatarFallback tone="accent">ST</AvatarFallback>
          </Avatar>
          <HoverCard>
            <HoverCardTrigger href="#preview">@studia</HoverCardTrigger>
            <HoverCardContent>Preview</HoverCardContent>
          </HoverCard>
          <Command>
            <CommandInput aria-label="Search commands" placeholder="Search" />
            <CommandEmpty>Empty</CommandEmpty>
            <CommandList>
              <CommandGroup>
                <CommandGroupLabel>Items</CommandGroupLabel>
                <CommandItem value="open">Open</CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </div>
      ));

      expect(html).toContain('data-slot="avatar"');
      expect(html).toContain('data-size="lg"');
      expect(html).toContain('data-shape="rounded"');
      expect(html).toContain('data-tone="accent"');
      expect(html).toContain('href="#preview"');
      expect(html).toContain('data-slot="command"');
      expect(html).toContain('data-slot="command-item"');
    },
  );

  it("renders AvatarPresetPicker with image and color presets", () => {
    const html = renderInProvider("desktop", () => (
      <AvatarPresetPicker
        value="img-a"
        onValueChange={() => {}}
        ariaLabel="Pick avatar"
        imageLabel="Featured"
        colorLabel="Colors"
        imageFallbackText="林"
        imagePresets={[
          { id: "initial", label: "Initial", fallbackClass: "custom-initial" },
          { id: "img-a", label: "Fox", src: "data:image/svg+xml,<svg/>" },
        ]}
        colorPresets={[{ id: "blue", label: "Blue", color: "var(--st-accent)" }]}
      />
    ));

    expect(html).toContain('aria-label="Pick avatar"');
    expect(html).toContain('aria-label="Initial"');
    expect(html).toContain("custom-initial");
    expect(html).toContain("林");
    expect(html).toContain('aria-label="Fox"');
    expect(html).toContain('aria-label="Blue"');
    expect(html).toContain("data-pressed");
    expect(html).toContain("Featured");
    expect(html).toContain("Colors");
  });

  it("renders LikeButton, RangeSelect, GroupPicker, and DialogParts with expected semantics", () => {
    const html = renderInProvider("desktop", () => (
      <div>
        <LikeButton liked count={12} label="Like" likedLabel="Unlike" tooltip={false} />
        <RangeSelect
          options={[
            { value: "2020", label: "2020" },
            { value: "2024", label: "2024" },
          ]}
          from="2020"
          to="2024"
          onFromChange={() => {}}
          onToChange={() => {}}
          fromAriaLabel="Start year"
          toAriaLabel="End year"
        />
        <GroupPicker value={10} onValueChange={() => {}} label="Items per group" />
        <Dialog open>
          <DialogContent>
            <DialogTitle>Edit</DialogTitle>
            <DialogCloseButton label="Close dialog" />
            <DialogCancelButton>Cancel</DialogCancelButton>
            <DialogActionButton>Save</DialogActionButton>
          </DialogContent>
        </Dialog>
      </div>
    ));

    expect(html).toContain("st-like-button");
    expect(html).toContain("st-like-button-icon-wrap");
    expect(html).toContain("12");
    expect(html).toContain('aria-label="Like"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('data-slot="range-select"');
    expect(html).toContain('aria-label="Start year"');
    expect(html).toContain('aria-label="End year"');
    expect(html).toContain('data-slot="group-picker"');
    expect(html).toContain("Items per group");
    expect(html).toContain("st-dialog-close-button");
    expect(html).toContain("st-dialog-cancel-button");
    expect(html).toContain("Save");
  });

  it("shows custom numeric input when GroupPicker value is outside presets", () => {
    const html = renderInProvider("desktop", () => (
      <GroupPicker
        value={7}
        presets={[5, 10, "all"]}
        onValueChange={() => {}}
        customPrefix="Every"
        customSuffix="items"
      />
    ));

    expect(html).toContain("st-group-picker-custom");
    expect(html).toContain("Every");
    expect(html).toContain("items");
  });

  it("supports array classes on LikeButton/DialogParts and wraps SelectItem content", () => {
    const html = renderInProvider("desktop", () => (
      <div>
        <LikeButton
          liked
          size="xs"
          tooltip={false}
          class={["custom-like-class", { "is-liked": true }]}
        />
        <Dialog open>
          <DialogContent>
            <DialogTitle>Edit</DialogTitle>
            <DialogCloseButton label="Close" class={["custom-close-class"]} />
            <DialogCancelButton class={["custom-cancel-class"]}>Cancel</DialogCancelButton>
          </DialogContent>
        </Dialog>
        <Select open value="a">
          <SelectTrigger aria-label="Pick">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectList>
              <SelectItem value="a">Alpha</SelectItem>
            </SelectList>
          </SelectContent>
        </Select>
      </div>
    ));

    expect(html).toContain("custom-like-class");
    expect(html).toContain("is-liked");
    expect(html).toContain("custom-close-class");
    expect(html).toContain("custom-cancel-class");
    expect(html).toContain("st-select-item-label");
    expect(html).toContain("st-select-item-indicator");
  });
});
