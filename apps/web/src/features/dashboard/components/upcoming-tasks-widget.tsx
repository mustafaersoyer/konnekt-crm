"use client";

import Link from "next/link";
import { CheckSquare, AlertTriangle, Clock, ArrowRight, CheckCircle2 } from "lucide-react";
import { useUpcomingTasks } from "../hooks/use-upcoming-tasks";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface PriorityStyle {
  color: string;
  bg: string;
  tKey: string;
}

const priorityConfig: Record<string, PriorityStyle> = {
  urgent: { color: "text-error", bg: "bg-error/10", tKey: "priorityUrgent" },
  high: { color: "text-warning", bg: "bg-warning/10", tKey: "priorityHigh" },
  medium: { color: "text-entity-deals", bg: "bg-entity-deals/10", tKey: "priorityMedium" },
  low: { color: "text-text-tertiary", bg: "bg-muted", tKey: "priorityLow" },
};

const FALLBACK_PRIORITY: PriorityStyle = { color: "text-text-tertiary", bg: "bg-muted", tKey: "priorityLow" };

function isOverdue(dateStr: string | null): boolean {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "No due date";
  const date = new Date(dateStr);
  const today = new Date();
  const diff = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff < 7) return `${diff}d left`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function UpcomingTasksWidget() {
  const t = useTranslations("dashboard");
  const { data, isLoading } = useUpcomingTasks();
  const tasks = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-4">
        <Skeleton className="mb-3 h-5 w-32 rounded" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 py-3">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <div className="flex flex-1 flex-col gap-1">
              <Skeleton className="h-4 w-3/4 rounded" />
              <Skeleton className="h-3 w-20 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-text-tertiary">{t("upcomingTasks")}</p>
          <h3 className="mt-0.5 text-xs font-medium text-text-primary">
            {t("tasksPending", { count: tasks.length })}
          </h3>
        </div>
        <Link
          href="/tasks"
          className="flex items-center gap-1 text-[11px] font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          {t("viewAll")}
          <ArrowRight size={12} />
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-success/10">
            <CheckCircle2 size={20} className="text-success" />
          </div>
          <p className="mt-3 text-sm font-medium text-text-secondary">{t("allCaughtUp")}</p>
          <p className="mt-1 text-xs text-text-tertiary">{t("noUpcomingTasksHint")}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {tasks.map((task) => {
            const priority = priorityConfig[task.priority] ?? FALLBACK_PRIORITY;
            const overdue = isOverdue(task.dueDate);

            return (
              <div
                key={task.id}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-100 hover:bg-muted/60",
                  overdue && "bg-error/[0.03]",
                )}
              >
                <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", priority.bg)}>
                  <CheckSquare size={14} className={priority.color} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[13px] font-medium text-text-primary">
                    {task.title}
                  </span>
                  <span
                    className={cn(
                      "flex items-center gap-1 text-[11px]",
                      overdue ? "font-semibold text-error" : "text-text-tertiary",
                    )}
                  >
                    {overdue ? <AlertTriangle size={10} /> : task.dueDate ? <Clock size={10} /> : null}
                    {formatDate(task.dueDate)}
                  </span>
                </div>
                <span className={cn("rounded-md px-2 py-0.5 text-[10px] font-semibold", priority.bg, priority.color)}>
                  {t(priority.tKey)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
