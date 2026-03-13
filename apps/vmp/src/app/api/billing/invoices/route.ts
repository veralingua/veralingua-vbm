import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, isApiError, parseJsonBody } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth("backoffice");
  if (isApiError(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month");
  const year = searchParams.get("year");

  let query = auth.supabase
    .from("client_invoices")
    .select("*, client:clients(id, name)")
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false });

  if (month) query = query.eq("period_month", Number(month));
  if (year) query = query.eq("period_year", Number(year));

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth("admin");
  if (isApiError(auth)) return auth;

  const body = await parseJsonBody(request);
  if (body instanceof NextResponse) return body;

  if (!body.client_id) {
    return NextResponse.json(
      { error: "Kunde ist ein Pflichtfeld" },
      { status: 400 },
    );
  }

  const { data, error } = await auth.supabase
    .from("client_invoices")
    .insert({
      client_id: body.client_id,
      period_month: body.period_month,
      period_year: body.period_year,
      order_ids: body.order_ids ?? [],
      net_amount: body.net_amount ?? 0,
      tax_amount: body.tax_amount ?? 0,
      gross_amount: body.gross_amount ?? 0,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 201 });
}
