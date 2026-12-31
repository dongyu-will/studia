import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { ProfileEditDialog } from "../src/components/Shell/ProfileEditDialog";
import { StudiaProvider } from "../src/provider";

describe("ProfileEditDialog", () => {
  it("renders cleanly via SSR when closed", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <ProfileEditDialog
          open={false}
          onOpenChange={() => undefined}
          nickname="Alice"
          bio="Focus on math"
          avatarPreset="blue"
          colorPresets={[{ id: "blue", label: "Blue", color: "#007aff" }]}
          renderAvatar={({ nickname }) => <span>{nickname}</span>}
          onSave={() => undefined}
        />
      </StudiaProvider>
    ));
    expect(html).not.toContain('role="dialog"');
  });
});
