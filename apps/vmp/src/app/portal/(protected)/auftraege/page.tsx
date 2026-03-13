import { requirePortalAuth } from "@/lib/portal-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import { STATUS_LABELS, STATUS_STYLES, ORDER_TYPE_LABELS } from "@/types/order";
import type { OrderStatus, OrderType } from "@/types/order";

export default async function PortalAuftraegePage() {
  const user = await requirePortalAuth();
  const supabase = await createServerSupabaseClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("id, type, source_language, target_language, status, scheduled_start, scheduled_end, location_address, created_at")
    .eq("client_id", user.clientId)
    .order("created_at", { ascending: false });

  const typedOrders = (orders ?? []) as unknown as {
    id: string;
    type: OrderType;
    source_language: string;
    target_language: string;
    status: OrderStatus;
    scheduled_start: string | null;
    scheduled_end: string | null;
    location_address: string | null;
    created_at: string;
  }[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Ihre Aufträge
          </h1>
          <p className="text-sm text-zinc-500">{typedOrders.length} Aufträge</p>
        </div>
        <Link
          href="/portal/auftraege/neu"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          + Neuer Auftrag
        </Link>
      </div>

      <div className="space-y-3">
        {typedOrders.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-400">Noch keine Aufträge vorhanden.</p>
          </div>
        ) : (
          typedOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">
                      {order.source_language} → {order.target_language}
                    </p>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[order.status]}`}
                    >
                      {STATUS_LABELS[order.status]}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-500">
                    {ORDER_TYPE_LABELS[order.type]}
                  </p>
                  {order.scheduled_start && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {new Date(order.scheduled_start).toLocaleString("de-DE", {
                        weekday: "short",
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {order.scheduled_end && (
                        <>
                          {" – "}
                          {new Date(order.scheduled_end).toLocaleString("de-DE", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </>
                      )}
                    </p>
                  )}
                  {order.location_address && (
                    <p className="text-sm text-zinc-500">{order.location_address}</p>
                  )}
                </div>
                <p className="text-xs text-zinc-400">
                  {new Date(order.created_at).toLocaleDateString("de-DE")}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
