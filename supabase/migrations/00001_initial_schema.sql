-- VeraLingua VBM – Initial Database Schema
-- Based on architecture.md specification

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE client_type AS ENUM ('BEHOERDE', 'PRIVAT', 'UNTERNEHMEN');

CREATE TYPE order_type AS ENUM (
  'DOLMETSCHEN_MUENDLICH',
  'UEBERSETZEN_SCHRIFTLICH',
  'SIMULTAN',
  'TELEFON'
);

CREATE TYPE qualification_level AS ENUM ('Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6');

CREATE TYPE order_status AS ENUM (
  'EINGANG',
  'PRUEFUNG',
  'MATCHING',
  'ANFRAGE',
  'OPTION_B',
  'ZUGESAGT',
  'VERBINDLICH',
  'UNTERWEGS',
  'ABGESCHLOSSEN_FELD',
  'NACHWEIS_OFFEN',
  'GEPRUEFT',
  'ABGERECHNET',
  'BEZAHLT',
  'STORNIERT'
);

CREATE TYPE billing_type AS ENUM ('JVEG', 'STUNDENSATZ', 'NORMSEITE', 'PAUSCHALE');

CREATE TYPE employee_role AS ENUM ('employee_internal', 'employee_external');

CREATE TYPE employee_status AS ENUM ('AKTIV', 'GESPERRT', 'INAKTIV', 'BEWERBER');

CREATE TYPE assignment_status AS ENUM (
  'ANGEFRAGT',
  'OPTION_B',
  'ZUGESAGT',
  'ABGELEHNT',
  'ABGEBROCHEN'
);

CREATE TYPE agent_trigger_type AS ENUM (
  'ABSAGE_APP',
  'ABSAGE_WHATSAPP',
  'KEIN_CHECKIN',
  'MANUELL'
);

CREATE TYPE urgency_level AS ENUM ('KRITISCH', 'DRINGEND', 'NORMAL');

CREATE TYPE agent_result AS ENUM (
  'BESETZT',
  'NICHT_BESETZT',
  'ABGEBROCHEN',
  'MANUELL_UEBERNOMMEN'
);

CREATE TYPE timesheet_status AS ENUM ('AUSSTEHEND', 'EINGEREICHT', 'GEPRUEFT', 'ABGELEHNT');

CREATE TYPE credit_run_status AS ENUM ('ENTWURF', 'IN_PRUEFUNG', 'FREIGEGEBEN', 'VERSENDET');

CREATE TYPE tax_type AS ENUM ('KEINE', 'UST_19', 'UST_7', 'REVERSE_CHARGE');

CREATE TYPE communication_type AS ENUM ('EMAIL', 'WHATSAPP', 'PUSH');

CREATE TYPE recipient_type AS ENUM ('EMPLOYEE', 'CLIENT', 'ADMIN');

CREATE TYPE communication_status AS ENUM ('GESENDET', 'FEHLER', 'AUSSTEHEND');

CREATE TYPE policy_type AS ENUM ('AUSLASTUNG', 'LUKRATIV', 'KUNDENBINDUNG', 'GESPERRT');

CREATE TYPE app_role AS ENUM (
  'super_admin',
  'admin',
  'backoffice',
  'employee_internal',
  'employee_external',
  'client_user',
  'translate_user'
);

-- ============================================================
-- TABLES
-- ============================================================

-- User profiles with RBAC role
CREATE TABLE user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'client_user',
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Kunden
CREATE TABLE clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type client_type NOT NULL DEFAULT 'UNTERNEHMEN',
  jveg_relevant boolean NOT NULL DEFAULT false,
  contact_persons jsonb DEFAULT '[]'::jsonb,
  portal_enabled boolean NOT NULL DEFAULT false,
  communication_config jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Client-User mapping (for portal access)
CREATE TABLE client_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, client_id)
);

-- Rahmenverträge
CREATE TABLE framework_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  start_date date NOT NULL,
  end_date date,
  monthly_hours numeric,
  hourly_rates jsonb DEFAULT '{}'::jsonb,
  auto_renew boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Mitarbeiter
CREATE TABLE employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  address jsonb,
  languages text[] NOT NULL DEFAULT '{}',
  bank_account text,
  role employee_role NOT NULL DEFAULT 'employee_external',
  status employee_status NOT NULL DEFAULT 'BEWERBER',
  ai_score jsonb,
  is_springer boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Aufträge
CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  type order_type NOT NULL,
  source_language text NOT NULL,
  target_language text NOT NULL,
  qualification_required qualification_level,
  status order_status NOT NULL DEFAULT 'EINGANG',
  assigned_employee_id uuid REFERENCES employees(id) ON DELETE SET NULL,
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  location_address text,
  location_lat numeric,
  location_lng numeric,
  billing_type billing_type NOT NULL DEFAULT 'JVEG',
  jveg_data jsonb,
  ai_match_log jsonb,
  internal_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Qualifikationen
CREATE TABLE qualifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  type qualification_level NOT NULL,
  language text NOT NULL,
  issued_date date,
  expiry_date date,
  document_url text,
  verified boolean NOT NULL DEFAULT false,
  verified_by uuid REFERENCES employees(id),
  verified_at timestamptz
);

-- Mitarbeiter-Gruppen
CREATE TABLE employee_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  auto_criteria jsonb
);

CREATE TABLE employee_group_members (
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  group_id uuid NOT NULL REFERENCES employee_groups(id) ON DELETE CASCADE,
  valid_from date,
  valid_until date,
  PRIMARY KEY (employee_id, group_id)
);

-- Admin-Prioritäts-Flags
CREATE TABLE employee_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  policy_type policy_type NOT NULL,
  context jsonb,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Verfügbarkeit (Wochenplan)
CREATE TABLE availability_defaults (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  weekday int NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  available boolean NOT NULL DEFAULT true,
  start_time time,
  end_time time,
  UNIQUE (employee_id, weekday)
);

-- Verfügbarkeit (Ausnahmen)
CREATE TABLE availability_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  date date NOT NULL,
  available boolean NOT NULL DEFAULT false,
  start_time time,
  end_time time,
  reason text,
  UNIQUE (employee_id, date)
);

-- KI-Dispatch-Protokoll
CREATE TABLE agent_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  trigger_type agent_trigger_type NOT NULL,
  dringlichkeit urgency_level NOT NULL DEFAULT 'NORMAL',
  steps jsonb DEFAULT '[]'::jsonb,
  result agent_result,
  duration_seconds int,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Auftragszuweisungen
CREATE TABLE assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  status assignment_status NOT NULL DEFAULT 'ANGEFRAGT',
  assigned_at timestamptz NOT NULL DEFAULT now(),
  agent_run_id uuid REFERENCES agent_runs(id)
);

-- Arbeitsnachweise
CREATE TABLE timesheets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  checkin_at timestamptz,
  checkin_lat numeric,
  checkin_lng numeric,
  checkout_at timestamptz,
  actual_start time,
  actual_end time,
  travel_minutes int,
  document_url text,
  ai_analysis jsonb,
  status timesheet_status NOT NULL DEFAULT 'AUSSTEHEND',
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz
);

-- Monatliche Abrechnungsläufe
CREATE TABLE monthly_credit_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_month int NOT NULL CHECK (period_month BETWEEN 1 AND 12),
  period_year int NOT NULL,
  status credit_run_status NOT NULL DEFAULT 'ENTWURF',
  created_at timestamptz NOT NULL DEFAULT now(),
  approved_by uuid REFERENCES auth.users(id),
  approved_at timestamptz,
  UNIQUE (period_month, period_year)
);

-- Mitarbeiter-Gutschriften
CREATE TABLE credits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  credit_run_id uuid NOT NULL REFERENCES monthly_credit_runs(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
  gross_amount numeric NOT NULL DEFAULT 0,
  tax_type tax_type NOT NULL DEFAULT 'KEINE',
  line_items jsonb DEFAULT '[]'::jsonb,
  pdf_url text
);

-- Kundenrechnungen
CREATE TABLE client_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  period_month int NOT NULL,
  period_year int NOT NULL,
  order_ids uuid[] DEFAULT '{}',
  net_amount numeric NOT NULL DEFAULT 0,
  tax_amount numeric NOT NULL DEFAULT 0,
  gross_amount numeric NOT NULL DEFAULT 0,
  pdf_url text,
  sent_at timestamptz,
  paid_at timestamptz
);

-- Kommunikations-Log
CREATE TABLE communications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type communication_type NOT NULL,
  recipient_type recipient_type NOT NULL,
  recipient_id uuid,
  trigger text,
  sent_at timestamptz,
  status communication_status NOT NULL DEFAULT 'AUSSTEHEND',
  payload jsonb
);

-- JVEG-Sätze (konfigurierbar)
CREATE TABLE jveg_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value numeric NOT NULL,
  unit text NOT NULL,
  description text,
  valid_from date NOT NULL DEFAULT CURRENT_DATE,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_orders_client ON orders(client_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_scheduled ON orders(scheduled_start);
CREATE INDEX idx_orders_assigned ON orders(assigned_employee_id);
CREATE INDEX idx_assignments_order ON assignments(order_id);
CREATE INDEX idx_assignments_employee ON assignments(employee_id);
CREATE INDEX idx_qualifications_employee ON qualifications(employee_id);
CREATE INDEX idx_qualifications_expiry ON qualifications(expiry_date);
CREATE INDEX idx_employee_policies_employee ON employee_policies(employee_id);
CREATE INDEX idx_timesheets_assignment ON timesheets(assignment_id);
CREATE INDEX idx_credits_run ON credits(credit_run_id);
CREATE INDEX idx_credits_employee ON credits(employee_id);
CREATE INDEX idx_client_invoices_client ON client_invoices(client_id);
CREATE INDEX idx_communications_recipient ON communications(recipient_id);
CREATE INDEX idx_client_users_user ON client_users(user_id);
CREATE INDEX idx_client_users_client ON client_users(client_id);

-- ============================================================
-- TRIGGERS: updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
