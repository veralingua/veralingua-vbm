import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  const { data: link } = await supabase
    .from("client_users")
    .select("client_id")
    .eq("user_id", user.id)
    .single<{ client_id: string }>();

  if (!link) {
    return NextResponse.json({ error: "Kein Kunde zugeordnet" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("client_invoices")
    .select("id, period_month, period_year, net_amount, tax_amount, gross_amount, pdf_url, sent_at, paid_at")
    .eq("client_id", link.client_id)
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
