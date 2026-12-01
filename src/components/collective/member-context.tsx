import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";
import { AuthDialog } from "./auth-dialog";
import type { DiningBill } from "@/lib/rewards";
import { registerForPushNotifications } from "@/lib/push-notifications";
import { registerPushToken } from "@/lib/membership.functions";
type MemberContext = {
  user: User | null;
  loading: boolean;
  openAuth: () => void;
  bills: DiningBill[];
  saved: string[];
  toggleSaved: (id: string) => Promise<void>;
  signOut: () => Promise<void>;
  dataError: string | null;
};
const Context = createContext<MemberContext | null>(null);
export function CollectiveProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const qc = useQueryClient();
  const router = useRouter();
  const navigate = useNavigate();
  const sendPushToken = useServerFn(registerPushToken);
  useEffect(() => {
    if (!user || !Capacitor.isNativePlatform()) return;
    const platform = Capacitor.getPlatform();
    if (platform !== "ios" && platform !== "android") return;
    void registerForPushNotifications((token) => {
      void sendPushToken({ data: { token, platform } });
    });
  }, [user, sendPushToken]);
  useEffect(() => {
    let live = true;
    let sessionDelivered = false;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      sessionDelivered = true;
      setUser(session?.user ?? null);
      setLoading(false);
      if (session) setAuthOpen(false);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (event === "SIGNED_OUT") {
        void qc.cancelQueries().then(() => qc.clear());
      }
      // Invalidate outside the auth callback so the bearer attacher can finish.
      queueMicrotask(() => {
        if (!live) return;
        void router.invalidate();
        if (event !== "SIGNED_OUT") void qc.invalidateQueries();
      });
    });
    void supabase.auth.getUser().then(({ data }) => {
      if (!live || sessionDelivered) return;
      setUser(data.user);
      setLoading(false);
    });
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, [qc, router]);
  const query = useQuery({
    queryKey: ["member", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return { bills: [], saved: [] };
      const [b, s] = await Promise.all([
        supabase
          .from("dining_bills")
          .select("brand_id,amount,is_reward_meal,visited_at")
          .order("visited_at", { ascending: false })
          .limit(500),
        supabase.from("saved_restaurants").select("brand_id").limit(5),
      ]);
      if (b.error) throw b.error;
      if (s.error) throw s.error;
      return { bills: b.data, saved: s.data.map((r) => r.brand_id) };
    },
  });
  async function toggleSaved(id: string) {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    const saved = query.data?.saved.includes(id);
    const result = saved
      ? await supabase.from("saved_restaurants").delete().eq("user_id", user.id).eq("brand_id", id)
      : await supabase.from("saved_restaurants").insert({ user_id: user.id, brand_id: id });
    if (result.error) {
      setActionError(result.error.message);
      return;
    }
    setActionError(null);
    await qc.invalidateQueries({ queryKey: ["member", user.id] });
  }
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <Context.Provider
      value={{
        user,
        loading,
        openAuth: () => setAuthOpen(true),
        bills: query.data?.bills ?? [],
        saved: query.data?.saved ?? [],
        toggleSaved,
        signOut,
        dataError:
          actionError ??
          (query.error ? "Your dining activity could not load. Please try again." : null),
      }}
    >
      {children}
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </Context.Provider>
  );
}
export function useMember() {
  const value = useContext(Context);
  if (!value) throw new Error("Member context is required");
  return value;
}
