"use client";
import { useState } from "react";
import { Field, Stat, ToolShell } from "@/components/Field";
import { compareOwnership, type OwnershipInputs } from "@/lib/calc/ownership";
import { usd } from "@/lib/calc/finance";

export function OwnershipTool() {
  const [i, setI] = useState<OwnershipInputs>({
    associateIncome: 180000, years: 10, loanRate: 0.075, loanYears: 10, overheadPct: 62,
    buyPrice: 900000, buyCollections: 1200000, buyGrowthPct: 3,
    startupCost: 650000, startupYear1Collections: 350000, startupMatureCollections: 1000000, startupRampYears: 5,
  });
  const set = (patch: Partial<OwnershipInputs>) => setI((x) => ({ ...x, ...patch }));
  const rows = compareOwnership(i);
  const total = (k: "associate" | "buy" | "startup") => rows.reduce((s, r) => s + r[k], 0);
  const totals = { associate: total("associate"), buy: total("buy"), startup: total("startup") };

  return (
    <ToolShell title="Buy vs start-up calculator" intro="Compare your take-home over the next years if you stay an associate, buy an existing practice, or start one from scratch. Owner income here is collections minus overhead minus loan payments, before taxes.">
      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <div className="space-y-5">
          <fieldset className="space-y-3">
            <legend className="font-semibold">Shared</legend>
            <Field label="Current associate income" prefix="$" value={i.associateIncome} onChange={(v) => set({ associateIncome: v })} step={5000} />
            <Field label="Years to compare" value={i.years} onChange={(v) => set({ years: Math.max(1, Math.min(30, v)) })} />
            <Field label="Overhead" suffix="% of collections" value={i.overheadPct} onChange={(v) => set({ overheadPct: v })} />
            <Field label="Loan rate" suffix="%" value={+(i.loanRate * 100).toFixed(2)} onChange={(v) => set({ loanRate: v / 100 })} step={0.1} />
            <Field label="Loan term" suffix="years" value={i.loanYears} onChange={(v) => set({ loanYears: v })} />
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="font-semibold">Buy</legend>
            <Field label="Purchase price" prefix="$" value={i.buyPrice} onChange={(v) => set({ buyPrice: v })} step={10000} />
            <Field label="Current yearly collections" prefix="$" value={i.buyCollections} onChange={(v) => set({ buyCollections: v })} step={10000} />
            <Field label="Yearly growth" suffix="%" value={i.buyGrowthPct} onChange={(v) => set({ buyGrowthPct: v })} step={0.5} />
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="font-semibold">Start-up</legend>
            <Field label="Build-out cost" prefix="$" value={i.startupCost} onChange={(v) => set({ startupCost: v })} step={10000} />
            <Field label="Year 1 collections" prefix="$" value={i.startupYear1Collections} onChange={(v) => set({ startupYear1Collections: v })} step={10000} />
            <Field label="Mature collections" prefix="$" value={i.startupMatureCollections} onChange={(v) => set({ startupMatureCollections: v })} step={10000} />
            <Field label="Years to reach mature" value={i.startupRampYears} onChange={(v) => set({ startupRampYears: v })} />
          </fieldset>
        </div>
        <div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label={`Associate, ${i.years} yrs`} value={usd(totals.associate)} />
            <Stat label={`Buy, ${i.years} yrs`} value={usd(totals.buy)} tone={totals.buy >= totals.associate ? "good" : "bad"} />
            <Stat label={`Start-up, ${i.years} yrs`} value={usd(totals.startup)} tone={totals.startup >= totals.associate ? "good" : "bad"} />
          </div>
          <table className="mt-6 w-full text-right text-sm">
            <thead className="text-slate-500">
              <tr><th className="py-2 text-left">Year</th><th>Associate</th><th>Buy</th><th>Start-up</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.year} className="border-t border-slate-100">
                  <td className="py-2 text-left">{r.year}</td>
                  <td>{usd(r.associate)}</td>
                  <td className={r.buy < 0 ? "text-rose-700" : ""}>{usd(r.buy)}</td>
                  <td className={r.startup < 0 ? "text-rose-700" : ""}>{usd(r.startup)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-slate-600">
            Owners also build equity: a practice you own has resale value at the end, which this table does not count.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
