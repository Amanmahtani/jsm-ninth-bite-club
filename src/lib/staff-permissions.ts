export type AssignedOutlet = { id: string; active: boolean };

export function canVerifyAtOutlet(
  isEmployee: boolean,
  outlets: readonly AssignedOutlet[],
  outletId: string,
) {
  return isEmployee && outlets.some((outlet) => outlet.id === outletId && outlet.active);
}
