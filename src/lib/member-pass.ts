import { z } from "zod";

export const MEMBER_PASS_PREFIX = "jsm-collective:member:";
export const memberPassTokenSchema = z.uuid();
export const verifyMemberSchema = z.object({
  outletId: z.uuid(),
  token: memberPassTokenSchema,
});

export function memberPassPayload(token: string) {
  return MEMBER_PASS_PREFIX + memberPassTokenSchema.parse(token);
}

export function parseMemberPass(value: string): string | null {
  const text = value.trim();
  const token = text.startsWith(MEMBER_PASS_PREFIX) ? text.slice(MEMBER_PASS_PREFIX.length) : text;
  const result = memberPassTokenSchema.safeParse(token);
  return result.success ? result.data : null;
}
