import { requirePortalAuth } from "@/lib/portal-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { MONTH_NAMES } from "@/types/billing";

export default async function PortalRechnungenPage() {
  const user = await requirePortalAuth();
  const supabase = await createServerSupabaseClient();

  const { data: invoices } = await supabase
    .from("client_invoices")
    .select("id, period_month, period_year, net_amount, tax_amount, gross_amount, pdf_url, sent_at, paid_at")
    .eq("client_id", user.clientId)
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false });

  const typedInvoices = (invoices ?? []) as unknown as {
    id: string;
    period_month: number;
    period_year: number;
    net_amount: number;
    tax_amount: number;
    gross_amount: number;
    pdf_url: string | null;
    sent_at: string | null;
    paid_at: string | null;
  }[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Rechnungen
        </h1>
        <p className="text-sm text-zinc-500">
          Ihre Rechnungsübersicht
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Zeitraum</th>
              <th className="px-4 py-3 text-right font-medium text-zinc-600 dark:text-zinc-400">Netto</th>
              <th className="px-4 py-3 text-right font-medium text-zinc-600 dark:text-zinc-400">USt.</th>
              <th className="px-4 py-3 text-right font-medium text-zinc-600 dark:text-zinc-400">Brutto</th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Status</th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">PDF</th>
            </tr>
          </thead>
          <tbody>
            {typedInvoices.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-zinc-400">
                  Noch keine Rechnungen vorhanden.
                </td>
              </tr>
            ) : (
              typedInvoices.map((inv) => (
                <tr
                  key={inv.id}
                  className="border-b border-zinc-100 last:border-0 dark:border-zinc-800"
                >
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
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
                  <td className="px-4 py-3">
                    {inv.paid_at ? (
                      <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        Bezahlt
                      </span>
                    ) : inv.sent_at ? (
                      <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                        Offen
                      </span>
                    ) : (
                      <span className="text-xs text-zinc-400">In Bearbeitung</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {inv.pdf_url ? (
                      <a
                        href={inv.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                      >
                        Herunterladen
                      </a>
                    ) : (
                      <span className="text-xs text-zinc-400">–</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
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
