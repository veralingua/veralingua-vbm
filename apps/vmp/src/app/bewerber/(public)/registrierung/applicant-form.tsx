"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { QUAL_LEVELS } from "@/types/applicant";
import type { QualificationLevel } from "@/types/applicant";

export function ApplicantForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [zip, setZip] = useState("");
  const [city, setCity] = useState("");
  const [languages, setLanguages] = useState("");
  const [qualType, setQualType] = useState<QualificationLevel>("Q1");
  const [qualLang, setQualLang] = useState("");
  const [experience, setExperience] = useState("");
  const [isSpr, setIsSpr] = useState(false);
  const [message, setMessage] = useState("");

  const inputClass =
    "block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/applicants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        street: street.trim(),
        zip: zip.trim(),
        city: city.trim(),
        languages,
        qualification_type: qualType,
        qualification_language: qualLang.trim(),
        experience_years: experience,
        is_springer: isSpr,
        message: message.trim(),
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Fehler bei der Registrierung");
      setLoading(false);
      return;
    }

    router.push("/bewerber/erfolg");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Persönliche Daten */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
          Persönliche Daten
        </legend>

        <div className="space-y-2">
          <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Vollständiger Name *
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              E-Mail *
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="phone" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Telefon
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Straße + Nr."
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            className={`${inputClass} sm:col-span-2`}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="PLZ"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              className={inputClass}
            />
            <input
              type="text"
              placeholder="Ort"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </fieldset>

      {/* Qualifikation */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
          Qualifikation &amp; Sprachen
        </legend>

        <div className="space-y-2">
          <label htmlFor="languages" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Sprachen (kommagetrennt) *
          </label>
          <input
            id="languages"
            type="text"
            required
            value={languages}
            onChange={(e) => setLanguages(e.target.value)}
            placeholder="z.B. Arabisch, Türkisch, Englisch"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="qual-type" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Höchste Qualifikation *
            </label>
            <select
              id="qual-type"
              value={qualType}
              onChange={(e) => setQualType(e.target.value as QualificationLevel)}
              className={inputClass}
            >
              {QUAL_LEVELS.map((ql) => (
                <option key={ql.value} value={ql.value}>{ql.label}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="qual-lang" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Qualifikation für Sprache *
            </label>
            <input
              id="qual-lang"
              type="text"
              required
              value={qualLang}
              onChange={(e) => setQualLang(e.target.value)}
              placeholder="z.B. Russisch"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="experience" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Berufserfahrung (Jahre)
            </label>
            <input
              id="experience"
              type="number"
              min="0"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={isSpr}
                onChange={(e) => setIsSpr(e.target.checked)}
                className="rounded border-zinc-300 dark:border-zinc-600"
              />
              Kurzfristig verfügbar (Springer)
            </label>
          </div>
        </div>
      </fieldset>

      {/* Nachricht */}
      <div className="space-y-2">
        <label htmlFor="message" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Nachricht an uns (optional)
        </label>
        <textarea
          id="message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="z.B. besondere Fachgebiete, bevorzugte Einsatzorte, Verfügbarkeit…"
          className={inputClass}
        />
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="rounded-lg bg-zinc-50 p-4 text-xs text-zinc-500 dark:bg-zinc-900">
        Mit dem Absenden stimmen Sie zu, dass Ihre Daten zur Bearbeitung Ihrer
        Bewerbung gespeichert und verarbeitet werden. Ihre Dokumente werden
        nach der Prüfung sicher archiviert.
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-zinc-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 sm:w-auto"
      >
        {loading ? "Wird gesendet…" : "Bewerbung absenden"}
      </button>
    </form>
  );
}
