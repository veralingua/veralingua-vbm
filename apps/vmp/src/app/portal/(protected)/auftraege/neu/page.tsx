import { requirePortalAuth } from "@/lib/portal-auth";
import { PortalOrderForm } from "./portal-order-form";

export default async function PortalNeuerAuftragPage() {
  await requirePortalAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Neuen Auftrag anlegen
        </h1>
        <p className="text-sm text-zinc-500">
          Bitte füllen Sie die Auftragsdaten aus. Wir melden uns schnellstmöglich.
        </p>
      </div>
      <PortalOrderForm />
    </div>
  );
}
