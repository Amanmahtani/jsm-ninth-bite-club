export const MEMBER_DISCOUNT = 0.15;
export const PAID_BILLS_FOR_REWARD = 9;
export const REWARD_BILL_NUMBER = 10;
export type DiningBill = {
  brand_id: string;
  amount: number;
  is_reward_meal: boolean;
  visited_at: string;
};
export function journeyFor(brand: string, bills: DiningBill[]) {
  const own = bills
    .filter((b) => b.brand_id === brand)
    .sort((a, b) => a.visited_at.localeCompare(b.visited_at));
  let paid = 0;
  for (const bill of own) {
    if (bill.is_reward_meal) paid = 0;
    else paid += 1;
  }
  return {
    paid,
    ready: paid >= PAID_BILLS_FOR_REWARD,
    remaining: Math.max(0, PAID_BILLS_FOR_REWARD - paid),
  };
}
export function savingsFor(amount: number) {
  return Math.round(amount * MEMBER_DISCOUNT * 100) / 100;
}
export function benefitForBill(number: number) {
  if (!Number.isInteger(number) || number < 1 || number > REWARD_BILL_NUMBER)
    throw new Error("Bill number must be between 1 and 10");
  return {
    discount: number === REWARD_BILL_NUMBER ? 1 : MEMBER_DISCOUNT,
    complimentaryDrink: number < REWARD_BILL_NUMBER,
    freeMeal: number === REWARD_BILL_NUMBER,
  };
}
