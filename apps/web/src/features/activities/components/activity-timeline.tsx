"use client";

import { useState, useEffect, useRef } from "react";
import {
  FileText,
  Phone,
  Mail,
  Calendar,
  CheckSquare,
  Zap,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RichTextEditor } from "@/components/shared/rich-text-editor";
import { useActivities } from "../hooks/use-activities";
import { useCreateActivity } from "../hooks/use-activity-mutations";
import type { ActivityData } from "../hooks/use-activities";

interface ActivityTimelineProps {
  contactId?: string;
  companyId?: string;
  dealId?: string;
  ticketId?: string;
}

const TYPE_ICONS = {
  note: FileText,
  call: Phone,
  email: Mail,
  meeting: Calendar,
  task: CheckSquare,
  system: Zap,
} as const;

const TYPE_STYLES = {
  note: { color: "text-primary", bg: "bg-primary/10" },
  call: { color: "text-entity-contacts", bg: "bg-entity-contacts/10" },
  email: { color: "text-entity-deals", bg: "bg-entity-deals/10" },
  meeting: { color: "text-entity-companies", bg: "bg-entity-companies/10" },
  task: { color: "text-entity-tasks", bg: "bg-entity-tasks/10" },
  system: { color: "text-text-tertiary", bg: "bg-muted" },
} as const;

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function truncateBody(body: string | null, maxLen = 120): string {
  if (!body) return "";
  const stripped = body.replace(/<[^>]*>/g, "").trim();
  if (stripped.length <= maxLen) return stripped;
  return stripped.slice(0, maxLen).trim() + "…";
}

export function ActivityTimeline({
  contactId,
  companyId,
  dealId,
  ticketId,
}: ActivityTimelineProps) {
  const [noteBody, setNoteBody] = useState("");
  const [cannedOpen, setCannedOpen] = useState(false);
  const cannedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cannedOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (cannedRef.current && !cannedRef.current.contains(e.target as Node)) {
        setCannedOpen(false);
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [cannedOpen]);
  const filters: Record<string, string | undefined> = {};
  if (contactId) filters.contactId = contactId;
  if (companyId) filters.companyId = companyId;
  if (dealId) filters.dealId = dealId;
  if (ticketId) filters.ticketId = ticketId;

  const { data, isLoading } = useActivities(filters);
  const createMutation = useCreateActivity();

  const handleAddNote = () => {
    const stripped = noteBody.replace(/<[^>]*>/g, "").trim();
    if (!stripped) return;
    createMutation.mutate(
      {
        type: "note",
        body: noteBody,
        metadata: {},
        contactId,
        companyId,
        dealId,
        ticketId,
      },
      {
        onSuccess: () => setNoteBody(""),
      },
    );
  };

  const activities = data?.data ?? [];
  const hasEntity = contactId || companyId || dealId || ticketId;

  const CANNED_RESPONSES = [
    {
      label: "Thank you for contacting us",
      text: "Thank you for contacting us. We're looking into this issue.",
    },
    {
      label: "Issue resolved",
      text: "This issue has been resolved. Please let us know if you need anything else.",
    },
    {
      label: "Need more information",
      text: "We need more information to proceed. Could you provide...",
    },
  ];

  if (isLoading) {
    return <ActivityTimelineSkeleton />;
  }

  return (
    <div className="rounded-xl border border-border bg-surface">
      {hasEntity && (
        <div className="border-b border-border p-4">
          {ticketId && (
            <div className="relative mb-3" ref={cannedRef}>
              <button
                type="button"
                onClick={() => setCannedOpen((o) => !o)}
                className="flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-elevated/50"
              >
                <MessageSquare size={14} />
                Canned Responses
              </button>
              {cannedOpen && (
                <div className="absolute left-0 top-full z-10 mt-1 w-64 rounded-lg border border-border bg-surface py-1 shadow-lg">
                  {CANNED_RESPONSES.map((r) => (
                    <button
                      key={r.label}
                      type="button"
                      onClick={() => {
                        const html = `<p>${r.text}</p>`;
                        setNoteBody((prev) => (prev ? `${prev}<p><br></p>${html}` : html));
                        setCannedOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left text-sm text-text-primary hover:bg-surface-elevated/50"
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="mb-3">
            <RichTextEditor
              value={noteBody}
              onChange={setNoteBody}
              placeholder="Add a note…"
            />
          </div>
          <Button
            size="sm"
            onClick={handleAddNote}
            disabled={
              !noteBody.replace(/<[^>]*>/g, "").trim() || createMutation.isPending
            }
          >
            Add Note
          </Button>
        </div>
      )}

      <div className="p-4">
        {activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm font-medium text-text-secondary">
              No activities yet
            </p>
            {hasEntity && (
              <p className="mt-0.5 text-xs text-text-tertiary">
                Add a note above to get started.
              </p>
            )}
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border/80" />
            <ul className="space-y-0">
              {activities.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function ActivityItem({ activity }: { activity: ActivityData }) {
  const Icon = TYPE_ICONS[activity.type];
  const { color, bg } = TYPE_STYLES[activity.type];
  const title = activity.title ?? activity.type;
  const body = truncateBody(activity.body);

  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      <div
        className={cn(
          "relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-surface",
          bg,
        )}
      >
        <Icon size={12} strokeWidth={2} className={color} />
      </div>
      <div className="min-w-0 flex-1 pt-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-medium text-text-primary">{title}</span>
          <span className="shrink-0 text-[11px] tabular-nums text-text-tertiary">
            {formatRelativeDate(activity.createdAt)}
          </span>
        </div>
        {body && (
          <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
            {body}
          </p>
        )}
      </div>
    </li>
  );
}

function ActivityTimelineSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-4 space-y-2">
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-6 w-6 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32 rounded" />
              <Skeleton className="h-3 w-full rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
