import Link from "next/link";
import type { Metadata } from "next";
import { FREE_TOOLS } from "@/lib/entitlements";

export const metadata: Metadata = { title: "Career tools | Clinician Compass" };

const TOOLS = [
  { href: "/tools/school-match", stage: "Pre-dental", name: "Dental school matcher", desc: "See which schools are a likely, target, or reach fit for your GPA, science GPA and DAT." },
  { href: "/tools/debt", stage: "Dental student", name: "Loan repayment simulator", desc: "See your payment, payoff date and total interest, and what extra payments save." },
  { href: "/tools/offer-check", stage: "New associate", name: "Should I take this job?", desc: "Upload an offer or contract and see how the pay compares, the red flags, and what to ask for." },
  { href: "/tools/contract", stage: "New associate", name: "Contract red-flag checker", desc: "Paste an associate contract and get the clauses to question and what's missing." },
  { href: "/tools/offer", stage: "New associate", name: "Job offer comparison", desc: "Compare two offers on guarantee, percentage, lab fees and benefits." },
  { href: "/tools/ce", stage: "Every dentist", name: "CE tracker", desc: "Photograph CE certificates, save them as PDFs, and track credits toward your license renewal." },
  { href: "/tools/ownership", stage: "Growing associate", name: "Buy vs start-up calculator", desc: "Compare staying an associate, buying a practice, or starting one over 10 years." },
  { href: "/tools/valuation", stage: "Practice owner", name: "Practice valuation estimator", desc: "A rule-of-thumb value range from collections and profit." },
  { href: "/tools/transition", stage: "Transition and exit", name: "Transition planner", desc: "Check whether savings plus a practice sale fund the retirement you want." },
];

export default function ToolsPage() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-4xl font-bold">Career tools</h1>
      <p className="mt-3 max-w-2xl text-slate-600">One tool for each stage of a dental career. More are added as members ask for them.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {TOOLS.map((t) => (
          <Link key={t.href} href={t.href} className="rounded-xl border border-slate-200 p-6 hover:border-teal-600 hover:shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wide text-teal-700">
              {t.stage}
              {FREE_TOOLS.includes(t.href) ? " · Free" : " · Members"}
            </span>
            <h2 className="mt-2 text-lg font-semibold">{t.name}</h2>
            <p className="mt-2 text-sm text-slate-600">{t.desc}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
