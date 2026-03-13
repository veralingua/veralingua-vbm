import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, isApiError, parseJsonBody } from "@/lib/api-auth";
import { STATUS_TRANSITIONS } from "@/types/order";
import type { OrderStatus } from "@/types/order";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const auth = await requireApiAuth("backoffice");
  if (isApiError(auth)) return auth;

  const body = await parseJsonBody(request);
  if (body instanceof NextResponse) return body;

  const newStatus = body.status as OrderStatus;

  if (!newStatus) {
    return NextResponse.json(
      { error: "Feld 'status' fehlt" },
      { status: 400 },
    );
  }

  // Get current order to validate transition
  const { data: order, error: fetchError } = await auth.supabase
    .from("orders")
    .select("status")
    .eq("id", id)
    .single<{ status: OrderStatus }>();

  if (fetchError || !order) {
    return NextResponse.json(
      { error: "Auftrag nicht gefunden" },
      { status: 404 },
    );
  }

  const currentStatus = order.status;
  const allowed = STATUS_TRANSITIONS[currentStatus] ?? [];

  if (!allowed.includes(newStatus)) {
    return NextResponse.json(
      {
        error: `Ungültiger Statusübergang: ${currentStatus} → ${newStatus}. Erlaubt: ${allowed.join(", ") || "keine"}`,
      },
      { status: 400 },
    );
  }

  const { data, error } = await auth.supabase
    .from("orders")
    .update({ status: newStatus })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}
