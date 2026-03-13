import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { ClientInvoice } from "@/types/billing";
import { MONTH_NAMES } from "@/types/billing";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function RechnungDetailPage({ params }: PageProps) {
  await requireAuth("backoffice");
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from("client_invoices")
    .select("*, client:clients(id, name)")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const invoice = data as unknown as ClientInvoice;

  return (
    <div className="space-y-6">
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
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Rechnung – {invoice.client?.name ?? "–"}
        </h1>
        <p className="text-sm text-zinc-500">
          {MONTH_NAMES[invoice.period_month - 1]} {invoice.period_year}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Beträge
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500">Netto</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {formatEur(invoice.net_amount)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">USt.</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {formatEur(invoice.tax_amount)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-zinc-200 pt-2 dark:border-zinc-700">
              <dt className="font-semibold text-zinc-700 dark:text-zinc-300">Brutto</dt>
              <dd className="font-bold text-zinc-900 dark:text-zinc-50">
                {formatEur(invoice.gross_amount)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Status
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500">Aufträge</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {invoice.order_ids?.length ?? 0}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Versendet</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {invoice.sent_at
                  ? new Date(invoice.sent_at).toLocaleDateString("de-DE")
                  : "–"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Bezahlt</dt>
              <dd>
                {invoice.paid_at ? (
                  <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                    {new Date(invoice.paid_at).toLocaleDateString("de-DE")}
                  </span>
                ) : (
                  <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                    Offen
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>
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
