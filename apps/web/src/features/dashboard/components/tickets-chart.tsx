"use client";

import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useTicketsBreakdown } from "../hooks/use-tickets-breakdown";
import { Skeleton } from "@/components/ui/skeleton";
import { LifeBuoy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

const STATUS_CONFIG: Record<string, { tKey: string; color: string; bgClass: string }> = {
  open: { tKey: "ticketOpen", color: "#4474F9", bgClass: "bg-primary" },
  in_progress: { tKey: "ticketInProgress", color: "#EE6723", bgClass: "bg-entity-tickets" },
  waiting: { tKey: "ticketWaiting", color: "#6C6D7A", bgClass: "bg-text-tertiary" },
  resolved: { tKey: "ticketResolved", color: "#3DD28F", bgClass: "bg-success" },
  closed: { tKey: "ticketClosed", color: "#33343D", bgClass: "bg-text-secondary" },
};

const STATUS_ORDER = ["open", "in_progress", "waiting", "resolved", "closed"];

export function TicketsChart() {
  const t = useTranslations("dashboard");
  const { data, isLoading } = useTicketsBreakdown();
  const byStatus = data?.data?.byStatus ?? {};

  const chartData = STATUS_ORDER.map((status) => ({
    status,
    name: STATUS_CONFIG[status] ? t(STATUS_CONFIG[status].tKey) : status,
    count: byStatus[status] ?? 0,
    color: STATUS_CONFIG[status]?.color ?? "#A8A29E",
  }));

  const total = chartData.reduce((s, d) => s + d.count, 0);

  if (isLoading) {
    return (
      <div className="flex flex-col rounded-lg border border-border bg-surface p-4">
        <Skeleton className="mb-3 h-5 w-40 rounded" />
        <Skeleton className="h-44 w-full rounded-lg" />
      </div>
    );
  }

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
          <LifeBuoy size={20} className="text-text-tertiary" />
        </div>
        <p className="mt-3 text-sm font-medium text-text-secondary">{t("noTicketsYet")}</p>
        <p className="mt-1 text-xs text-text-tertiary">{t("noTicketsHint")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-lg border border-border bg-surface p-4">
      <div className="mb-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-text-tertiary">{t("ticketsByStatus")}</p>
        <h3 className="mt-0.5 text-xs font-medium text-text-primary">{t("totalTickets", { count: total })}</h3>
      </div>

      <div className="mt-2" style={{ minHeight: 160, width: "100%" }}>
        <ResponsiveContainer width="99%" height={160}>
          <BarChart data={chartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: "var(--color-text-tertiary)" }}
              axisLine={false}
              tickLine={false}
              tickMargin={6}
            />
            <Tooltip
              formatter={(value: number | undefined) => [`${value ?? 0} ${t("tickets")}`, ""]}
              contentStyle={{
                backgroundColor: "#2C2D36",
                borderColor: "rgba(255,255,255,0.07)",
                borderRadius: "6px",
                fontSize: "11px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
                border: "1px solid rgba(255,255,255,0.07)",
                color: "#ECEDF0",
              }}
              labelStyle={{ color: "#A0A1AE", fontSize: "10px" }}
              cursor={{ fill: "var(--color-primary-muted)", radius: 6 }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={36}>
              {chartData.map((entry) => (
                <Cell key={entry.status} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Inline legend */}
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
        {chartData
          .filter((d) => d.count > 0)
          .map((d) => (
            <div key={d.status} className="flex items-center gap-1.5">
              <span
                className={cn("h-2 w-2 rounded-full", STATUS_CONFIG[d.status]?.bgClass ?? "bg-text-tertiary")}
              />
              <span className="text-[11px] text-text-tertiary">
                {d.name}: <span className="font-semibold text-text-secondary">{d.count}</span>
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}
