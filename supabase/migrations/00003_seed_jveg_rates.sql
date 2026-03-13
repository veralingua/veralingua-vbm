-- JVEG-Sätze Seed Data (konfigurierbar durch Admin)

INSERT INTO jveg_rates (key, value, unit, description) VALUES
  ('Q1_hourly',           75.00,  'EUR/h',     '§9 Abs. 1 JVEG – Qualifikation Q1'),
  ('Q2_hourly',           85.00,  'EUR/h',     '§9 Abs. 1 JVEG – Qualifikation Q2'),
  ('Q3_hourly',           95.00,  'EUR/h',     '§9 Abs. 1 JVEG – Qualifikation Q3'),
  ('Q6_simultan',        110.00,  'EUR/h',     '§9 JVEG – Simultandolmetschen Q6'),
  ('travel_km',            0.42,  'EUR/km',    '§5 JVEG – amtlicher Km-Satz'),
  ('waiting_factor',       0.50,  'Faktor',    '§4 JVEG – 50% des Grundhonorars'),
  ('translation_normal',   1.55,  'EUR/Zeile', '§11 JVEG – Normalübersetzung (55 Zeichen)'),
  ('translation_expert',   1.85,  'EUR/Zeile', '§11 JVEG – Fachübersetzung'),
  ('translation_sworn',    2.05,  'EUR/Zeile', '§11 JVEG – Beglaubigte Übersetzung');
