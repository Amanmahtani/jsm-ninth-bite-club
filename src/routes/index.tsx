import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Percent, Wine, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MemberTicket } from "@/components/collective/member-ticket";
import { RestaurantCard } from "@/components/collective/restaurant-card";
import { useMember } from "@/components/collective/member-context";
import { restaurants, pageHead } from "@/lib/restaurants";
import dining from "@/assets/dining-table.jpg";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Dining, rewarded",
      "Discover JSM Collective: 15% off, a complimentary drink and a tenth meal free, with a separate journey at each restaurant brand.",
    ),
  component: Home,
});
function Home() {
  const { user } = useMember();
  const name =
    typeof user?.user_metadata?.["full_name"] === "string"
      ? user.user_metadata?.["full_name"].split(" ")[0]
      : null;
  return (
    <main className="page-content">
      <div className="title-row">
        <div>
          <div className="eyebrow">The good life, served daily</div>
          <h1 className="page-title">
            {name ? `Hey ${name}, what's the plan?` : "Good taste. Great rewards."}
          </h1>
          <p>Your favourite places. A little more to love.</p>
        </div>
        <span className="eyebrow flex items-center gap-2">
          <Sparkles size={14} className="text-coral" />
          Made for good times
        </span>
      </div>
      <div className="home-feature">
        <section className="dining-hero">
          <img
            src={dining}
            alt="Sushi, dim sum and cocktails on a restaurant table"
            width={1536}
            height={1024}
            fetchPriority="high"
          />
          <div className="hero-copy">
            <div className="eyebrow">Welcome to JSM Collective</div>
            <h2>
              One collective.
              <br />
              Every kind
              <br />
              of evening.
            </h2>
            <p>From your go-to burger to a night above the city. Make every meal count.</p>
            <Button size="lg" asChild>
              <Link to="/restaurants">
                Find your next favourite <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
        <MemberTicket />
      </div>
      <div className="brand-band">
        <span className="brand-band-label">
          Five iconic brands.
          <br />
          One collective.
        </span>
        <span className="brand-logo hard-rock">
          Hard Rock
          <br />
          <span className="text-[10px] not-italic">CAFE</span>
        </span>
        <span className="brand-logo shiro">SHIRO</span>
        <span className="brand-logo yoichi">
          YOICHI<span className="text-coral">.</span>
        </span>
        <span className="brand-logo bbb">
          BIG BAD
          <br />
          BURGER
        </span>
        <span className="brand-logo asilo">ASILO</span>
      </div>
      <section>
        <div className="section-heading">
          <h2>Where will tonight take you?</h2>
          <Button variant="link" size="sm" asChild>
            <Link to="/restaurants">
              All restaurants <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="restaurant-grid">
          {restaurants.slice(0, 3).map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      </section>
      <div className="benefit-band">
        <div className="benefit">
          <Percent />
          <div>
            <strong>A little off. A lot to love.</strong>
            <p>15% off your first nine bills.</p>
          </div>
        </div>
        <div className="benefit">
          <Wine />
          <div>
            <strong>Let’s toast to that.</strong>
            <p>A complimentary drink with every paid bill.</p>
          </div>
        </div>
        <div className="benefit">
          <Gift />
          <div>
            <strong>The tenth one’s on us.</strong>
            <p>9 paid bills at a brand. 1 free meal there.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
