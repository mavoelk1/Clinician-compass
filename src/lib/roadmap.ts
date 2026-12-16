import type { CareerProfile, StageId } from "./profile";

export type When = "now" | "next" | "later" | "done";

export interface Milestone {
  id: string;
  title: string;
  detail: string;
  when: When;
  tool?: { href: string; label: string };
}

const ORDER: StageId[] = ["predental", "student", "associate", "growing", "owner", "exit"];

/** Builds a personal roadmap: milestones for the member's current stage are "now", the following stage "next". */
export function buildRoadmap(p: CareerProfile, currentYear: number): Milestone[] {
  const here = ORDER.indexOf(p.stage);
  const whenFor = (stage: StageId): When => {
    const i = ORDER.indexOf(stage);
    return i < here ? "done" : i === here ? "now" : i === here + 1 ? "next" : "later";
  };
  const yearsOut = p.graduation_year ? currentYear - p.graduation_year : null;
  const age = p.birth_year ? currentYear - p.birth_year : null;
  const m: Milestone[] = [];
  const add = (stage: StageId, x: Omit<Milestone, "when">) => m.push({ ...x, when: whenFor(stage) });

  // Pre-dental
  add("predental", {
    id: "school-list",
    title: "Build a balanced school list",
    detail: `Aim for a mix of likely, target and reach schools${p.state ? `, starting with public schools in ${p.state}` : ""}.`,
    tool: { href: "/tools/school-match", label: "Dental school matcher" },
  });
  add("predental", {
    id: "dat-shadowing",
    title: "Finish prerequisites, the DAT and shadowing",
    detail: "Most applicants take the DAT the spring before applying and log 100+ shadowing hours.",
  });

  // Dental school
  add("student", {
    id: "loan-plan",
    title: "Make a loan repayment plan",
    detail: p.student_debt
      ? `With about $${Math.round(p.student_debt).toLocaleString("en-US")} in loans, compare a standard 10-year payoff with extra payments.`
      : "Estimate your total loans at graduation and compare repayment options.",
    tool: { href: "/tools/debt", label: "Loan repayment simulator" },
  });
  add("student", {
    id: "specialty",
    title: p.specialty ? `Plan for ${p.specialty} residency` : "Decide: general dentistry or a specialty",
    detail: "Specialty programs add 2 to 6 years and more debt, but raise earning potential.",
  });

  // New associate
  add("associate", {
    id: "contract",
    title: "Review your first associate contract",
    detail: "Check the non-compete, pay basis, lab fees and tail coverage before you sign.",
    tool: { href: "/tools/contract", label: "Contract red-flag checker" },
  });
  add("associate", {
    id: "offers",
    title: "Compare offers on total pay, not the daily rate",
    detail: "A higher percentage on collections can pay less than a lower one on production.",
    tool: { href: "/tools/offer", label: "Job offer comparison" },
  });

  // Growing associate
  if (p.wants_ownership !== "no") {
    add("growing", {
      id: "ownership",
      title: "Decide whether to buy, start up or partner",
      detail:
        yearsOut != null && yearsOut >= 3 && yearsOut <= 10
          ? `You're ${yearsOut} years out, which is when many dentists start looking.`
          : "Most dentists who own start looking 3 to 10 years after graduating.",
      tool: { href: "/tools/ownership", label: "Buy vs start-up calculator" },
    });
  } else {
    add("growing", {
      id: "associate-career",
      title: "Plan a long-term associate career",
      detail: "Negotiate for production pay, benefits and a retirement match, and review terms every 2 to 3 years.",
      tool: { href: "/tools/offer", label: "Job offer comparison" },
    });
  }

  // Owner
  if (p.wants_ownership !== "no") {
    add("owner", {
      id: "valuation",
      title: "Know what your practice is worth",
      detail: "Check value yearly so you can see how growth and overhead change it.",
      tool: { href: "/tools/valuation", label: "Practice valuation estimator" },
    });
  }

  // Exit
  const retire = p.target_retirement_age ?? 65;
  add("exit", {
    id: "transition",
    title: `Plan your transition${age != null ? ` (about ${Math.max(0, retire - age)} years away)` : ""}`,
    detail: `Start 5 to 10 years before your target retirement age of ${retire} to time a sale or associate buy-in.`,
    tool: { href: "/tools/transition", label: "Transition planner" },
  });

  // Loans don't end with dental school: keep the payoff plan in focus while a balance remains.
  const loans = m.find((x) => x.id === "loan-plan");
  if (loans && loans.when === "done" && (p.student_debt ?? 0) > 0) loans.when = "now";

  return m;
}
