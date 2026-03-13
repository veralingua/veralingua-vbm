import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { CreditRun, Credit } from "@/types/billing";
import {
  CREDIT_RUN_STATUS_LABELS,
  CREDIT_RUN_STATUS_STYLES,
  CREDIT_RUN_TRANSITIONS,
  TAX_LABELS,
  MONTH_NAMES,
} from "@/types/billing";
import { CreditRunStatusButtons } from "./status-buttons";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function GutschriftDetailPage({ params }: PageProps) {
  await requireAuth("backoffice");
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const [runRes, creditsRes] = await Promise.all([
    supabase
      .from("monthly_credit_runs")
      .select("*")
      .eq("id", id)
      .single(),
    supabase
      .from("credits")
      .select("*, employee:employees(id, name)")
      .eq("credit_run_id", id)
      .order("gross_amount", { ascending: false }),
  ]);

  if (!runRes.data) notFound();

  const run = runRes.data as unknown as CreditRun;
  const credits = (creditsRes.data ?? []) as unknown as Credit[];
  const totalGross = credits.reduce((sum, c) => sum + Number(c.gross_amount), 0);
  const nextStatuses = CREDIT_RUN_TRANSITIONS[run.status] ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/abrechnung"
              className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            >
              Abrechnung
            </Link>
            <span className="text-sm text-zinc-400">/</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Gutschriften {MONTH_NAMES[run.period_month - 1]} {run.period_year}
            </h1>
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${CREDIT_RUN_STATUS_STYLES[run.status]}`}
            >
              {CREDIT_RUN_STATUS_LABELS[run.status]}
            </span>
          </div>
        </div>
      </div>

      {/* Status-Workflow */}
      {nextStatuses.length > 0 && (
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <CreditRunStatusButtons
            runId={run.id}
            currentStatus={run.status}
            allowedTransitions={nextStatuses}
          />
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500">Gutschriften</p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {credits.length}
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500">Gesamtbetrag (brutto)</p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {formatEur(totalGross)}
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500">Freigabe</p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {run.approved_at
              ? new Date(run.approved_at).toLocaleDateString("de-DE")
              : "–"}
          </p>
        </div>
      </div>

      {/* Credits table */}
      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Mitarbeiter</th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Steuer</th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Positionen</th>
              <th className="px-4 py-3 text-right font-medium text-zinc-600 dark:text-zinc-400">Brutto</th>
            </tr>
          </thead>
          <tbody>
            {credits.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-zinc-400">
                  Keine Gutschriften in diesem Lauf.
                </td>
              </tr>
            ) : (
              credits.map((credit) => (
                <tr
                  key={credit.id}
                  className="border-b border-zinc-100 last:border-0 dark:border-zinc-800"
                >
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                    {credit.employee ? (
                      <Link
                        href={`/mitarbeiter/${credit.employee.id}`}
                        className="hover:underline"
                      >
                        {credit.employee.name}
                      </Link>
                    ) : (
                      "–"
                    )}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {TAX_LABELS[credit.tax_type]}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {credit.line_items?.length ?? 0} Positionen
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-zinc-900 dark:text-zinc-100">
                    {formatEur(Number(credit.gross_amount))}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {credits.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-zinc-300 bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900/50">
                <td colSpan={3} className="px-4 py-3 font-semibold text-zinc-700 dark:text-zinc-300">
                  Gesamt
                </td>
                <td className="px-4 py-3 text-right font-bold text-zinc-900 dark:text-zinc-50">
                  {formatEur(totalGross)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

function formatEur(amount: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}
