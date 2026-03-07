"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  CheckSquare,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  AlertTriangle,
  User,
  TrendingUp,
  Users,
  Circle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/layout/header";
import { useTask } from "../hooks/use-task";
import {
  useUpdateTask,
  useDeleteTask,
  useCompleteTask,
} from "../hooks/use-task-mutations";
import { TaskForm } from "./task-form";
import type { TaskData } from "../hooks/use-tasks";
import { cn } from "@/lib/utils";

interface TaskDetailProps {
  id: string;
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

const STATUS_LABELS: Record<TaskData["status"], string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
  cancelled: "Cancelled",
};

const PRIORITY_LABELS: Record<TaskData["priority"], string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export function TaskDetail({ id }: TaskDetailProps) {
  const router = useRouter();
  const { data, isLoading } = useTask(id);
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();
  const completeMutation = useCompleteTask();
  const [editOpen, setEditOpen] = useState(false);

  const task = data?.data;

  const handleUpdate = useCallback(
    (formData: Record<string, unknown>) => {
      updateMutation.mutate(
        { id, data: formData as Parameters<typeof updateMutation.mutate>[0]["data"] },
        { onSuccess: () => setEditOpen(false) },
      );
    },
    [id, updateMutation],
  );

  const handleDelete = useCallback(() => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    deleteMutation.mutate(id, {
      onSuccess: () => router.push("/tasks"),
    });
  }, [id, deleteMutation, router]);

  const handleComplete = useCallback(() => {
    completeMutation.mutate(id);
  }, [id, completeMutation]);

  if (isLoading) return <TaskDetailSkeleton />;

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-lg bg-muted">
          <CheckSquare size={40} strokeWidth={1.2} className="text-text-tertiary" />
        </div>
        <h2 className="text-lg font-semibold text-text-primary">Task not found</h2>
        <p className="mt-1 text-sm text-text-secondary">This task may have been deleted.</p>
        <Button variant="outline" size="sm" className="mt-5" onClick={() => router.push("/tasks")}>
          Back to Tasks
        </Button>
      </div>
    );
  }

  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "done" &&
    task.status !== "cancelled";

  const isDone = task.status === "done" || task.status === "cancelled";

  return (
    <div className="flex flex-col">
      <Header
        breadcrumbs={[
          { label: "Tasks", href: "/tasks" },
          { label: task.title },
        ]}
        actions={
          <div className="flex items-center gap-2">
            {!isDone && (
              <Button variant="outline" size="sm" onClick={handleComplete}>
                <CheckSquare size={14} />
                Complete
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil size={14} />
              Edit
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              className="text-error hover:bg-error/10"
            >
              <Trash2 size={16} />
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-6 p-4 lg:flex-row">
        <div className="flex-1 space-y-6">
          <div className="rounded-lg border border-border bg-surface p-5">
            <div className="flex items-start gap-4">
              <div className={cn(
                "mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                isDone ? "bg-success/10" : "bg-entity-tasks/10",
              )}>
                <CheckSquare size={20} className={isDone ? "text-success" : "text-entity-tasks"} />
              </div>
              <div className="flex flex-col gap-2">
                <h1 className={cn(
                  "text-xl font-semibold",
                  isDone ? "text-text-secondary line-through" : "text-text-primary",
                )}>
                  {task.title}
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={STATUS_VARIANTS[task.status]}>
                    {STATUS_LABELS[task.status]}
                  </Badge>
                  <Badge variant="outline" className={cn("capitalize", PRIORITY_CLASSES[task.priority])}>
                    <Circle size={6} className="mr-1 fill-current" />
                    {task.priority}
                  </Badge>
                  {isOverdue && (
                    <Badge variant="outline" className="border-error/30 text-error">
                      <AlertTriangle size={12} className="mr-1" />
                      Overdue
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {task.description && (
              <div className="mt-5 border-t border-border pt-4">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
                  {task.description}
                </p>
              </div>
            )}
          </div>
        </div>

        <aside className="w-full shrink-0 lg:w-80">
          <div className="rounded-lg border border-border bg-surface p-4">
            <h3 className="mb-4 text-[13px] font-semibold text-text-primary">Details</h3>
            <div className="flex flex-col gap-5">
              <DetailRow icon={Calendar} label="Due Date">
                {task.dueDate ? (
                  <span className={cn(
                    "text-sm tabular-nums",
                    isOverdue ? "font-medium text-error" : "text-text-secondary",
                  )}>
                    {new Date(task.dueDate).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                    {isOverdue && " (Overdue)"}
                  </span>
                ) : (
                  <span className="text-sm text-text-tertiary">No due date</span>
                )}
              </DetailRow>

              {task.completedAt && (
                <DetailRow icon={CheckSquare} label="Completed">
                  <span className="text-sm text-success tabular-nums">
                    {new Date(task.completedAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </DetailRow>
              )}

              <DetailRow icon={User} label="Assignee">
                {task.assigneeId ? (
                  <span className="text-sm text-text-secondary">
                    {task.assigneeId.slice(0, 8)}…
                  </span>
                ) : (
                  <span className="text-sm text-text-tertiary">Unassigned</span>
                )}
              </DetailRow>

              <DetailRow icon={Users} label="Contact">
                {task.contactId ? (
                  <a
                    href={`/contacts/${task.contactId}`}
                    className="text-sm text-primary transition-colors hover:underline"
                  >
                    View contact
                  </a>
                ) : (
                  <span className="text-sm text-text-tertiary">—</span>
                )}
              </DetailRow>

              <DetailRow icon={TrendingUp} label="Deal">
                {task.dealId ? (
                  <a
                    href={`/deals/${task.dealId}`}
                    className="text-sm text-primary transition-colors hover:underline"
                  >
                    View deal
                  </a>
                ) : (
                  <span className="text-sm text-text-tertiary">—</span>
                )}
              </DetailRow>

              <DetailRow icon={Clock} label="Created">
                <span className="text-sm text-text-secondary tabular-nums">
                  {new Date(task.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </DetailRow>

              <DetailRow icon={Clock} label="Last Updated">
                <span className="text-sm text-text-secondary tabular-nums">
                  {new Date(task.updatedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </DetailRow>
            </div>
          </div>
        </aside>
      </div>

      <TaskForm
        open={editOpen}
        onOpenChange={setEditOpen}
        onSubmit={handleUpdate}
        defaultValues={{
          title: task.title,
          description: task.description ?? "",
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
          assigneeId: task.assigneeId ?? "",
          contactId: task.contactId ?? "",
          dealId: task.dealId ?? "",
        }}
        isSubmitting={updateMutation.isPending}
        mode="edit"
      />
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <Icon size={13} className="text-text-tertiary" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}

function TaskDetailSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="flex h-14 items-center border-b border-border px-6">
        <Skeleton className="h-4 w-32 rounded" />
      </div>
      <div className="flex flex-col gap-6 p-4 lg:flex-row">
        <div className="flex-1 space-y-6">
          <div className="rounded-lg border border-border bg-surface p-5">
            <div className="flex items-start gap-4">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-6 w-64 rounded" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </div>
            </div>
            <Skeleton className="mt-5 h-20 w-full rounded" />
          </div>
        </div>
        <aside className="w-full lg:w-80">
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex flex-col gap-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-1.5">
                  <Skeleton className="h-3 w-16 rounded" />
                  <Skeleton className="h-4 w-32 rounded" />
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
