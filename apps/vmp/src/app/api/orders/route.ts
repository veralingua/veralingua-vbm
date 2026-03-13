import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, isApiError, parseJsonBody } from "@/lib/api-auth";

export async function GET() {
  const auth = await requireApiAuth("backoffice");
  if (isApiError(auth)) return auth;

  const { data, error } = await auth.supabase
    .from("orders")
    .select("*, client:clients(id, name), assigned_employee:employees(id, name)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth("backoffice");
  if (isApiError(auth)) return auth;

  const body = await parseJsonBody(request);
  if (body instanceof NextResponse) return body;

  if (!body.client_id) {
    return NextResponse.json(
      { error: "Kunde ist ein Pflichtfeld" },
      { status: 400 },
    );
  }

  if (!body.type) {
    return NextResponse.json(
      { error: "Auftragsart ist ein Pflichtfeld" },
      { status: 400 },
    );
  }

  if (!body.source_language || !body.target_language) {
    return NextResponse.json(
      { error: "Quell- und Zielsprache sind Pflichtfelder" },
      { status: 400 },
    );
  }

  const { data, error } = await auth.supabase
    .from("orders")
    .insert({
      client_id: body.client_id,
      type: body.type,
      source_language: body.source_language,
      target_language: body.target_language,
      qualification_required: body.qualification_required ?? null,
      billing_type: body.billing_type ?? "JVEG",
      scheduled_start: body.scheduled_start ?? null,
      scheduled_end: body.scheduled_end ?? null,
      location_address: body.location_address ?? null,
      internal_note: body.internal_note ?? null,
      status: "EINGANG",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 201 });
}
