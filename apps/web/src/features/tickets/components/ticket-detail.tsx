"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  LifeBuoy,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Calendar,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/layout/header";
import { useTicket } from "../hooks/use-ticket";
import {
  useUpdateTicket,
  useDeleteTicket,
  useResolveTicket,
  useCloseTicket,
} from "../hooks/use-ticket-mutations";
import { TicketForm } from "./ticket-form";
import { ActivityTimeline } from "@/features/activities/components/activity-timeline";
import { cn } from "@/lib/utils";

const PRIORITY_CLASSES: Record<string, string> = {
  low: "text-text-tertiary",
  medium: "text-warning",
  high: "text-entity-tickets",
  urgent: "text-error",
};

const STATUS_VARIANTS: Record<string, "error" | "default" | "warning" | "success" | "secondary"> = {
  open: "error",
  in_progress: "default",
  waiting: "warning",
  resolved: "success",
  closed: "secondary",
};

interface TicketDetailProps {
  id: string;
}

export function TicketDetail({ id }: TicketDetailProps) {
  const t = useTranslations("tickets");
  const tc = useTranslations("common");

  const STATUS_LABELS: Record<string, string> = {
    open: t("open"),
    in_progress: t("inProgress"),
    waiting: t("waiting"),
    resolved: t("resolved"),
    closed: t("closed"),
  };

  const router = useRouter();
  const { data, isLoading } = useTicket(id);
  const updateMutation = useUpdateTicket();
  const deleteMutation = useDeleteTicket();
  const resolveMutation = useResolveTicket();
  const closeMutation = useCloseTicket();
  const [editOpen, setEditOpen] = useState(false);

  const ticket = data?.data;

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
    if (!confirm(t("confirmDeleteTicket"))) return;
    deleteMutation.mutate(id, {
      onSuccess: () => router.push("/tickets"),
    });
  }, [id, deleteMutation, router]);

  const handleResolve = useCallback(() => {
    resolveMutation.mutate(id);
  }, [id, resolveMutation]);

  const handleClose = useCallback(() => {
    closeMutation.mutate(id);
  }, [id, closeMutation]);

  if (isLoading) {
    return <TicketDetailSkeleton />;
  }

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-lg bg-muted">
          <LifeBuoy size={40} strokeWidth={1.2} className="text-text-tertiary" />
        </div>
        <h2 className="text-lg font-semibold text-text-primary">
          {t("ticketNotFound")}
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          {t("ticketNotFoundDescription")}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-5"
          onClick={() => router.push("/tickets")}
        >
          {t("backToTickets")}
        </Button>
      </div>
    );
  }

  const canResolve = ticket.status !== "resolved" && ticket.status !== "closed";
  const canClose = ticket.status !== "closed";

  return (
    <div className="flex flex-col">
      <Header
        breadcrumbs={[
          { label: t("title"), href: "/tickets" },
          { label: ticket.subject },
        ]}
        actions={
          <div className="flex items-center gap-2">
            {canResolve && (
              <Button variant="outline" size="sm" onClick={handleResolve} disabled={resolveMutation.isPending}>
                <CheckCircle2 size={14} />
                {t("resolve")}
              </Button>
            )}
            {canClose && (
              <Button variant="outline" size="sm" onClick={handleClose} disabled={closeMutation.isPending}>
                <XCircle size={14} />
                {tc("close")}
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil size={14} />
              {tc("edit")}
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
        {/* Main content */}
        <div className="flex-1 space-y-6">
          {/* Main card */}
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex items-start gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-primary/20 to-entity-tickets/20">
                <LifeBuoy size={24} className="text-entity-tickets" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h1 className="text-xl font-semibold text-text-primary">
                  {ticket.subject}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <Badge variant={STATUS_VARIANTS[ticket.status]}>
                    {STATUS_LABELS[ticket.status]}
                  </Badge>
                  <Badge variant="outline" className={cn("capitalize", PRIORITY_CLASSES[ticket.priority])}>
                    {ticket.priority}
                  </Badge>
                </div>
                {ticket.description && (
                  <p className="mt-4 text-sm text-text-secondary whitespace-pre-wrap">
                    {ticket.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Activities */}
          <div className="rounded-lg border border-border bg-surface ">
            <div className="flex gap-1 border-b border-border px-4 pt-1">
              <button
                type="button"
                className="border-b-2 border-primary px-4 pb-3 pt-3 text-sm font-medium text-primary"
              >
                {t("activities")}
              </button>
            </div>
            <div className="p-4">
              <ActivityTimeline ticketId={ticket.id} />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="w-full shrink-0 lg:w-80">
          <div className="rounded-lg border border-border bg-surface p-4">
            <h3 className="mb-4 text-[13px] font-semibold text-text-primary">
              {t("details")}
            </h3>
            <div className="flex flex-col gap-5">
              <DetailRow icon={Calendar} label={t("created")}>
                <span className="text-sm text-text-secondary tabular-nums">
                  {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </DetailRow>

              <DetailRow icon={Clock} label={t("lastUpdated")}>
                <span className="text-sm text-text-secondary tabular-nums">
                  {new Date(ticket.updatedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </DetailRow>

              {ticket.resolvedAt && (
                <DetailRow icon={CheckCircle2} label={t("resolved")}>
                  <span className="text-sm text-text-secondary tabular-nums">
                    {new Date(ticket.resolvedAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </DetailRow>
              )}

              {ticket.closedAt && (
                <DetailRow icon={XCircle} label={t("closed")}>
                  <span className="text-sm text-text-secondary tabular-nums">
                    {new Date(ticket.closedAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </DetailRow>
              )}
            </div>
          </div>
        </aside>
      </div>

      <TicketForm
        open={editOpen}
        onOpenChange={setEditOpen}
        onSubmit={handleUpdate}
        defaultValues={{
          subject: ticket.subject,
          description: ticket.description ?? "",
          priority: ticket.priority,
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

function TicketDetailSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="flex h-14 items-center border-b border-border px-6">
        <Skeleton className="h-4 w-32 rounded" />
      </div>
      <div className="flex flex-col gap-6 p-4 lg:flex-row">
        <div className="flex-1 space-y-6">
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex items-start gap-5">
              <Skeleton className="h-14 w-14 rounded-lg" />
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-6 w-48 rounded" />
                <Skeleton className="h-4 w-32 rounded" />
                <Skeleton className="h-4 w-64 rounded" />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-surface p-4">
            <Skeleton className="h-4 w-40 rounded" />
          </div>
        </div>
        <aside className="w-full lg:w-80">
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex flex-col gap-5">
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-4 w-32 rounded" />
              <Skeleton className="h-4 w-24 rounded" />
              <Skeleton className="h-4 w-28 rounded" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
