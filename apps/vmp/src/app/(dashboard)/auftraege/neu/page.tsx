import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { OrderForm } from "../order-form";

export default async function NeuerAuftragPage() {
  await requireAuth("backoffice");
  const supabase = await createServerSupabaseClient();

  const { data: clients } = await supabase
    .from("clients")
    .select("id, name")
    .order("name");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Neuer Auftrag
        </h1>
        <p className="text-sm text-zinc-500">Auftragsdaten erfassen</p>
      </div>
      <OrderForm
        clients={(clients ?? []) as { id: string; name: string }[]}
      />
    </div>
  );
}
