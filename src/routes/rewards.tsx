import { createFileRoute } from "@tanstack/react-router";
import { Check, Gift, ArrowRight, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { restaurants, pageHead } from "@/lib/restaurants";
import { BrandLogo } from "@/components/collective/brand-logo";
import { journeyFor } from "@/lib/rewards";
import { useMember } from "@/components/collective/member-context";
import { MemberPassButton } from "@/components/collective/member-pass";
export const Route = createFileRoute("/rewards")({
  head: () =>
    pageHead(
      "My rewards",
      "Track your nine paid bills and unlock a free tenth meal at the same brand, with JSM Collective.",
    ),
  component: Rewards,
});
function Rewards() {
  const { user, openAuth, bills, loading } = useMember();
  return (
    <main className="page-content">
      <div className="title-row">
        <div>
          <div className="eyebrow">Good things add up</div>
          <h1 className="page-title">Your next meal. On us.</h1>
          <p>One membership. Five separate reward journeys.</p>
        </div>
        {user ? (
          <MemberPassButton />
        ) : (
          <Button onClick={openAuth}>
            Join the Collective <ArrowRight />
          </Button>
        )}
      </div>
      <div className="reward-intro">
        <p>
          <strong className="text-foreground">15% off + a complimentary drink</strong> on your first
          nine bills at each brand.
          <br />
          <strong className="text-foreground">Your tenth meal is free</strong> at that same brand.
          Bills never transfer between brands.
        </p>
      </div>
      <div className="journey-grid">
        {restaurants.map((r) => {
          const j = journeyFor(r.id, bills);
          return (
            <section className="journey" key={r.id}>
              <div className="journey-head">
                <div className="journey-brand">
                  <BrandLogo restaurant={r} compact />
                  <h3>{r.name}</h3>
                </div>
                <span>{j.ready ? "Reward unlocked" : `${Math.min(j.paid, 9)} / 9 paid bills`}</span>
              </div>
              <div className="stamps" aria-label={`${j.paid} of 9 bills at ${r.name}`}>
                {Array.from({ length: 10 }, (_, i) => (
                  <span
                    key={i}
                    className={`stamp ${i < Math.min(j.paid, 9) ? "complete" : ""} ${i === 9 ? "final" : ""}`}
                  >
                    {i === 9 ? <Gift /> : i < j.paid ? <Check /> : i + 1}
                  </span>
                ))}
              </div>
              <p>
                {loading
                  ? "Loading your membership…"
                  : !user
                    ? "Your journey begins when you become a member."
                    : j.ready
                      ? `Your next meal at ${r.name} is free.`
                      : `${j.remaining} paid ${j.remaining === 1 ? "bill" : "bills"} to your free meal at ${r.name}.`}
              </p>
            </section>
          );
        })}
      </div>
      <section className="mt-9">
        <div className="section-heading">
          <h2>Your dining history</h2>
          <Receipt size={20} className="text-muted-foreground" />
        </div>
        {bills.length ? (
          <div>
            {bills.map((b, i) => (
              <div className="profile-row" key={i}>
                <div>
                  {restaurants.find((r) => r.id === b.brand_id)?.name}
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(b.visited_at).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <span>
                  {b.is_reward_meal ? "Free meal" : `₹${b.amount.toLocaleString("en-IN")}`}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Receipt />
            <h3>Your first great meal awaits.</h3>
            <p>Verified bills will appear here after restaurant systems are connected.</p>
            {!user && (
              <Button onClick={openAuth}>
                Become a member <ArrowRight />
              </Button>
            )}
          </div>
        )}
      </section>
      <p className="text-xs text-muted-foreground mb-6">
        Restaurant bill verification and free-meal redemption are not yet active.
      </p>
    </main>
  );
}
