import Link from "next/link";
import { CoachChat } from "./CoachChat";
import { COACH_ENABLED } from "@/lib/features";

export const metadata = { title: "AI career coach | Clinician Compass" };

export default function CoachPage() {
  if (!COACH_ENABLED) return <ComingSoon />;
  return (
    <section className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">Your career coach</h1>
      <p className="mt-2 text-slate-600">
        Ask anything about your dental career. The coach knows your profile, so keep it up to date for better answers.
      </p>
      <div className="mt-8">
        <CoachChat />
      </div>
      <p className="mt-6 text-xs text-slate-500">
        AI answers can be wrong. They&apos;re for education only, not legal, tax, or financial advice.
      </p>
    </section>
  );
}

function ComingSoon() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-20 text-center">
      <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900">Coming soon</span>
      <h1 className="mt-6 text-3xl font-bold">Your AI career coach</h1>
      <p className="mx-auto mt-4 max-w-xl text-slate-600">
        Soon you&apos;ll be able to ask a coach that knows your career profile about schools, contracts, loans,
        ownership and retirement, and get answers specific to you. It will be included with your membership.
      </p>
      <div className="mt-8 flex justify-center gap-4">
        <Link href="/roadmap" className="rounded-md bg-teal-700 px-5 py-3 font-medium text-white hover:bg-teal-800">
          See your roadmap
        </Link>
        <Link href="/tools" className="rounded-md border border-slate-300 px-5 py-3 font-medium hover:bg-slate-50">
          Use the tools
        </Link>
      </div>
    </section>
  );
}
