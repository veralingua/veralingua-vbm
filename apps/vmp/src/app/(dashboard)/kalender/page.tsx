import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { CalendarView } from "./calendar-view";

interface SearchParams {
  monat?: string;
  ansicht?: string;
}

interface PageProps {
  searchParams: Promise<SearchParams>;
}

export default async function KalenderPage({ searchParams }: PageProps) {
  await requireAuth("backoffice");
  const params = await searchParams;
  const supabase = await createServerSupabaseClient();

  // Parse month from query or use current
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth(); // 0-based

  if (params.monat) {
    const [y, m] = params.monat.split("-").map(Number);
    if (y && m) {
      year = y;
      month = m - 1;
    }
  }

  const view = params.ansicht === "ressourcen" ? "ressourcen" : "monat";

  // Load orders for the visible range (prev month last week to next month first week)
  const rangeStart = new Date(year, month, -6);
  const rangeEnd = new Date(year, month + 1, 7);

  const { data: orders } = await supabase
    .from("orders")
    .select(
      "id, status, type, source_language, target_language, scheduled_start, scheduled_end, location_address, client:clients(id, name), assigned_employee:employees(id, name)",
    )
    .not("status", "eq", "STORNIERT")
    .gte("scheduled_start", rangeStart.toISOString())
    .lte("scheduled_start", rangeEnd.toISOString())
    .order("scheduled_start");

  // Load employees for resource view
  const { data: employees } = await supabase
    .from("employees")
    .select("id, name, status, languages")
    .eq("status", "AKTIV")
    .order("name");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Kalender
        </h1>
        <p className="text-sm text-zinc-500">Aufträge &amp; Ressourcenplanung</p>
      </div>
      <CalendarView
        orders={(orders ?? []) as unknown as CalendarOrder[]}
        employees={(employees ?? []) as unknown as CalendarEmployee[]}
        initialYear={year}
        initialMonth={month}
        initialView={view}
      />
    </div>
  );
}

export interface CalendarOrder {
  id: string;
  status: string;
  type: string;
  source_language: string;
  target_language: string;
  scheduled_start: string | null;
  scheduled_end: string | null;
  location_address: string | null;
  client: { id: string; name: string } | null;
  assigned_employee: { id: string; name: string } | null;
}

export interface CalendarEmployee {
  id: string;
  name: string;
  status: string;
  languages: string[];
}
