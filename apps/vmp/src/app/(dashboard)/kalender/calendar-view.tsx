"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CalendarOrder, CalendarEmployee } from "./page";
import { MonthCalendar } from "./month-calendar";
import { ResourceGrid } from "./resource-grid";

type ViewMode = "monat" | "ressourcen";

const MONTH_NAMES = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

interface CalendarViewProps {
  orders: CalendarOrder[];
  employees: CalendarEmployee[];
  initialYear: number;
  initialMonth: number;
  initialView: ViewMode;
}

export function CalendarView({
  orders,
  employees,
  initialYear,
  initialMonth,
  initialView,
}: CalendarViewProps) {
  const router = useRouter();
  const [view, setView] = useState<ViewMode>(initialView);
  const year = initialYear;
  const month = initialMonth;

  function navigateMonth(delta: number) {
    const d = new Date(year, month + delta, 1);
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    router.push(`/kalender?monat=${m}&ansicht=${view}`);
  }

  function switchView(v: ViewMode) {
    setView(v);
    const m = `${year}-${String(month + 1).padStart(2, "0")}`;
    router.push(`/kalender?monat=${m}&ansicht=${v}`);
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateMonth(-1)}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            ←
          </button>
          <h2 className="min-w-[180px] text-center text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {MONTH_NAMES[month]} {year}
          </h2>
          <button
            onClick={() => navigateMonth(1)}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            →
          </button>
          <button
            onClick={() => {
              const now = new Date();
              const m = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
              router.push(`/kalender?monat=${m}&ansicht=${view}`);
            }}
            className="ml-2 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            Heute
          </button>
        </div>

        <div className="flex rounded-lg border border-zinc-300 dark:border-zinc-700">
          <button
            onClick={() => switchView("monat")}
            className={`rounded-l-lg px-4 py-1.5 text-sm font-medium transition-colors ${
              view === "monat"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            }`}
          >
            Monatsansicht
          </button>
          <button
            onClick={() => switchView("ressourcen")}
            className={`rounded-r-lg px-4 py-1.5 text-sm font-medium transition-colors ${
              view === "ressourcen"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            }`}
          >
            Ressourcen
          </button>
        </div>
      </div>

      {/* View */}
      {view === "monat" ? (
        <MonthCalendar orders={orders} year={year} month={month} />
      ) : (
        <ResourceGrid
          orders={orders}
          employees={employees}
          year={year}
          month={month}
        />
      )}
    </div>
  );
}
