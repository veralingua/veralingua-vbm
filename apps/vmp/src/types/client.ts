export type ClientType = "BEHOERDE" | "PRIVAT" | "UNTERNEHMEN";

export interface ContactPerson {
  name: string;
  email: string;
  phone: string;
  role: string;
}

export interface CommunicationConfig {
  show_employee_name: boolean;
  language: string;
  active_triggers: string[];
}

export interface Client {
  id: string;
  name: string;
  type: ClientType;
  jveg_relevant: boolean;
  contact_persons: ContactPerson[];
  portal_enabled: boolean;
  communication_config: CommunicationConfig;
  created_at: string;
}

export interface ClientFormData {
  name: string;
  type: ClientType;
  jveg_relevant: boolean;
  contact_persons: ContactPerson[];
  portal_enabled: boolean;
}
