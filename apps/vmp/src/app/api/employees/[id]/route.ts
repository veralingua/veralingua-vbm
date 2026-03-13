import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, isApiError, parseJsonBody } from "@/lib/api-auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const auth = await requireApiAuth("backoffice");
  if (isApiError(auth)) return auth;

  const { data, error } = await auth.supabase
    .from("employees")
    .select("*, qualifications(*)")
    .eq("id", id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const auth = await requireApiAuth("backoffice");
  if (isApiError(auth)) return auth;

  const body = await parseJsonBody(request);
  if (body instanceof NextResponse) return body;

  const { data, error } = await auth.supabase
    .from("employees")
    .update({
      name: body.name,
      role: body.role,
      status: body.status,
      languages: body.languages,
      is_springer: body.is_springer,
      address: body.address,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Sync qualifications: delete existing, re-insert
  if (body.qualifications !== undefined) {
    const { error: delError } = await auth.supabase
      .from("qualifications")
      .delete()
      .eq("employee_id", id);

    if (delError) {
      return NextResponse.json(
        { error: `Qualifikationen konnten nicht aktualisiert werden: ${delError.message}` },
        { status: 400 },
      );
    }

    const quals = body.qualifications as Array<Record<string, unknown>>;
    if (Array.isArray(quals) && quals.length > 0) {
      const qualRows = quals.map((q) => ({
        employee_id: id,
        type: q.type,
        language: q.language,
        issued_date: q.issued_date ?? null,
        expiry_date: q.expiry_date ?? null,
      }));

      const { error: insError } = await auth.supabase
        .from("qualifications")
        .insert(qualRows);

      if (insError) {
        return NextResponse.json(
          { error: `Qualifikationen konnten nicht gespeichert werden: ${insError.message}` },
          { status: 400 },
        );
      }
    }
  }

  return NextResponse.json(data);
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const auth = await requireApiAuth("admin");
  if (isApiError(auth)) return auth;

  const { error } = await auth.supabase.from("employees").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
