import { describe, expect, it } from "vitest";
import { memberPassPayload, parseMemberPass, verifyMemberSchema } from "@/lib/member-pass";

const token = "96b5a123-1d34-4e9b-9a7d-c93418f026db";

describe("member pass input", () => {
  it("reads a member QR payload", () => {
    expect(parseMemberPass(memberPassPayload(token))).toBe(token);
  });
  it("accepts a manually entered member code", () => {
    expect(parseMemberPass(` ${token} `)).toBe(token);
  });
  it("does not accept a link, email, or another app's QR", () => {
    for (const value of ["https://jsmcorp.in", "guest@example.com", `other-app:${token}`, ""]) {
      expect(parseMemberPass(value)).toBeNull();
    }
  });
  it("requires an outlet and a valid member token", () => {
    expect(verifyMemberSchema.safeParse({ outletId: token, token }).success).toBe(true);
    expect(verifyMemberSchema.safeParse({ outletId: "shiro", token }).success).toBe(false);
    expect(verifyMemberSchema.safeParse({ outletId: token, token: "member" }).success).toBe(false);
  });
});
