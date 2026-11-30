import type { ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { House, Utensils, Gift, UserRound, Bell, ArrowUpRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useState } from "react";
import { useMember } from "./member-context";
const navigation = [
  { to: "/" as const, label: "Home", icon: House },
  { to: "/restaurants" as const, label: "Restaurants", icon: Utensils },
  { to: "/rewards" as const, label: "My rewards", icon: Gift },
  { to: "/profile" as const, label: "My profile", icon: UserRound },
];
export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { user, openAuth, dataError } = useMember();
  const [notifications, setNotifications] = useState(false);
  const name =
    typeof user?.user_metadata?.["full_name"] === "string"
      ? user.user_metadata?.["full_name"]
      : (user?.email?.split("@")[0] ?? "Member");
  const nav = navigation.map((item) => (
    <Link
      key={item.to}
      to={item.to}
      className={`nav-link ${location.pathname === item.to ? "active" : ""}`}
      aria-current={location.pathname === item.to ? "page" : undefined}
    >
      <item.icon />
      <span>{item.label}</span>
    </Link>
  ));
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link
          to="/"
          className="wordmark text-foreground no-underline"
          aria-label="JSM Collective home"
        >
          <strong>
            JSM<span className="text-primary !text-5xl !m-0 !tracking-normal">.</span>
          </strong>
          <span>Collective</span>
        </Link>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {nav}
        </nav>
        <div className="sidebar-bottom">
          <Sparkles size={20} className="text-coral" />
          <p>Good taste has its perks.</p>
          <Button variant="link" className="px-0 mt-3 text-xs" asChild>
            <a href="https://jsmcorp.in/" target="_blank" rel="noreferrer">
              The JSM family <ArrowUpRight />
            </a>
          </Button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="mobile-brand hidden wordmark">
            <strong className="!text-3xl">
              JSM<span className="text-primary !text-3xl !m-0 !tracking-normal">.</span>
            </strong>
            <span className="!text-[7px] !mt-1 !tracking-[1px]">Collective</span>
          </div>
          <div className="topbar-label">
            <Utensils /> <span>Five brands. Endless possibilities.</span>
          </div>
          <div className="topbar-actions">
            <Button
              variant="ghost"
              size="icon"
              title="Notifications"
              aria-label="Notifications"
              onClick={() => setNotifications(true)}
            >
              <Bell />
            </Button>
            {user ? (
              <Link to="/profile" className="flex items-center gap-2 text-foreground no-underline">
                <span className="avatar">{name.slice(0, 2).toUpperCase()}</span>
                <span className="text-xs account-label">{name.split(" ")[0]}</span>
              </Link>
            ) : (
              <Button variant="outline" onClick={openAuth} size="sm">
                <UserRound />
                <span className="account-label">Join the Collective</span>
                <span className="md:hidden">Join</span>
              </Button>
            )}
          </div>
        </header>
        {dataError && (
          <p role="alert" className="auth-status mt-4">
            {dataError}
          </p>
        )}
        {children}
        <footer className="app-footer">
          <span>© 2026 JSM Corporation. All good things, together.</span>
          <span>Hard Rock Cafe · Shiro · Yoichi · Big Bad Burger · Asilo</span>
        </footer>
      </div>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {nav}
      </nav>
      <Dialog open={notifications} onOpenChange={setNotifications}>
        <DialogContent>
          <DialogTitle className="font-display text-3xl uppercase">Your inbox</DialogTitle>
          <DialogDescription>
            No new notifications. Your next great evening is waiting.
          </DialogDescription>
          <Bell className="text-coral my-4" size={36} />
          <p className="text-sm text-muted-foreground">
            Member updates and dining activity will appear here.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
