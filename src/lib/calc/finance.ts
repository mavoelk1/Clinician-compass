/** Monthly payment on an amortizing loan. rate is annual, e.g. 0.07 for 7%. */
export function monthlyPayment(principal: number, annualRate: number, years: number): number {
  const n = Math.round(years * 12);
  if (principal <= 0 || n <= 0) return 0;
  const r = annualRate / 12;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

export interface PayoffResult {
  months: number;
  totalPaid: number;
  totalInterest: number;
}

/** Simulate payoff with a fixed monthly payment. Returns Infinity months if the payment never covers interest. */
export function simulatePayoff(principal: number, annualRate: number, payment: number): PayoffResult {
  const r = annualRate / 12;
  let balance = principal;
  let months = 0;
  let totalPaid = 0;
  if (principal <= 0) return { months: 0, totalPaid: 0, totalInterest: 0 };
  if (payment <= balance * r) return { months: Infinity, totalPaid: Infinity, totalInterest: Infinity };
  while (balance > 0.005 && months < 1200) {
    const interest = balance * r;
    const pay = Math.min(payment, balance + interest);
    balance = balance + interest - pay;
    totalPaid += pay;
    months++;
  }
  return { months, totalPaid, totalInterest: totalPaid - principal };
}

/** Future value of a starting balance plus yearly contributions made at year end. */
export function futureValue(start: number, yearlyContribution: number, annualReturn: number, years: number): number {
  let value = start;
  for (let y = 0; y < years; y++) value = value * (1 + annualReturn) + yearlyContribution;
  return value;
}

export const usd = (v: number) =>
  Number.isFinite(v)
    ? v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
    : "never";
