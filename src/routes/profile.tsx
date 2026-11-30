import { createFileRoute, Link } from "@tanstack/react-router";
import { UserRound, ArrowRight, LogOut, Heart, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMember } from "@/components/collective/member-context";
import { pageHead } from "@/lib/restaurants";
import { MemberPassButton } from "@/components/collective/member-pass";
export const Route = createFileRoute("/profile")({
  head: () =>
    pageHead(
      "My profile",
      "Manage your JSM Collective membership, account and saved restaurant brands.",
    ),
  component: Profile,
});
function Profile() {
  const { user, loading, openAuth, signOut, saved } = useMember();
  return (
    <main className="page-content">
      <div className="eyebrow">Your corner of the Collective</div>
      <h1 className="page-title">A member of good taste.</h1>
      <div className="profile-section">
        {loading ? (
          <p className="text-muted-foreground">Loading your account…</p>
        ) : user ? (
          <>
            <div className="flex items-center gap-4 mb-5">
              <span className="avatar !w-16 !h-16">
                <UserRound size={26} />
              </span>
              <div>
                <h2 className="text-2xl">
                  {user.user_metadata?.["full_name"] ?? "Collective member"}
                </h2>
                <p className="text-xs text-primary mt-2">JSM Collective</p>
              </div>
            </div>
            <div className="profile-row">
              <span>Email address</span>
              <strong className="font-normal break-all ml-5">{user.email}</strong>
            </div>
            <div className="profile-row">
              <span>Membership pass</span>
              <MemberPassButton />
            </div>
            <div className="profile-row">
              <span>Member since</span>
              <strong className="font-normal">
                {new Date(user.created_at).toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </strong>
            </div>
            <div className="profile-row">
              <span className="flex gap-2 items-center">
                <Heart size={16} />
                Saved brands
              </span>
              <strong className="font-normal">{saved.length}</strong>
            </div>
            <div className="profile-row">
              <span>My dining journeys</span>
              <Button variant="link" asChild>
                <Link to="/rewards">
                  View rewards <ArrowRight />
                </Link>
              </Button>
            </div>
            <Button variant="outline" className="mt-7" onClick={signOut}>
              <LogOut />
              Sign out
            </Button>
          </>
        ) : (
          <div className="empty-state">
            <UserRound size={40} />
            <h3>Your place in the Collective.</h3>
            <p>Join for member savings, complimentary drinks and your own dining journeys.</p>
            <Button size="lg" onClick={openAuth}>
              Join or sign in <ArrowRight />
            </Button>
          </div>
        )}
      </div>
      <div className="profile-row max-w-[680px] mt-4">
        <span className="flex items-center gap-2">
          <ScanLine size={16} /> Outlet team
        </span>
        <Button variant="link" asChild>
          <Link to="/employee">
            Employee login <ArrowRight />
          </Link>
        </Button>
      </div>
    </main>
  );
}
