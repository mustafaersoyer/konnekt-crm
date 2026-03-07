"use client";

import {
  Users,
  Building2,
  TrendingUp,
  CheckSquare,
  LifeBuoy,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Skeleton } from "@/components/ui/skeleton";
import { useOverview } from "../hooks/use-overview";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { RevenueChart } from "./revenue-chart";
import { PipelineFunnel } from "./pipeline-funnel";
import { DealsRatioChart } from "./deals-ratio-chart";
import { TicketsChart } from "./tickets-chart";
import { UpcomingTasksWidget } from "./upcoming-tasks-widget";
import { RecentActivityWidget } from "./recent-activity-widget";

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `€${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `€${(value / 1_000).toFixed(1)}k`;
  return `€${value}`;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function Stat({
  label,
  value,
  icon: Icon,
  color,
  href,
  badge,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  href: string;
  badge?: { text: string; variant: "warning" | "error" | "success" };
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors duration-100 hover:bg-surface"
    >
      <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md", color)}>
        <Icon size={14} />
      </div>
      <div className="flex flex-1 items-baseline justify-between">
        <span className="text-[12px] text-text-secondary">{label}</span>
        <div className="flex items-baseline gap-2">
          {badge && (
            <span className={cn(
              "rounded px-1.5 py-0.5 text-[10px] font-semibold",
              badge.variant === "error" && "bg-error/15 text-error",
              badge.variant === "warning" && "bg-warning/15 text-warning",
              badge.variant === "success" && "bg-success/15 text-success",
            )}>
              {badge.text}
            </span>
          )}
          <span className="font-mono-num text-[14px] font-semibold text-text-primary">
            {value}
          </span>
        </div>
      </div>
    </Link>
  );
}

function StatsSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-surface">
      <div className="border-b border-border px-3 py-2">
        <Skeleton className="h-3 w-20 rounded" />
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-3 py-2.5">
            <Skeleton className="h-7 w-7 rounded-md" />
            <Skeleton className="h-3 flex-1 rounded" />
            <Skeleton className="h-4 w-10 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardOverview() {
  const t = useTranslations("dashboard");
  const tNav = useTranslations("navigation");
  const { data, isLoading } = useOverview();
  const overview = data?.data ?? {
    totalContacts: 0,
    totalCompanies: 0,
    openDeals: 0,
    openDealValue: 0,
    wonRevenue: 0,
    openTasks: 0,
    overdueTasks: 0,
    openTickets: 0,
  };

  return (
    <div className="flex flex-col">
      <Header breadcrumbs={[{ label: tNav("home") }]} />

      <div className="flex flex-col gap-4 p-4">
        {/* Top row: key numbers */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border bg-surface p-4">
                <Skeleton className="h-3 w-16 rounded" />
                <Skeleton className="mt-2 h-7 w-24 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-lg border border-border bg-surface p-4">
              <div className="text-[10.5px] font-medium uppercase tracking-wider text-text-tertiary">{t("pipeline")}</div>
              <div className="font-mono-num mt-1 text-[22px] font-bold leading-none text-text-primary">
                {formatCurrency(overview.openDealValue)}
              </div>
              <div className="mt-1.5 text-[11px] text-text-tertiary">{t("activeDeals", { count: overview.openDeals })}</div>
            </div>
            <div className="rounded-lg border border-border bg-surface p-4">
              <div className="text-[10.5px] font-medium uppercase tracking-wider text-text-tertiary">{t("revenue")}</div>
              <div className="font-mono-num mt-1 text-[22px] font-bold leading-none text-success">
                {formatCurrency(overview.wonRevenue)}
              </div>
              <div className="mt-1.5 flex items-center gap-1 text-[11px] text-success">
                <ArrowUpRight size={10} /> {t("wonDeals")}
              </div>
            </div>
            <div className="rounded-lg border border-border bg-surface p-4">
              <div className="text-[10.5px] font-medium uppercase tracking-wider text-text-tertiary">{tNav("contacts")}</div>
              <div className="font-mono-num mt-1 text-[22px] font-bold leading-none text-text-primary">
                {formatNumber(overview.totalContacts)}
              </div>
              <div className="mt-1.5 text-[11px] text-text-tertiary">{t("companiesCount", { count: formatNumber(overview.totalCompanies) })}</div>
            </div>
            <div className="rounded-lg border border-border bg-surface p-4">
              <div className="text-[10.5px] font-medium uppercase tracking-wider text-text-tertiary">{tNav("tasks")}</div>
              <div className="font-mono-num mt-1 text-[22px] font-bold leading-none text-text-primary">
                {overview.openTasks}
              </div>
              {overview.overdueTasks > 0 ? (
                <div className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error">
                  <AlertTriangle size={10} /> {t("overdueCount", { count: overview.overdueTasks })}
                </div>
              ) : (
                <div className="mt-1.5 text-[11px] text-text-tertiary">{t("allOnTrack")}</div>
              )}
            </div>
          </div>
        )}

        {/* Stats panel + Revenue chart */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
          {/* Left: stats list */}
          {isLoading ? (
            <StatsSkeleton />
          ) : (
            <div className="rounded-lg border border-border bg-surface">
              <div className="border-b border-border px-3 py-2">
                <span className="text-[10.5px] font-medium uppercase tracking-wider text-text-tertiary">{t("quickStats")}</span>
              </div>
              <div className="divide-y divide-border">
                <Stat label={tNav("contacts")} value={formatNumber(overview.totalContacts)} icon={Users} color="bg-entity-contacts/12 text-entity-contacts" href="/contacts" />
                <Stat label={tNav("companies")} value={formatNumber(overview.totalCompanies)} icon={Building2} color="bg-entity-companies/12 text-entity-companies" href="/companies" />
                <Stat label={t("openDeals")} value={overview.openDeals} icon={TrendingUp} color="bg-entity-deals/12 text-entity-deals" href="/deals" />
                <Stat
                  label={t("openTasks")}
                  value={overview.openTasks}
                  icon={CheckSquare}
                  color="bg-entity-tasks/12 text-entity-tasks"
                  href="/tasks"
                  badge={overview.overdueTasks > 0 ? { text: t("lateBadge", { count: overview.overdueTasks }), variant: "error" } : undefined}
                />
                <Stat label={tNav("tickets")} value={overview.openTickets} icon={LifeBuoy} color="bg-entity-tickets/12 text-entity-tickets" href="/tickets" />
                <Stat label={tNav("automations")} value="3" icon={Zap} color="bg-entity-automations/12 text-entity-automations" href="/automations" badge={{ text: t("active"), variant: "success" }} />
              </div>
            </div>
          )}

          {/* Right: Revenue chart */}
          <div className="lg:col-span-3"><RevenueChart /></div>
        </div>

        {/* Middle row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <PipelineFunnel />
          <DealsRatioChart />
          <TicketsChart />
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <UpcomingTasksWidget />
          <RecentActivityWidget />
        </div>
      </div>
    </div>
  );
}
