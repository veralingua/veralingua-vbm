"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CreditRunStatus } from "@/types/billing";
import {
  CREDIT_RUN_STATUS_LABELS,
  CREDIT_RUN_STATUS_STYLES,
} from "@/types/billing";

interface Props {
  runId: string;
  currentStatus: CreditRunStatus;
  allowedTransitions: CreditRunStatus[];
}

export function CreditRunStatusButtons({
  runId,
  currentStatus,
  allowedTransitions,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleTransition(newStatus: CreditRunStatus) {
    if (
      newStatus === "FREIGEGEBEN" &&
      !confirm("Gutschriften endgültig freigeben?")
    ) {
      return;
    }

    setError(null);
    setLoading(newStatus);

    const res = await fetch(`/api/billing/credit-runs/${runId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Fehler");
      setLoading(null);
      return;
    }

    setLoading(null);
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {allowedTransitions.map((status) => (
          <button
            key={status}
            onClick={() => handleTransition(status)}
            disabled={loading !== null}
            className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium transition-opacity disabled:opacity-50 ${CREDIT_RUN_STATUS_STYLES[status]}`}
          >
            {loading === status
              ? "…"
              : `→ ${CREDIT_RUN_STATUS_LABELS[status]}`}
          </button>
        ))}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <p className="text-xs text-zinc-400">
        Aktueller Status: {CREDIT_RUN_STATUS_LABELS[currentStatus]}
      </p>
    </div>
  );
}
