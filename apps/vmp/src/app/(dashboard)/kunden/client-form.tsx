"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ClientFormData, ClientType, ContactPerson } from "@/types/client";

const CLIENT_TYPES: { value: ClientType; label: string }[] = [
  { value: "BEHOERDE", label: "Behörde" },
  { value: "PRIVAT", label: "Privat" },
  { value: "UNTERNEHMEN", label: "Unternehmen" },
];

const EMPTY_CONTACT: ContactPerson = {
  name: "",
  email: "",
  phone: "",
  role: "",
};

interface ClientFormProps {
  initialData?: ClientFormData;
  clientId?: string;
}

export function ClientForm({ initialData, clientId }: ClientFormProps) {
  const isEdit = Boolean(clientId);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(initialData?.name ?? "");
  const [type, setType] = useState<ClientType>(
    initialData?.type ?? "UNTERNEHMEN",
  );
  const [jvegRelevant, setJvegRelevant] = useState(
    initialData?.jveg_relevant ?? false,
  );
  const [portalEnabled, setPortalEnabled] = useState(
    initialData?.portal_enabled ?? false,
  );
  const [contacts, setContacts] = useState<ContactPerson[]>(
    initialData?.contact_persons?.length
      ? initialData.contact_persons
      : [{ ...EMPTY_CONTACT }],
  );

  function updateContact(
    index: number,
    field: keyof ContactPerson,
    value: string,
  ) {
    setContacts((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)),
    );
  }

  function addContact() {
    setContacts((prev) => [...prev, { ...EMPTY_CONTACT }]);
  }

  function removeContact(index: number) {
    setContacts((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const validContacts = contacts.filter((c) => c.name.trim() !== "");

    const body: ClientFormData = {
      name: name.trim(),
      type,
      jveg_relevant: jvegRelevant,
      portal_enabled: portalEnabled,
      contact_persons: validContacts,
    };

    const url = isEdit ? `/api/clients/${clientId}` : "/api/clients";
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
    router.push(`/kunden/${saved.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {/* Name */}
      <div className="space-y-2">
        <label
          htmlFor="name"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Name *
        </label>
        <input
          id="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          placeholder="z.B. Regierungspräsidium Gießen"
        />
      </div>

      {/* Typ */}
      <div className="space-y-2">
        <label
          htmlFor="type"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Kundentyp *
        </label>
        <select
          id="type"
          value={type}
          onChange={(e) => setType(e.target.value as ClientType)}
          className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
        >
          {CLIENT_TYPES.map((ct) => (
            <option key={ct.value} value={ct.value}>
              {ct.label}
            </option>
          ))}
        </select>
      </div>

      {/* Toggles */}
      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={jvegRelevant}
            onChange={(e) => setJvegRelevant(e.target.checked)}
            className="rounded border-zinc-300 dark:border-zinc-600"
          />
          JVEG-relevant
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={portalEnabled}
            onChange={(e) => setPortalEnabled(e.target.checked)}
            className="rounded border-zinc-300 dark:border-zinc-600"
          />
          Portal aktiviert
        </label>
      </div>

      {/* Ansprechpartner */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Ansprechpartner
          </label>
          <button
            type="button"
            onClick={addContact}
            className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            + Hinzufügen
          </button>
        </div>

        {contacts.map((contact, index) => (
          <div
            key={index}
            className="space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-500">
                Kontakt {index + 1}
              </span>
              {contacts.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeContact(index)}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  Entfernen
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Name"
                value={contact.name}
                onChange={(e) => updateContact(index, "name", e.target.value)}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
              <input
                type="text"
                placeholder="Rolle (z.B. Sachbearbeiter)"
                value={contact.role}
                onChange={(e) => updateContact(index, "role", e.target.value)}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
              <input
                type="email"
                placeholder="E-Mail"
                value={contact.email}
                onChange={(e) => updateContact(index, "email", e.target.value)}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
              <input
                type="tel"
                placeholder="Telefon"
                value={contact.phone}
                onChange={(e) => updateContact(index, "phone", e.target.value)}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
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
              : "Kunde anlegen"}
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
