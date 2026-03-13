import { requirePortalAuth } from "@/lib/portal-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import { STATUS_LABELS, STATUS_STYLES } from "@/types/order";
import type { OrderStatus } from "@/types/order";

export default async function PortalDashboard() {
  const user = await requirePortalAuth();
  const supabase = await createServerSupabaseClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("id, type, source_language, target_language, status, scheduled_start")
    .eq("client_id", user.clientId)
    .not("status", "in", '("BEZAHLT","STORNIERT")')
    .order("scheduled_start", { ascending: true })
    .limit(10);

  const { data: invoices } = await supabase
    .from("client_invoices")
    .select("id, period_month, period_year, gross_amount, paid_at")
    .eq("client_id", user.clientId)
    .is("paid_at", null)
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false })
    .limit(5);

  const typedOrders = (orders ?? []) as unknown as {
    id: string;
    type: string;
    source_language: string;
    target_language: string;
    status: OrderStatus;
    scheduled_start: string | null;
  }[];

  const typedInvoices = (invoices ?? []) as unknown as {
    id: string;
    period_month: number;
    period_year: number;
    gross_amount: number;
    paid_at: string | null;
  }[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Willkommen, {user.clientName}
        </h1>
        <p className="text-sm text-zinc-500">
          Ihre aktuelle Auftrags- und Rechnungsübersicht
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Active orders */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
              Aktive Aufträge
            </h2>
            <Link
              href="/portal/auftraege"
              className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Alle anzeigen →
            </Link>
          </div>
          {typedOrders.length === 0 ? (
            <p className="text-sm text-zinc-400">Keine aktiven Aufträge.</p>
          ) : (
            <div className="space-y-3">
              {typedOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-md border border-zinc-100 p-3 dark:border-zinc-800"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {order.source_language} → {order.target_language}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {order.scheduled_start
                        ? new Date(order.scheduled_start).toLocaleString("de-DE", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Termin offen"}
                    </p>
                  </div>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[order.status]}`}
                  >
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Open invoices */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
              Offene Rechnungen
            </h2>
            <Link
              href="/portal/rechnungen"
              className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Alle anzeigen →
            </Link>
          </div>
          {typedInvoices.length === 0 ? (
            <p className="text-sm text-zinc-400">Keine offenen Rechnungen.</p>
          ) : (
            <div className="space-y-3">
              {typedInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between rounded-md border border-zinc-100 p-3 dark:border-zinc-800"
                >
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {inv.period_month.toString().padStart(2, "0")}/{inv.period_year}
                  </p>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {new Intl.NumberFormat("de-DE", {
                      style: "currency",
                      currency: "EUR",
                    }).format(inv.gross_amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick action */}
      <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-6 text-center dark:border-zinc-700 dark:bg-zinc-900">
        <p className="mb-3 text-sm text-zinc-500">
          Benötigen Sie einen Dolmetscher oder eine Übersetzung?
        </p>
        <Link
          href="/portal/auftraege/neu"
          className="inline-flex rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Neuen Auftrag anlegen
        </Link>
      </div>
    </div>
  );
}
