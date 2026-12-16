export interface Stage {
  id: string;
  name: string;
  years: string;
  questions: string[];
  tool: { href: string; label: string };
}

export const STAGES: Stage[] = [
  {
    id: "predental",
    name: "Pre-dental",
    years: "College",
    questions: ["Which schools fit my GPA and DAT?", "Which prerequisites am I missing?", "In-state or out-of-state?"],
    tool: { href: "/tools/school-match", label: "Dental school matcher" },
  },
  {
    id: "student",
    name: "Dental student",
    years: "D1 to D4",
    questions: ["Specialty or general?", "How will I repay my loans?", "What should I look for in a first job?"],
    tool: { href: "/tools/debt", label: "Loan repayment simulator" },
  },
  {
    id: "associate",
    name: "New associate",
    years: "Years 0 to 3",
    questions: ["Is this contract fair?", "Private practice or DSO?", "Which offer pays more?"],
    tool: { href: "/tools/offer", label: "Job offer comparison" },
  },
  {
    id: "growing",
    name: "Growing associate",
    years: "Years 3 to 10",
    questions: ["Am I ready to own?", "Buy, start up or partner?", "How much do I need saved?"],
    tool: { href: "/tools/ownership", label: "Buy vs start-up calculator" },
  },
  {
    id: "owner",
    name: "Practice owner",
    years: "Years 5 to 30",
    questions: ["What is my practice worth?", "Is my overhead healthy?", "Should I add an associate?"],
    tool: { href: "/tools/valuation", label: "Practice valuation estimator" },
  },
  {
    id: "exit",
    name: "Transition and exit",
    years: "Years 25 and on",
    questions: ["When should I sell?", "Sell outright or bring in a buyer-associate?", "Will I have enough to retire?"],
    tool: { href: "/tools/transition", label: "Transition planner" },
  },
];
