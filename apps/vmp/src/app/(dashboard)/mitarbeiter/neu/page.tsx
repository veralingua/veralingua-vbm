import { requireAuth } from "@/lib/auth";
import { EmployeeForm } from "../employee-form";

export default async function NeuerMitarbeiterPage() {
  await requireAuth("backoffice");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Neuer Mitarbeiter
        </h1>
        <p className="text-sm text-zinc-500">Mitarbeiterdaten erfassen</p>
      </div>
      <EmployeeForm />
    </div>
  );
}
