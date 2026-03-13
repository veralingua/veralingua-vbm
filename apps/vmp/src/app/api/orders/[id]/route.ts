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
    .from("orders")
    .select("*, client:clients(id, name), assigned_employee:employees(id, name)")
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

  const updateData: Record<string, unknown> = {};
  const allowedFields = [
    "client_id",
    "type",
    "source_language",
    "target_language",
    "qualification_required",
    "billing_type",
    "scheduled_start",
    "scheduled_end",
    "location_address",
    "internal_note",
    "assigned_employee_id",
  ];

  for (const field of allowedFields) {
    if (field in body) {
      // Use ?? null instead of || null to preserve falsy values (0, false, "")
      updateData[field] = body[field] ?? null;
    }
  }

  const { data, error } = await auth.supabase
    .from("orders")
    .update(updateData)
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

  const { error } = await auth.supabase.from("orders").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
