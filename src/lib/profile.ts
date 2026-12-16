export const STAGE_IDS = ["predental", "student", "associate", "growing", "owner", "exit"] as const;
export type StageId = (typeof STAGE_IDS)[number];

export interface CareerProfile {
  stage: StageId;
  graduation_year: number | null; // dental school graduation, actual or expected
  birth_year: number | null;
  state: string | null;
  specialty: string | null;
  student_debt: number | null;
  income: number | null;
  wants_ownership: "yes" | "no" | "unsure" | null;
  target_retirement_age: number | null;
  goals: string | null;
}

const int = (v: FormDataEntryValue | null) => {
  const n = parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) ? n : null;
};
const money = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? "").replace(/[$,\s]/g, ""));
  return String(v ?? "").trim() !== "" && Number.isFinite(n) && n >= 0 ? n : null;
};
const text = (v: FormDataEntryValue | null, max = 500) => {
  const s = String(v ?? "").trim();
  return s ? s.slice(0, max) : null;
};

/** Parse and validate the profile form. Unknown or out-of-range values become null. */
export function parseProfileForm(f: FormData): CareerProfile {
  const stage = String(f.get("stage"));
  const own = String(f.get("wants_ownership"));
  const year = int(f.get("graduation_year"));
  const birth = int(f.get("birth_year"));
  const retire = int(f.get("target_retirement_age"));
  const state = text(f.get("state"), 2)?.toUpperCase() ?? null;
  return {
    stage: (STAGE_IDS as readonly string[]).includes(stage) ? (stage as StageId) : "predental",
    graduation_year: year && year >= 1960 && year <= 2045 ? year : null,
    birth_year: birth && birth >= 1930 && birth <= 2015 ? birth : null,
    state: state && /^[A-Z]{2}$/.test(state) ? state : null,
    specialty: text(f.get("specialty"), 60),
    student_debt: money(f.get("student_debt")),
    income: money(f.get("income")),
    wants_ownership: own === "yes" || own === "no" || own === "unsure" ? own : null,
    target_retirement_age: retire && retire >= 40 && retire <= 90 ? retire : null,
    goals: text(f.get("goals"), 1000),
  };
}
