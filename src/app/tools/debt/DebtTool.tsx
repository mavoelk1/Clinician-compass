"use client";
import { useState } from "react";
import { Field, Stat, ToolShell } from "@/components/Field";
import { monthlyPayment, simulatePayoff, usd } from "@/lib/calc/finance";

export function DebtTool() {
  const [balance, setBalance] = useState(300000);
  const [rate, setRate] = useState(7.5);
  const [years, setYears] = useState(10);
  const [extra, setExtra] = useState(500);

  const base = monthlyPayment(balance, rate / 100, years);
  const plain = simulatePayoff(balance, rate / 100, base);
  const boosted = simulatePayoff(balance, rate / 100, base + extra);
  const saved = plain.totalInterest - boosted.totalInterest;
  const monthsSaved = plain.months - boosted.months;

  return (
    <ToolShell title="Loan repayment simulator" intro="Enter your total student loan balance and average rate to see your monthly payment, total interest, and how much extra payments save.">
      <div className="grid gap-8 md:grid-cols-[320px_1fr]">
        <div className="space-y-4">
          <Field label="Loan balance" prefix="$" value={balance} onChange={setBalance} step={1000} />
          <Field label="Average interest rate" suffix="%" value={rate} onChange={setRate} step={0.1} />
          <Field label="Repayment term" suffix="years" value={years} onChange={setYears} />
          <Field label="Extra payment each month" prefix="$" value={extra} onChange={setExtra} step={50} />
        </div>
        <div className="grid content-start gap-4 sm:grid-cols-2">
          <Stat label="Monthly payment" value={usd(base)} />
          <Stat label="Total interest" value={usd(plain.totalInterest)} tone="bad" />
          <Stat label={`With ${usd(extra)} extra: paid off in`} value={Number.isFinite(boosted.months) ? `${(boosted.months / 12).toFixed(1)} years` : "never"} />
          <Stat label="Interest saved" value={usd(Math.max(0, saved))} tone="good" />
          <p className="text-sm text-slate-600 sm:col-span-2">
            Extra payments cut {Math.max(0, monthsSaved)} months off your loan. Federal income-driven and forgiveness
            options change often, so check current rules at studentaid.gov before choosing a plan.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
