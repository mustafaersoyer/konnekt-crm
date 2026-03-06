"use client";

import { Mail, FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useEmailTemplates } from "../hooks/use-email-templates";

export function EmailSettings() {
  const { data, isLoading } = useEmailTemplates();

  const templates = data?.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2">
          <Mail size={16} className="text-text-tertiary" />
          <h3 className="text-sm font-semibold text-text-primary">SMTP Configuration</h3>
        </div>
        <p className="mt-1 text-xs text-text-tertiary">
          Outgoing email server settings (read-only for now).
        </p>
        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-border bg-surface-elevated/30 p-4">
          <Row label="Host" value="smtp.example.com" />
          <Row label="Port" value="587" />
          <Row label="Username" value="—" />
          <Row label="Password" value="••••••••" />
          <Row label="From Email" value="noreply@example.com" />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-text-tertiary" />
          <h3 className="text-sm font-semibold text-text-primary">Email Templates</h3>
        </div>
        <p className="mt-1 text-xs text-text-tertiary">
          Reusable templates for outgoing emails.
        </p>
        {isLoading ? (
          <div className="mt-4 space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        ) : templates.length === 0 ? (
          <p className="mt-4 text-[13px] text-text-tertiary">No templates yet.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {templates.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/30 px-4 py-3"
              >
                <div>
                  <span className="text-[13px] font-medium text-text-primary">
                    {t.name}
                  </span>
                  <p className="text-[11px] text-text-tertiary">{t.subject}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-[13px]">
      <span className="text-text-tertiary">{label}</span>
      <span className="font-mono text-text-secondary">{value}</span>
    </div>
  );
}
