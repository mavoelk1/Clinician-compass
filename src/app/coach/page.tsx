import { CoachChat } from "./CoachChat";

export const metadata = { title: "AI career coach | Clinician Compass" };

export default function CoachPage() {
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
