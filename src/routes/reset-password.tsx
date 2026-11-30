import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/restaurants";
export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Reset password", "Securely update your JSM Collective account password."),
  component: ResetPassword,
});
function ResetPassword() {
  const [password, setPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setReady(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setReady(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(
      error ? error.message : "Password updated. You can now sign in with your new password.",
    );
    setBusy(false);
  }
  return (
    <main className="page-content">
      <h1 className="page-title">A fresh start.</h1>
      <div className="profile-section">
        {ready ? (
          <form className="auth-form" onSubmit={submit}>
            <label>
              New password
              <input
                type="password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </label>
            <Button disabled={busy}>{busy ? "Updating…" : "Update password"}</Button>
          </form>
        ) : (
          <p className="text-muted-foreground">
            Open the reset link in your email to update your password.
          </p>
        )}
        {message && (
          <p role="status" className="auth-status mt-5">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}
