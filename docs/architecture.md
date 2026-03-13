# VeraLingua – Technische Architektur-Referenz

> Dieses Dokument wird von CLAUDE.md per @-Import referenziert.
> Vollständiges Konzept: @docs/VeraLingua_Master_v4.0.pdf (Abschnitte 1–23)

## Supabase-Datenbankschema (vollständig)

### Kern-Tabellen

```sql
-- Kunden
clients (
  id uuid PK,
  name text,
  type ENUM('BEHOERDE','PRIVAT','UNTERNEHMEN'),
  jveg_relevant boolean,
  contact_persons jsonb,      -- [{name, email, phone, role}]
  portal_enabled boolean,
  communication_config jsonb, -- {show_employee_name, language, active_triggers[]}
  created_at timestamptz
)

-- Rahmenverträge
framework_contracts (
  id uuid PK,
  client_id uuid FK clients,
  start_date date,
  end_date date,
  monthly_hours numeric,
  hourly_rates jsonb,         -- {standard, court, medical, simultan, express}
  auto_renew boolean
)

-- Aufträge (Kern)
orders (
  id uuid PK,
  client_id uuid FK clients,
  type ENUM('DOLMETSCHEN_MUENDLICH','UEBERSETZEN_SCHRIFTLICH','SIMULTAN','TELEFON'),
  source_language text,
  target_language text,
  qualification_required ENUM('Q1','Q2','Q3','Q4','Q5','Q6'),
  status ENUM('EINGANG','PRUEFUNG','MATCHING','ANFRAGE','OPTION_B','ZUGESAGT',
              'VERBINDLICH','UNTERWEGS','ABGESCHLOSSEN_FELD','NACHWEIS_OFFEN',
              'GEPRUEFT','ABGERECHNET','BEZAHLT','STORNIERT'),
  assigned_employee_id uuid FK employees,
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  location_address text,
  location_lat numeric,
  location_lng numeric,
  billing_type ENUM('JVEG','STUNDENSATZ','NORMSEITE','PAUSCHALE'),
  jveg_data jsonb,            -- {paragraph, calculated_amounts}
  ai_match_log jsonb,         -- vollständiges Matching-Protokoll
  internal_note text,
  created_at timestamptz
)

-- Mitarbeiter
employees (
  id uuid PK,
  user_id uuid FK auth.users,
  name text,
  address jsonb,
  languages text[],
  bank_account text ENCRYPTED,
  role ENUM('employee_internal','employee_external'),
  status ENUM('AKTIV','GESPERRT','INAKTIV','BEWERBER'),
  ai_score jsonb,             -- {reliability, reaction_time, composite, last_updated}
  is_springer boolean,
  created_at timestamptz
)

-- Qualifikationen je Mitarbeiter
qualifications (
  id uuid PK,
  employee_id uuid FK employees,
  type ENUM('Q1','Q2','Q3','Q4','Q5','Q6'),
  language text,
  issued_date date,
  expiry_date date,
  document_url text,
  verified boolean,
  verified_by uuid FK employees,
  verified_at timestamptz
)

-- Mitarbeiter-Gruppen
employee_groups (id uuid PK, name text, description text, auto_criteria jsonb)
employee_group_members (employee_id uuid, group_id uuid, valid_from date, valid_until date)

-- Admin-Prioritäts-Flags
employee_policies (
  id uuid PK,
  employee_id uuid FK employees,
  client_id uuid FK clients NULLABLE,   -- null = gilt für alle Kunden
  policy_type ENUM('AUSLASTUNG','LUKRATIV','KUNDENBINDUNG','GESPERRT'),
  context jsonb,
  created_by uuid,
  created_at timestamptz
)

-- Verfügbarkeit
availability_defaults (employee_id uuid, weekday int 0-6, available boolean, start_time time, end_time time)
availability_overrides (employee_id uuid, date date, available boolean, start_time time, end_time time, reason text)

-- Auftragszuweisungen
assignments (
  id uuid PK,
  order_id uuid FK orders,
  employee_id uuid FK employees,
  status ENUM('ANGEFRAGT','OPTION_B','ZUGESAGT','ABGELEHNT','ABGEBROCHEN'),
  assigned_at timestamptz,
  agent_run_id uuid FK agent_runs NULLABLE
)

-- KI-Dispatch-Protokoll
agent_runs (
  id uuid PK,
  order_id uuid FK orders,
  trigger_type ENUM('ABSAGE_APP','ABSAGE_WHATSAPP','KEIN_CHECKIN','MANUELL'),
  dringlichkeit ENUM('KRITISCH','DRINGEND','NORMAL'),
  steps jsonb,                -- Array aller 11 Schritte mit Timestamps
  result ENUM('BESETZT','NICHT_BESETZT','ABGEBROCHEN','MANUELL_UEBERNOMMEN'),
  duration_seconds int,
  created_at timestamptz
)

-- Arbeitsnachweise
timesheets (
  id uuid PK,
  assignment_id uuid FK assignments,
  checkin_at timestamptz,
  checkin_lat numeric,
  checkin_lng numeric,
  checkout_at timestamptz,
  actual_start time,
  actual_end time,
  travel_minutes int,           -- für JVEG §5
  document_url text,
  ai_analysis jsonb,            -- Claude Vision Ergebnis
  status ENUM('AUSSTEHEND','EINGEREICHT','GEPRUEFT','ABGELEHNT'),
  reviewed_by uuid,
  reviewed_at timestamptz
)

-- Monatliche Abrechnungsläufe
monthly_credit_runs (
  id uuid PK,
  period_month int,
  period_year int,
  status ENUM('ENTWURF','IN_PRUEFUNG','FREIGEGEBEN','VERSENDET'),
  created_at timestamptz,
  approved_by uuid,
  approved_at timestamptz
)

-- Mitarbeiter-Gutschriften
credits (
  id uuid PK,
  credit_run_id uuid FK monthly_credit_runs,
  employee_id uuid FK employees,
  gross_amount numeric,
  tax_type ENUM('KEINE','UST_19','UST_7','REVERSE_CHARGE'),
  line_items jsonb,             -- [{order_id, description, hours, rate, amount, jveg_para}]
  pdf_url text
)

-- Kundenrechnungen
client_invoices (
  id uuid PK,
  client_id uuid FK clients,
  period_month int,
  period_year int,
  order_ids uuid[],
  net_amount numeric,
  tax_amount numeric,
  gross_amount numeric,
  pdf_url text,
  sent_at timestamptz,
  paid_at timestamptz
)

-- Kommunikations-Log
communications (
  id uuid PK,
  type ENUM('EMAIL','WHATSAPP','PUSH'),
  recipient_type ENUM('EMPLOYEE','CLIENT','ADMIN'),
  recipient_id uuid,
  trigger text,                 -- z.B. 'AUFTRAG_BESTAETIGT', 'GUTSCHRIFT_VERFUEGBAR'
  sent_at timestamptz,
  status ENUM('GESENDET','FEHLER','AUSSTEHEND'),
  payload jsonb
)
```

## JVEG-Sätze (konfigurierbar in DB, nicht hardcoden)

```
Tabelle: jveg_rates (konfigurierbar durch Admin)
- Q1_hourly: 75.00 EUR  (§9 Abs. 1 JVEG)
- Q2_hourly: 85.00 EUR
- Q3_hourly: 95.00 EUR
- Q6_simultan: 110.00 EUR
- travel_km: 0.42 EUR   (§5 JVEG, amtlicher Km-Satz)
- waiting_factor: 0.50  (§4 JVEG: 50% des Grundhonorars)
- translation_normal: 1.55 EUR/Zeile  (§11 JVEG, 55 Zeichen)
- translation_expert: 1.85 EUR/Zeile
- translation_sworn: 2.05 EUR/Zeile
```

## Supabase RLS – Grundregeln

```sql
-- Kunden sehen nur ihre eigenen Daten
CREATE POLICY "client_own_data" ON orders
  FOR SELECT USING (
    client_id IN (
      SELECT client_id FROM client_users WHERE user_id = auth.uid()
    )
  );

-- Mitarbeiter sehen nur ihre eigenen Assignments
CREATE POLICY "employee_own_assignments" ON assignments
  FOR SELECT USING (employee_id = auth.uid());

-- Admin sieht alles (role = 'admin' oder 'super_admin')
CREATE POLICY "admin_all" ON orders
  FOR ALL USING (
    auth.jwt() ->> 'role' IN ('admin', 'super_admin')
  );
```

## n8n Workflows (Übersicht)

```
workflows/
├── dispatch-agent.json          # KI-Dispatch: 11-Schritte-Prozess
├── email-employee-triggers.json # 8 MA-E-Mail-Trigger
├── email-client-triggers.json   # 9 Kunden-E-Mail-Trigger
├── monthly-billing-cron.json    # Monatsabschluss (1. des Monats)
├── qualification-monitor.json   # Ablaufdatum-Checks (täglich)
├── checkin-monitor.json         # Kein Check-in 30 Min. vor Termin
└── whatsapp-nlp.json            # Eingehende WhatsApp → Intent-Erkennung
```

## API-Endpunkte (Next.js App Router)

```
apps/vmp/app/api/
├── orders/          # CRUD + Status-Transitions
├── employees/       # CRUD + Freischaltung
├── dispatch/        # KI-Agent manuell starten
├── timesheets/      # Nachweis-Upload + OCR-Trigger
├── billing/         # Gutschrift-Entwürfe + Freigabe
├── portal/          # Kunden-Portal Endpunkte
└── webhooks/
    ├── whatsapp/    # WhatsApp-Eingang
    └── n8n/         # n8n → VMP Callbacks
```

## Umgebungsvariablen (.env.local)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # NUR serverseitig, niemals im Client!

# Anthropic
ANTHROPIC_API_KEY=

# Resend
RESEND_API_KEY=

# WhatsApp
WHATSAPP_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_VERIFY_TOKEN=

# n8n
N8N_WEBHOOK_SECRET=
N8N_BASE_URL=                     # https://n8n.veralingua.de
```
