import type { PlanId } from "./plans";

/** Tools anyone can use without signing in, as a free sample. */
export const FREE_TOOLS = ["/tools/debt"];

/** Tools each plan unlocks. The Dentist plan includes everything. */
const STUDENT_TOOLS = ["/tools/school-match", "/tools/debt"];

export function canUseTool(path: string, plan: PlanId | null): boolean {
  if (FREE_TOOLS.some((t) => path.startsWith(t))) return true;
  if (plan === "dentist") return true;
  if (plan === "student") return STUDENT_TOOLS.some((t) => path.startsWith(t));
  return false;
}
