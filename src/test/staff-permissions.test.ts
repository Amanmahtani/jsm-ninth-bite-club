import { describe, expect, it } from "vitest";
import { canVerifyAtOutlet } from "@/lib/staff-permissions";

describe("outlet employee permissions", () => {
  const outlets = [{ id: "shiro-mumbai", active: true }];
  it("allows an employee to verify at their assigned outlet", () => {
    expect(canVerifyAtOutlet(true, outlets, "shiro-mumbai")).toBe(true);
  });
  it("does not let a member grant themselves employee access", () => {
    expect(canVerifyAtOutlet(false, outlets, "shiro-mumbai")).toBe(false);
  });
  it("does not allow an employee to switch to an unassigned outlet", () => {
    expect(canVerifyAtOutlet(true, outlets, "asilo-mumbai")).toBe(false);
  });
  it("denies unassigned employees", () => {
    expect(canVerifyAtOutlet(true, [], "shiro-mumbai")).toBe(false);
  });
  it("denies an inactive outlet", () => {
    expect(canVerifyAtOutlet(true, [{ id: "shiro-mumbai", active: false }], "shiro-mumbai")).toBe(
      false,
    );
  });
});
