"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useDealsRatio } from "../hooks/use-deals-ratio";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

const SEGMENTS = [
  { key: "won", tKey: "won" as const, color: "#3DD28F", bgClass: "bg-success" },
  { key: "lost", tKey: "lost" as const, color: "#EB5757", bgClass: "bg-error" },
  { key: "open", tKey: "open" as const, color: "#4474F9", bgClass: "bg-primary" },
] as const;

export function DealsRatioChart() {
  const t = useTranslations("dashboard");
  const { data, isLoading } = useDealsRatio();
  const ratio = data?.data;

  const chartData =
    ratio && (ratio.won > 0 || ratio.lost > 0 || ratio.open > 0)
      ? SEGMENTS.map((s) => ({ name: t(s.tKey), value: ratio[s.key], color: s.color }))
      : [];

  const total = chartData.reduce((s, d) => s + d.value, 0);

  if (isLoading) {
    return (
      <div className="flex flex-col rounded-lg border border-border bg-surface p-4">
        <Skeleton className="mb-3 h-5 w-40 rounded" />
        <Skeleton className="mx-auto h-44 w-44 rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-lg border border-border bg-surface p-4">
      <div className="mb-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-text-tertiary">{t("dealOutcomes")}</p>
        <h3 className="mt-0.5 text-xs font-medium text-text-primary">{t("wonVsLostVsOpen")}</h3>
      </div>

      {chartData.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
            <TrendingUp size={20} className="text-text-tertiary" />
          </div>
          <p className="mt-3 text-sm font-medium text-text-secondary">{t("noDealsData")}</p>
        </div>
      ) : (
        <div className="flex items-center gap-6">
          <div className="relative h-44 w-44 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number | undefined, _name, props) => [
                    `${value ?? 0} ${t("deals")}`,
                    props.payload?.name ?? "",
                  ]}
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
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold leading-none text-text-primary">{total}</span>
              <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-text-tertiary">
                {t("total")}
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-col gap-3">
            {SEGMENTS.map((seg) => {
              const val = ratio?.[seg.key] ?? 0;
              const pct = total > 0 ? Math.round((val / total) * 100) : 0;
              return (
                <div key={seg.key} className="flex items-center gap-3">
                  <span
                    className={cn("h-2.5 w-2.5 rounded-full", seg.bgClass)}
                  />
                  <div className="flex flex-col">
                    <span className="text-[13px] font-semibold leading-none text-text-primary">
                      {val} <span className="font-normal text-text-tertiary">({pct}%)</span>
                    </span>
                    <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-text-tertiary">
                      {t(seg.tKey)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
