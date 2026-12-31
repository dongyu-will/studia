import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { describe, expect, it } from "vitest";
import { ProfileEditDialog } from "../src/components/Shell/ProfileEditDialog";
import { StudiaProvider } from "../src/provider";

describe("ProfileEditDialog client behavior", () => {
  it("resets drafts when profileKey changes while open", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const [profile, setProfile] = createSignal({
      key: "user-1",
      nickname: "Alice",
      bio: "Math notes",
      preset: "blue",
    });

    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ProfileEditDialog
            open={true}
            onOpenChange={() => undefined}
            profileKey={profile().key}
            nickname={profile().nickname}
            bio={profile().bio}
            avatarPreset={profile().preset}
            colorPresets={[
              { id: "blue", label: "Blue", color: "#007aff" },
              { id: "green", label: "Green", color: "#34c759" },
            ]}
            renderAvatar={({ nickname }) => <span>{nickname}</span>}
            onSave={() => undefined}
          />
        </StudiaProvider>
      ),
      host,
    );

    try {
      flush();
      const input = document.querySelector("input") as HTMLInputElement;
      const textarea = document.querySelector("textarea") as HTMLTextAreaElement;
      expect(input.value).toBe("Alice");
      expect(textarea.value).toBe("Math notes");

      input.value = "Alice edited";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      textarea.value = "Edited bio";
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
      flush();
      expect(input.value).toBe("Alice edited");

      // Same profileKey update should not clobber draft edits.
      setProfile({
        key: "user-1",
        nickname: "Alice refreshed",
        bio: "Refreshed bio",
        preset: "blue",
      });
      flush();
      expect(input.value).toBe("Alice edited");
      expect(textarea.value).toBe("Edited bio");

      // Switching profileKey while open resets drafts to the new profile.
      setProfile({
        key: "user-2",
        nickname: "Bob",
        bio: "English notes",
        preset: "green",
      });
      flush();
      expect(input.value).toBe("Bob");
      expect(textarea.value).toBe("English notes");
    } finally {
      dispose();
      host.remove();
    }
  });
});
