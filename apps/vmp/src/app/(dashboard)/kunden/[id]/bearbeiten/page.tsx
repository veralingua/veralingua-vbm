import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ClientForm } from "../../client-form";
import type { Client, ClientFormData } from "@/types/client";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function KundeBearbeitenPage({ params }: PageProps) {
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

  const formData: ClientFormData = {
    name: client.name,
    type: client.type,
    jveg_relevant: client.jveg_relevant,
    contact_persons: client.contact_persons ?? [],
    portal_enabled: client.portal_enabled,
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Link
            href="/kunden"
            className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            Kunden
          </Link>
          <span className="text-sm text-zinc-400">/</span>
          <Link
            href={`/kunden/${client.id}`}
            className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            {client.name}
          </Link>
          <span className="text-sm text-zinc-400">/</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Kunde bearbeiten
        </h1>
      </div>
      <ClientForm initialData={formData} clientId={client.id} />
    </div>
  );
}
