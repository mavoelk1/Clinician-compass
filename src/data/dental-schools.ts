/**
 * Entering-class statistics published by each school. DAT is the Academic Average converted to the
 * 200–600 scale (see src/lib/calc/dat.ts). Add schools by copying a row and citing the school's own page.
 * null means the school does not publish that number.
 */
export interface DentalSchool {
  id: string;
  name: string;
  state: string; // two-letter code
  type: "public" | "private";
  classLabel: string;
  classSize: number;
  applicants: number;
  meanGpa: number;
  meanSciGpa: number | null;
  meanDatAA: number; // new 200–600 scale
  residentSharePct: number | null; // share of the class from the school's own state
  source: string;
  note?: string;
}

export const DENTAL_SCHOOLS: DentalSchool[] = [
  {
    id: "columbia", name: "Columbia University College of Dental Medicine", state: "NY", type: "private",
    classLabel: "Class of 2029", classSize: 92, applicants: 1886, meanGpa: 3.84, meanSciGpa: 3.8, meanDatAA: 520,
    residentSharePct: null, source: "https://www.dental.columbia.edu/education/dds-program/statistics",
    note: "Published as DAT AA 26 on the old scale.",
  },
  {
    id: "uf", name: "University of Florida College of Dentistry", state: "FL", type: "public",
    classLabel: "2026 entering class", classSize: 93, applicants: 2390, meanGpa: 3.91, meanSciGpa: 3.87, meanDatAA: 470,
    residentSharePct: 91, source: "https://admissions.dental.ufl.edu/d-m-d/why-ufcd/entering-class-stats/",
  },
  {
    id: "michigan", name: "University of Michigan School of Dentistry", state: "MI", type: "public",
    classLabel: "2026 entering class", classSize: 109, applicants: 2199, meanGpa: 3.84, meanSciGpa: null, meanDatAA: 450,
    residentSharePct: 52, source: "https://www.dent.umich.edu/education/facts-figures",
    note: "Published as an average DAT score of 450; the page doesn't say which section.",
  },
  {
    id: "uic", name: "University of Illinois Chicago College of Dentistry", state: "IL", type: "public",
    classLabel: "Class of 2029", classSize: 72, applicants: 1880, meanGpa: 3.8, meanSciGpa: 3.74, meanDatAA: 440,
    residentSharePct: 100, source: "https://dentistry.uic.edu/wp-content/uploads/sites/741/2025/09/2025-2029-DMD-ENROLLMENT-DEMOGRAPHICS.pdf",
    note: "Published as DAT AA 21 on the old scale.",
  },
  {
    id: "iowa", name: "University of Iowa College of Dentistry", state: "IA", type: "public",
    classLabel: "2025 entering class", classSize: 80, applicants: 1274, meanGpa: 3.77, meanSciGpa: 3.7, meanDatAA: 440,
    residentSharePct: 75, source: "https://dentistry.uiowa.edu/sites/dentistry.uiowa.edu/files/2025-05/2025_Entering_Class_Profile_accessible.pdf",
    note: "Published as an average DAT of 21 on the old scale.",
  },
  {
    id: "case", name: "Case Western Reserve University School of Dental Medicine", state: "OH", type: "private",
    classLabel: "2025 entering class", classSize: 80, applicants: 1836, meanGpa: 3.72, meanSciGpa: 3.66, meanDatAA: 447,
    residentSharePct: null, source: "https://case.edu/dental/prospective-students/doctor-dental-medicine-dmd/admissions-data",
  },
  {
    id: "marquette", name: "Marquette University School of Dentistry", state: "WI", type: "private",
    classLabel: "Class of 2030", classSize: 100, applicants: 3686, meanGpa: 3.77, meanSciGpa: 3.7, meanDatAA: 436,
    residentSharePct: 50, source: "https://www2.mu.edu/dentistry/admissions/documents/class-profile-2030.pdf",
  },
];
