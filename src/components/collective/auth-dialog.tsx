import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
export function AuthDialog({
  open,
  onOpenChange,
  employee = false,
  initialMode = "signup",
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  employee?: boolean;
  initialMode?: "login" | "signup";
}) {
  const [mode, setMode] = useState<"login" | "signup" | "reset">(employee ? "login" : initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/reset-password",
        });
        if (error) throw error;
        setMessage("Check your email for a password reset link.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (data.session) onOpenChange(false);
        else setMessage("Check your email to confirm your membership, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onOpenChange(false);
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    if (result.error) setMessage(result.error.message);
    setBusy(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className="font-display text-4xl uppercase">
          {mode === "signup"
            ? "Join the Collective"
            : mode === "reset"
              ? "Reset your password"
              : employee
                ? "Admin sign in"
                : "Welcome back"}
        </DialogTitle>
        <DialogDescription>
          {mode === "reset"
            ? "A fresh start for your account."
            : employee
              ? "JSM Collective · Authorized outlet access"
              : "Five iconic brands. One delicious membership."}
        </DialogDescription>
        <form className="auth-form" onSubmit={submit}>
          {mode === "signup" && (
            <label>
              Your name
              <input
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          {mode !== "reset" && (
            <label>
              Password
              <input
                required
                minLength={8}
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </label>
          )}
          {message && (
            <p className="auth-status" role="status">
              {message}
            </p>
          )}
          <Button size="lg" disabled={busy}>
            {busy
              ? "Please wait…"
              : mode === "signup"
                ? "Create account"
                : mode === "reset"
                  ? "Send reset link"
                  : "Sign in"}
          </Button>
        </form>
        {mode !== "reset" && (
          <>
            <div className="auth-separator">OR CONTINUE WITH</div>
            <Button variant="google" disabled={busy} onClick={() => social("google")}>
              <svg className="google-logo" aria-hidden="true" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              Continue with Google
            </Button>
            <Button variant="outline" disabled={busy} onClick={() => social("lovable")}>
              <LovableMark />
              Continue with Lovable
            </Button>
          </>
        )}
        <div className="flex justify-center gap-2 flex-wrap">
          {!employee && (
            <Button
              variant="link"
              size="sm"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setMessage("");
              }}
            >
              {mode === "login" ? "New here? Join the Collective" : "Already a member? Sign in"}
            </Button>
          )}
          {mode === "login" && (
            <Button
              variant="link"
              size="sm"
              onClick={() => {
                setMode("reset");
                setMessage("");
              }}
            >
              Forgot password?
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
