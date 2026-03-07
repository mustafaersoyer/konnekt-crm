"use client";

import { forwardRef } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Clock } from "lucide-react";
import { useDraggable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import type { DealData } from "../hooks/use-deals";

interface DealCardProps {
  deal: DealData;
  isDragging?: boolean;
  isOverlay?: boolean;
}

function daysInStage(updatedAt: string): number {
  const updated = new Date(updatedAt);
  const now = new Date();
  return Math.floor(
    (now.getTime() - updated.getTime()) / (1000 * 60 * 60 * 24)
  );
}

export const DealCard = forwardRef<
  HTMLButtonElement,
  DealCardProps & React.ButtonHTMLAttributes<HTMLButtonElement>
>(function DealCard(
  { deal, isDragging, isOverlay, className, style, ...props },
  ref
) {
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
      ref={ref}
      type="button"
      onClick={() => {
        if (!isDragging && !isOverlay) router.push(`/deals/${deal.id}`);
      }}
      className={cn(
        "w-full cursor-grab rounded-lg border border-border bg-surface p-3 text-left transition-all duration-150",
        isDragging && "opacity-30",
        isOverlay &&
          "cursor-grabbing shadow-lg ring-2 ring-primary/20 motion-safe:scale-[1.02] motion-safe:rotate-1",
        !isDragging && !isOverlay && "hover:shadow-sm",
        className
      )}
      style={style}
      {...props}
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
});

export function DraggableDealCard({ deal }: { deal: DealData }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: deal.id,
    data: { deal },
  });

  return (
    <DealCard
      ref={setNodeRef}
      deal={deal}
      isDragging={isDragging}
      {...attributes}
      {...listeners}
    />
  );
}
