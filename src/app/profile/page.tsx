import { Suspense } from "react";
import { getProfile } from "@/lib/membership";
import { STAGES } from "@/lib/stages";
import { saveProfile } from "./actions";

export const metadata = { title: "Your career profile | Clinician Compass" };

export default function ProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <Suspense fallback={<section className="mx-auto max-w-2xl px-6 py-16 text-slate-500">Loading…</section>}>
      <ProfileForm searchParams={searchParams} />
    </Suspense>
  );
}

const input = "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-teal-600";

async function ProfileForm({ searchParams }: Pick<PageProps<"/profile">, "searchParams">) {
  const { error } = await searchParams;
  const p = await getProfile();

  return (
    <section className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold">Your career profile</h1>
      <p className="mt-2 text-slate-600">This shapes your roadmap. Update it whenever your career changes.</p>
      {error && <p className="mt-4 rounded-md bg-rose-50 p-3 text-rose-800">We couldn&apos;t save your profile. Please try again.</p>}
      <form action={saveProfile} className="mt-8 grid gap-5 sm:grid-cols-2">
        <label className="block text-sm sm:col-span-2">
          <span className="text-slate-700">Where are you in your career?</span>
          <select name="stage" defaultValue={p?.stage ?? "predental"} className={input}>
            {STAGES.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.years})</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Dental school graduation year (actual or expected)</span>
          <input name="graduation_year" type="number" defaultValue={p?.graduation_year ?? ""} className={input} />
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Birth year</span>
          <input name="birth_year" type="number" defaultValue={p?.birth_year ?? ""} className={input} />
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">State (2 letters)</span>
          <input name="state" maxLength={2} defaultValue={p?.state ?? ""} className={`${input} uppercase`} />
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Specialty, if any</span>
          <input name="specialty" placeholder="e.g. orthodontics" defaultValue={p?.specialty ?? ""} className={input} />
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Student loan balance ($)</span>
          <input name="student_debt" inputMode="numeric" defaultValue={p?.student_debt ?? ""} className={input} />
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Yearly income ($)</span>
          <input name="income" inputMode="numeric" defaultValue={p?.income ?? ""} className={input} />
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Do you want to own a practice?</span>
          <select name="wants_ownership" defaultValue={p?.wants_ownership ?? "unsure"} className={input}>
            <option value="yes">Yes</option>
            <option value="unsure">Not sure yet</option>
            <option value="no">No</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Target retirement age</span>
          <input name="target_retirement_age" type="number" defaultValue={p?.target_retirement_age ?? ""} className={input} />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-slate-700">Your goals, in your own words</span>
          <textarea name="goals" rows={4} defaultValue={p?.goals ?? ""} className={input} />
        </label>
        <button className="rounded-md bg-teal-700 px-4 py-3 font-medium text-white hover:bg-teal-800 sm:col-span-2">
          Save and see my roadmap
        </button>
      </form>
    </section>
  );
}
