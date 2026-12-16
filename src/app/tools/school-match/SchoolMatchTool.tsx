"use client";
import { useState } from "react";
import { Field, ToolShell } from "@/components/Field";
import { DENTAL_SCHOOLS } from "@/data/dental-schools";
import { matchSchools, type Fit } from "@/lib/calc/schoolMatch";
import { toNewScale } from "@/lib/calc/dat";

const FIT_STYLE: Record<Fit, string> = {
  Likely: "bg-teal-100 text-teal-900",
  Target: "bg-amber-100 text-amber-900",
  Reach: "bg-rose-100 text-rose-900",
};

const STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","PR","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];

const usd = (v: number | null) => (v == null ? "not reported" : `$${v.toLocaleString("en-US")}`);

const PREREQS = [
  "Biology with lab (usually 2 semesters)",
  "General chemistry with lab (2 semesters)",
  "Organic chemistry with lab (often 2 semesters)",
  "Physics with lab (often 2 semesters)",
  "Biochemistry (required at many schools)",
  "English or writing",
  "Dental shadowing and volunteer hours",
  "Letters of recommendation, including one from a dentist",
];

export function SchoolMatchTool() {
  const [gpa, setGpa] = useState(3.7);
  const [sciGpa, setSciGpa] = useState(3.6);
  const [dat, setDat] = useState(450);
  const [state, setState] = useState("");
  const [filter, setFilter] = useState<Fit | "All">("All");

  const datNew = Math.round(toNewScale(dat));
  const matches = matchSchools({ gpa, sciGpa, datAA: datNew, state }, DENTAL_SCHOOLS);
  const counts = { Likely: 0, Target: 0, Reach: 0 } as Record<Fit, number>;
  matches.forEach((m) => counts[m.fit]++);

  return (
    <ToolShell
      title="Dental school matcher"
      intro="Enter your grades and DAT to see which schools are a likely, target, or reach fit, based on each school's published entering-class averages. A balanced list usually mixes all three."
    >
      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <div className="space-y-4">
          <Field label="Overall GPA" value={gpa} onChange={setGpa} step={0.01} />
          <Field label="Science GPA" value={sciGpa} onChange={setSciGpa} step={0.01} />
          <Field label="DAT Academic Average" value={dat} onChange={setDat} />
          <p className="text-xs text-slate-500">
            Use your 200–600 score, or a 1–30 score from before March 2025 ({dat <= 30 ? `about ${datNew} on the new scale` : "converted automatically"}).
          </p>
          <label className="block text-sm">
            <span className="text-slate-700">State of residence</span>
            <select value={state} onChange={(e) => setState(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2">
              <option value="">Choose your state</option>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <div className="rounded-lg bg-slate-50 p-4 text-sm">
            <h2 className="font-semibold">Common prerequisites</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
              {PREREQS.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <p className="mt-2 text-xs text-slate-500">Requirements vary. Confirm each school&apos;s list before applying.</p>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            {(["All", "Likely", "Target", "Reach"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full border px-3 py-1 text-sm ${filter === f ? "border-teal-700 bg-teal-700 text-white" : "border-slate-300 hover:bg-slate-50"}`}
              >
                {f === "All" ? `All ${matches.length}` : `${f} ${counts[f]}`}
              </button>
            ))}
          </div>
          <ul className="mt-4 space-y-3">
            {matches.filter((m) => filter === "All" || m.fit === filter).map((m) => (
              <li key={m.school.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{m.school.name}</h3>
                    <p className="text-sm text-slate-600">
                      {m.school.state} · {m.school.type} · {m.school.classSize} seats, {m.school.applicants.toLocaleString()} applicants
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm font-medium ${FIT_STYLE[m.fit]}`}>{m.fit}</span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                  <div><dt className="text-slate-500">Avg GPA</dt><dd>{m.school.meanGpa.toFixed(2)}</dd></div>
                  <div><dt className="text-slate-500">Avg science GPA</dt><dd>{m.school.meanSciGpa?.toFixed(2) ?? "not published"}</dd></div>
                  <div><dt className="text-slate-500">Avg DAT AA</dt><dd>{m.school.meanDatAA} <span className="text-slate-400">({m.school.meanDatAAOld})</span> <span className={m.datGap >= 0 ? "text-teal-700" : "text-rose-700"}>{m.datGap >= 0 ? "+" : ""}{Math.round(m.datGap)}</span></dd></div>
                  <div><dt className="text-slate-500">1st-year tuition</dt><dd>{usd(state === m.school.state ? m.school.tuitionInState : m.school.tuitionOutOfState)}</dd></div>
                </dl>
                {m.residencyWarning && (
                  <p className="mt-2 text-sm text-rose-700">
                    {m.school.residentSharePct}% of this class are {m.school.state} residents, so out-of-state seats are scarce.
                  </p>
                )}
                <p className="mt-2 text-xs text-slate-500">
                  {m.school.classLabel}, {m.school.residentSharePct}% in-state.{m.school.note ? ` ${m.school.note}` : ""} <a href={m.school.source} target="_blank" rel="noreferrer" className="underline">Source</a>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-slate-500">
            Fit compares your numbers with each school&apos;s averages. Interviews, essays, shadowing, and mission fit
            also matter a lot, so treat this as a starting point for your list.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
