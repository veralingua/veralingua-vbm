"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  OrderFormData,
  OrderType,
  BillingType,
  QualificationLevel,
} from "@/types/order";

const ORDER_TYPES: { value: OrderType; label: string }[] = [
  { value: "DOLMETSCHEN_MUENDLICH", label: "Dolmetschen (mündlich)" },
  { value: "UEBERSETZEN_SCHRIFTLICH", label: "Übersetzen (schriftlich)" },
  { value: "SIMULTAN", label: "Simultandolmetschen" },
  { value: "TELEFON", label: "Telefondolmetschen" },
];

const BILLING_TYPES: { value: BillingType; label: string }[] = [
  { value: "JVEG", label: "JVEG" },
  { value: "STUNDENSATZ", label: "Stundensatz" },
  { value: "NORMSEITE", label: "Normseite" },
  { value: "PAUSCHALE", label: "Pauschale" },
];

const QUAL_LEVELS: { value: QualificationLevel | ""; label: string }[] = [
  { value: "", label: "– Keine Anforderung –" },
  { value: "Q1", label: "Q1 – Allg. Dolmetscher" },
  { value: "Q2", label: "Q2 – Ermächtigter Übersetzer" },
  { value: "Q3", label: "Q3 – Beeidigter Dolmetscher" },
  { value: "Q4", label: "Q4 – Konferenzdolmetscher" },
  { value: "Q5", label: "Q5 – Fachübersetzer" },
  { value: "Q6", label: "Q6 – Simultandolmetscher" },
];

interface OrderFormProps {
  initialData?: OrderFormData;
  orderId?: string;
  clients: { id: string; name: string }[];
}

export function OrderForm({ initialData, orderId, clients }: OrderFormProps) {
  const isEdit = Boolean(orderId);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [clientId, setClientId] = useState(initialData?.client_id ?? "");
  const [type, setType] = useState<OrderType>(
    initialData?.type ?? "DOLMETSCHEN_MUENDLICH",
  );
  const [sourceLang, setSourceLang] = useState(initialData?.source_language ?? "Deutsch");
  const [targetLang, setTargetLang] = useState(initialData?.target_language ?? "");
  const [qualReq, setQualReq] = useState(initialData?.qualification_required ?? "");
  const [billingType, setBillingType] = useState<BillingType>(
    initialData?.billing_type ?? "JVEG",
  );
  const [scheduledStart, setScheduledStart] = useState(initialData?.scheduled_start ?? "");
  const [scheduledEnd, setScheduledEnd] = useState(initialData?.scheduled_end ?? "");
  const [locationAddr, setLocationAddr] = useState(initialData?.location_address ?? "");
  const [internalNote, setInternalNote] = useState(initialData?.internal_note ?? "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const body: OrderFormData = {
      client_id: clientId,
      type,
      source_language: sourceLang.trim(),
      target_language: targetLang.trim(),
      qualification_required: (qualReq as QualificationLevel) || null,
      billing_type: billingType,
      scheduled_start: scheduledStart,
      scheduled_end: scheduledEnd,
      location_address: locationAddr.trim(),
      internal_note: internalNote.trim(),
    };

    const url = isEdit ? `/api/orders/${orderId}` : "/api/orders";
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
    router.push(`/auftraege/${saved.id}`);
    router.refresh();
  }

  const inputClass =
    "block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100";

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {/* Kunde */}
      <div className="space-y-2">
        <label htmlFor="client" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Kunde *
        </label>
        <select
          id="client"
          required
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          className={inputClass}
        >
          <option value="">– Kunde auswählen –</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Art + Abrechnung */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="type" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Auftragsart *
          </label>
          <select
            id="type"
            value={type}
            onChange={(e) => setType(e.target.value as OrderType)}
            className={inputClass}
          >
            {ORDER_TYPES.map((ot) => (
              <option key={ot.value} value={ot.value}>{ot.label}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="billing" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Abrechnungsart
          </label>
          <select
            id="billing"
            value={billingType}
            onChange={(e) => setBillingType(e.target.value as BillingType)}
            className={inputClass}
          >
            {BILLING_TYPES.map((bt) => (
              <option key={bt.value} value={bt.value}>{bt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Sprachen */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="source" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Quellsprache *
          </label>
          <input
            id="source"
            type="text"
            required
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="target" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Zielsprache *
          </label>
          <input
            id="target"
            type="text"
            required
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            placeholder="z.B. Russisch"
            className={inputClass}
          />
        </div>
      </div>

      {/* Qualifikation */}
      <div className="space-y-2">
        <label htmlFor="qual" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Erforderliche Qualifikation
        </label>
        <select
          id="qual"
          value={qualReq}
          onChange={(e) => setQualReq(e.target.value)}
          className={inputClass}
        >
          {QUAL_LEVELS.map((ql) => (
            <option key={ql.value} value={ql.value}>{ql.label}</option>
          ))}
        </select>
      </div>

      {/* Termin */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="start" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Beginn
          </label>
          <input
            id="start"
            type="datetime-local"
            value={scheduledStart}
            onChange={(e) => setScheduledStart(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="end" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Ende
          </label>
          <input
            id="end"
            type="datetime-local"
            value={scheduledEnd}
            onChange={(e) => setScheduledEnd(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {/* Ort */}
      <div className="space-y-2">
        <label htmlFor="location" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Einsatzort
        </label>
        <input
          id="location"
          type="text"
          value={locationAddr}
          onChange={(e) => setLocationAddr(e.target.value)}
          placeholder="z.B. Landgericht Gießen, Ostanlage 15"
          className={inputClass}
        />
      </div>

      {/* Interne Notiz */}
      <div className="space-y-2">
        <label htmlFor="note" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Interne Notiz
        </label>
        <textarea
          id="note"
          rows={3}
          value={internalNote}
          onChange={(e) => setInternalNote(e.target.value)}
          className={inputClass}
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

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
              : "Auftrag anlegen"}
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
