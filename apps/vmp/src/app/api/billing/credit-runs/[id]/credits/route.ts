import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, isApiError } from "@/lib/api-auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const auth = await requireApiAuth("backoffice");
  if (isApiError(auth)) return auth;

  const { data, error } = await auth.supabase
    .from("credits")
    .select("*, employee:employees(id, name)")
    .eq("credit_run_id", id)
    .order("gross_amount", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
