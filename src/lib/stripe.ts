import Stripe from "stripe";
import { env } from "./env";
import type { PlanId } from "./plans";

export type Interval = "month" | "year";

let client: Stripe | null = null;
export function stripe() {
  client ??= new Stripe(env("STRIPE_SECRET_KEY"));
  return client;
}

/** Stripe Price IDs live in env vars so prices can change in the Stripe dashboard without a deploy. */
export function priceId(plan: PlanId, interval: Interval): string {
  const key = `STRIPE_PRICE_${plan.toUpperCase()}_${interval === "month" ? "MONTHLY" : "ANNUAL"}`;
  return env(key);
}

export function planFromPrice(price: string): PlanId | null {
  for (const plan of ["student", "dentist"] as PlanId[]) {
    for (const interval of ["month", "year"] as Interval[]) {
      const key = `STRIPE_PRICE_${plan.toUpperCase()}_${interval === "month" ? "MONTHLY" : "ANNUAL"}`;
      if (process.env[key] === price) return plan;
    }
  }
  return null;
}
