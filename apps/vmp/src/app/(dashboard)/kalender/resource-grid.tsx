"use client";

import Link from "next/link";
import type { CalendarOrder, CalendarEmployee } from "./page";
import { STATUS_STYLES, ORDER_TYPE_LABELS } from "@/types/order";
import type { OrderStatus, OrderType } from "@/types/order";

interface ResourceGridProps {
  orders: CalendarOrder[];
  employees: CalendarEmployee[];
  year: number;
  month: number; // 0-based
}

function getDaysInMonth(year: number, month: number): number[] {
  const count = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => i + 1);
}

function isWeekend(year: number, month: number, day: number): boolean {
  const d = new Date(year, month, day).getDay();
  return d === 0 || d === 6;
}

export function ResourceGrid({
  orders,
  employees,
  year,
  month,
}: ResourceGridProps) {
  const days = getDaysInMonth(year, month);
  const today = new Date();
  const isCurrentMonth =
    today.getFullYear() === year && today.getMonth() === month;
  const todayDate = today.getDate();

  // Build lookup: employeeId → day → orders
  const employeeOrders = new Map<string, Map<number, CalendarOrder[]>>();

  for (const emp of employees) {
    employeeOrders.set(emp.id, new Map());
  }

  // Unassigned orders
  const unassignedByDay = new Map<number, CalendarOrder[]>();

  for (const order of orders) {
    if (!order.scheduled_start) continue;
    const d = new Date(order.scheduled_start);
    if (d.getMonth() !== month || d.getFullYear() !== year) continue;
    const day = d.getDate();

    if (order.assigned_employee) {
      const empMap = employeeOrders.get(order.assigned_employee.id);
      if (empMap) {
        if (!empMap.has(day)) empMap.set(day, []);
        empMap.get(day)!.push(order);
      }
    } else {
      if (!unassignedByDay.has(day)) unassignedByDay.set(day, []);
      unassignedByDay.get(day)!.push(order);
    }
  }

  // Day header abbreviations
  const dayNames = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-zinc-200 dark:border-zinc-800">
            <th className="sticky left-0 z-10 min-w-[140px] bg-zinc-50 px-3 py-2 text-left text-xs font-medium text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
              Mitarbeiter
            </th>
            {days.map((day) => {
              const we = isWeekend(year, month, day);
              const isTd = isCurrentMonth && day === todayDate;
              const dow = new Date(year, month, day).getDay();
              return (
                <th
                  key={day}
                  className={`min-w-[36px] px-0.5 py-2 text-center font-medium ${
                    isTd
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : we
                        ? "bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
                        : "bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400"
                  }`}
                >
                  <div>{dayNames[dow]}</div>
                  <div>{day}</div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {/* Employee rows */}
          {employees.map((emp) => {
            const empMap = employeeOrders.get(emp.id)!;
            return (
              <tr
                key={emp.id}
                className="border-b border-zinc-100 dark:border-zinc-800"
              >
                <td className="sticky left-0 z-10 bg-white px-3 py-1.5 dark:bg-zinc-900">
                  <Link
                    href={`/mitarbeiter/${emp.id}`}
                    className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                  >
                    {emp.name}
                  </Link>
                  <div className="text-[10px] text-zinc-400">
                    {emp.languages?.slice(0, 2).join(", ")}
                  </div>
                </td>
                {days.map((day) => {
                  const we = isWeekend(year, month, day);
                  const dayOrders = empMap.get(day) ?? [];

                  return (
                    <td
                      key={day}
                      className={`px-0.5 py-1 text-center ${
                        we
                          ? "bg-zinc-50/80 dark:bg-zinc-950/20"
                          : ""
                      }`}
                    >
                      {dayOrders.map((o) => (
                        <Link
                          key={o.id}
                          href={`/auftraege/${o.id}`}
                          className={`mb-0.5 block truncate rounded px-1 py-0.5 text-[9px] font-medium leading-tight ${STATUS_STYLES[o.status as OrderStatus]}`}
                          title={`${formatTime(o.scheduled_start)} ${o.client?.name ?? ""} – ${ORDER_TYPE_LABELS[o.type as OrderType] ?? o.type}`}
                        >
                          {formatTime(o.scheduled_start)}
                        </Link>
                      ))}
                    </td>
                  );
                })}
              </tr>
            );
          })}

          {/* Unassigned row */}
          <tr className="border-t-2 border-zinc-300 dark:border-zinc-600">
            <td className="sticky left-0 z-10 bg-amber-50 px-3 py-1.5 font-medium text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
              Nicht zugewiesen
            </td>
            {days.map((day) => {
              const we = isWeekend(year, month, day);
              const dayOrders = unassignedByDay.get(day) ?? [];

              return (
                <td
                  key={day}
                  className={`px-0.5 py-1 text-center ${
                    we
                      ? "bg-amber-50/50 dark:bg-amber-950/10"
                      : "bg-amber-50/30 dark:bg-amber-950/5"
                  }`}
                >
                  {dayOrders.map((o) => (
                    <Link
                      key={o.id}
                      href={`/auftraege/${o.id}`}
                      className="mb-0.5 block truncate rounded bg-amber-200 px-1 py-0.5 text-[9px] font-medium leading-tight text-amber-900 dark:bg-amber-800/40 dark:text-amber-200"
                      title={`${formatTime(o.scheduled_start)} ${o.client?.name ?? ""} – ${ORDER_TYPE_LABELS[o.type as OrderType] ?? o.type}`}
                    >
                      {formatTime(o.scheduled_start)}
                    </Link>
                  ))}
                </td>
              );
            })}
          </tr>

          {/* Empty state */}
          {employees.length === 0 && (
            <tr>
              <td
                colSpan={days.length + 1}
                className="px-4 py-8 text-center text-zinc-400"
              >
                Keine aktiven Mitarbeiter vorhanden.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function formatTime(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
