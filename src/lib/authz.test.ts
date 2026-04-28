import { describe, expect, it } from "vitest";
import { hasRole } from "./roles";

describe("role gates", () => {
  it("allows higher roles to perform lower-role work", () => {
    expect(hasRole("ADMIN", "VIEWER")).toBe(true);
    expect(hasRole("ADMIN", "EDITOR")).toBe(true);
    expect(hasRole("EDITOR", "VIEWER")).toBe(true);
  });

  it("blocks insufficient roles", () => {
    expect(hasRole("VIEWER", "EDITOR")).toBe(false);
    expect(hasRole(undefined, "VIEWER")).toBe(false);
  });
});
