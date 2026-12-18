export interface CeCredit {
  id: string;
  course_name: string;
  provider: string;
  completed_on: string; // YYYY-MM-DD
  credits: number;
  certificate_path: string | null;
}

export interface CeSettings {
  license_state: string | null;
  required_credits: number | null;
  renewal_date: string | null; // YYYY-MM-DD
  cycle_years: number | null;
}

export type SortKey = "date" | "course" | "provider" | "credits";

export function sortCredits(list: CeCredit[], key: SortKey, desc: boolean): CeCredit[] {
  const dir = desc ? -1 : 1;
  const cmp: Record<SortKey, (a: CeCredit, b: CeCredit) => number> = {
    date: (a, b) => a.completed_on.localeCompare(b.completed_on),
    course: (a, b) => a.course_name.localeCompare(b.course_name, undefined, { sensitivity: "base" }),
    provider: (a, b) => a.provider.localeCompare(b.provider, undefined, { sensitivity: "base" }),
    credits: (a, b) => a.credits - b.credits,
  };
  return [...list].sort((a, b) => cmp[key](a, b) * dir || b.completed_on.localeCompare(a.completed_on));
}

function parse(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function toIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export interface CycleStatus {
  start: string;
  end: string;
  earned: number;
  required: number;
  remaining: number;
  daysLeft: number;
  tone: "good" | "warn" | "bad";
}

/** Credits earned in the current renewal cycle, which runs for cycle_years up to the renewal date. */
export function cycleStatus(credits: CeCredit[], s: CeSettings, today = new Date()): CycleStatus | null {
  if (!s.renewal_date || !s.required_credits || !s.cycle_years) return null;
  const end = parse(s.renewal_date);
  const start = new Date(end.getFullYear() - s.cycle_years, end.getMonth(), end.getDate() + 1);
  const startIso = toIso(start);
  const endIso = s.renewal_date;
  const earned = credits
    .filter((c) => c.completed_on >= startIso && c.completed_on <= endIso)
    .reduce((sum, c) => sum + Number(c.credits), 0);
  const required = Number(s.required_credits);
  const remaining = Math.max(0, required - earned);
  const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const daysLeft = Math.round((end.getTime() - midnight.getTime()) / 86_400_000);
  const tone = remaining === 0 ? "good" : daysLeft < 0 || daysLeft <= 90 ? "bad" : daysLeft <= 180 ? "warn" : "good";
  return { start: startIso, end: endIso, earned, required, remaining, daysLeft, tone };
}

export function creditsByYear(credits: CeCredit[]): [year: string, total: number][] {
  const map = new Map<string, number>();
  for (const c of credits) map.set(c.completed_on.slice(0, 4), (map.get(c.completed_on.slice(0, 4)) ?? 0) + Number(c.credits));
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}
