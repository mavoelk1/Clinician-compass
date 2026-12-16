export interface ClauseCheck {
  id: string;
  title: string;
  pattern: RegExp;
  whyItMatters: string;
  askThis: string;
}

export const CLAUSE_CHECKS: ClauseCheck[] = [
  {
    id: "noncompete",
    title: "Non-compete",
    pattern: /non-?compet|restrictive covenant|shall not practi[cs]e/i,
    whyItMatters: "Limits where you can work after leaving. Radius and length vary widely and enforceability depends on your state.",
    askThis: "What is the radius and duration, and does it apply if they end the contract without cause?",
  },
  {
    id: "nonsolicit",
    title: "Non-solicitation",
    pattern: /non-?solicit|solicit(ing)? (any )?(patients|employees|staff)/i,
    whyItMatters: "Can stop you from telling patients where you went or hiring former coworkers.",
    askThis: "Can I notify patients I treated that I am leaving, and for how long does this apply?",
  },
  {
    id: "liquidated",
    title: "Liquidated damages or buyout",
    pattern: /liquidated damages|buy-?out of (the )?(covenant|non-?compete)/i,
    whyItMatters: "Sets a fixed amount you owe if you break the agreement, sometimes very large.",
    askThis: "How was this amount calculated, and can it be reduced or removed?",
  },
  {
    id: "termination",
    title: "Termination terms",
    pattern: /terminat(e|ion)[^.]{0,80}(without cause|notice|days)/i,
    whyItMatters: "Notice periods decide how quickly either side can end the job.",
    askThis: "Is the notice period the same for both sides, and is pay continued during notice?",
  },
  {
    id: "tail",
    title: "Malpractice tail coverage",
    pattern: /tail (coverage|insurance)|claims-?made|extended reporting/i,
    whyItMatters: "With claims-made insurance, someone must buy tail coverage when you leave. It can cost thousands.",
    askThis: "Who pays for tail coverage if I leave or am terminated?",
  },
  {
    id: "lab",
    title: "Lab fee deductions",
    pattern: /lab(oratory)? (fees?|costs?|bills?)/i,
    whyItMatters: "Lab fees taken from your production lower your effective percentage.",
    askThis: "What share of lab fees is deducted, and is it taken before or after my percentage?",
  },
  {
    id: "basis",
    title: "Pay basis: production or collections",
    pattern: /adjusted production|net production|collections|gross production/i,
    whyItMatters: "Collections-based pay is usually lower than production-based pay at the same percentage.",
    askThis: "Is my percentage on gross production, adjusted production, or collections, and how are write-offs handled?",
  },
  {
    id: "clawback",
    title: "Draw or guarantee clawback",
    pattern: /claw-?back|deficit|repay(ment)? of (any )?(advance|draw|guarantee)|negative balance/i,
    whyItMatters: "Some guarantees must be paid back if your production falls short.",
    askThis: "If my percentage earnings fall below the guarantee, do I owe the difference later?",
  },
  {
    id: "assignment",
    title: "Assignment to a new owner",
    pattern: /assign(ed|ment)?[^.]{0,60}(successor|purchaser|without (your|employee'?s?) consent)/i,
    whyItMatters: "Lets the practice transfer your contract, and your non-compete, to a buyer such as a DSO.",
    askThis: "Can this agreement be assigned without my consent if the practice is sold?",
  },
  {
    id: "indemnity",
    title: "Indemnification",
    pattern: /indemnif/i,
    whyItMatters: "May make you responsible for the practice's legal costs, not just your own.",
    askThis: "Is indemnification mutual, and is it limited to my own negligence?",
  },
];

export const MUST_HAVE: { id: string; title: string; pattern: RegExp }[] = [
  { id: "malpractice", title: "Who pays malpractice insurance", pattern: /malpractice|professional liability/i },
  { id: "benefits", title: "Benefits (health, CE allowance, retirement match)", pattern: /continuing education|\bCE\b|health insurance|401\(?k\)?|benefits/i },
  { id: "schedule", title: "Days and hours you will work", pattern: /days per week|hours|schedule/i },
  { id: "pto", title: "Paid time off", pattern: /vacation|paid time off|\bPTO\b/i },
];

export function checkContract(text: string) {
  const found = CLAUSE_CHECKS.filter((c) => c.pattern.test(text));
  const missing = MUST_HAVE.filter((m) => !m.pattern.test(text));
  return { found, missing };
}
