"use client";
import { useState } from "react";
import { Field, Stat, ToolShell } from "@/components/Field";
import { futureValue, usd } from "@/lib/calc/finance";

export function TransitionTool() {
  const [age, setAge] = useState(55);
  const [retireAge, setRetireAge] = useState(65);
  const [savings, setSavings] = useState(1500000);
  const [contribution, setContribution] = useState(60000);
  const [returnPct, setReturnPct] = useState(6);
  const [saleValue, setSaleValue] = useState(800000);
  const [saleCostPct, setSaleCostPct] = useState(25);
  const [income, setIncome] = useState(180000);
  const [withdrawPct, setWithdrawPct] = useState(4);

  const years = Math.max(0, retireAge - age);
  const invested = futureValue(savings, contribution, returnPct / 100, years);
  const netSale = saleValue * (1 - saleCostPct / 100);
  const nestEgg = invested + netSale;
  const sustainable = nestEgg * (withdrawPct / 100);
  const needed = income / (withdrawPct / 100);
  const gap = needed - nestEgg;

  return (
    <ToolShell title="Transition planner" intro="Check whether your savings plus the sale of your practice can fund the retirement income you want. Amounts are in today's dollars if you use a return after inflation.">
      <div className="grid gap-8 md:grid-cols-[320px_1fr]">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Current age" value={age} onChange={setAge} />
            <Field label="Retirement age" value={retireAge} onChange={setRetireAge} />
          </div>
          <Field label="Retirement savings today" prefix="$" value={savings} onChange={setSavings} step={10000} />
          <Field label="Yearly contributions" prefix="$" value={contribution} onChange={setContribution} step={1000} />
          <Field label="Return after inflation" suffix="%" value={returnPct} onChange={setReturnPct} step={0.5} />
          <Field label="Expected practice sale price" prefix="$" value={saleValue} onChange={setSaleValue} step={10000} />
          <Field label="Taxes and fees on sale" suffix="%" value={saleCostPct} onChange={setSaleCostPct} />
          <Field label="Desired yearly retirement income" prefix="$" value={income} onChange={setIncome} step={5000} />
          <Field label="Withdrawal rate" suffix="%" value={withdrawPct} onChange={setWithdrawPct} step={0.25} />
        </div>
        <div className="grid content-start gap-4 sm:grid-cols-2">
          <Stat label={`Nest egg at ${retireAge}`} value={usd(nestEgg)} />
          <Stat label="Sustainable yearly income" value={usd(sustainable)} tone={sustainable >= income ? "good" : "bad"} />
          <Stat label="Nest egg needed" value={usd(needed)} />
          <Stat label={gap > 0 ? "Shortfall" : "Cushion"} value={usd(Math.abs(gap))} tone={gap > 0 ? "bad" : "good"} />
          <p className="text-sm text-slate-600 sm:col-span-2">
            {gap > 0
              ? `To close the gap, consider working longer, saving more each year, or a phased sale where you stay on as an associate after selling.`
              : `You're on track. A planner can help with tax timing of the sale and how to draw down accounts.`}
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
