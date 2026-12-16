import { Suspense } from "react";
import { PLANS } from "@/lib/plans";

export const metadata = { title: "Join | Clinician Compass" };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <Suspense fallback={<section className="mx-auto max-w-md px-6 py-20 text-slate-500">Loading…</section>}>
      <SignupPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignupPageContent({ searchParams }: Pick<PageProps<"/signup">, "searchParams">) {
  const sp = await searchParams;
  const plan = PLANS.find((p) => p.id === sp.plan) ?? PLANS[1];
  const interval = sp.interval === "year" ? "year" : "month";

  return (
    <section className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-3xl font-bold">Join as {plan.name}</h1>
      <p className="mt-2 text-slate-600">{plan.audience}</p>
      <form action="/api/checkout" method="POST" className="mt-8 space-y-4">
        <input type="hidden" name="plan" value={plan.id} />
        {(["month", "year"] as const).map((i) => (
          <label key={i} className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-300 p-4 has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50">
            <span>
              <input type="radio" name="interval" value={i} defaultChecked={i === interval} className="mr-3" />
              {i === "month" ? "Monthly" : "Annual (2 months free)"}
            </span>
            <span className="font-semibold">{i === "month" ? `$${plan.monthly}/mo` : `$${plan.annual}/yr`}</span>
          </label>
        ))}
        <button className="w-full rounded-md bg-teal-700 px-4 py-3 font-medium text-white hover:bg-teal-800">
          Continue to secure checkout
        </button>
        <p className="text-center text-xs text-slate-500">Payments are handled by Stripe. Cancel anytime from your account.</p>
      </form>
    </section>
  );
}
