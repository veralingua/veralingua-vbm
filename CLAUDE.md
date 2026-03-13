# VeraLingua VBM – Projekt-Kontext für Claude Code

> Vollständiges Konzept: @docs/VeraLingua_Master_v4.0.pdf  
> Architektur-Detail: @docs/architecture.md

## Was ist dieses Projekt?

VeraLingua ist eine KI-gestützte Dolmetscher- & Übersetzungsagentur-Plattform.
Inhaberin: Elena Salm-Shportko, staatl. gepr. Übersetzerin, LG Gießen (Russisch).
Entwickler: Frank (technische Umsetzung).
Zielmarkt: Institutionelle Kunden Mittelhessen – Regierungspräsidium Gießen, Gerichte, HEAE, Kliniken.

Kern-USP: Autonome KI-Disposition bei Mitarbeiter-Ausfall (Human-on-the-Loop).
Ziel: Absage 07:00 → vollständig neu besetzt 09:00 – ohne manuellen Eingriff.

## Tech Stack

- **VMP + Portal**: Next.js 15, TypeScript, Tailwind CSS, Vercel
- **Datenbank**: Supabase (PostgreSQL, EU-Region Frankfurt, RLS aktiviert)
- **Automation**: n8n (self-hosted, Hetzner DE)
- **KI**: Claude API (claude-sonnet-4-6, EU AVV)
- **Mobile**: Flutter 3.x (iOS + Android + Web)
- **E-Mail**: Resend (EU)
- **WhatsApp**: WhatsApp Business API (Meta, AVV)
- **Push**: Firebase FCM

## 4 Applikationen

| App | Verzeichnis | Nutzer | Status |
|-----|-------------|--------|--------|
| Management Platform (VMP) | `apps/vmp/` | Admin, Backoffice | Phase 1 |
| Kunden-Portal | `apps/vmp/` (integriert, `portal.veralingua.de`) | Kunden | Phase 1 |
| Field App (Flutter) | `apps/field-app/` | Alle Mitarbeiter | Phase 2 |
| Translate App | `apps/translate/` | Elena + Übersetzer | Phase 3 |
| Mitarbeiter-Registrierung | `apps/vmp/` (Sub-Route `bewerber.veralingua.de`) | Bewerber | Phase 1 |

## Verzeichnisstruktur

```
veralingua-vbm/
├── CLAUDE.md
├── docs/
│   ├── VeraLingua_Master_v4.0.pdf   # Vollständiges Konzept (Quelle der Wahrheit)
│   └── architecture.md              # Technische Architektur-Details
├── apps/
│   ├── vmp/                         # Next.js – VMP + Portal + Registrierung
│   └── field-app/                   # Flutter – Mitarbeiter-App
├── supabase/
│   └── migrations/                  # DB-Schema (alle Tabellen aus Abschnitt 18.2)
├── n8n/
│   └── workflows/                   # n8n Workflow-Definitionen (JSON)
└── .claude/
    └── rules/                       # Modul-spezifische Regeln (on-demand)
```

## Code-Konventionen

- TypeScript strict mode, kein `any`
- Funktionale React-Komponenten, keine Klassen
- Benannte Exports (kein `export default` außer Next.js pages)
- Tailwind für Styling, kein custom CSS
- Supabase-Abfragen immer mit RLS (kein `service_role` key im Client)
- Alle Datumsangaben: ISO 8601, Zeitzone Europe/Berlin
- Sprache im Code: Englisch (Variablen, Kommentare). Sprache in der UI: Deutsch.
- Dateinamen: kebab-case

## Commands

```bash
# VMP (apps/vmp/)
npm run dev          # Dev-Server Port 3000
npm run build        # Production Build
npm run lint         # ESLint
npm run test         # Vitest

# Supabase
supabase db push     # Migrations anwenden
supabase gen types   # TypeScript-Typen generieren

# Field App (apps/field-app/)
flutter run          # iOS/Android Dev
flutter build apk    # Android Build
flutter build ipa    # iOS Build
```

## Wichtige Regeln

- **NIEMALS** Supabase `service_role` key im Browser/Client-Code
- **NIEMALS** API-Keys in Code committen – nur `.env.local`
- **IMMER** RLS-Policies für neue Tabellen anlegen
- JVEG-Sätze sind **konfigurierbar** in `supabase/config/jveg_rates` – nicht hardcoden
- Alle E-Mails laufen über n8n-Workflows, nicht direkt aus Next.js
- KI-Dispatch-Agent läuft in n8n (nicht serverless) wegen Timeout-Anforderungen

## Kern-Datenmodell (Kurzreferenz)

Vollständiges Schema: @docs/architecture.md

Wichtigste Tabellen:
- `orders` – 14-stufiger Status-Workflow (EINGANG → STORNIERT)
- `employees` + `qualifications` – MA mit Ablaufdaten
- `assignments` + `agent_runs` – KI-Dispatch-Protokoll
- `timesheets` – Arbeitsnachweise (Claude Vision OCR)
- `credits` + `client_invoices` – Monatliches Abrechnungssystem

## RBAC – 7 Rollen

`super_admin` › `admin` › `backoffice` › `employee_internal` › `employee_external` › `client_user` › `translate_user`

## Phase 1 Scope (Monate 1–4) – aktuell aktiv

Nur diese Features bauen, nichts anderes:
- VMP: CRUD Kunden / Mitarbeiter / Aufträge
- VMP: Admin-Kalender + Ressourcenplanung-Grid
- VMP: 48h-Regel + Absage-Optionen A/B/C
- VMP: Admin-Prioritäts-Flags + Sperren
- VMP: Monatlicher Abrechnungszyklus + JVEG §9/§4/§5
- VMP: E-Mail-Automation (n8n, alle Trigger)
- Kunden-Portal: Basis (Status, Rechnungen, Auftragsanlage)
- bewerber.veralingua.de: Registrierung + KI-Dokument-Check
- RBAC + Auth (alle 7 Rollen)

**Phase 2 (Dispatch-Agent, WhatsApp, Flutter) erst nach Pilot-Go-Live.**
