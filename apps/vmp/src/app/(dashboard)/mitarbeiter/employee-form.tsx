"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  EmployeeFormData,
  EmployeeRole,
  EmployeeStatus,
  QualificationFormData,
  QualificationLevel,
} from "@/types/employee";

const ROLES: { value: EmployeeRole; label: string }[] = [
  { value: "employee_internal", label: "Intern" },
  { value: "employee_external", label: "Extern" },
];

const STATUSES: { value: EmployeeStatus; label: string }[] = [
  { value: "AKTIV", label: "Aktiv" },
  { value: "GESPERRT", label: "Gesperrt" },
  { value: "INAKTIV", label: "Inaktiv" },
  { value: "BEWERBER", label: "Bewerber" },
];

const QUAL_LEVELS: { value: QualificationLevel; label: string }[] = [
  { value: "Q1", label: "Q1 – Allg. Dolmetscher" },
  { value: "Q2", label: "Q2 – Ermächtigter Übersetzer" },
  { value: "Q3", label: "Q3 – Beeidigter Dolmetscher" },
  { value: "Q4", label: "Q4 – Konferenzdolmetscher" },
  { value: "Q5", label: "Q5 – Fachübersetzer" },
  { value: "Q6", label: "Q6 – Simultandolmetscher" },
];

const EMPTY_QUAL: QualificationFormData = {
  type: "Q1",
  language: "",
  issued_date: "",
  expiry_date: "",
};

interface EmployeeFormProps {
  initialData?: EmployeeFormData;
  initialQualifications?: QualificationFormData[];
  employeeId?: string;
}

export function EmployeeForm({
  initialData,
  initialQualifications,
  employeeId,
}: EmployeeFormProps) {
  const isEdit = Boolean(employeeId);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(initialData?.name ?? "");
  const [role, setRole] = useState<EmployeeRole>(
    initialData?.role ?? "employee_external",
  );
  const [status, setStatus] = useState<EmployeeStatus>(
    initialData?.status ?? "BEWERBER",
  );
  const [languagesInput, setLanguagesInput] = useState(
    initialData?.languages?.join(", ") ?? "",
  );
  const [isSpr, setIsSpr] = useState(initialData?.is_springer ?? false);

  const [street, setStreet] = useState(initialData?.address?.street ?? "");
  const [zip, setZip] = useState(initialData?.address?.zip ?? "");
  const [city, setCity] = useState(initialData?.address?.city ?? "");

  const [qualifications, setQualifications] = useState<QualificationFormData[]>(
    initialQualifications?.length
      ? initialQualifications
      : [{ ...EMPTY_QUAL }],
  );

  function updateQual(
    index: number,
    field: keyof QualificationFormData,
    value: string,
  ) {
    setQualifications((prev) =>
      prev.map((q, i) => (i === index ? { ...q, [field]: value } : q)),
    );
  }

  function addQual() {
    setQualifications((prev) => [...prev, { ...EMPTY_QUAL }]);
  }

  function removeQual(index: number) {
    setQualifications((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const languages = languagesInput
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean);

    const address =
      street.trim() || zip.trim() || city.trim()
        ? { street: street.trim(), zip: zip.trim(), city: city.trim() }
        : null;

    const validQuals = qualifications.filter((q) => q.language.trim() !== "");

    const body = {
      name: name.trim(),
      role,
      status,
      languages,
      is_springer: isSpr,
      address,
      qualifications: validQuals,
    };

    const url = isEdit ? `/api/employees/${employeeId}` : "/api/employees";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Fehler beim Speichern");
      setLoading(false);
      return;
    }

    const saved = await res.json();
    router.push(`/mitarbeiter/${saved.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {/* Name */}
      <div className="space-y-2">
        <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Name *
        </label>
        <input
          id="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </div>

      {/* Rolle + Status */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="role" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Typ
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as EmployeeRole)}
            className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="status" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as EmployeeStatus)}
            className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Sprachen */}
      <div className="space-y-2">
        <label htmlFor="languages" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Sprachen (kommagetrennt)
        </label>
        <input
          id="languages"
          type="text"
          value={languagesInput}
          onChange={(e) => setLanguagesInput(e.target.value)}
          placeholder="z.B. Russisch, Arabisch, Türkisch"
          className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </div>

      {/* Springer */}
      <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          checked={isSpr}
          onChange={(e) => setIsSpr(e.target.checked)}
          className="rounded border-zinc-300 dark:border-zinc-600"
        />
        Springer (kurzfristig einsetzbar)
      </label>

      {/* Adresse */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Adresse
        </label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Straße + Nr."
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 sm:col-span-2"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="PLZ"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
            <input
              type="text"
              placeholder="Ort"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
        </div>
      </div>

      {/* Qualifikationen */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Qualifikationen
          </label>
          <button
            type="button"
            onClick={addQual}
            className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            + Hinzufügen
          </button>
        </div>

        {qualifications.map((qual, index) => (
          <div
            key={index}
            className="space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-500">
                Qualifikation {index + 1}
              </span>
              {qualifications.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQual(index)}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  Entfernen
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={qual.type}
                onChange={(e) => updateQual(index, "type", e.target.value)}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              >
                {QUAL_LEVELS.map((ql) => (
                  <option key={ql.value} value={ql.value}>{ql.label}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Sprache (z.B. Russisch)"
                value={qual.language}
                onChange={(e) => updateQual(index, "language", e.target.value)}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
              <div className="space-y-1">
                <label className="text-xs text-zinc-500">Ausgestellt am</label>
                <input
                  type="date"
                  value={qual.issued_date}
                  onChange={(e) => updateQual(index, "issued_date", e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-500">Gültig bis</label>
                <input
                  type="date"
                  value={qual.expiry_date}
                  onChange={(e) => updateQual(index, "expiry_date", e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {loading
            ? "Wird gespeichert…"
            : isEdit
              ? "Speichern"
              : "Mitarbeiter anlegen"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Abbrechen
        </button>
      </div>
    </form>
  );
}
