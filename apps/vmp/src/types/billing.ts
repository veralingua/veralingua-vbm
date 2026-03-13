export type CreditRunStatus = "ENTWURF" | "IN_PRUEFUNG" | "FREIGEGEBEN" | "VERSENDET";

export type TaxType = "KEINE" | "UST_19" | "UST_7" | "REVERSE_CHARGE";

export interface CreditLineItem {
  order_id: string;
  description: string;
  hours: number;
  rate: number;
  amount: number;
  jveg_para: string | null;
}

export interface CreditRun {
  id: string;
  period_month: number;
  period_year: number;
  status: CreditRunStatus;
  created_at: string;
  approved_by: string | null;
  approved_at: string | null;
}

export interface Credit {
  id: string;
  credit_run_id: string;
  employee_id: string;
  gross_amount: number;
  tax_type: TaxType;
  line_items: CreditLineItem[];
  pdf_url: string | null;
  employee?: { id: string; name: string };
}

export interface ClientInvoice {
  id: string;
  client_id: string;
  period_month: number;
  period_year: number;
  order_ids: string[];
  net_amount: number;
  tax_amount: number;
  gross_amount: number;
  pdf_url: string | null;
  sent_at: string | null;
  paid_at: string | null;
  client?: { id: string; name: string };
}

export const CREDIT_RUN_STATUS_LABELS: Record<CreditRunStatus, string> = {
  ENTWURF: "Entwurf",
  IN_PRUEFUNG: "In Prüfung",
  FREIGEGEBEN: "Freigegeben",
  VERSENDET: "Versendet",
};

export const CREDIT_RUN_STATUS_STYLES: Record<CreditRunStatus, string> = {
  ENTWURF: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  IN_PRUEFUNG: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  FREIGEGEBEN: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  VERSENDET: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
};

export const CREDIT_RUN_TRANSITIONS: Record<CreditRunStatus, CreditRunStatus[]> = {
  ENTWURF: ["IN_PRUEFUNG"],
  IN_PRUEFUNG: ["FREIGEGEBEN", "ENTWURF"],
  FREIGEGEBEN: ["VERSENDET"],
  VERSENDET: [],
};

export const TAX_LABELS: Record<TaxType, string> = {
  KEINE: "Keine USt.",
  UST_19: "19% USt.",
  UST_7: "7% USt.",
  REVERSE_CHARGE: "Reverse Charge",
};

export const MONTH_NAMES = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];
