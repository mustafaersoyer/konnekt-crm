"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Mail,
  Phone,
  Pencil,
  Trash2,
  User,
  Calendar,
  Tag,
  Globe,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/layout/header";
import { useContact } from "../hooks/use-contact";
import { useUpdateContact, useDeleteContact } from "../hooks/use-contact-mutations";
import { ContactAvatar } from "./contact-avatar";
import { ContactForm } from "./contact-form";
import { ActivityTimeline } from "@/features/activities/components/activity-timeline";

interface ContactDetailProps {
  id: string;
}

export function ContactDetail({ id }: ContactDetailProps) {
  const router = useRouter();
  const t = useTranslations("contacts");
  const tc = useTranslations("common");
  const { data, isLoading } = useContact(id);
  const updateMutation = useUpdateContact();
  const deleteMutation = useDeleteContact();
  const [editOpen, setEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "activities" | "deals">("overview");

  const contact = data?.data;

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
    if (!confirm(t("confirmDelete"))) return;
    deleteMutation.mutate(id, {
      onSuccess: () => router.push("/contacts"),
    });
  }, [id, deleteMutation, router]);

  if (isLoading) {
    return <ContactDetailSkeleton />;
  }

  if (!contact) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-lg bg-muted">
          <User size={40} strokeWidth={1.2} className="text-text-tertiary" />
        </div>
        <h2 className="text-lg font-semibold text-text-primary">
          {t("notFound")}
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          {t("mayBeDeleted")}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-5"
          onClick={() => router.push("/contacts")}
        >
          {t("backToContacts")}
        </Button>
      </div>
    );
  }

  const fullName = `${contact.firstName} ${contact.lastName ?? ""}`.trim();

  return (
    <div className="flex flex-col">
      <Header
        breadcrumbs={[
          { label: t("title"), href: "/contacts" },
          { label: fullName },
        ]}
        actions={
          <div className="flex items-center gap-2">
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
          {/* Profile card */}
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex items-start gap-5">
              <ContactAvatar
                firstName={contact.firstName}
                lastName={contact.lastName}
                size="xl"
                showRing
              />
              <div className="flex flex-col gap-1.5">
                <h1 className="text-xl font-semibold text-text-primary">
                  {fullName}
                </h1>
                {contact.title && (
                  <p className="text-sm text-text-secondary">{contact.title}</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-text-secondary">
                  {contact.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex items-center gap-2 transition-colors duration-150 hover:text-primary"
                    >
                      <Mail size={14} className="text-text-tertiary" />
                      {contact.email}
                    </a>
                  )}
                  {contact.phone && (
                    <a
                      href={`tel:${contact.phone}`}
                      className="flex items-center gap-2 transition-colors duration-150 hover:text-primary"
                    >
                      <Phone size={14} className="text-text-tertiary" />
                      <span className="tabular-nums">{contact.phone}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Activity tabs */}
          <div className="rounded-lg border border-border bg-surface">
            <div className="flex gap-1 border-b border-border px-4 pt-1">
              <TabButton active={activeTab === "overview"} onClick={() => setActiveTab("overview")}>{t("overview")}</TabButton>
              <TabButton active={activeTab === "activities"} onClick={() => setActiveTab("activities")}>{t("activities")}</TabButton>
              <TabButton active={activeTab === "deals"} onClick={() => setActiveTab("deals")}>{t("deals")}</TabButton>
            </div>
            <div className="p-4">
              {activeTab === "overview" && (
                <div className="space-y-4">
                  <div className="text-sm text-text-secondary">
                    <p>Contact created on {new Date(contact.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.</p>
                    {contact.email && <p className="mt-1">{t("email")}: {contact.email}</p>}
                    {contact.phone && <p className="mt-1">{t("phone")}: {contact.phone}</p>}
                  </div>
                  <ActivityTimeline contactId={contact.id} />
                </div>
              )}
              {activeTab === "activities" && (
                <ActivityTimeline contactId={contact.id} />
              )}
              {activeTab === "deals" && (
                <p className="py-8 text-center text-sm text-text-tertiary">{t("noDealsLinked")}</p>
              )}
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
              <DetailRow icon={Tag} label={t("tags")}>
                {(contact.tags ?? []).length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {(contact.tags ?? []).map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <span className="text-sm text-text-tertiary">{t("noTags")}</span>
                )}
              </DetailRow>

              <DetailRow icon={Globe} label={t("source")}>
                <span className="text-sm text-text-secondary">
                  {contact.source ?? "—"}
                </span>
              </DetailRow>

              <DetailRow icon={Calendar} label={t("created")}>
                <span className="text-sm text-text-secondary tabular-nums">
                  {new Date(contact.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </DetailRow>

              <DetailRow icon={Clock} label={t("lastUpdated")}>
                <span className="text-sm text-text-secondary tabular-nums">
                  {new Date(contact.updatedAt).toLocaleDateString("en-US", {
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

      <ContactForm
        open={editOpen}
        onOpenChange={setEditOpen}
        onSubmit={handleUpdate}
        defaultValues={{
          firstName: contact.firstName,
          lastName: contact.lastName ?? "",
          email: contact.email ?? "",
          phone: contact.phone ?? "",
          title: contact.title ?? "",
          tags: contact.tags ?? [],
        }}
        isSubmitting={updateMutation.isPending}
        mode="edit"
      />
    </div>
  );
}

function TabButton({
  children,
  active = false,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "border-b-2 border-primary px-4 pb-3 pt-3 text-sm font-medium text-primary"
          : "border-b-2 border-transparent px-4 pb-3 pt-3 text-sm font-medium text-text-tertiary transition-colors duration-150 hover:text-text-secondary"
      }
    >
      {children}
    </button>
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

function ContactDetailSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="flex h-14 items-center border-b border-border px-6">
        <Skeleton className="h-4 w-32 rounded" />
      </div>
      <div className="flex flex-col gap-6 p-4 lg:flex-row">
        <div className="flex-1 space-y-6">
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex items-start gap-5">
              <Skeleton className="h-16 w-16 rounded-full" />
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
