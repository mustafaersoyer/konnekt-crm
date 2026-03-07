"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useRevenueChart } from "../hooks/use-revenue-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { TrendingUp } from "lucide-react";

const periods = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "12m", label: "12M" },
];

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `€${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1000) return `€${(value / 1000).toFixed(0)}k`;
  return `€${value.toFixed(0)}`;
}

function formatDate(dateStr: string, period: string): string {
  const date = new Date(dateStr);
  if (period === "12m") {
    return date.toLocaleDateString("en-US", { month: "short" });
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function RevenueChart() {
  const t = useTranslations("dashboard");
  const [period, setPeriod] = useState("30d");
  const { data, isLoading } = useRevenueChart(period);
  const points = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-4">
        <div className="mb-4 flex items-center justify-between">
          <Skeleton className="h-4 w-32 rounded" />
          <Skeleton className="h-6 w-32 rounded-md" />
        </div>
        <Skeleton className="h-44 w-full rounded-lg" />
      </div>
    );
  }

  const totalRevenue = points.reduce((sum, p) => sum + p.revenue, 0);

  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-4">
      <div className="mb-1 flex items-start justify-between">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-text-tertiary">{t("revenue")}</div>
          {totalRevenue > 0 && (
            <div className="font-mono-num mt-0.5 text-xl font-bold tracking-tight text-text-primary">
              {formatCurrency(totalRevenue)}
            </div>
          )}
          <div className="mt-0.5 text-[10px] text-text-tertiary">
            {period === "7d" ? t("last7Days") : period === "30d" ? t("last30Days") : period === "90d" ? t("last90Days") : t("last12Months")}
          </div>
        </div>
        <div className="flex gap-0.5 rounded-md border border-border bg-muted p-0.5">
          {periods.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPeriod(p.value)}
              className={cn(
                "rounded px-2 py-1 text-[10px] font-semibold transition-all duration-200",
                period === p.value
                  ? "bg-surface text-text-primary"
                  : "text-text-tertiary hover:text-text-secondary",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {points.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
            <TrendingUp size={16} className="text-text-tertiary" />
          </div>
          <p className="mt-2 text-xs font-medium text-text-secondary">{t("noRevenueData")}</p>
          <p className="mt-0.5 text-[10px] text-text-tertiary">{t("noRevenueDataHint")}</p>
        </div>
      ) : (
        <div className="mt-3 flex-1" style={{ minHeight: 200, width: "100%" }}>
          <ResponsiveContainer width="99%" height={200}>
            <AreaChart data={points} margin={{ top: 4, right: 4, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4474F9" stopOpacity={0.25} />
                  <stop offset="50%" stopColor="#4474F9" stopOpacity={0.08} />
                  <stop offset="100%" stopColor="#4474F9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="var(--color-border-subtle)"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="date"
                tickFormatter={(v) => formatDate(v, period)}
                tick={{ fontSize: 9, fill: "var(--color-text-tertiary)" }}
                axisLine={false}
                tickLine={false}
                tickMargin={6}
              />
              <YAxis
                tickFormatter={formatCurrency}
                tick={{ fontSize: 9, fill: "var(--color-text-tertiary)" }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                formatter={(value: number | undefined) => [
                  `€${(value ?? 0).toLocaleString()}`,
                  t("revenue"),
                ]}
                labelFormatter={(label) => formatDate(label, period)}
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
                cursor={{ stroke: "var(--color-primary)", strokeWidth: 1, strokeDasharray: "4 4" }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#4474F9"
                strokeWidth={1.5}
                fill="url(#revenueGrad)"
                dot={false}
                activeDot={{
                  r: 4,
                  fill: "#4474F9",
                  stroke: "#25262E",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
