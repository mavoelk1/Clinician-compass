import type { CareerProfile } from "../profile";
import { STAGES } from "../stages";

/** Short, per-member context placed after the cached guides so the cache prefix stays stable. */
export function memberContext(p: CareerProfile | null, plan: string): string {
  if (!p) return `Member plan: ${plan}. The member hasn't filled in a career profile yet; suggest they do so at /profile.`;
  const stage = STAGES.find((s) => s.id === p.stage)?.name ?? p.stage;
  const lines = [
    `Member plan: ${plan}`,
    `Career stage: ${stage}`,
    p.graduation_year && `Dental school graduation year: ${p.graduation_year}`,
    p.birth_year && `Birth year: ${p.birth_year}`,
    p.state && `State: ${p.state}`,
    p.specialty && `Specialty: ${p.specialty}`,
    p.student_debt != null && `Student loans: $${Math.round(p.student_debt).toLocaleString("en-US")}`,
    p.income != null && `Yearly income: $${Math.round(p.income).toLocaleString("en-US")}`,
    p.wants_ownership && `Wants to own a practice: ${p.wants_ownership}`,
    p.target_retirement_age && `Target retirement age: ${p.target_retirement_age}`,
    p.goals && `Goals in their words: ${p.goals}`,
  ].filter(Boolean);
  return `Member profile (provided by the member):\n${lines.join("\n")}`;
}
