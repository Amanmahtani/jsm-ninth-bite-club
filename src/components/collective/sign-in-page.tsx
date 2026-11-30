import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ScanLine, ArrowRight, LogOut, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthDialog } from "./auth-dialog";
import { useMember } from "./member-context";

export function SignInPage({ employee = false }: { employee?: boolean }) {
  const { user, loading, signOut } = useMember();
  const [open, setOpen] = useState(false);
  return (
    <main className="page-content employee-login">
      <div className="eyebrow">JSM Collective {employee ? "· Outlet team" : "· Account"}</div>
      <h1 className="page-title">{employee ? "Employee login" : "Welcome back"}</h1>
      <div className="employee-login-actions">
        {loading ? (
          <p className="text-sm text-muted-foreground">Checking your account…</p>
        ) : user ? (
          <>
            <p className="text-sm text-muted-foreground break-all">Signed in as {user.email}</p>
            {employee ? (
              <Button asChild>
                <Link to="/staff">
                  <ScanLine /> Open member scanner <ArrowRight />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild>
                  <Link to="/rewards">
                    My rewards <ArrowRight />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/staff">
                    <ScanLine /> Employee scanner
                  </Link>
                </Button>
              </>
            )}
            <Button variant="outline" onClick={signOut}>
              <LogOut /> Sign out
            </Button>
          </>
        ) : (
          <Button size="lg" onClick={() => setOpen(true)}>
            {employee ? <ScanLine /> : <UserRound />}
            {employee ? "Employee sign in" : "Sign in"}
            <ArrowRight />
          </Button>
        )}
      </div>
      {employee && (
        <p className="text-xs text-muted-foreground mt-7 leading-relaxed">
          Employee scanning access must be assigned by JSM. A guest account does not grant outlet
          access.
        </p>
      )}
      <AuthDialog open={open} onOpenChange={setOpen} employee={employee} initialMode="login" />
    </main>
  );
}
