import { createClient, getUser } from "./supabase/server";
import type { PlanId } from "./plans";

export interface Membership {
  plan: PlanId | null;
  status: string | null;
  interval: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  active: boolean;
}

export async function getMembership(): Promise<Membership | null> {
  const user = await getUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("plan, status, interval, current_period_end, cancel_at_period_end")
    .eq("user_id", user.id)
    .maybeSingle();
  return {
    plan: (data?.plan as PlanId) ?? null,
    status: data?.status ?? null,
    interval: data?.interval ?? null,
    currentPeriodEnd: data?.current_period_end ?? null,
    cancelAtPeriodEnd: data?.cancel_at_period_end ?? false,
    active: data?.status === "active" || data?.status === "trialing",
  };
}

export async function getProfile() {
  const user = await getUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("career_profiles").select("*").eq("user_id", user.id).maybeSingle();
  return (data as import("./profile").CareerProfile | null) ?? null;
}
