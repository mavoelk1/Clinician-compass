import Link from "next/link";
import { STAGES } from "@/lib/stages";
import { PricingCards } from "@/components/PricingCards";

export default function Home() {
  return (
    <>
      <section className="bg-gradient-to-b from-teal-50 to-white">
        <div className="mx-auto max-w-6xl px-6 py-24 text-center">
          <h1 className="mx-auto max-w-3xl text-5xl font-bold tracking-tight text-slate-900">
            Your career coach from pre-dental to retirement
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            Clinician Compass turns the big decisions of a dental career into clear next steps:
            getting into dental school, your first contract, your loans, buying a practice, and planning your exit.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link href="/pricing" className="rounded-md bg-teal-700 px-6 py-3 font-medium text-white hover:bg-teal-800">
              See plans
            </Link>
            <Link href="/tools" className="rounded-md border border-slate-300 px-6 py-3 font-medium hover:bg-slate-50">
              Try the tools
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold">One plan for every stage</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          Your roadmap updates as your career moves. Here is what we help with at each stage.
        </p>
        <ol className="mt-12 grid gap-6 md:grid-cols-3 lg:grid-cols-6">
          {STAGES.map((stage, i) => (
            <li key={stage.id} className="flex flex-col rounded-xl border border-slate-200 p-5">
              <span className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                Stage {i + 1} · {stage.years}
              </span>
              <h3 className="mt-2 font-semibold">{stage.name}</h3>
              <ul className="mt-3 flex-1 space-y-1 text-sm text-slate-600">
                {stage.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              <Link href={stage.tool.href} className="mt-4 text-sm font-medium text-teal-700 hover:underline">
                {stage.tool.label} →
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-4xl px-6 py-20">
          <h2 className="text-center text-3xl font-bold">Pricing</h2>
          <div className="mt-10">
            <PricingCards />
          </div>
        </div>
      </section>
    </>
  );
}
