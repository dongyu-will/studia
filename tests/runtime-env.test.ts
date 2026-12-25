import { isServer } from "@solidjs/web";
import { describe, expect, it } from "vitest";

describe("ssr test runtime", () => {
  it("runs with isServer === true", () => {
    expect(isServer).toBe(true);
  });
});
