import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import type { Client } from "@/types/client";
import { DeleteClientButton } from "./delete-client-button";

const CLIENT_TYPE_LABELS: Record<string, string> = {
  BEHOERDE: "Behörde",
  PRIVAT: "Privat",
  UNTERNEHMEN: "Unternehmen",
};

export default async function KundenPage() {
  await requireAuth("backoffice");
  const supabase = await createServerSupabaseClient();

  const { data: clients, error } = await supabase
    .from("clients")
    .select("*")
    .order("name");

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
        Kunden konnten nicht geladen werden: {error.message}
      </div>
    );
  }

  const typedClients = (clients ?? []) as unknown as Client[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Kunden
          </h1>
          <p className="text-sm text-zinc-500">
            {typedClients.length} Kunden gesamt
          </p>
        </div>
        <Link
          href="/kunden/neu"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          + Neuer Kunde
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                Name
              </th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                Typ
              </th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                JVEG
              </th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                Portal
              </th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                Ansprechpartner
              </th>
              <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                Aktionen
              </th>
            </tr>
          </thead>
          <tbody>
            {typedClients.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-zinc-400"
                >
                  Noch keine Kunden angelegt.
                </td>
              </tr>
            ) : (
              typedClients.map((client) => (
                <tr
                  key={client.id}
                  className="border-b border-zinc-100 last:border-0 dark:border-zinc-800"
                >
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                    <Link
                      href={`/kunden/${client.id}`}
                      className="hover:underline"
                    >
                      {client.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    <span className="inline-flex rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {CLIENT_TYPE_LABELS[client.type] ?? client.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {client.jveg_relevant ? "Ja" : "Nein"}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {client.portal_enabled ? "Aktiv" : "–"}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {client.contact_persons?.length ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/kunden/${client.id}/bearbeiten`}
                        className="rounded px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        Bearbeiten
                      </Link>
                      <DeleteClientButton
                        clientId={client.id}
                        clientName={client.name}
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
