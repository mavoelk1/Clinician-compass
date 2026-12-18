"use client";
import { useMemo, useState } from "react";
import { ToolShell } from "@/components/Field";
import { US_STATES } from "@/data/us-states";
import { readContractFile } from "@/lib/fileText";
import {
  buildReport,
  counterOfferEmail,
  extractTerms,
  type Finding,
  type OfferTerms,
  type Tone,
} from "@/lib/calc/offerCheck";

const TONE_STYLE: Record<Tone, { box: string; badge: string; label: string }> = {
  good: { box: "border-teal-300 bg-teal-50", badge: "bg-teal-700 text-white", label: "Good" },
  ok: { box: "border-slate-200 bg-white", badge: "bg-slate-200 text-slate-800", label: "Typical" },
  warn: { box: "border-amber-300 bg-amber-50", badge: "bg-amber-500 text-white", label: "Check" },
  bad: { box: "border-rose-300 bg-rose-50", badge: "bg-rose-700 text-white", label: "Push back" },
};

type NumKey = { [K in keyof OfferTerms]: OfferTerms[K] extends number | null ? K : never }[keyof OfferTerms];

const NUMBER_FIELDS: { key: NumKey; label: string; prefix?: string; suffix?: string }[] = [
  { key: "dailyGuarantee", label: "Daily guarantee", prefix: "$" },
  { key: "guaranteeMonths", label: "Guarantee lasts", suffix: "months" },
  { key: "percent", label: "Percentage", suffix: "%" },
  { key: "labFeeShare", label: "Your share of lab fees", suffix: "%" },
  { key: "noncompeteMiles", label: "Non-compete radius", suffix: "miles" },
  { key: "noncompeteYears", label: "Non-compete length", suffix: "years" },
  { key: "noticeDays", label: "Notice to end contract", suffix: "days" },
  { key: "ceAllowance", label: "CE allowance per year", prefix: "$" },
];

export function OfferCheckTool() {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [terms, setTerms] = useState<OfferTerms | null>(null);
  const [state, setState] = useState("");
  const [production, setProduction] = useState<number | null>(null);
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [copied, setCopied] = useState(false);

  const report = useMemo(
    () => (terms ? buildReport(text, terms, { state, monthlyProduction: production, daysPerWeek }) : null),
    [terms, text, state, production, daysPerWeek],
  );
  const email = report ? counterOfferEmail(report) : "";

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setReading(true);
    try {
      const body = await readContractFile(file);
      if (body.trim().length < 50) {
        setError("We couldn't read text from that file. If it's a scan or photo, paste the text instead.");
      } else {
        setText(body);
        setFileName(file.name);
        setTerms(null);
      }
    } catch {
      setError("We couldn't open that file. Try a PDF or .txt file, or paste the text.");
    } finally {
      setReading(false);
    }
  }

  const setTerm = <K extends keyof OfferTerms>(key: K, value: OfferTerms[K]) =>
    setTerms((t) => (t ? { ...t, [key]: value } : t));

  return (
    <ToolShell
      title="Should I take this job?"
      intro="Upload or paste an associate contract or offer letter. We pull out the pay and key terms, compare them with what general dentists are commonly offered, flag clauses to watch, and write the questions and counter-offer you can send. Your contract stays in your browser."
    >
      <div className="rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold">1. Add your contract</h2>
        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 px-6 py-8 text-center hover:border-teal-600">
          <span className="font-medium text-teal-800">{reading ? "Reading…" : "Upload a PDF or text file"}</span>
          <span className="mt-1 text-sm text-slate-500">{fileName ?? "or paste the text below"}</span>
          <input
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </label>
        {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setFileName(null);
          }}
          rows={8}
          placeholder="Paste your contract or offer letter here…"
          className="mt-4 w-full rounded-md border border-slate-300 p-4 font-mono text-sm outline-none focus:border-teal-600"
        />
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="text-slate-700">State the job is in</span>
            <select value={state} onChange={(e) => setState(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2">
              <option value="">Choose a state</option>
              {US_STATES.map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
          </label>
          <OptionalNumber label="Expected monthly production (optional)" prefix="$" value={production} onChange={setProduction} />
          <OptionalNumber label="Days per week" value={daysPerWeek} onChange={(v) => setDaysPerWeek(v ?? 4)} />
        </div>
        <button
          onClick={() => setTerms(extractTerms(text))}
          disabled={text.trim().length < 50 || reading}
          className="mt-6 rounded-md bg-teal-700 px-6 py-3 font-medium text-white hover:bg-teal-800 disabled:opacity-40"
        >
          Check this offer
        </button>
      </div>

      {terms && report && (
        <div className="mt-10 space-y-10">
          <div className="rounded-xl border border-slate-200 p-6">
            <h2 className="font-semibold">2. Confirm what we found</h2>
            <p className="mt-1 text-sm text-slate-600">
              Fix anything we read wrong, or fill in what we missed. The report below updates as you type.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {NUMBER_FIELDS.map((f) => (
                <OptionalNumber
                  key={f.key}
                  label={f.label}
                  prefix={f.prefix}
                  suffix={f.suffix}
                  value={terms[f.key]}
                  onChange={(v) => setTerm(f.key, v)}
                  missing={terms[f.key] === null}
                />
              ))}
              <label className="block text-sm">
                <span className="text-slate-700">Percentage of</span>
                <select
                  value={terms.basis ?? ""}
                  onChange={(e) => setTerm("basis", (e.target.value || null) as OfferTerms["basis"])}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                >
                  <option value="">Not stated</option>
                  <option value="production">Gross production</option>
                  <option value="adjusted production">Adjusted production</option>
                  <option value="collections">Collections</option>
                </select>
              </label>
              <WhoPays label="Tail coverage paid by" value={terms.tailPaidBy} onChange={(v) => setTerm("tailPaidBy", v)} />
              <WhoPays label="Malpractice paid by" value={terms.malpracticePaidBy} onChange={(v) => setTerm("malpracticePaidBy", v)} />
            </div>
          </div>

          <div className="rounded-xl bg-slate-900 p-6 text-white">
            <div className="text-xs uppercase tracking-wide text-slate-400">Our read</div>
            <p className="mt-1 text-xl font-semibold">{report.verdict}</p>
            <p className="mt-2 text-sm text-slate-300">
              {report.score.bad} to push back on · {report.score.warn} to check · {report.score.good} in your favor
            </p>
          </div>

          <Section title="Pay check" findings={report.pay} />
          <Section title="Red flags and key terms" findings={[...report.terms, ...report.clauses]} />

          {report.missing.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold">Not in the contract</h2>
              <p className="mt-1 text-sm text-slate-600">Ask for these in writing before you sign.</p>
              <ul className="mt-3 list-disc space-y-1 pl-6 text-slate-700">
                {report.missing.map((m) => <li key={m}>{m}</li>)}
              </ul>
            </div>
          )}

          {email && (
            <div>
              <h2 className="text-xl font-semibold">What to ask for</h2>
              <p className="mt-1 text-sm text-slate-600">A ready-to-send email. Edit it to sound like you, and drop any points you don&apos;t care about.</p>
              <textarea
                readOnly
                value={email}
                rows={Math.min(24, email.split("\n").length + 1)}
                className="mt-4 w-full rounded-md border border-slate-300 bg-slate-50 p-4 text-sm"
              />
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(email);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="mt-3 rounded-md border border-slate-300 px-5 py-2 font-medium hover:bg-slate-50"
              >
                {copied ? "Copied" : "Copy email"}
              </button>
            </div>
          )}

          <p className="text-sm text-slate-600">
            Market ranges are national figures commonly reported for general dentist associates; rural and
            under-served areas often pay more, and specialists are paid differently. This checker reads common
            contract wording and can miss terms written another way. Have a contract attorney review before you sign.
          </p>
        </div>
      )}
    </ToolShell>
  );
}

function Section({ title, findings }: { title: string; findings: Finding[] }) {
  if (!findings.length) return null;
  return (
    <div>
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="mt-4 space-y-3">
        {findings.map((f) => {
          const s = TONE_STYLE[f.tone];
          return (
            <li key={f.id} className={`rounded-lg border p-4 ${s.box}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded px-2 py-0.5 text-xs font-semibold ${s.badge}`}>{s.label}</span>
                <h3 className="font-semibold">{f.title}</h3>
              </div>
              <p className="mt-2 text-sm text-slate-700">{f.detail}</p>
              {f.ask && (
                <p className="mt-2 text-sm"><span className="font-medium">Ask:</span> {f.ask}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function OptionalNumber({
  label,
  value,
  onChange,
  prefix,
  suffix,
  missing,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  prefix?: string;
  suffix?: string;
  missing?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="text-slate-700">{label}</span>
      <div className={`mt-1 flex items-center rounded-md border focus-within:border-teal-600 ${missing ? "border-amber-400 bg-amber-50" : "border-slate-300"}`}>
        {prefix && <span className="pl-3 text-slate-500">{prefix}</span>}
        <input
          type="number"
          inputMode="decimal"
          value={value ?? ""}
          placeholder={missing ? "Not found" : ""}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
          className="w-full rounded-md bg-transparent px-3 py-2 outline-none"
        />
        {suffix && <span className="pr-3 text-slate-500">{suffix}</span>}
      </div>
    </label>
  );
}

function WhoPays({
  label,
  value,
  onChange,
}: {
  label: string;
  value: "associate" | "practice" | null;
  onChange: (v: "associate" | "practice" | null) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="text-slate-700">{label}</span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange((e.target.value || null) as "associate" | "practice" | null)}
        className={`mt-1 w-full rounded-md border px-3 py-2 ${value === null ? "border-amber-400 bg-amber-50" : "border-slate-300"}`}
      >
        <option value="">Not stated</option>
        <option value="practice">The practice</option>
        <option value="associate">You</option>
      </select>
    </label>
  );
}
