"use client";

import { useState, useCallback } from "react";
import { CheckSquare, Plus, Search, Circle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { useTasks } from "../hooks/use-tasks";
import {
  useCreateTask,
  useCompleteTask,
} from "../hooks/use-task-mutations";
import { TaskForm } from "./task-form";
import type { TaskData } from "../hooks/use-tasks";
import { cn } from "@/lib/utils";

const STATUS_TABS = [
  { value: undefined, label: "All" },
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
] as const;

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

const STATUS_LABELS: Record<TaskData["status"], string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
  cancelled: "Cancelled",
};

export function TaskList() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [formOpen, setFormOpen] = useState(false);

  const filters: Record<string, string | undefined> = {
    ...(search ? { q: search } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
  };

  const { data, isLoading } = useTasks(filters);
  const createMutation = useCreateTask();
  const completeMutation = useCompleteTask();

  const tasks = data?.data ?? [];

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
      header: "Title",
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
          <span className="font-medium text-text-primary">{row.title}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge variant={STATUS_VARIANTS[row.status]}>
          {STATUS_LABELS[row.status]}
        </Badge>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      render: (row) => (
        <Badge variant="outline" className={cn("capitalize", PRIORITY_CLASSES[row.priority])}>
          {row.priority}
        </Badge>
      ),
    },
    {
      key: "dueDate",
      header: "Due",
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
              isOverdue ? "text-error" : "text-text-tertiary",
            )}
          >
            {row.dueDate ? (
              <>
                {isOverdue && (
                  <span className="mr-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-error/20 text-error" title="Overdue">
                    !
                  </span>
                )}
                <Clock size={12} className="mr-1 inline" />
                {formatDate(row.dueDate)}
              </>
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
      header: "Created",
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
        breadcrumbs={[{ label: "Tasks" }]}
        actions={
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus size={16} />
            New Task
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
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-1 rounded-lg border border-border bg-surface-elevated/30 p-1">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value ?? "all"}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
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
          </div>
        </div>

        <DataTable
          columns={columns}
          data={tasks}
          isLoading={isLoading}
          rowKey={(row) => row.id}
          totalLabel={tasks.length > 0 ? `${tasks.length} task${tasks.length === 1 ? "" : "s"}` : undefined}
          emptyIcon={<CheckSquare size={40} strokeWidth={1.2} />}
          emptyTitle="No tasks yet"
          emptyDescription="Get started by creating your first task."
          emptyAction={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus size={16} />
              New Task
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
