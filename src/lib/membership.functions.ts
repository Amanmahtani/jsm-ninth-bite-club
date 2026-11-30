import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { verifyMemberSchema } from "./member-pass";
import { canVerifyAtOutlet } from "./staff-permissions";

export const verificationResultSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("invalid") }),
  z.object({
    status: z.literal("verified"),
    memberReference: z.string(),
    memberName: z.string().nullable(),
  }),
]);
export type VerificationResult = z.infer<typeof verificationResultSchema>;

export const refreshMemberPass = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { data, error } = await context.supabase.rpc("refresh_member_pass");
    const pass = data?.[0];
    if (error || !pass) throw new Error("Your member pass could not load. Please try again.");
    return { token: pass.token, expiresAt: pass.expires_at };
  });

export const getStaffAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "no-store");
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "employee",
    });
    if (role.error) throw new Error("Employee access could not be checked. Please try again.");
    if (!role.data) return { isEmployee: false, outlets: [], employeeName: null };
    const [outlets, profile] = await Promise.all([
      context.supabase
        .from("outlets")
        .select("id, name, brand_id, active")
        .order("name")
        .limit(100),
      context.supabase
        .from("profiles")
        .select("display_name")
        .eq("id", context.userId)
        .maybeSingle(),
    ]);
    if (outlets.error || profile.error)
      throw new Error("Your outlet access could not load. Please try again.");
    return {
      isEmployee: true,
      outlets: outlets.data,
      employeeName: profile.data?.display_name ?? null,
    };
  });

export const verifyMemberPass = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(verifyMemberSchema)
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const [role, outlet] = await Promise.all([
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "employee" }),
      context.supabase.from("outlets").select("id, active").eq("id", data.outletId).maybeSingle(),
    ]);
    if (role.error || outlet.error)
      throw new Error("Outlet access could not be checked. Try again.");
    if (!canVerifyAtOutlet(role.data === true, outlet.data ? [outlet.data] : [], data.outletId)) {
      throw new Error("You do not have scanning access at this outlet.");
    }
    const result = await context.supabase.rpc("verify_member_pass", {
      _outlet_id: data.outletId,
      _token: data.token,
    });
    if (result.error)
      throw new Error("Membership could not be verified. Check your outlet access and try again.");
    return verificationResultSchema.parse(result.data);
  });
