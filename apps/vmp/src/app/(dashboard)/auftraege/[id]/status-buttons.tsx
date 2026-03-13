"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { OrderStatus } from "@/types/order";
import { STATUS_LABELS, STATUS_STYLES } from "@/types/order";

interface StatusTransitionButtonsProps {
  orderId: string;
  currentStatus: OrderStatus;
  allowedTransitions: OrderStatus[];
}

export function StatusTransitionButtons({
  orderId,
  currentStatus,
  allowedTransitions,
}: StatusTransitionButtonsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleTransition(newStatus: OrderStatus) {
    const isCancel = newStatus === "STORNIERT";
    if (isCancel && !confirm("Auftrag wirklich stornieren?")) return;

    setError(null);
    setLoading(newStatus);

    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Fehler beim Statuswechsel");
      setLoading(null);
      return;
    }

    setLoading(null);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {allowedTransitions
          .filter((s) => s !== "STORNIERT")
          .map((status) => (
            <button
              key={status}
              onClick={() => handleTransition(status)}
              disabled={loading !== null}
              className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium transition-opacity disabled:opacity-50 ${STATUS_STYLES[status]}`}
            >
              {loading === status ? "…" : `→ ${STATUS_LABELS[status]}`}
            </button>
          ))}
        {allowedTransitions.includes("STORNIERT") && (
          <button
            onClick={() => handleTransition("STORNIERT")}
            disabled={loading !== null}
            className="inline-flex items-center rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
          >
            {loading === "STORNIERT" ? "…" : "Stornieren"}
          </button>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <p className="text-xs text-zinc-400">
        Aktueller Status: {STATUS_LABELS[currentStatus]}
      </p>
    </div>
  );
}
