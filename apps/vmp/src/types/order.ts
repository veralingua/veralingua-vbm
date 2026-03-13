export type OrderType =
  | "DOLMETSCHEN_MUENDLICH"
  | "UEBERSETZEN_SCHRIFTLICH"
  | "SIMULTAN"
  | "TELEFON";

export type OrderStatus =
  | "EINGANG"
  | "PRUEFUNG"
  | "MATCHING"
  | "ANFRAGE"
  | "OPTION_B"
  | "ZUGESAGT"
  | "VERBINDLICH"
  | "UNTERWEGS"
  | "ABGESCHLOSSEN_FELD"
  | "NACHWEIS_OFFEN"
  | "GEPRUEFT"
  | "ABGERECHNET"
  | "BEZAHLT"
  | "STORNIERT";

export type BillingType = "JVEG" | "STUNDENSATZ" | "NORMSEITE" | "PAUSCHALE";

export type QualificationLevel = "Q1" | "Q2" | "Q3" | "Q4" | "Q5" | "Q6";

export interface Order {
  id: string;
  client_id: string;
  type: OrderType;
  source_language: string;
  target_language: string;
  qualification_required: QualificationLevel | null;
  status: OrderStatus;
  assigned_employee_id: string | null;
  scheduled_start: string | null;
  scheduled_end: string | null;
  location_address: string | null;
  location_lat: number | null;
  location_lng: number | null;
  billing_type: BillingType;
  jveg_data: Record<string, unknown> | null;
  ai_match_log: Record<string, unknown> | null;
  internal_note: string | null;
  created_at: string;
  // Joined fields
  client?: { id: string; name: string };
  assigned_employee?: { id: string; name: string } | null;
}

export interface OrderFormData {
  client_id: string;
  type: OrderType;
  source_language: string;
  target_language: string;
  qualification_required: QualificationLevel | null;
  billing_type: BillingType;
  scheduled_start: string;
  scheduled_end: string;
  location_address: string;
  internal_note: string;
}

// Valid status transitions (14-step workflow)
export const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  EINGANG: ["PRUEFUNG", "STORNIERT"],
  PRUEFUNG: ["MATCHING", "STORNIERT"],
  MATCHING: ["ANFRAGE", "STORNIERT"],
  ANFRAGE: ["OPTION_B", "ZUGESAGT", "STORNIERT"],
  OPTION_B: ["ZUGESAGT", "MATCHING", "STORNIERT"],
  ZUGESAGT: ["VERBINDLICH", "MATCHING", "STORNIERT"],
  VERBINDLICH: ["UNTERWEGS", "MATCHING", "STORNIERT"],
  UNTERWEGS: ["ABGESCHLOSSEN_FELD"],
  ABGESCHLOSSEN_FELD: ["NACHWEIS_OFFEN"],
  NACHWEIS_OFFEN: ["GEPRUEFT"],
  GEPRUEFT: ["ABGERECHNET"],
  ABGERECHNET: ["BEZAHLT"],
  BEZAHLT: [],
  STORNIERT: [],
};

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  DOLMETSCHEN_MUENDLICH: "Dolmetschen (mündl.)",
  UEBERSETZEN_SCHRIFTLICH: "Übersetzen (schriftl.)",
  SIMULTAN: "Simultandolmetschen",
  TELEFON: "Telefondolmetschen",
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  EINGANG: "Eingang",
  PRUEFUNG: "In Prüfung",
  MATCHING: "Matching",
  ANFRAGE: "Anfrage",
  OPTION_B: "Option B",
  ZUGESAGT: "Zugesagt",
  VERBINDLICH: "Verbindlich",
  UNTERWEGS: "Unterwegs",
  ABGESCHLOSSEN_FELD: "Abgeschlossen (Feld)",
  NACHWEIS_OFFEN: "Nachweis offen",
  GEPRUEFT: "Geprüft",
  ABGERECHNET: "Abgerechnet",
  BEZAHLT: "Bezahlt",
  STORNIERT: "Storniert",
};

export const STATUS_STYLES: Record<OrderStatus, string> = {
  EINGANG: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  PRUEFUNG: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
  MATCHING: "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400",
  ANFRAGE: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  OPTION_B: "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/30 dark:text-fuchsia-400",
  ZUGESAGT: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400",
  VERBINDLICH: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400",
  UNTERWEGS: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  ABGESCHLOSSEN_FELD: "bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-400",
  NACHWEIS_OFFEN: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  GEPRUEFT: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  ABGERECHNET: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  BEZAHLT: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  STORNIERT: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

export const BILLING_LABELS: Record<BillingType, string> = {
  JVEG: "JVEG",
  STUNDENSATZ: "Stundensatz",
  NORMSEITE: "Normseite",
  PAUSCHALE: "Pauschale",
};
