import { describe, it, expect } from "vitest";
import { restaurants } from "@/lib/restaurants";
describe("Collective restaurant membership", () => {
  it("includes only the five requested brands, never California Pizza Kitchen", () => {
    expect(restaurants.map((r) => r.id).sort()).toEqual([
      "asilo",
      "bbb",
      "hard-rock",
      "shiro",
      "yoichi",
    ]);
    expect(restaurants.some((r) => /cpk|california pizza kitchen/i.test(r.name))).toBe(false);
  });
});
