import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, isApiError, parseJsonBody } from "@/lib/api-auth";
import { CREDIT_RUN_TRANSITIONS } from "@/types/billing";
import type { CreditRunStatus } from "@/types/billing";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const auth = await requireApiAuth("admin");
  if (isApiError(auth)) return auth;

  const body = await parseJsonBody(request);
  if (body instanceof NextResponse) return body;

  const newStatus = body.status as CreditRunStatus;

  if (!newStatus) {
    return NextResponse.json(
      { error: "Feld 'status' fehlt" },
      { status: 400 },
    );
  }

  const { data: run, error: fetchErr } = await auth.supabase
    .from("monthly_credit_runs")
    .select("status")
    .eq("id", id)
    .single<{ status: CreditRunStatus }>();

  if (fetchErr || !run) {
    return NextResponse.json({ error: "Lauf nicht gefunden" }, { status: 404 });
  }

  const allowed = CREDIT_RUN_TRANSITIONS[run.status] ?? [];
  if (!allowed.includes(newStatus)) {
    return NextResponse.json(
      { error: `Ungültiger Übergang: ${run.status} → ${newStatus}` },
      { status: 400 },
    );
  }

  const updateData: Record<string, unknown> = { status: newStatus };

  if (newStatus === "FREIGEGEBEN") {
    updateData.approved_by = auth.userId;
    updateData.approved_at = new Date().toISOString();
  }

  const { data, error } = await auth.supabase
    .from("monthly_credit_runs")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}
