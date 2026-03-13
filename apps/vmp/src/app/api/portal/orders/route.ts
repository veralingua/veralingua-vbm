import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function getClientId(supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: link } = await supabase
    .from("client_users")
    .select("client_id")
    .eq("user_id", user.id)
    .single<{ client_id: string }>();

  return link?.client_id ?? null;
}

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const clientId = await getClientId(supabase);

  if (!clientId) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("orders")
    .select("id, type, source_language, target_language, status, scheduled_start, scheduled_end, location_address, created_at")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const clientId = await getClientId(supabase);

  if (!clientId) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ungültiger Request-Body" }, { status: 400 });
  }

  if (!body.type || !body.source_language || !body.target_language) {
    return NextResponse.json(
      { error: "Auftragsart, Quell- und Zielsprache sind Pflichtfelder" },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from("orders")
    .insert({
      client_id: clientId,
      type: body.type,
      source_language: body.source_language,
      target_language: body.target_language,
      scheduled_start: body.scheduled_start ?? null,
      scheduled_end: body.scheduled_end ?? null,
      location_address: body.location_address ?? null,
      billing_type: body.billing_type ?? "JVEG",
      status: "EINGANG",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 201 });
}
