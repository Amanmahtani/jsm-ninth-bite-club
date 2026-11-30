import type { Restaurant } from "@/lib/restaurants";
export function BrandLogo({
  restaurant,
  compact = false,
}: {
  restaurant: Restaurant;
  compact?: boolean;
}) {
  return (
    <span
      className={`brand-identity ${restaurant.logoSurface} ${compact ? "brand-identity-compact" : ""}`}
    >
      {restaurant.logo ? (
        <img
          src={restaurant.logo}
          alt={`${restaurant.name} logo`}
          width={120}
          height={100}
          loading="lazy"
        />
      ) : (
        <span className="brand-name-fallback">{restaurant.name}</span>
      )}
    </span>
  );
}
