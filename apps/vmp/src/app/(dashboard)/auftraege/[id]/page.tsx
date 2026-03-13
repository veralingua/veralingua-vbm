import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Order } from "@/types/order";
import {
  ORDER_TYPE_LABELS,
  STATUS_LABELS,
  STATUS_STYLES,
  STATUS_TRANSITIONS,
  BILLING_LABELS,
} from "@/types/order";
import { StatusTransitionButtons } from "./status-buttons";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AuftragDetailPage({ params }: PageProps) {
  await requireAuth("backoffice");
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from("orders")
    .select("*, client:clients(id, name), assigned_employee:employees(id, name)")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const order = data as unknown as Order;
  const nextStatuses = STATUS_TRANSITIONS[order.status] ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/auftraege"
              className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            >
              Aufträge
            </Link>
            <span className="text-sm text-zinc-400">/</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {order.client?.name ?? "Auftrag"}
            </h1>
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[order.status]}`}
            >
              {STATUS_LABELS[order.status]}
            </span>
          </div>
        </div>
        <Link
          href={`/auftraege/${order.id}/bearbeiten`}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Bearbeiten
        </Link>
      </div>

      {/* Status-Workflow */}
      {nextStatuses.length > 0 && (
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Status ändern
          </h2>
          <StatusTransitionButtons
            orderId={order.id}
            currentStatus={order.status}
            allowedTransitions={nextStatuses}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Auftragsdaten */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Auftragsdaten
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500">Art</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {ORDER_TYPE_LABELS[order.type]}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Sprachen</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {order.source_language} → {order.target_language}
              </dd>
            </div>
            {order.qualification_required && (
              <div className="flex justify-between">
                <dt className="text-zinc-500">Qualifikation</dt>
                <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                  {order.qualification_required}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-zinc-500">Abrechnung</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {BILLING_LABELS[order.billing_type]}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Angelegt</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {new Date(order.created_at).toLocaleDateString("de-DE")}
              </dd>
            </div>
          </dl>
        </div>

        {/* Termin + Ort */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Termin &amp; Ort
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500">Beginn</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {order.scheduled_start
                  ? new Date(order.scheduled_start).toLocaleString("de-DE")
                  : "–"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Ende</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {order.scheduled_end
                  ? new Date(order.scheduled_end).toLocaleString("de-DE")
                  : "–"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Einsatzort</dt>
              <dd className="text-right font-medium text-zinc-900 dark:text-zinc-100">
                {order.location_address || "–"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Mitarbeiter</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {order.assigned_employee ? (
                  <Link
                    href={`/mitarbeiter/${order.assigned_employee.id}`}
                    className="text-zinc-900 hover:underline dark:text-zinc-100"
                  >
                    {order.assigned_employee.name}
                  </Link>
                ) : (
                  "– Nicht zugewiesen –"
                )}
              </dd>
            </div>
          </dl>
        </div>

        {/* Interne Notiz */}
        {order.internal_note && (
          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-2">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-zinc-500">
              Interne Notiz
            </h2>
            <p className="whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
              {order.internal_note}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
