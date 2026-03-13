import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import type { Order } from "@/types/order";
import {
  ORDER_TYPE_LABELS,
  STATUS_LABELS,
  STATUS_STYLES,
  BILLING_LABELS,
} from "@/types/order";
import { DeleteOrderButton } from "./delete-order-button";

export default async function AuftraegePage() {
  await requireAuth("backoffice");
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("orders")
    .select("*, client:clients(id, name), assigned_employee:employees(id, name)")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
        Aufträge konnten nicht geladen werden: {error.message}
      </div>
    );
  }

  const orders = (data ?? []) as unknown as Order[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Aufträge
          </h1>
          <p className="text-sm text-zinc-500">
            {orders.length} Aufträge gesamt
          </p>
        </div>
        <Link
          href="/auftraege/neu"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          + Neuer Auftrag
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Status</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Kunde</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Art</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Sprachen</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Termin</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Mitarbeiter</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Abrechnung</th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-zinc-400">
                    Noch keine Aufträge angelegt.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-zinc-100 last:border-0 dark:border-zinc-800"
                  >
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[order.status]}`}
                      >
                        {STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                      <Link href={`/auftraege/${order.id}`} className="hover:underline">
                        {order.client?.name ?? "–"}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {ORDER_TYPE_LABELS[order.type]}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {order.source_language} → {order.target_language}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {order.scheduled_start
                        ? new Date(order.scheduled_start).toLocaleString("de-DE", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "–"}
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {order.assigned_employee?.name ?? "–"}
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {BILLING_LABELS[order.billing_type]}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/auftraege/${order.id}/bearbeiten`}
                          className="rounded px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        >
                          Bearbeiten
                        </Link>
                        <DeleteOrderButton
                          orderId={order.id}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
