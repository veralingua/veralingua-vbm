import { requireAuth } from "@/lib/auth";
import { ClientForm } from "../client-form";

export default async function NeuerKundePage() {
  await requireAuth("backoffice");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Neuer Kunde
        </h1>
        <p className="text-sm text-zinc-500">Kundendaten erfassen</p>
      </div>
      <ClientForm />
    </div>
  );
}
