"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { OrderType } from "@/types/order";

const ORDER_TYPES: { value: OrderType; label: string }[] = [
  { value: "DOLMETSCHEN_MUENDLICH", label: "Dolmetschen (mündlich)" },
  { value: "UEBERSETZEN_SCHRIFTLICH", label: "Übersetzen (schriftlich)" },
  { value: "SIMULTAN", label: "Simultandolmetschen" },
  { value: "TELEFON", label: "Telefondolmetschen" },
];

export function PortalOrderForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [type, setType] = useState<OrderType>("DOLMETSCHEN_MUENDLICH");
  const [sourceLang, setSourceLang] = useState("Deutsch");
  const [targetLang, setTargetLang] = useState("");
  const [scheduledStart, setScheduledStart] = useState("");
  const [scheduledEnd, setScheduledEnd] = useState("");
  const [locationAddr, setLocationAddr] = useState("");

  const inputClass =
    "block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/portal/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        source_language: sourceLang.trim(),
        target_language: targetLang.trim(),
        scheduled_start: scheduledStart || null,
        scheduled_end: scheduledEnd || null,
        location_address: locationAddr.trim() || null,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Fehler beim Anlegen");
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="max-w-lg space-y-4 rounded-lg border border-green-200 bg-green-50 p-6 dark:border-green-800 dark:bg-green-950/30">
        <h2 className="text-lg font-semibold text-green-800 dark:text-green-400">
          Auftrag erfolgreich angelegt
        </h2>
        <p className="text-sm text-green-700 dark:text-green-300">
          Ihr Auftrag wurde entgegengenommen. Wir bearbeiten ihn schnellstmöglich
          und halten Sie über den Status auf dem Laufenden.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setSuccess(false);
              setTargetLang("");
              setScheduledStart("");
              setScheduledEnd("");
              setLocationAddr("");
            }}
            className="rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
          >
            Weiteren Auftrag anlegen
          </button>
          <button
            onClick={() => router.push("/portal/auftraege")}
            className="rounded-lg border border-green-300 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-100 dark:border-green-700 dark:text-green-300 dark:hover:bg-green-950"
          >
            Zur Übersicht
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-6">
      <div className="space-y-2">
        <label htmlFor="type" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Art des Auftrags *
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
            placeholder="z.B. Arabisch"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="start" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Gewünschter Beginn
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
            Gewünschtes Ende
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

      <div className="space-y-2">
        <label htmlFor="location" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Einsatzort
        </label>
        <input
          id="location"
          type="text"
          value={locationAddr}
          onChange={(e) => setLocationAddr(e.target.value)}
          placeholder="Adresse des Einsatzortes"
          className={inputClass}
        />
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {loading ? "Wird angelegt…" : "Auftrag absenden"}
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
