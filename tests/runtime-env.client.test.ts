import { isServer } from "@solidjs/web";
import { describe, expect, it } from "vitest";

describe("client test runtime", () => {
  it("runs with isServer === false", () => {
    expect(isServer).toBe(false);
  });
});
