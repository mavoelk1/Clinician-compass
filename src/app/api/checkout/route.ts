import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { priceId, stripe, type Interval } from "@/lib/stripe";
import { siteUrl } from "@/lib/env";
import type { PlanId } from "@/lib/plans";

/** Starts a Stripe Checkout subscription for the signed-in user. Form POST from /signup. */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const plan = form.get("plan") === "student" ? "student" : ("dentist" as PlanId);
  const interval: Interval = form.get("interval") === "year" ? "year" : "month";

  const user = await getUser();
  if (!user) {
    const next = `/signup?plan=${plan}&interval=${interval}`;
    return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(next)}`, request.url), 303);
  }

  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId(plan, interval), quantity: 1 }],
    customer_email: user.email,
    client_reference_id: user.id,
    subscription_data: { metadata: { user_id: user.id, plan } },
    allow_promotion_codes: true,
    success_url: `${siteUrl()}/account?welcome=1`,
    cancel_url: `${siteUrl()}/pricing`,
  });
  return NextResponse.redirect(session.url!, 303);
}
