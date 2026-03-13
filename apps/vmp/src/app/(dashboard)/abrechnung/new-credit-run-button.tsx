"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function NewCreditRunButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Default to previous month
  const now = new Date();
  const prevMonth = now.getMonth() === 0 ? 12 : now.getMonth();
  const prevYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();

  const [month, setMonth] = useState(prevMonth);
  const [year, setYear] = useState(prevYear);

  async function handleCreate() {
    setError(null);
    setLoading(true);

    const res = await fetch("/api/billing/credit-runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ period_month: month, period_year: year }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Fehler beim Erstellen");
      setLoading(false);
      return;
    }

    const data = await res.json();
    setLoading(false);
    setOpen(false);
    router.push(`/abrechnung/gutschriften/${data.id}`);
    router.refresh();
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        + Neuer Lauf
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-2 dark:border-zinc-700 dark:bg-zinc-800">
      <select
        value={month}
        onChange={(e) => setMonth(Number(e.target.value))}
        className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-100"
      >
        {Array.from({ length: 12 }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {(i + 1).toString().padStart(2, "0")}
          </option>
        ))}
      </select>
      <input
        type="number"
        value={year}
        onChange={(e) => setYear(Number(e.target.value))}
        className="w-20 rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-100"
      />
      <button
        onClick={handleCreate}
        disabled={loading}
        className="rounded-lg bg-zinc-900 px-3 py-1 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900"
      >
        {loading ? "…" : "Erstellen"}
      </button>
      <button
        onClick={() => setOpen(false)}
        className="text-sm text-zinc-500 hover:text-zinc-700"
      >
        Abbrechen
      </button>
      {error && <span className="text-sm text-red-600">{error}</span>}
    </div>
  );
}
