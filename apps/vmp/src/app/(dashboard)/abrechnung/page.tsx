import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import type { CreditRun, ClientInvoice } from "@/types/billing";
import {
  CREDIT_RUN_STATUS_LABELS,
  CREDIT_RUN_STATUS_STYLES,
  MONTH_NAMES,
} from "@/types/billing";
import { NewCreditRunButton } from "./new-credit-run-button";

export default async function AbrechnungPage() {
  await requireAuth("backoffice");
  const supabase = await createServerSupabaseClient();

  const [runsRes, invoicesRes] = await Promise.all([
    supabase
      .from("monthly_credit_runs")
      .select("*")
      .order("period_year", { ascending: false })
      .order("period_month", { ascending: false }),
    supabase
      .from("client_invoices")
      .select("*, client:clients(id, name)")
      .order("period_year", { ascending: false })
      .order("period_month", { ascending: false })
      .limit(20),
  ]);

  if (runsRes.error || invoicesRes.error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
        Abrechnungsdaten konnten nicht geladen werden: {runsRes.error?.message ?? invoicesRes.error?.message}
      </div>
    );
  }

  const runs = (runsRes.data ?? []) as unknown as CreditRun[];
  const invoices = (invoicesRes.data ?? []) as unknown as ClientInvoice[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Abrechnung
        </h1>
        <p className="text-sm text-zinc-500">
          Monatliche Gutschriften &amp; Kundenrechnungen
        </p>
      </div>

      {/* Gutschrift-Läufe */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Gutschrift-Läufe
          </h2>
          <NewCreditRunButton />
        </div>

        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Zeitraum</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Status</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Erstellt</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Freigabe</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {runs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">
                    Noch keine Abrechnungsläufe.
                  </td>
                </tr>
              ) : (
                runs.map((run) => (
                  <tr
                    key={run.id}
                    className="border-b border-zinc-100 last:border-0 dark:border-zinc-800"
                  >
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                      {MONTH_NAMES[run.period_month - 1]} {run.period_year}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${CREDIT_RUN_STATUS_STYLES[run.status]}`}
                      >
                        {CREDIT_RUN_STATUS_LABELS[run.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {new Date(run.created_at).toLocaleDateString("de-DE")}
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {run.approved_at
                        ? new Date(run.approved_at).toLocaleDateString("de-DE")
                        : "–"}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/abrechnung/gutschriften/${run.id}`}
                        className="rounded px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Kundenrechnungen */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Kundenrechnungen
        </h2>

        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Kunde</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Zeitraum</th>
                <th className="px-4 py-3 text-right font-medium text-zinc-600 dark:text-zinc-400">Netto</th>
                <th className="px-4 py-3 text-right font-medium text-zinc-600 dark:text-zinc-400">USt.</th>
                <th className="px-4 py-3 text-right font-medium text-zinc-600 dark:text-zinc-400">Brutto</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Versendet</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Bezahlt</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-zinc-400">
                    Noch keine Rechnungen.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="border-b border-zinc-100 last:border-0 dark:border-zinc-800"
                  >
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                      <Link
                        href={`/abrechnung/rechnungen/${inv.id}`}
                        className="hover:underline"
                      >
                        {inv.client?.name ?? "–"}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {MONTH_NAMES[inv.period_month - 1]} {inv.period_year}
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-900 dark:text-zinc-100">
                      {formatEur(inv.net_amount)}
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-600 dark:text-zinc-400">
                      {formatEur(inv.tax_amount)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-zinc-900 dark:text-zinc-100">
                      {formatEur(inv.gross_amount)}
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {inv.sent_at
                        ? new Date(inv.sent_at).toLocaleDateString("de-DE")
                        : "–"}
                    </td>
                    <td className="px-4 py-3">
                      {inv.paid_at ? (
                        <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          {new Date(inv.paid_at).toLocaleDateString("de-DE")}
                        </span>
                      ) : (
                        <span className="text-zinc-400">Offen</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function formatEur(amount: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}
