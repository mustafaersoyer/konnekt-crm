"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Clock } from "lucide-react";
import type { DealData } from "../hooks/use-deals";

interface DealCardProps {
  deal: DealData;
}

function daysInStage(updatedAt: string): number {
  const updated = new Date(updatedAt);
  const now = new Date();
  return Math.floor((now.getTime() - updated.getTime()) / (1000 * 60 * 60 * 24));
}

export function DealCard({ deal }: DealCardProps) {
  const t = useTranslations("deals");
  const router = useRouter();
  const days = daysInStage(deal.updatedAt);

  const formattedValue =
    deal.value != null
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: deal.currency || "EUR",
          minimumFractionDigits: 0,
        }).format(deal.value)
      : null;

  return (
    <button
      type="button"
      onClick={() => router.push(`/deals/${deal.id}`)}
      className="w-full rounded-lg border border-border bg-surface p-3 text-left transition-all duration-150 hover:border-border"
    >
      <p className="truncate text-sm font-medium leading-tight text-text-primary">
        {deal.title}
      </p>
      {formattedValue && (
        <p className="mt-1.5 tabular-nums text-xs font-semibold text-entity-deals">
          {formattedValue}
        </p>
      )}
      <p className="mt-1 flex items-center gap-1 text-[11px] text-text-tertiary">
        <Clock size={10} />
        {t("daysInStage", { count: days })}
      </p>
    </button>
  );
}
