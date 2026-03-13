import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, isApiError, parseJsonBody } from "@/lib/api-auth";

export async function GET() {
  const auth = await requireApiAuth("backoffice");
  if (isApiError(auth)) return auth;

  const { data, error } = await auth.supabase
    .from("clients")
    .select("*")
    .order("name");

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

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json(
      { error: "Kundenname ist ein Pflichtfeld" },
      { status: 400 },
    );
  }

  const { data, error } = await auth.supabase
    .from("clients")
    .insert({
      name,
      type: body.type ?? "BEHOERDE",
      jveg_relevant: body.jveg_relevant ?? false,
      contact_persons: body.contact_persons ?? [],
      portal_enabled: body.portal_enabled ?? false,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 201 });
}
