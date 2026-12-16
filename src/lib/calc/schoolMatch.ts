import type { DentalSchool } from "@/data/dental-schools";

export type Fit = "Likely" | "Target" | "Reach";

export interface Applicant {
  gpa: number;
  sciGpa: number;
  datAA: number; // new scale
  state: string;
}

export interface Match {
  school: DentalSchool;
  fit: Fit;
  score: number;
  gpaGap: number;
  datGap: number;
  residencyWarning: boolean;
}

// Rough spread of enrolled students around the class mean, used to put GPA and DAT on one scale.
const GPA_SPREAD = 0.15;
const DAT_SPREAD = 30;

export function matchSchools(a: Applicant, schools: DentalSchool[]): Match[] {
  return schools
    .map((school) => {
      const schoolGpa = school.meanSciGpa ?? school.meanGpa;
      const gpaGap = (a.gpa - school.meanGpa + (a.sciGpa - schoolGpa)) / 2;
      const datGap = a.datAA - school.meanDatAA;
      let score = gpaGap / GPA_SPREAD + datGap / DAT_SPREAD;

      // Public schools that fill most seats with residents are much harder for out-of-state applicants.
      const outOfState = a.state !== "" && a.state !== school.state;
      const residencyWarning = outOfState && school.type === "public" && (school.residentSharePct ?? 0) >= 75;
      if (residencyWarning) score -= 2;

      const fit: Fit = score >= 1 ? "Likely" : score >= -1 ? "Target" : "Reach";
      return { school, fit, score, gpaGap, datGap, residencyWarning };
    })
    .sort((x, y) => y.score - x.score);
}
