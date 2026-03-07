"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckSquare, Plus, Search, Circle, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/header";
import { VirtualDataTable } from "@/components/shared/virtual-data-table";
import type { Column } from "@/components/shared/data-table";
import { useTasks } from "../hooks/use-tasks";
import {
  useCreateTask,
  useCompleteTask,
} from "../hooks/use-task-mutations";
import { TaskForm } from "./task-form";
import type { TaskData } from "../hooks/use-tasks";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";

function useStatusTabs() {
  const t = useTranslations("tasks");
  const tc = useTranslations("common");
  return [
    { value: undefined, label: tc("all") },
    { value: "todo", label: t("todo") },
    { value: "in_progress", label: t("inProgress") },
    { value: "done", label: t("done") },
  ] as const;
}

function usePriorityTabs() {
  const t = useTranslations("tasks");
  const tc = useTranslations("common");
  return [
    { value: undefined, label: tc("all") },
    { value: "urgent", label: t("urgent") },
    { value: "high", label: t("high") },
    { value: "medium", label: t("medium") },
    { value: "low", label: t("low") },
  ] as const;
}

const PRIORITY_CLASSES: Record<TaskData["priority"], string> = {
  low: "text-text-tertiary",
  medium: "text-warning",
  high: "text-entity-tickets",
  urgent: "text-error",
};

const STATUS_VARIANTS: Record<TaskData["status"], "secondary" | "default" | "success" | "outline"> = {
  todo: "secondary",
  in_progress: "default",
  done: "success",
  cancelled: "outline",
};

export function TaskList() {
  const t = useTranslations("tasks");
  const tc = useTranslations("common");
  const STATUS_TABS = useStatusTabs();
  const PRIORITY_TABS = usePriorityTabs();

  const STATUS_LABELS: Record<TaskData["status"], string> = {
    todo: t("todo"),
    in_progress: t("inProgress"),
    done: t("done"),
    cancelled: t("cancelled"),
  };

  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [priorityFilter, setPriorityFilter] = useState<string | undefined>(undefined);
  const [myTasks, setMyTasks] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const filters: Record<string, string | undefined> = {
    ...(search ? { q: search } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(priorityFilter ? { priority: priorityFilter } : {}),
    ...(myTasks && user?.id ? { assigneeId: user.id } : {}),
  };

  const [page, setPage] = useState(1);

  const { data, isLoading } = useTasks(filters, page);
  const createMutation = useCreateTask();
  const completeMutation = useCompleteTask();

  const tasks = data?.data ?? [];
  const pagination = data?.pagination;

  const handleCreate = useCallback(
    (formData: Record<string, unknown>) => {
      createMutation.mutate(formData as Parameters<typeof createMutation.mutate>[0], {
        onSuccess: () => setFormOpen(false),
      });
    },
    [createMutation],
  );

  const handleComplete = useCallback(
    (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      completeMutation.mutate(id);
    },
    [completeMutation],
  );

  const columns: Column<TaskData>[] = [
    {
      key: "title",
      header: t("taskTitleLabel"),
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.status !== "done" && row.status !== "cancelled" ? (
            <button
              type="button"
              onClick={(e) => handleComplete(e, row.id)}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-border text-text-tertiary transition-colors hover:border-primary/50 hover:text-primary"
              aria-label="Mark as done"
            >
              <CheckSquare size={14} />
            </button>
          ) : (
            <CheckSquare size={18} className="shrink-0 text-success" />
          )}
          <Circle
            size={8}
            className={cn("shrink-0 fill-current", PRIORITY_CLASSES[row.priority])}
          />
          <span className={cn(
            "font-medium",
            row.status === "done" || row.status === "cancelled"
              ? "text-text-secondary line-through"
              : "text-text-primary",
          )}>
            {row.title}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: t("status"),
      render: (row) => (
        <Badge variant={STATUS_VARIANTS[row.status]}>
          {STATUS_LABELS[row.status]}
        </Badge>
      ),
    },
    {
      key: "priority",
      header: t("priority"),
      render: (row) => (
        <Badge variant="outline" className={cn("capitalize", PRIORITY_CLASSES[row.priority])}>
          {row.priority}
        </Badge>
      ),
    },
    {
      key: "dueDate",
      header: t("dueDate"),
      render: (row) => {
        const isOverdue =
          row.dueDate &&
          new Date(row.dueDate) < new Date() &&
          row.status !== "done" &&
          row.status !== "cancelled";
        return (
          <span
            className={cn(
              "tabular-nums text-xs",
              isOverdue ? "font-medium text-error" : "text-text-tertiary",
            )}
          >
            {row.dueDate ? (
              <span className="flex items-center gap-1">
                {isOverdue && (
                  <AlertTriangle size={12} className="text-error" />
                )}
                <Clock size={12} />
                {formatDate(row.dueDate)}
              </span>
            ) : (
              "—"
            )}
          </span>
        );
      },
      className: "hidden md:table-cell",
    },
    {
      key: "createdAt",
      header: t("created"),
      render: (row) => (
        <span className="text-xs text-text-tertiary tabular-nums">
          {formatRelativeDate(row.createdAt)}
        </span>
      ),
      className: "hidden lg:table-cell",
    },
  ];

  return (
    <div className="flex flex-col">
      <Header
        breadcrumbs={[{ label: t("title") }]}
        actions={
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus size={16} />
            {t("addTask")}
          </Button>
        }
      />

      <div className="flex flex-col gap-5 p-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative max-w-sm flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
              />
              <Input
                placeholder={t("searchTasks")}
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-9"
              />
            </div>

            <Button
              variant={myTasks ? "default" : "outline"}
              size="sm"
              onClick={() => { setMyTasks(!myTasks); setPage(1); }}
            >
              {t("myTasks")}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-1 rounded-lg border border-border bg-surface-elevated/30 p-1">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value ?? "all"}
                  type="button"
                  onClick={() => { setStatusFilter(tab.value); setPage(1); }}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    statusFilter === tab.value
                      ? "bg-surface text-text-primary"
                      : "text-text-secondary hover:text-text-primary",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex gap-1 rounded-lg border border-border bg-surface-elevated/30 p-1">
              {PRIORITY_TABS.map((tab) => (
                <button
                  key={tab.value ?? "all-p"}
                  type="button"
                  onClick={() => { setPriorityFilter(tab.value); setPage(1); }}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    priorityFilter === tab.value
                      ? "bg-surface text-text-primary"
                      : "text-text-secondary hover:text-text-primary",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <VirtualDataTable
          columns={columns}
          data={tasks}
          isLoading={isLoading}
          rowKey={(row) => row.id}
          onRowClick={(row) => router.push(`/tasks/${row.id}`)}
          page={pagination?.page ?? 1}
          totalPages={pagination?.totalPages ?? 1}
          total={pagination?.total ?? 0}
          pageSize={pagination?.pageSize ?? 15}
          onPageChange={setPage}
          emptyIcon={<CheckSquare size={40} strokeWidth={1.2} />}
          emptyTitle={t("noTasks")}
          emptyDescription={t("noTasksDescription")}
          emptyAction={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus size={16} />
              {t("addTask")}
            </Button>
          }
        />
      </div>

      <TaskForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
