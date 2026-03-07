"use client";

import { FileText, Phone, Mail, Calendar, Zap, Activity } from "lucide-react";
import { useRecentActivity } from "../hooks/use-recent-activity";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

type TypeCfg = { icon: React.ComponentType<{ size?: number; className?: string }>; color: string; bg: string };

const typeConfig: Record<string, TypeCfg> = {
  note: { icon: FileText, color: "text-primary", bg: "bg-primary/10" },
  call: { icon: Phone, color: "text-entity-contacts", bg: "bg-entity-contacts/10" },
  email: { icon: Mail, color: "text-entity-deals", bg: "bg-entity-deals/10" },
  meeting: { icon: Calendar, color: "text-entity-companies", bg: "bg-entity-companies/10" },
  task: { icon: FileText, color: "text-entity-tasks", bg: "bg-entity-tasks/10" },
  system: { icon: Zap, color: "text-text-tertiary", bg: "bg-muted" },
};

const DEFAULT_TYPE_CFG: TypeCfg = typeConfig.system!;

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function RecentActivityWidget() {
  const t = useTranslations("dashboard");
  const { data, isLoading } = useRecentActivity();
  const items = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-4">
        <Skeleton className="mb-3 h-5 w-32 rounded" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 py-3">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <div className="flex flex-1 flex-col gap-1">
              <Skeleton className="h-4 w-3/4 rounded" />
              <Skeleton className="h-3 w-1/2 rounded" />
            </div>
            <Skeleton className="h-3 w-12 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-4">
      <div className="mb-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-text-tertiary">{t("recentActivity")}</p>
        <h3 className="mt-0.5 text-xs font-medium text-text-primary">{t("recentActivityDescription")}</h3>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
            <Activity size={20} className="text-text-tertiary" />
          </div>
          <p className="mt-3 text-sm font-medium text-text-secondary">{t("noRecentActivity")}</p>
          <p className="mt-1 text-xs text-text-tertiary">{t("noRecentActivityHint")}</p>
        </div>
      ) : (
        <div className="relative flex flex-col">
          {/* Timeline line */}
          <div className="absolute bottom-0 left-[19px] top-0 w-px bg-border-subtle" />

          {items.slice(0, 8).map((item, idx) => {
            const cfg = typeConfig[item.type] ?? DEFAULT_TYPE_CFG;
            const Icon = cfg.icon;
            const isLast = idx === Math.min(items.length, 8) - 1;

            return (
              <div
                key={item.id}
                className={cn(
                  "relative flex items-start gap-3 py-2.5 transition-colors duration-100",
                  !isLast && "pb-3",
                )}
              >
                <div className={cn("relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", cfg.bg)}>
                  <Icon size={14} className={cfg.color} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col pt-0.5">
                  <span className="truncate text-[13px] font-medium text-text-primary">
                    {item.title ?? t("newActivity", { type: item.type })}
                  </span>
                  {item.body && (
                    <span className="mt-0.5 line-clamp-1 text-[12px] text-text-tertiary">
                      {item.body}
                    </span>
                  )}
                </div>
                <span className="shrink-0 pt-1 text-[11px] tabular-nums text-text-tertiary">
                  {timeAgo(item.createdAt)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
