import { render } from "@solidjs/web";
import { createSignal, flush, untrack } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CardSettingsDialog, QuickNoteCard, QuickSearchCard } from "../src/cards";
import {
  createInlineEditableController,
  InlineEditableText,
} from "../src/components/InlineEditableText/InlineEditableText";
import { LikeButton } from "../src/components/LikeButton/LikeButton";
import { RichInput } from "../src/components/RichInput/RichInput";
import { Switch } from "../src/components/Switch/Switch";
import { VirtualList, type VirtualListController } from "../src/components/VirtualList/VirtualList";
import { StudiaProvider } from "../src/provider";
import { OptionItem, OptionList } from "../src/study";

describe("SolidJS 2 setup reactivity (client)", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    vi.restoreAllMocks();
  });

  function mount(node: () => unknown) {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(() => <StudiaProvider>{node() as never}</StudiaProvider>, host);
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    return host;
  }

  it("mounts all fixed components with reactive default props and signal-writing onControllerReady with zero warnings", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const [defaultOpen, setDefaultOpen] = createSignal(false);
    const [defaultText, setDefaultText] = createSignal("hello");
    const [defaultLiked, setDefaultLiked] = createSignal(true);
    const [defaultSelected, setDefaultSelected] = createSignal<string[]>(["a"]);
    const [defaultElim, setDefaultElim] = createSignal<string[]>([]);
    const [defaultChecked, setDefaultChecked] = createSignal(false);
    const [controller, setController] = createSignal<VirtualListController | undefined>(undefined);
    const inlineCtrl = createInlineEditableController();

    mount(() => (
      <>
        <CardSettingsDialog title="Settings" defaultOpen={defaultOpen()}>
          <div>body</div>
        </CardSettingsDialog>
        <QuickNoteCard defaultValue={defaultText()} />
        <QuickSearchCard defaultValue={defaultText()} />
        <LikeButton defaultLiked={defaultLiked()} />
        <RichInput fields={[{ key: "tag", label: "Tag" }]} defaultValue={defaultText()} />
        <OptionList
          defaultValue={defaultSelected()}
          defaultEliminatedValues={defaultElim()}
          eliminable
        >
          <OptionItem value="a" label="Option A" />
          <OptionItem value="b" label="Option B" />
        </OptionList>
        <Switch defaultChecked={defaultChecked()}>Toggle</Switch>
        <VirtualList
          items={["one", "two"]}
          getKey={(item) => item}
          onControllerReady={(ctrl) => setController(ctrl)}
          renderItem={(item) => <div>{item}</div>}
        />
        <InlineEditableText id="row-1" value="Title" controller={inlineCtrl} onCommit={() => {}} />
      </>
    ));

    flush();
    expect(untrack(controller)).toBeDefined();
    expect(inlineCtrl.start()).toBe(true);
    inlineCtrl.cancel();

    setDefaultOpen(true);
    setDefaultText("updated");
    setDefaultLiked(false);
    setDefaultSelected(["b"]);
    setDefaultElim(["a"]);
    setDefaultChecked(true);
    flush();

    const diagLogs = [...errorSpy.mock.calls, ...warnSpy.mock.calls].map((args) => args.join(" "));
    expect(diagLogs).toEqual([]);
  });

  it("binds InlineEditableText controller once per mount and cleans up on prop change or unmount", () => {
    const ctrlA = createInlineEditableController();
    const ctrlB = createInlineEditableController();
    const [activeCtrl, setActiveCtrl] = createSignal(ctrlA);

    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider>
          <InlineEditableText
            id="edit-1"
            value="Alpha"
            controller={activeCtrl()}
            onCommit={() => {}}
          />
        </StudiaProvider>
      ),
      host,
    );

    flush();
    expect(ctrlA.start()).toBe(true);
    expect(ctrlA.isEditing()).toBe(true);
    ctrlA.cancel();
    expect(ctrlB.isEditing()).toBe(false);

    setActiveCtrl(ctrlB);
    flush();
    expect(ctrlA.start()).toBe(false);
    expect(ctrlB.start()).toBe(true);
    expect(ctrlB.isEditing()).toBe(true);

    dispose();
    host.remove();
    expect(ctrlB.start()).toBe(false);
  });

  it("updates controlled Switch checked state reactively with zero warnings", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const [checked, setChecked] = createSignal(false);
    const host = mount(() => (
      <Switch checked={checked()} optics>
        Auto
      </Switch>
    ));
    flush();
    const button = host.querySelector('[role="switch"]');
    expect(button?.getAttribute("aria-checked")).toBe("false");

    setChecked(true);
    flush();
    expect(button?.getAttribute("aria-checked")).toBe("true");

    const diagLogs = [...errorSpy.mock.calls, ...warnSpy.mock.calls].map((args) => args.join(" "));
    expect(diagLogs).toEqual([]);
  });

  it("preserves uncontrolled user edits when parent reactive default props change", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const [defaultNote, setDefaultNote] = createSignal("initial note");
    const [defaultLiked, setDefaultLiked] = createSignal(false);

    const host = mount(() => (
      <>
        <QuickNoteCard defaultValue={defaultNote()} />
        <LikeButton defaultLiked={defaultLiked()} />
      </>
    ));

    flush();
    const textarea = host.querySelector("textarea")!;
    const likeBtn = host.querySelector<HTMLButtonElement>(".st-like-button")!;
    expect(textarea.value).toBe("initial note");
    expect(likeBtn.getAttribute("aria-pressed")).toBe("false");

    textarea.value = "user edited note";
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    likeBtn.click();
    flush();
    expect(textarea.value).toBe("user edited note");
    expect(likeBtn.getAttribute("aria-pressed")).toBe("true");

    setDefaultNote("updated default");
    setDefaultLiked(false);
    flush();
    expect(textarea.value).toBe("user edited note");
    expect(likeBtn.getAttribute("aria-pressed")).toBe("true");

    const diagLogs = [...errorSpy.mock.calls, ...warnSpy.mock.calls].map((args) => args.join(" "));
    expect(diagLogs).toEqual([]);
  });
});
