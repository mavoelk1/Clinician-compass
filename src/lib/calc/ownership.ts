import { monthlyPayment } from "./finance";

export interface OwnershipInputs {
  associateIncome: number;
  years: number;
  loanRate: number; // annual, decimal
  loanYears: number;
  overheadPct: number; // percent of collections
  buyPrice: number;
  buyCollections: number;
  buyGrowthPct: number;
  startupCost: number;
  startupYear1Collections: number;
  startupMatureCollections: number;
  startupRampYears: number;
}

export interface YearRow {
  year: number;
  associate: number;
  buy: number;
  startup: number;
}

export function compareOwnership(i: OwnershipInputs): YearRow[] {
  const buyDebt = monthlyPayment(i.buyPrice, i.loanRate, i.loanYears) * 12;
  const startDebt = monthlyPayment(i.startupCost, i.loanRate, i.loanYears) * 12;
  const margin = 1 - i.overheadPct / 100;
  const rows: YearRow[] = [];
  for (let y = 1; y <= i.years; y++) {
    const buyCollections = i.buyCollections * Math.pow(1 + i.buyGrowthPct / 100, y - 1);
    const ramp = i.startupRampYears <= 1 ? 1 : Math.min(1, (y - 1) / (i.startupRampYears - 1));
    const startCollections =
      i.startupYear1Collections + (i.startupMatureCollections - i.startupYear1Collections) * ramp;
    const inLoan = y <= i.loanYears;
    rows.push({
      year: y,
      associate: i.associateIncome,
      buy: buyCollections * margin - (inLoan ? buyDebt : 0),
      startup: startCollections * margin - (inLoan ? startDebt : 0),
    });
  }
  return rows;
}
