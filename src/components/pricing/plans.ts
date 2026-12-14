// TODO: confirm before launch. Every price, discount, add-on, and allowance in this file is a placeholder.
export const ANNUAL_DISCOUNT = 0.15;
export const STATE_ADDON = 79;
export const SEAT_PRICE = 25;
export const TRIAL_DAYS = 14;

export type PlanId = "starter" | "pro" | "team" | "enterprise";

export type Plan = {
  id: PlanId;
  name: string;
  /** Monthly list price in dollars; null = custom. */
  price: number | null;
  includedStates: number | "all";
  includedSeats: number | "custom";
  credits: number | "custom";
};

// TODO: confirm before launch: included states, seats, and credits per plan are invented.
export const PLANS: Plan[] = [
  { id: "starter", name: "Starter", price: 99, includedStates: 1, includedSeats: 1, credits: 50 },
  { id: "pro", name: "Pro", price: 249, includedStates: 3, includedSeats: 3, credits: 250 },
  { id: "team", name: "Team", price: 549, includedStates: 10, includedSeats: 10, credits: 1000 },
  { id: "enterprise", name: "Enterprise", price: null, includedStates: "all", includedSeats: "custom", credits: "custom" },
];

export const STATES: { code: string; name: string }[] = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"],
  ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["FL", "Florida"], ["GA", "Georgia"],
  ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"],
  ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"], ["MO", "Missouri"],
  ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"],
  ["NM", "New Mexico"], ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"],
  ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"],
  ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
].map(([code, name]) => ({ code, name }));

export type Estimate = {
  extraStates: number;
  extraSeats: number;
  /** Monthly list before any annual discount. */
  listMonthly: number;
  /** Monthly charge after annual discount (rounded to whole dollars). */
  monthly: number;
  /** Total billed per year when annual. */
  annualTotal: number;
};

export function estimate(plan: Plan, stateCount: number, seats: number, annual: boolean): Estimate | null {
  if (plan.price === null) return null;
  const includedStates = plan.includedStates === "all" ? Infinity : plan.includedStates;
  const includedSeats = plan.includedSeats === "custom" ? Infinity : plan.includedSeats;
  const extraStates = Math.max(0, stateCount - includedStates);
  const extraSeats = Math.max(0, seats - includedSeats);
  const listMonthly = plan.price + extraStates * STATE_ADDON + extraSeats * SEAT_PRICE;
  const factor = annual ? 1 - ANNUAL_DISCOUNT : 1;
  return {
    extraStates,
    extraSeats,
    listMonthly,
    monthly: Math.round(listMonthly * factor),
    annualTotal: Math.round(listMonthly * 12 * (annual ? factor : 1)),
  };
}
