import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { OrderForm } from "../../order-form";
import type { Order, OrderFormData } from "@/types/order";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

function toLocalDatetime(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default async function AuftragBearbeitenPage({ params }: PageProps) {
  await requireAuth("backoffice");
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const [orderRes, clientsRes] = await Promise.all([
    supabase
      .from("orders")
      .select("*, client:clients(id, name)")
      .eq("id", id)
      .single(),
    supabase.from("clients").select("id, name").order("name"),
  ]);

  if (!orderRes.data) notFound();

  const order = orderRes.data as unknown as Order;
  const clients = (clientsRes.data ?? []) as { id: string; name: string }[];

  const formData: OrderFormData = {
    client_id: order.client_id,
    type: order.type,
    source_language: order.source_language,
    target_language: order.target_language,
    qualification_required: order.qualification_required,
    billing_type: order.billing_type,
    scheduled_start: toLocalDatetime(order.scheduled_start),
    scheduled_end: toLocalDatetime(order.scheduled_end),
    location_address: order.location_address ?? "",
    internal_note: order.internal_note ?? "",
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Link
            href="/auftraege"
            className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            Aufträge
          </Link>
          <span className="text-sm text-zinc-400">/</span>
          <Link
            href={`/auftraege/${order.id}`}
            className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            {order.client?.name ?? "Auftrag"}
          </Link>
          <span className="text-sm text-zinc-400">/</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Auftrag bearbeiten
        </h1>
      </div>
      <OrderForm
        initialData={formData}
        orderId={order.id}
        clients={clients}
      />
    </div>
  );
}
