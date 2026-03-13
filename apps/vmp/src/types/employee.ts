export type EmployeeRole = "employee_internal" | "employee_external";

export type EmployeeStatus = "AKTIV" | "GESPERRT" | "INAKTIV" | "BEWERBER";

export type QualificationLevel = "Q1" | "Q2" | "Q3" | "Q4" | "Q5" | "Q6";

export interface Qualification {
  id: string;
  employee_id: string;
  type: QualificationLevel;
  language: string;
  issued_date: string | null;
  expiry_date: string | null;
  document_url: string | null;
  verified: boolean;
  verified_by: string | null;
  verified_at: string | null;
}

export interface Employee {
  id: string;
  user_id: string | null;
  name: string;
  address: EmployeeAddress | null;
  languages: string[];
  bank_account: string | null;
  role: EmployeeRole;
  status: EmployeeStatus;
  ai_score: AiScore | null;
  is_springer: boolean;
  created_at: string;
  qualifications?: Qualification[];
}

export interface EmployeeAddress {
  street: string;
  zip: string;
  city: string;
}

export interface AiScore {
  reliability: number;
  reaction_time: number;
  composite: number;
  last_updated: string;
}

export interface EmployeeFormData {
  name: string;
  role: EmployeeRole;
  status: EmployeeStatus;
  languages: string[];
  is_springer: boolean;
  address: EmployeeAddress | null;
}

export interface QualificationFormData {
  type: QualificationLevel;
  language: string;
  issued_date: string;
  expiry_date: string;
}
