import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Employee, Qualification } from "@/types/employee";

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

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MitarbeiterDetailPage({ params }: PageProps) {
  await requireAuth("backoffice");
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from("employees")
    .select("*, qualifications(*)")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const employee = data as unknown as Employee & { qualifications: Qualification[] };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/mitarbeiter"
              className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            >
              Mitarbeiter
            </Link>
            <span className="text-sm text-zinc-400">/</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {employee.name}
            </h1>
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[employee.status] ?? ""}`}
            >
              {employee.status}
            </span>
          </div>
        </div>
        <Link
          href={`/mitarbeiter/${employee.id}/bearbeiten`}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Bearbeiten
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Stammdaten */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Stammdaten
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500">Typ</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {ROLE_LABELS[employee.role] ?? employee.role}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Sprachen</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {employee.languages?.length ? employee.languages.join(", ") : "–"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Springer</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {employee.is_springer ? "Ja" : "Nein"}
              </dd>
            </div>
            {employee.address && (
              <div className="flex justify-between">
                <dt className="text-zinc-500">Adresse</dt>
                <dd className="text-right font-medium text-zinc-900 dark:text-zinc-100">
                  {employee.address.street}
                  <br />
                  {employee.address.zip} {employee.address.city}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-zinc-500">Angelegt</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {new Date(employee.created_at).toLocaleDateString("de-DE")}
              </dd>
            </div>
          </dl>
        </div>

        {/* Qualifikationen */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Qualifikationen
          </h2>
          {employee.qualifications?.length ? (
            <div className="space-y-3">
              {employee.qualifications.map((q) => {
                const isExpired =
                  q.expiry_date && new Date(q.expiry_date) < new Date();
                return (
                  <div
                    key={q.id}
                    className="flex items-center justify-between rounded-md border border-zinc-100 p-3 dark:border-zinc-800"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {q.type}
                        </span>
                        <span className="text-zinc-600 dark:text-zinc-400">
                          {q.language}
                        </span>
                      </div>
                      {q.expiry_date && (
                        <p
                          className={`mt-0.5 text-xs ${
                            isExpired
                              ? "font-medium text-red-600 dark:text-red-400"
                              : "text-zinc-500"
                          }`}
                        >
                          {isExpired ? "Abgelaufen: " : "Gültig bis: "}
                          {new Date(q.expiry_date).toLocaleDateString("de-DE")}
                        </p>
                      )}
                    </div>
                    <div>
                      {q.verified ? (
                        <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          Verifiziert
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                          Offen
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-zinc-400">
              Keine Qualifikationen hinterlegt.
            </p>
          )}
        </div>

        {/* KI-Score */}
        {employee.ai_score && (
          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500">
              KI-Score
            </h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-zinc-500">Zuverlässigkeit</dt>
                <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                  {employee.ai_score.reliability}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Reaktionszeit</dt>
                <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                  {employee.ai_score.reaction_time}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Gesamt</dt>
                <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                  {employee.ai_score.composite}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
