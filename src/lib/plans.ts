export type PlanId = "student" | "dentist";

export interface Plan {
  id: PlanId;
  name: string;
  audience: string;
  monthly: number;
  annual: number;
  features: string[];
}

export const PLANS: Plan[] = [
  {
    id: "student",
    name: "Student",
    audience: "Pre-dental and dental students, with a school email",
    monthly: 10,
    annual: 100,
    features: [
      "Personal career roadmap",
      "Dental school matcher",
      "Specialty explorer",
      "Student loan repayment simulator",
      "AI career coach (coming soon)",
    ],
  },
  {
    id: "dentist",
    name: "Dentist",
    audience: "Every practicing dentist, first job to retirement",
    monthly: 19,
    annual: 190,
    features: [
      "Everything in Student",
      "AI career coach (coming soon)",
      "\"Should I take this job?\" offer checker",
      "CE tracker with PDF certificates",
      "Contract red-flag checker",
      "Job offer comparison",
      "Buy vs start-up ownership calculator",
      "Practice valuation estimator",
      "Transition and retirement planner",
    ],
  },
];
