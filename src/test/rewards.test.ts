import { describe, it, expect } from "vitest";
import { benefitForBill, journeyFor, savingsFor } from "@/lib/rewards";
const bill = (brand_id: string, n: number, reward = false) => ({
  brand_id,
  amount: 500,
  is_reward_meal: reward,
  visited_at: `2026-11-${String(n).padStart(2, "0")}T12:00:00Z`,
});
describe("JSM member benefits", () => {
  it("discounts each of bills one through nine by 15%", () => {
    for (let n = 1; n <= 9; n++) expect(benefitForBill(n).discount).toBe(0.15);
    expect(savingsFor(2000)).toBe(300);
  });
  it("includes a complimentary drink for bills one through nine", () => {
    for (let n = 1; n <= 9; n++) expect(benefitForBill(n).complimentaryDrink).toBe(true);
  });
  it("makes bill ten a free meal", () => {
    expect(benefitForBill(10)).toEqual({ discount: 1, freeMeal: true, complimentaryDrink: false });
    expect(benefitForBill(9).freeMeal).toBe(false);
  });
  it("unlocks after nine paid bills at the same brand", () => {
    expect(
      journeyFor(
        "shiro",
        Array.from({ length: 8 }, (_, i) => bill("shiro", i + 1)),
      ).ready,
    ).toBe(false);
    expect(
      journeyFor(
        "shiro",
        Array.from({ length: 9 }, (_, i) => bill("shiro", i + 1)),
      ).ready,
    ).toBe(true);
  });
  it("never transfers Big Bad Burger bills to Shiro or Asilo", () => {
    const bills = Array.from({ length: 9 }, (_, i) => bill("bbb", i + 1));
    expect(journeyFor("bbb", bills).ready).toBe(true);
    expect(journeyFor("shiro", bills)).toEqual({ paid: 0, ready: false, remaining: 9 });
    expect(journeyFor("asilo", bills).ready).toBe(false);
  });
  it("begins a new journey after the reward meal", () => {
    const bills = [
      ...Array.from({ length: 9 }, (_, i) => bill("shiro", i + 1)),
      bill("shiro", 10, true),
      bill("shiro", 11),
    ];
    expect(journeyFor("shiro", bills)).toEqual({ paid: 1, ready: false, remaining: 8 });
  });
});
