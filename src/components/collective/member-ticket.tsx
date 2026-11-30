import { ArrowUpRight, BadgeCheck, Wine } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useMember } from "./member-context";
export function MemberTicket() {
  const { user, openAuth } = useMember();
  return (
    <section className="member-ticket" aria-label="Membership benefits">
      <div className="ticket-top">
        <span>Your seat at the table</span>
        <BadgeCheck />
      </div>
      <h2 className="ticket-title">
        Big nights.
        <br />
        Bigger perks.
      </h2>
      <div className="ticket-number">
        15% <span>off every paid bill</span>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <Wine size={16} />
        <span>And a complimentary drink, on us.</span>
      </div>
      <div className="ticket-divider" />
      <div className="ticket-bottom">
        <div className="leading-relaxed">
          9 paid bills.
          <br />
          <strong>Your 10th meal is free.</strong>
        </div>
        {user ? (
          <Button variant="ticket" size="sm" asChild>
            <Link to="/rewards">
              My rewards <ArrowUpRight />
            </Link>
          </Button>
        ) : (
          <Button variant="ticket" size="sm" onClick={openAuth}>
            Join the club <ArrowUpRight />
          </Button>
        )}
      </div>
      <p className="text-[9px] mt-4 opacity-65">A separate dining journey at each brand.</p>
    </section>
  );
}
