import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Client } from "@/types/client";

const CLIENT_TYPE_LABELS: Record<string, string> = {
  BEHOERDE: "Behörde",
  PRIVAT: "Privat",
  UNTERNEHMEN: "Unternehmen",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function KundeDetailPage({ params }: PageProps) {
  await requireAuth("backoffice");
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const client = data as unknown as Client;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/kunden"
              className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            >
              Kunden
            </Link>
            <span className="text-sm text-zinc-400">/</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {client.name}
          </h1>
        </div>
        <Link
          href={`/kunden/${client.id}/bearbeiten`}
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
                {CLIENT_TYPE_LABELS[client.type] ?? client.type}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">JVEG-relevant</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {client.jveg_relevant ? "Ja" : "Nein"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Portal</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {client.portal_enabled ? "Aktiviert" : "Deaktiviert"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Angelegt</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {new Date(client.created_at).toLocaleDateString("de-DE")}
              </dd>
            </div>
          </dl>
        </div>

        {/* Ansprechpartner */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Ansprechpartner
          </h2>
          {client.contact_persons?.length ? (
            <div className="space-y-4">
              {client.contact_persons.map((cp, i) => (
                <div
                  key={i}
                  className="rounded-md border border-zinc-100 p-3 dark:border-zinc-800"
                >
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    {cp.name}
                  </p>
                  {cp.role && (
                    <p className="text-xs text-zinc-500">{cp.role}</p>
                  )}
                  <div className="mt-1 space-y-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                    {cp.email && <p>{cp.email}</p>}
                    {cp.phone && <p>{cp.phone}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-zinc-400">
              Keine Ansprechpartner hinterlegt.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
