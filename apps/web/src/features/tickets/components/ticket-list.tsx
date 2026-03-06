"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { LifeBuoy, Plus, Search, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { useTickets } from "../hooks/use-tickets";
import { useCreateTicket } from "../hooks/use-ticket-mutations";
import { TicketForm } from "./ticket-form";
import type { TicketData } from "../hooks/use-tickets";
import { cn } from "@/lib/utils";

const STATUS_TABS = [
  { value: undefined, label: "All" },
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "waiting", label: "Waiting" },
  { value: "resolved", label: "Resolved" },
] as const;

const PRIORITY_CLASSES: Record<TicketData["priority"], string> = {
  low: "text-text-tertiary",
  medium: "text-warning",
  high: "text-entity-tickets",
  urgent: "text-error",
};

const STATUS_VARIANTS: Record<
  TicketData["status"],
  "error" | "default" | "warning" | "success" | "secondary"
> = {
  open: "error",
  in_progress: "default",
  waiting: "warning",
  resolved: "success",
  closed: "secondary",
};

const STATUS_LABELS: Record<TicketData["status"], string> = {
  open: "Open",
  in_progress: "In Progress",
  waiting: "Waiting",
  resolved: "Resolved",
  closed: "Closed",
};

export function TicketList() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [formOpen, setFormOpen] = useState(false);

  const filters: Record<string, string | undefined> = {
    ...(search ? { q: search } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
  };

  const { data, isLoading } = useTickets(filters);
  const createMutation = useCreateTicket();

  const tickets = data?.data ?? [];

  const handleCreate = useCallback(
    (formData: Record<string, unknown>) => {
      createMutation.mutate(formData as Parameters<typeof createMutation.mutate>[0], {
        onSuccess: () => setFormOpen(false),
      });
    },
    [createMutation],
  );

  const columns: Column<TicketData>[] = [
    {
      key: "subject",
      header: "Subject",
      render: (row) => (
        <div className="flex items-center gap-3">
          <Circle
            size={8}
            className={cn("shrink-0 fill-current", PRIORITY_CLASSES[row.priority])}
          />
          <span className="font-medium text-text-primary">{row.subject}</span>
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
        breadcrumbs={[{ label: "Tickets" }]}
        actions={
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus size={16} />
            New Ticket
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
                placeholder="Search tickets..."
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
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-150",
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
          data={tickets}
          isLoading={isLoading}
          onRowClick={(row) => router.push(`/tickets/${row.id}`)}
          rowKey={(row) => row.id}
          totalLabel={tickets.length > 0 ? `${tickets.length} ticket${tickets.length === 1 ? "" : "s"}` : undefined}
          emptyIcon={<LifeBuoy size={40} strokeWidth={1.2} />}
          emptyTitle="No tickets yet"
          emptyDescription="Get started by creating your first ticket."
          emptyAction={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus size={16} />
              New Ticket
            </Button>
          }
        />
      </div>

      <TicketForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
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
