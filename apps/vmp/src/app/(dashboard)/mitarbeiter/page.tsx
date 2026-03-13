import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import type { Employee } from "@/types/employee";
import { DeleteEmployeeButton } from "./delete-employee-button";

const STATUS_STYLES: Record<string, string> = {
  AKTIV: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  GESPERRT: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  INAKTIV: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  BEWERBER: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
};

const ROLE_LABELS: Record<string, string> = {
  employee_internal: "Intern",
  employee_external: "Extern",
};

export default async function MitarbeiterPage() {
  await requireAuth("backoffice");
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("employees")
    .select("*, qualifications(type, language, expiry_date)")
    .order("name");

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
        Mitarbeiter konnten nicht geladen werden: {error.message}
      </div>
    );
  }

  const employees = (data ?? []) as unknown as (Employee & {
    qualifications: { type: string; language: string; expiry_date: string | null }[];
  })[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Mitarbeiter
          </h1>
          <p className="text-sm text-zinc-500">
            {employees.length} Mitarbeiter gesamt
          </p>
        </div>
        <Link
          href="/mitarbeiter/neu"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          + Neuer Mitarbeiter
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Name</th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Status</th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Typ</th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Sprachen</th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Qualifikationen</th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Springer</th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">Aktionen</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-zinc-400">
                  Noch keine Mitarbeiter angelegt.
                </td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr
                  key={emp.id}
                  className="border-b border-zinc-100 last:border-0 dark:border-zinc-800"
                >
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                    <Link href={`/mitarbeiter/${emp.id}`} className="hover:underline">
                      {emp.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[emp.status] ?? ""}`}
                    >
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {ROLE_LABELS[emp.role] ?? emp.role}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {emp.languages?.length ? emp.languages.join(", ") : "–"}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {emp.qualifications?.length
                      ? emp.qualifications
                          .map((q) => `${q.type} ${q.language}`)
                          .join(", ")
                      : "–"}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {emp.is_springer ? "Ja" : "–"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/mitarbeiter/${emp.id}/bearbeiten`}
                        className="rounded px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        Bearbeiten
                      </Link>
                      <DeleteEmployeeButton
                        employeeId={emp.id}
                        employeeName={emp.name}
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
  );
}
