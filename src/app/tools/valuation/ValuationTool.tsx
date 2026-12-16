"use client";
import { useState } from "react";
import { Field, Stat, ToolShell } from "@/components/Field";
import { usd } from "@/lib/calc/finance";

export function ValuationTool() {
  const [collections, setCollections] = useState(1200000);
  const [overhead, setOverhead] = useState(62);
  const [ownerSalary, setOwnerSalary] = useState(200000);
  const [pctLow, setPctLow] = useState(60);
  const [pctHigh, setPctHigh] = useState(80);
  const [multLow, setMultLow] = useState(3);
  const [multHigh, setMultHigh] = useState(5);

  // Adjusted profit: what's left after overhead and paying a dentist a market salary for the clinical work.
  const ownerProfit = collections * (1 - overhead / 100);
  const adjusted = Math.max(0, ownerProfit - ownerSalary);
  const byRevenue = [collections * (pctLow / 100), collections * (pctHigh / 100)];
  const byEarnings = [adjusted * multLow, adjusted * multHigh];

  return (
    <ToolShell title="Practice valuation estimator" intro="A quick rule-of-thumb range from two common methods. Real appraisals weigh location, patient base, payer mix, equipment and lease terms, so use this to sanity-check, not to price a sale.">
      <div className="grid gap-8 md:grid-cols-[320px_1fr]">
        <div className="space-y-4">
          <Field label="Yearly collections" prefix="$" value={collections} onChange={setCollections} step={10000} />
          <Field label="Overhead (excluding owner pay)" suffix="%" value={overhead} onChange={setOverhead} />
          <Field label="Market salary for the dentist's clinical work" prefix="$" value={ownerSalary} onChange={setOwnerSalary} step={5000} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Low % of collections" suffix="%" value={pctLow} onChange={setPctLow} />
            <Field label="High % of collections" suffix="%" value={pctHigh} onChange={setPctHigh} />
            <Field label="Low profit multiple" suffix="x" value={multLow} onChange={setMultLow} step={0.5} />
            <Field label="High profit multiple" suffix="x" value={multHigh} onChange={setMultHigh} step={0.5} />
          </div>
        </div>
        <div className="grid content-start gap-4 sm:grid-cols-2">
          <Stat label="Owner profit before your salary" value={usd(ownerProfit)} />
          <Stat label="Adjusted profit" value={usd(adjusted)} />
          <Stat label="Value by % of collections" value={`${usd(byRevenue[0])} to ${usd(byRevenue[1])}`} />
          <Stat label="Value by profit multiple" value={`${usd(byEarnings[0])} to ${usd(byEarnings[1])}`} />
          <p className="text-sm text-slate-600 sm:col-span-2">
            The percentages and multiples are editable starting points. Ask a practice broker or appraiser which ranges
            apply in your market.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
