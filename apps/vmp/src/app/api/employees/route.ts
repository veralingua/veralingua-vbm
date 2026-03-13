import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, isApiError, parseJsonBody } from "@/lib/api-auth";

export async function GET() {
  const auth = await requireApiAuth("backoffice");
  if (isApiError(auth)) return auth;

  const { data, error } = await auth.supabase
    .from("employees")
    .select("*, qualifications(*)")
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
      { error: "Mitarbeitername ist ein Pflichtfeld" },
      { status: 400 },
    );
  }

  const { data, error } = await auth.supabase
    .from("employees")
    .insert({
      name,
      role: body.role ?? "employee_external",
      status: body.status ?? "BEWERBER",
      languages: body.languages ?? [],
      is_springer: body.is_springer ?? false,
      address: body.address ?? null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Insert qualifications if provided
  if (Array.isArray(body.qualifications) && body.qualifications.length > 0 && data) {
    const qualRows = (body.qualifications as Array<Record<string, unknown>>).map(
      (q) => ({
        employee_id: data.id,
        type: q.type,
        language: q.language,
        issued_date: q.issued_date ?? null,
        expiry_date: q.expiry_date ?? null,
      }),
    );

    const { error: qualError } = await auth.supabase
      .from("qualifications")
      .insert(qualRows);

    if (qualError) {
      // Clean up employee if qualification insert fails
      await auth.supabase.from("employees").delete().eq("id", data.id);
      return NextResponse.json(
        { error: `Qualifikationen konnten nicht gespeichert werden: ${qualError.message}` },
        { status: 400 },
      );
    }
  }

  return NextResponse.json(data, { status: 201 });
}
