export type QualificationLevel = "Q1" | "Q2" | "Q3" | "Q4" | "Q5" | "Q6";

export interface ApplicantFormData {
  name: string;
  email: string;
  phone: string;
  street: string;
  zip: string;
  city: string;
  languages: string;
  qualification_type: QualificationLevel;
  qualification_language: string;
  experience_years: string;
  is_springer: boolean;
  message: string;
}

export const QUAL_LEVELS: { value: QualificationLevel; label: string }[] = [
  { value: "Q1", label: "Q1 – Allg. Dolmetscher" },
  { value: "Q2", label: "Q2 – Ermächtigter Übersetzer" },
  { value: "Q3", label: "Q3 – Beeidigter Dolmetscher" },
  { value: "Q4", label: "Q4 – Konferenzdolmetscher" },
  { value: "Q5", label: "Q5 – Fachübersetzer" },
  { value: "Q6", label: "Q6 – Simultandolmetscher" },
];
