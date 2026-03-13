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
    .from("clients")
    .select("*")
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
    .from("clients")
    .update({
      name: body.name,
      type: body.type,
      jveg_relevant: body.jveg_relevant,
      contact_persons: body.contact_persons,
      portal_enabled: body.portal_enabled,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const auth = await requireApiAuth("admin");
  if (isApiError(auth)) return auth;

  const { error } = await auth.supabase
    .from("clients")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
