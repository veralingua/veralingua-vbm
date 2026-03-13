import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, isApiError, parseJsonBody } from "@/lib/api-auth";

export async function GET() {
  const auth = await requireApiAuth("backoffice");
  if (isApiError(auth)) return auth;

  const { data, error } = await auth.supabase
    .from("monthly_credit_runs")
    .select("*")
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false });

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

  const month = Number(body.period_month);
  const year = Number(body.period_year);

  if (!month || !year || month < 1 || month > 12 || !Number.isInteger(month) || !Number.isInteger(year)) {
    return NextResponse.json(
      { error: "Ungültiger Zeitraum" },
      { status: 400 },
    );
  }

  // Check for existing run
  const { data: existing } = await auth.supabase
    .from("monthly_credit_runs")
    .select("id")
    .eq("period_month", month)
    .eq("period_year", year)
    .single();

  if (existing) {
    return NextResponse.json(
      { error: `Abrechnungslauf für ${month}/${year} existiert bereits` },
      { status: 409 },
    );
  }

  const { data, error } = await auth.supabase
    .from("monthly_credit_runs")
    .insert({ period_month: month, period_year: year, status: "ENTWURF" })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Auto-generate credits from completed orders in this period
  const periodStart = new Date(year, month - 1, 1).toISOString();
  const periodEnd = new Date(year, month, 0, 23, 59, 59).toISOString();

  const { data: completedOrders } = await auth.supabase
    .from("orders")
    .select("id, assigned_employee_id, type, billing_type, scheduled_start, scheduled_end, source_language, target_language, client:clients(name)")
    .in("status", ["GEPRUEFT", "ABGERECHNET"])
    .not("assigned_employee_id", "is", null)
    .gte("scheduled_start", periodStart)
    .lte("scheduled_start", periodEnd);

  if (completedOrders?.length) {
    // Load JVEG rates
    const { data: rates } = await auth.supabase.from("jveg_rates").select("key, value");
    const rateMap = new Map<string, number>();
    for (const r of rates ?? []) {
      rateMap.set(r.key as string, Number(r.value));
    }

    // Group orders by employee
    const byEmployee = new Map<string, typeof completedOrders>();
    for (const order of completedOrders) {
      const empId = order.assigned_employee_id as string;
      if (!byEmployee.has(empId)) byEmployee.set(empId, []);
      byEmployee.get(empId)!.push(order);
    }

    const creditInserts = [];

    for (const [empId, empOrders] of byEmployee) {
      const lineItems = empOrders.map((o) => {
        const start = o.scheduled_start ? new Date(o.scheduled_start as string) : null;
        const end = o.scheduled_end ? new Date(o.scheduled_end as string) : null;
        const hours = start && end
          ? Math.max(1, (end.getTime() - start.getTime()) / 3600000)
          : 1;

        const rate = rateMap.get("Q1_hourly") ?? 75;
        const amount = Math.round(hours * rate * 100) / 100;
        const clientObj = o.client as unknown as { name: string } | null;

        return {
          order_id: o.id,
          description: `${clientObj?.name ?? "–"}: ${o.source_language} → ${o.target_language}`,
          hours: Math.round(hours * 100) / 100,
          rate,
          amount,
          jveg_para: o.billing_type === "JVEG" ? "§9" : null,
        };
      });

      const grossAmount = lineItems.reduce((sum, li) => sum + li.amount, 0);

      creditInserts.push({
        credit_run_id: data.id,
        employee_id: empId,
        gross_amount: Math.round(grossAmount * 100) / 100,
        tax_type: "KEINE",
        line_items: lineItems,
      });
    }

    if (creditInserts.length > 0) {
      const { error: creditError } = await auth.supabase
        .from("credits")
        .insert(creditInserts);

      if (creditError) {
        // Credit run was created but credits failed – log but don't fail the whole request
        console.error("Failed to auto-generate credits:", creditError.message);
      }
    }
  }

  return NextResponse.json(data, { status: 201 });
}
