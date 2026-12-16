"use client";
import Link from "next/link";

interface Props {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
}

export function Field({ label, value, onChange, prefix, suffix, step = 1 }: Props) {
  return (
    <label className="block text-sm">
      <span className="text-slate-700">{label}</span>
      <div className="mt-1 flex items-center rounded-md border border-slate-300 focus-within:border-teal-600">
        {prefix && <span className="pl-3 text-slate-500">{prefix}</span>}
        <input
          type="number"
          inputMode="decimal"
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
          className="w-full rounded-md px-3 py-2 outline-none"
        />
        {suffix && <span className="pr-3 text-slate-500">{suffix}</span>}
      </div>
    </label>
  );
}

export function Stat({ label, value, tone = "default" }: { label: string; value: string; tone?: "default" | "good" | "bad" }) {
  const color = tone === "good" ? "text-teal-700" : tone === "bad" ? "text-rose-700" : "text-slate-900";
  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${color}`}>{value}</div>
    </div>
  );
}

export function ToolShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <Link href="/tools" className="text-sm text-teal-700 hover:underline">← All tools</Link>
      <h1 className="mt-2 text-3xl font-bold">{title}</h1>
      <p className="mt-2 max-w-3xl text-slate-600">{intro}</p>
      <div className="mt-8">{children}</div>
      <p className="mt-10 text-xs text-slate-500">
        Estimates for education only. Not legal, tax, or financial advice.
      </p>
    </section>
  );
}
