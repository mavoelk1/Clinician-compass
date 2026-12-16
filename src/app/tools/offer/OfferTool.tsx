"use client";
import { useState } from "react";
import { Field, Stat, ToolShell } from "@/components/Field";
import { evaluateOffer, type Offer } from "@/lib/calc/offer";
import { usd } from "@/lib/calc/finance";

const DEFAULTS: Offer[] = [
  { name: "Offer A (private)", dailyGuarantee: 700, daysPerWeek: 4, weeksPerYear: 48, percent: 30, basis: "collections", monthlyProduction: 55000, collectionRate: 95, labFeeShare: 50, monthlyLabFees: 4000, benefits: 6000, signOn: 0 },
  { name: "Offer B (DSO)", dailyGuarantee: 800, daysPerWeek: 4, weeksPerYear: 48, percent: 28, basis: "production", monthlyProduction: 55000, collectionRate: 95, labFeeShare: 0, monthlyLabFees: 4000, benefits: 9000, signOn: 10000 },
];

export function OfferTool() {
  const [offers, setOffers] = useState<Offer[]>(DEFAULTS);
  const set = (i: number, patch: Partial<Offer>) => setOffers((o) => o.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const results = offers.map(evaluateOffer);
  const best = results[0].totalFirstYear >= results[1].totalFirstYear ? 0 : 1;

  return (
    <ToolShell title="Job offer comparison" intro="Compare two associate offers side by side. You are paid the higher of your daily guarantee or your percentage, minus any lab fees you share.">
      <div className="grid gap-8 md:grid-cols-2">
        {offers.map((o, i) => (
          <div key={i} className={`rounded-xl border p-6 ${i === best ? "border-teal-600" : "border-slate-200"}`}>
            <input value={o.name} onChange={(e) => set(i, { name: e.target.value })} className="w-full text-lg font-semibold outline-none" />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Field label="Daily guarantee" prefix="$" value={o.dailyGuarantee} onChange={(v) => set(i, { dailyGuarantee: v })} step={25} />
              <Field label="Percentage" suffix="%" value={o.percent} onChange={(v) => set(i, { percent: v })} />
              <label className="block text-sm">
                <span className="text-slate-700">Percentage of</span>
                <select value={o.basis} onChange={(e) => set(i, { basis: e.target.value as Offer["basis"] })} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2">
                  <option value="production">Production</option>
                  <option value="collections">Collections</option>
                </select>
              </label>
              <Field label="Expected monthly production" prefix="$" value={o.monthlyProduction} onChange={(v) => set(i, { monthlyProduction: v })} step={1000} />
              <Field label="Collection rate" suffix="%" value={o.collectionRate} onChange={(v) => set(i, { collectionRate: v })} />
              <Field label="Days per week" value={o.daysPerWeek} onChange={(v) => set(i, { daysPerWeek: v })} />
              <Field label="Monthly lab fees" prefix="$" value={o.monthlyLabFees} onChange={(v) => set(i, { monthlyLabFees: v })} step={100} />
              <Field label="Your share of lab fees" suffix="%" value={o.labFeeShare} onChange={(v) => set(i, { labFeeShare: v })} />
              <Field label="Benefits per year" prefix="$" value={o.benefits} onChange={(v) => set(i, { benefits: v })} step={500} />
              <Field label="Sign-on bonus" prefix="$" value={o.signOn} onChange={(v) => set(i, { signOn: v })} step={1000} />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Stat label="Cash pay per year" value={usd(results[i].cashComp)} />
              <Stat label="First-year total" value={usd(results[i].totalFirstYear)} tone={i === best ? "good" : "default"} />
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {results[i].percentYearly > results[i].guaranteeYearly
                ? `Your percentage (${usd(results[i].percentYearly)}) beats the guarantee.`
                : `You'd likely be paid the guarantee (${usd(results[i].guaranteeYearly)}); check for clawback terms.`}
            </p>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
