import { Suspense } from "react";
import Link from "next/link";
import { getUser } from "@/lib/supabase/server";
import { getMembership } from "@/lib/membership";
import { PLANS } from "@/lib/plans";
import { signOut } from "@/app/login/actions";

export const metadata = { title: "Your account | Clinician Compass" };

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <Suspense fallback={<section className="mx-auto max-w-md px-6 py-20 text-slate-500">Loading…</section>}>
      <AccountPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AccountPageContent({ searchParams }: Pick<PageProps<"/account">, "searchParams">) {
  const { welcome } = await searchParams;
  const user = await getUser();
  const m = await getMembership();
  const plan = PLANS.find((p) => p.id === m?.plan);

  return (
    <section className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold">Your account</h1>
      {welcome && <p className="mt-4 rounded-md bg-teal-50 p-4 text-teal-900">Welcome aboard! Your membership is being activated.</p>}
      <p className="mt-4 text-slate-600">Signed in as {user?.email}</p>

      <div className="mt-8 rounded-xl border border-slate-200 p-6">
        {m?.active && plan ? (
          <>
            <h2 className="text-xl font-semibold">{plan.name} plan</h2>
            <p className="mt-1 text-slate-600">
              Billed {m.interval === "year" ? "yearly" : "monthly"}.{" "}
              {m.currentPeriodEnd &&
                `${m.cancelAtPeriodEnd ? "Ends" : "Renews"} on ${new Date(m.currentPeriodEnd).toLocaleDateString()}.`}
            </p>
            <form action="/api/portal" method="POST" className="mt-4">
              <button className="rounded-md border border-slate-300 px-4 py-2 font-medium hover:bg-slate-50">
                Manage billing
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold">No active membership</h2>
            <Link href="/pricing" className="mt-4 inline-block rounded-md bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800">
              Choose a plan
            </Link>
          </>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <div className="flex gap-6">
          <Link href="/roadmap" className="font-medium text-teal-700 hover:underline">Your roadmap →</Link>
          <Link href="/tools" className="font-medium text-teal-700 hover:underline">Your tools →</Link>
        </div>
        <form action={signOut}>
          <button className="text-sm text-slate-500 hover:text-slate-800">Sign out</button>
        </form>
      </div>
    </section>
  );
}
