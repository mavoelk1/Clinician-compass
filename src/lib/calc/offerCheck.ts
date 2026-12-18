import { CLAUSE_CHECKS, MUST_HAVE } from "./contract";

/**
 * "Should I take this job?" checker. Pulls the key numbers out of an associate contract or offer letter,
 * compares them with commonly reported ranges for general dentists, and writes questions and counter-offer
 * wording the dentist can send. Everything runs in the browser; nothing here calls a server.
 */

export interface OfferTerms {
  dailyGuarantee: number | null;
  percent: number | null;
  basis: "collections" | "production" | "adjusted production" | null;
  labFeeShare: number | null; // % of lab fees charged to the associate
  noncompeteMiles: number | null;
  noncompeteYears: number | null;
  noticeDays: number | null;
  guaranteeMonths: number | null; // how long the daily guarantee lasts
  tailPaidBy: "associate" | "practice" | null;
  malpracticePaidBy: "associate" | "practice" | null;
  ceAllowance: number | null;
}

export const EMPTY_TERMS: OfferTerms = {
  dailyGuarantee: null,
  percent: null,
  basis: null,
  labFeeShare: null,
  noncompeteMiles: null,
  noncompeteYears: null,
  noticeDays: null,
  guaranteeMonths: null,
  tailPaidBy: null,
  malpracticePaidBy: null,
  ceAllowance: null,
};

/**
 * Commonly reported ranges for general dentist associates in the US. Local markets vary: rural and
 * under-served areas often pay more, saturated metro areas often pay less.
 * Sources: ADA "Compensation as an employee or associate dentist"; Dental Economics Transitions Roundtable
 * ("What's a fair compensation package for a general dentist associate?").
 */
export const MARKET = {
  collections: { low: 30, typical: 33, high: 35 },
  production: { low: 25, typical: 28, high: 30 },
  dailyGuarantee: { low: 600, typical: 750, high: 1000 },
  noncompeteMiles: { typical: 10, high: 15 },
  noncompeteYears: { typical: 1, high: 2 },
  noticeDays: { low: 30, typical: 60, high: 90 },
};

/** States where most employee non-competes are void, or where dentist non-competes are capped by statute. */
export const NONCOMPETE_STATE_NOTES: Record<string, string> = {
  CA: "California voids nearly all employee non-competes.",
  ND: "North Dakota voids nearly all employee non-competes.",
  OK: "Oklahoma voids most employee non-competes (non-solicitation of clients can still apply).",
  MN: "Minnesota bans non-competes in agreements signed on or after July 1, 2023.",
  TX: "Texas limits health care non-competes, including for dentists, to 1 year and a 5-mile radius, with a buyout no higher than your yearly pay.",
  CO: "Colorado bars non-competes that restrict health care providers from practicing.",
  MD: "Maryland bans non-competes for licensed patient-care workers earning under $350,000, and limits others to 1 year and 10 miles.",
};

const WORD_NUMBERS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, "twenty-five": 25, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, ninety: 90, eighteen: 18,
};

function num(s: string | undefined): number | null {
  if (!s) return null;
  const w = WORD_NUMBERS[s.toLowerCase()];
  if (w !== undefined) return w;
  const n = Number(s.replace(/[,$]/g, ""));
  return Number.isFinite(n) ? n : null;
}

const N = String.raw`(\d[\d,]*(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|eighteen|twenty|twenty-five|thirty|forty|fifty|sixty|ninety)`;

/** The sentences that mention a keyword, so a number search doesn't wander into the next clause. */
function windows(text: string, keyword: RegExp, size = 400): string[] {
  const re = new RegExp(keyword.source, keyword.flags.replace("g", ""));
  return text
    .split(/(?<=[.;:])\s+(?=[A-Z(\d])/)
    .filter((sentence) => re.test(sentence))
    .map((sentence) => sentence.slice(0, size));
}

function firstMatch(chunks: string[], re: RegExp): RegExpMatchArray | null {
  for (const c of chunks) {
    const m = c.match(re);
    if (m) return m;
  }
  return null;
}

function whoPays(chunks: string[]): "associate" | "practice" | null {
  for (const c of chunks) {
    if (/(associate|employee|dentist|you)\s+(shall|will|must|is responsible|agrees?)[^.]{0,40}(pay|purchas|obtain|bear|reimburs)/i.test(c)) return "associate";
    if (/(at (the )?(associate|employee|dentist)'?s? (sole )?(own )?(cost|expense))/i.test(c)) return "associate";
    if (/(practice|employer|company|corporation|we)\s+(shall|will|agrees? to)[^.]{0,40}(pay|purchas|provide|bear)/i.test(c)) return "practice";
    if (/at (the )?(practice|employer|company)'?s? (sole )?(cost|expense)/i.test(c)) return "practice";
  }
  return null;
}

/** Pulls the key terms out of contract text. Anything it can't find stays null for the dentist to fill in. */
export function extractTerms(raw: string): OfferTerms {
  const text = raw.replace(/\s+/g, " ");
  const t: OfferTerms = { ...EMPTY_TERMS };

  const guarantee =
    text.match(new RegExp(String.raw`\$\s?(\d[\d,]*(?:\.\d+)?)\s*(?:per|a|each|/)\s*(?:clinical\s+|working\s+)?day`, "i")) ??
    firstMatch(windows(text, /(daily|per diem|guarantee|minimum)/i), /\$\s?(\d[\d,]{2,}(?:\.\d+)?)/);
  if (guarantee) {
    const v = num(guarantee[1]);
    if (v && v >= 200 && v <= 5000) t.dailyGuarantee = v;
  }

  const pct = firstMatch(
    windows(text, /(percent|%)/i, 200),
    new RegExp(String.raw`(\d{2}(?:\.\d+)?)\s?(?:%|percent)[^.]{0,60}?\b(adjusted production|net production|gross production|production|net collections|collections|collected)`, "i"),
  );
  if (pct) {
    const v = num(pct[1]);
    if (v && v >= 15 && v <= 60) t.percent = v;
    const b = pct[2].toLowerCase();
    t.basis = b.includes("collect") ? "collections" : b.includes("adjusted") || b.includes("net production") ? "adjusted production" : "production";
  }

  const lab = firstMatch(
    windows(text, /lab(oratory)?\s+(fees?|costs?|bills?|expenses?)/i, 220),
    new RegExp(String.raw`(\d{1,3})\s?(?:%|percent)`, "i"),
  );
  if (lab) {
    const v = num(lab[1]);
    if (v !== null && v <= 100) t.labFeeShare = v;
  } else if (windows(text, /lab(oratory)?\s+(fees?|costs?)/i).some((w) => /(half|equally|split)/i.test(w))) {
    t.labFeeShare = 50;
  }

  const ncChunks = windows(text, /(non-?compet|restrictive covenant|shall not (practi[cs]e|engage)|radius)/i, 400);
  const miles = firstMatch(ncChunks, new RegExp(String.raw`${N}\s*(?:\(\d+\)\s*)?(?:-|\s)?miles?`, "i"));
  if (miles) t.noncompeteMiles = num(miles[1]);
  const dur = firstMatch(ncChunks, new RegExp(String.raw`${N}\s*(?:\(\d+\)\s*)?(?:-|\s)?(years?|months?)`, "i"));
  if (dur) {
    const v = num(dur[1]);
    if (v !== null) t.noncompeteYears = /month/i.test(dur[2]) ? Math.round((v / 12) * 10) / 10 : v;
  }

  const notice = firstMatch(
    windows(text, /terminat/i, 300),
    new RegExp(String.raw`${N}\s*(?:\(\d+\)\s*)?(?:-|\s)?days?'?\s*(?:prior\s+)?(?:written\s+)?notice`, "i"),
  ) ?? text.match(new RegExp(String.raw`notice of (?:at least )?${N}\s*(?:\(\d+\)\s*)?days`, "i"));
  if (notice) t.noticeDays = num(notice[1]);

  const gMonths = firstMatch(
    windows(text, /(guarantee|daily (minimum|rate)|per diem)/i, 300),
    new RegExp(String.raw`(?:first|initial)\s+${N}\s*(?:\(\d+\)\s*)?(?:-|\s)?months?|for\s+${N}\s*(?:\(\d+\)\s*)?(?:-|\s)?months?`, "i"),
  );
  if (gMonths) t.guaranteeMonths = num(gMonths[1] ?? gMonths[2]);

  t.tailPaidBy = whoPays(windows(text, /tail (coverage|insurance|policy)|extended reporting/i, 300));
  t.malpracticePaidBy = whoPays(windows(text, /(malpractice|professional liability) (insurance|coverage|policy)/i, 300));

  const ce = firstMatch(
    windows(text, /(continuing (dental )?education|\bCE\b)/i, 240),
    /\$\s?(\d[\d,]*(?:\.\d+)?)/,
  );
  if (ce) t.ceAllowance = num(ce[1]);

  return t;
}

export type Tone = "good" | "ok" | "warn" | "bad";

export interface Finding {
  id: string;
  tone: Tone;
  title: string;
  detail: string;
  ask?: string; // counter-offer or question wording, ready to send
}

const usd0 = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function payFindings(t: OfferTerms, monthlyProduction: number | null, daysPerWeek: number): Finding[] {
  const out: Finding[] = [];
  if (t.percent !== null) {
    const isColl = t.basis === "collections";
    const m = isColl ? MARKET.collections : MARKET.production;
    const basisLabel = t.basis ?? "production";
    const tone: Tone = t.percent >= m.typical ? "good" : t.percent >= m.low ? "ok" : "bad";
    out.push({
      id: "percent",
      tone,
      title: `${t.percent}% of ${basisLabel}`,
      detail:
        tone === "good"
          ? `At or above the typical ${m.typical}% of ${isColl ? "collections" : "production"} for general dentists (common range ${m.low}% to ${m.high}%).`
          : tone === "ok"
            ? `Within the common range of ${m.low}% to ${m.high}%, but under the typical ${m.typical}%.`
            : `Below the common range of ${m.low}% to ${m.high}% of ${isColl ? "collections" : "production"}.`,
      ask:
        tone === "good"
          ? undefined
          : `Based on what I'm seeing for general dentist associates, ${m.typical}% of ${basisLabel} is typical. Would you consider ${m.typical}%, or ${t.percent + 2}% with a step up to ${m.typical}% after 12 months?`,
    });
    if (t.basis === null) {
      out.push({
        id: "basis-unknown",
        tone: "warn",
        title: "Pay basis isn't clear",
        detail: "The percentage could be of gross production, adjusted production, or collections. Collections-based pay is usually 5 to 10% lower in dollars at the same percentage.",
        ask: "Could you confirm whether my percentage is of gross production, adjusted production, or collections, and how write-offs and PPO adjustments are handled?",
      });
    }
  } else {
    out.push({
      id: "percent-missing",
      tone: "warn",
      title: "No percentage found",
      detail: "We couldn't find a percentage of production or collections. Enter it above if it's in the offer.",
      ask: "What percentage of production or collections is my pay based on, and is that on gross production, adjusted production, or collections?",
    });
  }

  if (t.dailyGuarantee !== null) {
    const g = MARKET.dailyGuarantee;
    const tone: Tone = t.dailyGuarantee >= g.typical ? "good" : t.dailyGuarantee >= g.low ? "ok" : "bad";
    out.push({
      id: "guarantee",
      tone,
      title: `${usd0(t.dailyGuarantee)} daily guarantee`,
      detail:
        (tone === "bad"
          ? `Below the ${usd0(g.low)} to ${usd0(g.high)} range commonly reported for general dentists.`
          : `Within the commonly reported ${usd0(g.low)} to ${usd0(g.high)} range.`) +
        (t.guaranteeMonths ? ` It appears to last ${t.guaranteeMonths} months.` : " We couldn't tell how long it lasts."),
      ask:
        tone === "good"
          ? t.guaranteeMonths && t.guaranteeMonths < 12
            ? `Could the daily guarantee run for the first 12 months instead of ${t.guaranteeMonths}, while my schedule fills?`
            : undefined
          : `Would you consider a daily guarantee of ${usd0(g.typical)} for the first 12 months while my schedule builds?`,
    });
  } else {
    out.push({
      id: "guarantee-missing",
      tone: "warn",
      title: "No daily guarantee found",
      detail: "A guarantee protects you while your schedule fills. Many offers include one for the first 6 to 12 months.",
      ask: `Is there a daily guarantee while my schedule builds? Something around ${usd0(MARKET.dailyGuarantee.typical)} a day for the first 12 months would make this work for me.`,
    });
  }

  if (monthlyProduction && t.percent) {
    const collRate = 0.95;
    const base = t.basis === "collections" ? monthlyProduction * collRate : monthlyProduction;
    const yearlyPct = base * (t.percent / 100) * 12;
    const days = daysPerWeek * 48;
    const yearlyGuarantee = (t.dailyGuarantee ?? 0) * days;
    out.push({
      id: "estimate",
      tone: "ok",
      title: `About ${usd0(Math.max(yearlyPct, yearlyGuarantee))} a year before lab fees`,
      detail: `At ${usd0(monthlyProduction)} a month in production${t.basis === "collections" ? " and a 95% collection rate" : ""}, your percentage pays about ${usd0(yearlyPct)} a year${yearlyGuarantee ? ` against a guarantee of ${usd0(yearlyGuarantee)} (${daysPerWeek} days a week, 48 weeks)` : ""}.`,
    });
  }
  return out;
}

function termFindings(text: string, t: OfferTerms, state: string): Finding[] {
  const out: Finding[] = [];
  const stateNote = NONCOMPETE_STATE_NOTES[state];

  if (t.noncompeteMiles !== null || t.noncompeteYears !== null) {
    const miles = t.noncompeteMiles;
    const years = t.noncompeteYears;
    const wide = miles !== null && miles > MARKET.noncompeteMiles.high;
    const long = years !== null && years > MARKET.noncompeteYears.high;
    const tone: Tone = wide || long ? "bad" : (miles ?? 0) > MARKET.noncompeteMiles.typical || (years ?? 0) > MARKET.noncompeteYears.typical ? "warn" : "ok";
    const parts = [miles !== null ? `${miles} miles` : null, years !== null ? `${years} year${years === 1 ? "" : "s"}` : null].filter(Boolean).join(" for ");
    out.push({
      id: "noncompete",
      tone,
      title: `Non-compete: ${parts}`,
      detail:
        (tone === "bad"
          ? "Wider or longer than most. Suburban and urban associate non-competes are often 5 to 10 miles for 1 to 2 years."
          : "Many associate non-competes are 5 to 10 miles for 1 to 2 years. Check whether it measures from every office the group owns or only where you work.") +
        (stateNote ? ` ${stateNote}` : ""),
      ask: `Could we reduce the non-compete to ${Math.min(miles ?? 5, 5)} miles from the office where I primarily practice, for 1 year, and have it not apply if the practice ends my employment without cause or is sold?`,
    });
  }

  if (t.labFeeShare !== null) {
    const tone: Tone = t.labFeeShare === 0 ? "good" : t.labFeeShare <= 50 ? "ok" : "bad";
    out.push({
      id: "lab",
      tone,
      title: t.labFeeShare === 0 ? "Practice pays lab fees" : `You pay ${t.labFeeShare}% of lab fees`,
      detail:
        t.labFeeShare === 0
          ? "Good for you: lab fees won't come out of your pay."
          : `Lab fees taken from your share lower your real percentage. A 50/50 split is common, and some practices cover lab fees fully when pay is on collections.`,
      ask:
        t.labFeeShare === 0
          ? undefined
          : t.labFeeShare > 50
            ? "Would the practice split lab fees 50/50, or cover them? Lab costs depend on the practice's choice of lab."
            : "Would the practice cover lab fees fully, or raise my percentage by 2 points to offset my share?",
    });
  }

  if (t.tailPaidBy === "associate") {
    out.push({
      id: "tail",
      tone: "bad",
      title: "You pay for malpractice tail coverage",
      detail: "With claims-made insurance, tail coverage when you leave can cost thousands of dollars.",
      ask: "Would the practice pay tail coverage if it ends my employment without cause, and split it 50/50 otherwise? Or could I be covered under an occurrence-based policy?",
    });
  } else if (t.tailPaidBy === null) {
    const mentioned = /tail (coverage|insurance|policy)|extended reporting/i.test(text);
    out.push({
      id: "tail-unknown",
      tone: "warn",
      title: mentioned ? "Unclear who pays for tail coverage" : "Tail coverage isn't addressed",
      detail: "If your malpractice policy is claims-made, someone has to buy tail coverage when you leave.",
      ask: "Is my malpractice policy claims-made or occurrence-based, and who pays for tail coverage when I leave?",
    });
  }

  if (t.malpracticePaidBy === "associate") {
    out.push({
      id: "malpractice",
      tone: "warn",
      title: "You pay your own malpractice insurance",
      detail: "Many practices cover this for associates. It's typically a few thousand dollars a year.",
      ask: "Would the practice cover my malpractice insurance premiums as part of the package?",
    });
  }

  if (t.noticeDays !== null) {
    const tone: Tone = t.noticeDays < MARKET.noticeDays.low ? "warn" : t.noticeDays > MARKET.noticeDays.high ? "warn" : "ok";
    out.push({
      id: "notice",
      tone,
      title: `${t.noticeDays} days' notice to end the contract`,
      detail:
        t.noticeDays < MARKET.noticeDays.low
          ? "Short notice means the job could end quickly. 60 to 90 days is common."
          : t.noticeDays > MARKET.noticeDays.high
            ? "A long notice period can keep you from taking a new job quickly. 60 to 90 days is common."
            : "In the common 30 to 90 day range. Make sure it's the same for both sides.",
      ask: "Can the notice period be the same for both sides, with my pay continuing through the notice period?",
    });
  }

  if (t.ceAllowance !== null) {
    out.push({
      id: "ce",
      tone: t.ceAllowance >= 1000 ? "good" : "warn",
      title: `${usd0(t.ceAllowance)} CE allowance`,
      detail: t.ceAllowance >= 1000 ? "A solid CE budget." : "On the low side. $1,000 to $3,000 a year is common.",
      ask: t.ceAllowance >= 1000 ? undefined : "Could the CE allowance be raised to $2,000 a year, plus paid days off for courses?",
    });
  }
  return out;
}

// Clauses already covered by a term finding above, so the same question isn't asked twice.
const KNOWN_IDS = new Set(["noncompete", "lab", "tail", "basis"]);

export interface OfferReport {
  pay: Finding[];
  terms: Finding[];
  clauses: Finding[]; // other red-flag clauses found by wording
  missing: string[];
  score: { good: number; warn: number; bad: number };
  verdict: string;
}

export function buildReport(
  text: string,
  terms: OfferTerms,
  opts: { state: string; monthlyProduction: number | null; daysPerWeek: number },
): OfferReport {
  const pay = payFindings(terms, opts.monthlyProduction, opts.daysPerWeek);
  const termList = termFindings(text, terms, opts.state);
  const clauses: Finding[] = CLAUSE_CHECKS.filter((c) => c.pattern.test(text) && !KNOWN_IDS.has(c.id) && !(c.id === "termination" && terms.noticeDays !== null)).map((c) => ({
    id: `clause-${c.id}`,
    tone: "warn",
    title: c.title,
    detail: c.whyItMatters,
    ask: c.askThis,
  }));
  const missing = MUST_HAVE.filter((m) => !m.pattern.test(text)).map((m) => m.title);
  const all = [...pay, ...termList, ...clauses];
  const score = {
    good: all.filter((f) => f.tone === "good").length,
    warn: all.filter((f) => f.tone === "warn").length,
    bad: all.filter((f) => f.tone === "bad").length,
  };
  const verdict =
    score.bad >= 3
      ? "Several terms are below market. Negotiate before signing, and have a contract attorney review it."
      : score.bad > 0
        ? "Workable, with a few terms worth pushing back on."
        : score.warn > 2
          ? "Pay looks fair. A few clauses need clarifying before you sign."
          : "This looks like a fair offer. Confirm the details with a contract attorney before signing.";
  return { pay, terms: termList, clauses, missing, score, verdict };
}

/** A short email the dentist can send, built from every finding that has an ask. */
export function counterOfferEmail(report: OfferReport): string {
  const asks = [...report.pay, ...report.terms, ...report.clauses].filter((f) => f.ask).map((f) => f.ask as string);
  const missing = report.missing.map((m) => `Could you add details on ${m.charAt(0).toLowerCase()}${m.slice(1)}?`);
  const lines = [...asks, ...missing];
  if (!lines.length) return "";
  return [
    "Hi Dr. [Name],",
    "",
    "Thank you for the offer. I'm excited about joining the practice. Before I sign, I'd like to talk through a few points:",
    "",
    ...lines.map((l, i) => `${i + 1}. ${l}`),
    "",
    "I'm glad to discuss any of these by phone. Thanks again for your time.",
    "",
    "Best,",
    "[Your name]",
  ].join("\n");
}
