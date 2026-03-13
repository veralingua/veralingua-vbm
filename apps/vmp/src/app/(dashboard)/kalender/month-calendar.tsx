"use client";

import Link from "next/link";
import type { CalendarOrder } from "./page";
import { STATUS_STYLES, STATUS_LABELS, ORDER_TYPE_LABELS } from "@/types/order";
import type { OrderStatus, OrderType } from "@/types/order";

const WEEKDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

interface MonthCalendarProps {
  orders: CalendarOrder[];
  year: number;
  month: number; // 0-based
}

function getDaysInMonth(year: number, month: number): Date[] {
  const days: Date[] = [];
  const d = new Date(year, month, 1);
  while (d.getMonth() === month) {
    days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

function getCalendarGrid(year: number, month: number): (Date | null)[][] {
  const days = getDaysInMonth(year, month);
  const firstDay = days[0].getDay();
  // Convert Sunday=0 to Monday-start: Mo=0, Di=1, ..., So=6
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  const grid: (Date | null)[][] = [];
  let week: (Date | null)[] = [];

  // Fill leading nulls
  for (let i = 0; i < startOffset; i++) {
    week.push(null);
  }

  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      grid.push(week);
      week = [];
    }
  }

  // Fill trailing nulls
  if (week.length > 0) {
    while (week.length < 7) {
      week.push(null);
    }
    grid.push(week);
  }

  return grid;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function MonthCalendar({ orders, year, month }: MonthCalendarProps) {
  const grid = getCalendarGrid(year, month);
  const today = new Date();

  // Group orders by date
  const ordersByDate = new Map<string, CalendarOrder[]>();
  for (const order of orders) {
    if (!order.scheduled_start) continue;
    const d = new Date(order.scheduled_start);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    if (!ordersByDate.has(key)) ordersByDate.set(key, []);
    ordersByDate.get(key)!.push(order);
  }

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="px-2 py-2 text-center text-xs font-medium text-zinc-500"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      {grid.map((week, wi) => (
        <div
          key={wi}
          className="grid grid-cols-7 border-b border-zinc-100 last:border-0 dark:border-zinc-800"
        >
          {week.map((day, di) => {
            if (!day) {
              return (
                <div
                  key={di}
                  className="min-h-[100px] border-r border-zinc-100 bg-zinc-50/50 p-1 last:border-0 dark:border-zinc-800 dark:bg-zinc-950/30"
                />
              );
            }

            const dateKey = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
            const dayOrders = ordersByDate.get(dateKey) ?? [];
            const isToday = isSameDay(day, today);
            const isWeekend = di >= 5;

            return (
              <div
                key={di}
                className={`min-h-[100px] border-r border-zinc-100 p-1 last:border-0 dark:border-zinc-800 ${
                  isWeekend
                    ? "bg-zinc-50/80 dark:bg-zinc-950/20"
                    : ""
                }`}
              >
                <div
                  className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                    isToday
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {day.getDate()}
                </div>
                <div className="space-y-0.5">
                  {dayOrders.slice(0, 3).map((order) => (
                    <Link
                      key={order.id}
                      href={`/auftraege/${order.id}`}
                      className={`block truncate rounded px-1 py-0.5 text-[10px] font-medium leading-tight transition-opacity hover:opacity-80 ${STATUS_STYLES[order.status as OrderStatus]}`}
                      title={`${order.client?.name ?? ""} – ${ORDER_TYPE_LABELS[order.type as OrderType] ?? order.type} (${STATUS_LABELS[order.status as OrderStatus]})`}
                    >
                      {formatTime(order.scheduled_start)}{" "}
                      {order.client?.name ?? "–"}
                    </Link>
                  ))}
                  {dayOrders.length > 3 && (
                    <div className="px-1 text-[10px] font-medium text-zinc-400">
                      +{dayOrders.length - 3} weitere
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function formatTime(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
