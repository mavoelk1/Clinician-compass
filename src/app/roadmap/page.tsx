import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getProfile } from "@/lib/membership";
import { buildRoadmap, type When } from "@/lib/roadmap";
import { STAGES } from "@/lib/stages";

export const metadata = { title: "Your roadmap | Clinician Compass" };

export default function RoadmapPage() {
  return (
    <Suspense fallback={<section className="mx-auto max-w-3xl px-6 py-16 text-slate-500">Loading…</section>}>
      <Roadmap />
    </Suspense>
  );
}

const SECTIONS: { when: When; label: string; style: string }[] = [
  { when: "now", label: "Focus on now", style: "border-teal-600 bg-teal-50" },
  { when: "next", label: "Coming up next", style: "border-amber-400 bg-amber-50" },
  { when: "later", label: "Later in your career", style: "border-slate-200" },
  { when: "done", label: "Behind you", style: "border-slate-200 opacity-60" },
];

async function Roadmap() {
  await connection();
  const profile = await getProfile();
  if (!profile) {
    return (
      <section className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-3xl font-bold">Your roadmap</h1>
        <p className="mt-4 text-slate-600">Tell us where you are in your career and we&apos;ll build your plan.</p>
        <Link href="/profile" className="mt-6 inline-block rounded-md bg-teal-700 px-5 py-3 font-medium text-white hover:bg-teal-800">
          Create your profile
        </Link>
      </section>
    );
  }

  const milestones = buildRoadmap(profile, new Date().getFullYear());
  const stage = STAGES.find((s) => s.id === profile.stage);

  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold">Your roadmap</h1>
          <p className="mt-1 text-slate-600">Current stage: {stage?.name}</p>
        </div>
        <Link href="/profile" className="text-sm font-medium text-teal-700 hover:underline">Edit profile</Link>
      </div>
      {SECTIONS.map(({ when, label, style }) => {
        const items = milestones.filter((m) => m.when === when);
        if (items.length === 0) return null;
        return (
          <div key={when} className="mt-10">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{label}</h2>
            <ul className="mt-3 space-y-3">
              {items.map((m) => (
                <li key={m.id} className={`rounded-xl border p-5 ${style}`}>
                  <h3 className="font-semibold">{m.title}</h3>
                  <p className="mt-1 text-sm text-slate-700">{m.detail}</p>
                  {m.tool && (
                    <Link href={m.tool.href} className="mt-3 inline-block text-sm font-medium text-teal-700 hover:underline">
                      {m.tool.label} →
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
