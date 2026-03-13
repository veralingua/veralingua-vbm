import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const user = await requireAuth();
  const supabase = await createServerSupabaseClient();

  // Load dashboard stats in parallel
  const today = new Date().toISOString().split("T")[0];
  const todayStart = `${today}T00:00:00`;
  const todayEnd = `${today}T23:59:59`;

  const [openOrdersRes, activeEmployeesRes, todayOrdersRes, pendingTimesheetsRes] =
    await Promise.all([
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .not("status", "in", '("BEZAHLT","STORNIERT","ABGERECHNET")'),
      supabase
        .from("employees")
        .select("id", { count: "exact", head: true })
        .eq("status", "AKTIV"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .gte("scheduled_start", todayStart)
        .lte("scheduled_start", todayEnd)
        .not("status", "in", '("STORNIERT","BEZAHLT")'),
      supabase
        .from("timesheets")
        .select("id", { count: "exact", head: true })
        .in("status", ["AUSSTEHEND", "EINGEREICHT"]),
    ]);

  const openOrders = openOrdersRes.count ?? 0;
  const activeEmployees = activeEmployeesRes.count ?? 0;
  const todayOrders = todayOrdersRes.count ?? 0;
  const pendingTimesheets = pendingTimesheetsRes.count ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Dashboard
        </h1>
        <p className="text-sm text-zinc-500">
          Willkommen, {user.displayName}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Offene Aufträge" value={String(openOrders)} />
        <StatCard label="Aktive Mitarbeiter" value={String(activeEmployees)} />
        <StatCard label="Heutige Einsätze" value={String(todayOrders)} />
        <StatCard label="Nachweise offen" value={String(pendingTimesheets)} />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-sm font-medium text-zinc-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
        {value}
      </p>
    </div>
  );
}
