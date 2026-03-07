"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { usePipelineFunnel } from "../hooks/use-pipeline-funnel";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "next-intl";
import { Target } from "lucide-react";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function PipelineFunnel() {
  const t = useTranslations("dashboard");
  const { data, isLoading } = usePipelineFunnel();
  const stages = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-4">
        <Skeleton className="mb-3 h-5 w-32 rounded" />
        <Skeleton className="h-52 w-full rounded-lg" />
      </div>
    );
  }

  if (stages.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-lg border border-border bg-surface p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
          <Target size={20} className="text-text-tertiary" />
        </div>
        <p className="mt-3 text-sm font-medium text-text-secondary">{t("noPipelineConfigured")}</p>
        <p className="mt-1 text-xs text-text-tertiary">{t("noPipelineHint")}</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-4">
      <div className="border-b border-border px-3 py-2">
        <p className="text-[10.5px] font-medium uppercase tracking-wider text-text-tertiary">{t("pipelineFunnel")}</p>
        <h3 className="mt-0.5 text-[11px] text-text-secondary">
            {t("dealsAcrossStages", { deals: stages.reduce((s, st) => s + (st.dealCount ?? 0), 0), stages: stages.length })}
        </h3>
      </div>
      <div className="flex-1" style={{ minHeight: 200, width: "100%" }}>
        <ResponsiveContainer width="99%" height={200}>
          <BarChart data={stages} layout="vertical" margin={{ top: 0, right: 4, left: 0, bottom: 0 }}>
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="stageName"
              width={100}
              tick={{ fontSize: 12, fill: "var(--color-text-secondary)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(value, _name, item) => {
                const payload = (item?.payload ?? item) as { totalValue?: number } | undefined;
                const numValue = typeof value === "number" ? value : 0;
                return [`${numValue} ${t("deals")} · ${formatCurrency(payload?.totalValue ?? 0)}`, ""];
              }}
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
            <Bar dataKey="dealCount" radius={[0, 6, 6, 0]} maxBarSize={26}>
              {stages.map((stage) => (
                <Cell key={stage.stageId} fill={stage.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
