import { useState } from "react";
import { Heart, ArrowUpRight, ArrowRight, Wine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { Restaurant } from "@/lib/restaurants";
import { BrandLogo } from "./brand-logo";
import { useMember } from "./member-context";
export function RestaurantCard({ restaurant: r }: { restaurant: Restaurant }) {
  const { saved, toggleSaved } = useMember();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  async function save() {
    setSaving(true);
    try {
      await toggleSaved(r.id);
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <article className="restaurant-card">
        <div className="restaurant-picture">
          <img
            src={r.image}
            alt={`${r.category} dining inspiration`}
            width={1024}
            height={768}
            loading="lazy"
          />
          <span className="restaurant-tag">{r.type}</span>
          <Button
            variant="photo"
            size="icon"
            className="restaurant-favourite"
            title={saved.includes(r.id) ? "Remove favourite" : "Save restaurant"}
            aria-label={`${saved.includes(r.id) ? "Unsave" : "Save"} ${r.name}`}
            disabled={saving}
            onClick={save}
          >
            <Heart fill={saved.includes(r.id) ? "currentColor" : "none"} />
          </Button>
        </div>
        <div className="restaurant-body">
          <div className="restaurant-body-top">
            <div className="restaurant-brand-heading">
              <BrandLogo restaurant={r} compact />
              <h3>{r.name}</h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              title={`Explore ${r.name}`}
              aria-label={`Explore ${r.name}`}
              onClick={() => setOpen(true)}
            >
              <ArrowUpRight />
            </Button>
          </div>
          <p>{r.category}</p>
          <div className="restaurant-footer">
            <span>15% off + a complimentary drink</span>
            <Wine size={15} />
          </div>
        </div>
      </article>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <img
            className="dialog-food"
            src={r.image}
            alt={`${r.name} cuisine inspiration`}
            width={1024}
            height={768}
          />
          <div className="restaurant-brand-heading">
            <BrandLogo restaurant={r} compact />
            <DialogTitle className="font-display text-4xl uppercase">{r.name}</DialogTitle>
          </div>
          <DialogDescription>{r.tagline}</DialogDescription>
          <p className="detail-description">{r.description}</p>
          <div className="detail-benefits">
            <span>15% member savings</span>
            <span>Complimentary drink</span>
          </div>
          <p className="detail-description">
            Nine paid bills at {r.name} unlock your tenth meal free at {r.name}. Each restaurant
            brand has its own journey.
          </p>
          <Button asChild size="lg">
            <a href={r.url} target="_blank" rel="noreferrer">
              Visit brand website <ArrowRight />
            </a>
          </Button>
          <p className="text-[10px] text-muted-foreground">
            Food imagery is illustrative. Bill verification and redemption are not yet connected to
            restaurant systems.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
