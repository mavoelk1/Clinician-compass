export interface Offer {
  name: string;
  dailyGuarantee: number;
  daysPerWeek: number;
  weeksPerYear: number;
  percent: number; // e.g. 30 for 30%
  basis: "production" | "collections";
  monthlyProduction: number;
  collectionRate: number; // e.g. 95 for 95%
  labFeeShare: number; // percent of lab fees charged to the associate
  monthlyLabFees: number;
  benefits: number; // yearly value of health, CE, malpractice, 401k match
  signOn: number;
}

export interface OfferResult {
  guaranteeYearly: number;
  percentYearly: number;
  cashComp: number;
  totalFirstYear: number;
  perDay: number;
}

export function evaluateOffer(o: Offer): OfferResult {
  const days = o.daysPerWeek * o.weeksPerYear;
  const guaranteeYearly = o.dailyGuarantee * days;
  const basisMonthly =
    o.basis === "production" ? o.monthlyProduction : o.monthlyProduction * (o.collectionRate / 100);
  const labCost = o.monthlyLabFees * (o.labFeeShare / 100);
  const percentYearly = Math.max(0, (basisMonthly * (o.percent / 100) - labCost) * 12);
  const cashComp = Math.max(guaranteeYearly, percentYearly);
  const totalFirstYear = cashComp + o.benefits + o.signOn;
  return { guaranteeYearly, percentYearly, cashComp, totalFirstYear, perDay: days > 0 ? cashComp / days : 0 };
}
