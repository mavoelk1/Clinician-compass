import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/server";
import { planFromPrice, stripe } from "@/lib/stripe";
import { env } from "@/lib/env";

/** Keeps the subscriptions table in sync with Stripe. Configure this URL in the Stripe dashboard. */
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(body, signature ?? "", env("STRIPE_WEBHOOK_SECRET"));
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const sub = event.data.object as Stripe.Subscription;
    const userId = sub.metadata.user_id;
    if (!userId) return new Response("No user_id on subscription", { status: 200 });
    const item = sub.items.data[0];
    const { error } = await createAdminClient()
      .from("subscriptions")
      .upsert(
        {
          user_id: userId,
          stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
          stripe_subscription_id: sub.id,
          plan: planFromPrice(item?.price.id ?? "") ?? sub.metadata.plan ?? null,
          interval: item?.price.recurring?.interval ?? null,
          status: sub.status,
          current_period_end: item?.current_period_end ? new Date(item.current_period_end * 1000).toISOString() : null,
          cancel_at_period_end: sub.cancel_at_period_end,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
    if (error) return new Response(error.message, { status: 500 });
  }
  return new Response("ok");
}
