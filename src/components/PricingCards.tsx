import Link from "next/link";
import { PLANS } from "@/lib/plans";

export function PricingCards() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {PLANS.map((plan) => (
        <div key={plan.id} className="flex flex-col rounded-xl border border-slate-200 p-8 shadow-sm">
          <h3 className="text-xl font-semibold">{plan.name}</h3>
          <p className="mt-1 text-sm text-slate-600">{plan.audience}</p>
          <p className="mt-6">
            <span className="text-4xl font-bold">${plan.monthly}</span>
            <span className="text-slate-600">/month</span>
          </p>
          <p className="text-sm text-slate-600">or ${plan.annual}/year (2 months free)</p>
          <ul className="mt-6 space-y-2 text-sm">
            {plan.features.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-teal-700">✓</span>
                {f}
              </li>
            ))}
          </ul>
          <Link
            href={`/signup?plan=${plan.id}`}
            className="mt-8 rounded-md bg-teal-700 px-4 py-3 text-center font-medium text-white hover:bg-teal-800"
          >
            Start with {plan.name}
          </Link>
        </div>
      ))}
    </div>
  );
}
