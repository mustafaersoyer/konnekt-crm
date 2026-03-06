"use client";

import { useState, useCallback } from "react";
import { Zap, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { useAutomations } from "../hooks/use-automations";
import {
  useCreateAutomation,
  useToggleAutomation,
} from "../hooks/use-automation-mutations";
import { AutomationForm } from "./automation-form";
import type { AutomationData } from "../hooks/use-automations";
import { cn } from "@/lib/utils";

const TRIGGER_LABELS: Record<string, string> = {
  deal_stage_changed: "Deal stage changed",
  contact_created: "Contact created",
  ticket_created: "Ticket created",
  task_overdue: "Task overdue",
};

export function AutomationList() {
  const [formOpen, setFormOpen] = useState(false);

  const { data, isLoading } = useAutomations();
  const createMutation = useCreateAutomation();
  const toggleMutation = useToggleAutomation();

  const automations = data?.data ?? [];

  const handleCreate = useCallback(
    (formData: Record<string, unknown>) => {
      createMutation.mutate(formData as Parameters<typeof createMutation.mutate>[0], {
        onSuccess: () => setFormOpen(false),
      });
    },
    [createMutation],
  );

  const handleToggle = useCallback(
    (id: string, isActive: boolean) => {
      toggleMutation.mutate({ id, isActive });
    },
    [toggleMutation],
  );

  const columns: Column<AutomationData>[] = [
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-medium text-text-primary">{row.name}</span>
          {row.description && (
            <span className="mt-0.5 text-xs text-text-tertiary line-clamp-1">
              {row.description}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "trigger",
      header: "Trigger",
      render: (row) => (
        <span className="text-text-secondary">
          {TRIGGER_LABELS[row.triggerType] ?? row.triggerType}
        </span>
      ),
      className: "hidden md:table-cell",
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleToggle(row.id, !row.isActive);
          }}
          disabled={toggleMutation.isPending}
          className="focus:outline-none"
        >
          <Badge
            variant={row.isActive ? "success" : "secondary"}
            className={cn(
              "cursor-pointer transition-opacity hover:opacity-80",
              toggleMutation.isPending && "opacity-60",
            )}
          >
            {row.isActive ? "Active" : "Inactive"}
          </Badge>
        </button>
      ),
    },
    {
      key: "lastExecutedAt",
      header: "Last run",
      render: (row) => (
        <span className="text-xs text-text-tertiary tabular-nums">
          {row.lastExecutedAt
            ? formatRelativeDate(row.lastExecutedAt)
            : "Never"}
        </span>
      ),
      className: "hidden lg:table-cell",
    },
  ];

  return (
    <div className="flex flex-col">
      <Header
        breadcrumbs={[{ label: "Automations" }]}
        actions={
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus size={16} />
            New Automation
          </Button>
        }
      />

      <div className="flex flex-col gap-5 p-6">
        <DataTable
          columns={columns}
          data={automations}
          isLoading={isLoading}
          rowKey={(row) => row.id}
          totalLabel={
            automations.length > 0
              ? `${automations.length} automation${automations.length === 1 ? "" : "s"}`
              : undefined
          }
          emptyIcon={<Zap size={40} strokeWidth={1.2} />}
          emptyTitle="No automations yet"
          emptyDescription="Create automation rules to automate your workflows."
          emptyAction={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus size={16} />
              New Automation
            </Button>
          }
        />
      </div>

      <AutomationForm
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
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
