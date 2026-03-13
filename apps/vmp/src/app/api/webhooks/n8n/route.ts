import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  // Verify webhook secret
  const secret = request.headers.get("x-n8n-secret");
  if (!process.env.N8N_WEBHOOK_SECRET || secret !== process.env.N8N_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { action, payload } = body as { action: string; payload: Record<string, unknown> };

  if (!action || !payload) {
    return NextResponse.json({ error: "Missing action or payload" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();

  switch (action) {
    case "email_sent": {
      await supabase.from("communications").insert({
        type: "EMAIL",
        recipient_type: payload.recipient_type,
        recipient_id: (payload.recipient_id as string) ?? null,
        trigger: payload.trigger,
        sent_at: new Date().toISOString(),
        status: payload.success ? "GESENDET" : "FEHLER",
        payload: (payload.details as Record<string, unknown>) ?? {},
      });
      break;
    }

    case "qualification_expiring": {
      await supabase.from("communications").insert({
        type: "EMAIL",
        recipient_type: "ADMIN",
        recipient_id: null,
        trigger: "QUALIFIKATION_ABLAUF",
        sent_at: new Date().toISOString(),
        status: "GESENDET",
        payload: {
          employee_ids: payload.employee_ids,
          count: payload.count,
        },
      });
      break;
    }

    case "billing_completed": {
      if (payload.credit_run_id) {
        await supabase
          .from("monthly_credit_runs")
          .update({ status: "VERSENDET" })
          .eq("id", payload.credit_run_id as string);
      }
      break;
    }

    default:
      return NextResponse.json(
        { error: `Unknown action: ${action}` },
        { status: 400 },
      );
  }

  return NextResponse.json({ ok: true });
}
