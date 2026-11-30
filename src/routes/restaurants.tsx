import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RestaurantCard } from "@/components/collective/restaurant-card";
import { restaurants, pageHead } from "@/lib/restaurants";
import { useMember } from "@/components/collective/member-context";
export const Route = createFileRoute("/restaurants")({
  head: () =>
    pageHead(
      "Our restaurants",
      "Find Hard Rock Cafe, Shiro, Yoichi, Big Bad Burger and Asilo. Discover your next JSM Collective dining experience.",
    ),
  component: Restaurants,
});
function Restaurants() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All brands");
  const { saved } = useMember();
  const filters = [
    "All brands",
    "Fine dining",
    "Casual dining",
    "Quick service",
    "Japanese dining",
    "Saved",
  ];
  const shown = restaurants.filter(
    (r) =>
      (filter === "All brands" ||
        filter === r.type ||
        (filter === "Saved" && saved.includes(r.id))) &&
      `${r.name} ${r.category}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <main className="page-content">
      <div className="eyebrow">The JSM family</div>
      <h1 className="page-title">Find your kind of evening.</h1>
      <p className="text-sm text-muted-foreground mt-3 mb-6">
        Five personalities. One shared love for a great time.
      </p>
      <label className="search-field">
        <Search />
        <input
          aria-label="Search restaurants"
          placeholder="Search a brand or cuisine"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      <div className="filter-row">
        {filters.map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
          >
            {f}
          </Button>
        ))}
      </div>
      <div className="restaurant-grid">
        {shown.map((r) => (
          <RestaurantCard key={r.id} restaurant={r} />
        ))}
      </div>
      {!shown.length && (
        <div className="empty-state">
          <Search />
          <h3>No restaurants here yet</h3>
          <p>
            {filter === "Saved"
              ? "Save a favourite restaurant to find it here."
              : "Try a different cuisine or brand."}
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSearch("");
              setFilter("All brands");
            }}
          >
            Show all brands
          </Button>
        </div>
      )}
      <p className="text-[10px] text-muted-foreground mt-6">Food photography is illustrative.</p>
    </main>
  );
}
