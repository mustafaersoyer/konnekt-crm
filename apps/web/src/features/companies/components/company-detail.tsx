"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Globe,
  Phone,
  Pencil,
  Trash2,
  Building2,
  Calendar,
  Tag,
  MapPin,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/layout/header";
import { useCompany } from "../hooks/use-company";
import { useUpdateCompany, useDeleteCompany } from "../hooks/use-company-mutations";
import { CompanyAvatar } from "./company-avatar";
import { CompanyForm } from "./company-form";
import { ActivityTimeline } from "@/features/activities/components/activity-timeline";

interface CompanyDetailProps {
  id: string;
}

export function CompanyDetail({ id }: CompanyDetailProps) {
  const router = useRouter();
  const t = useTranslations("companies");
  const tc = useTranslations("common");
  const { data, isLoading } = useCompany(id);
  const updateMutation = useUpdateCompany();
  const deleteMutation = useDeleteCompany();
  const [editOpen, setEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "contacts" | "deals">("overview");

  const company = data?.data;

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
      onSuccess: () => router.push("/companies"),
    });
  }, [id, deleteMutation, router]);

  if (isLoading) {
    return <CompanyDetailSkeleton />;
  }

  if (!company) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-lg bg-muted">
          <Building2 size={40} strokeWidth={1.2} className="text-text-tertiary" />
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
          onClick={() => router.push("/companies")}
        >
          {t("backToCompanies")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <Header
        breadcrumbs={[
          { label: t("title"), href: "/companies" },
          { label: company.name },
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
              <CompanyAvatar
                name={company.name}
                logoUrl={company.logoUrl}
                size="xl"
                showRing
              />
              <div className="flex flex-col gap-1.5">
                <h1 className="text-xl font-semibold text-text-primary">
                  {company.name}
                </h1>
                {company.domain && (
                  <a
                    href={`https://${company.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-text-secondary transition-colors duration-150 hover:text-primary"
                  >
                    <Globe size={14} className="text-text-tertiary" />
                    {company.domain}
                  </a>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-text-secondary">
                  {company.industry && (
                    <span className="flex items-center gap-2">
                      {company.industry}
                    </span>
                  )}
                  {company.size && (
                    <span className="flex items-center gap-2">
                      {company.size} {t("employees")}
                    </span>
                  )}
                  {company.phone && (
                    <a
                      href={`tel:${company.phone}`}
                      className="flex items-center gap-2 transition-colors duration-150 hover:text-primary"
                    >
                      <Phone size={14} className="text-text-tertiary" />
                      <span className="tabular-nums">{company.phone}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="rounded-lg border border-border bg-surface ">
            <div className="flex gap-1 border-b border-border px-4 pt-1">
              <TabButton active={activeTab === "overview"} onClick={() => setActiveTab("overview")}>{t("overview")}</TabButton>
              <TabButton active={activeTab === "contacts"} onClick={() => setActiveTab("contacts")}>{t("contactsTab")}</TabButton>
              <TabButton active={activeTab === "deals"} onClick={() => setActiveTab("deals")}>{t("dealsTab")}</TabButton>
            </div>
            <div className="p-4">
              {activeTab === "overview" && (
                <ActivityTimeline companyId={company.id} />
              )}
              {activeTab === "contacts" && (
                <p className="py-8 text-center text-sm text-text-tertiary">{t("noContactsLinked")}</p>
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
                {(company.tags ?? []).length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {(company.tags ?? []).map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <span className="text-sm text-text-tertiary">{t("noTags")}</span>
                )}
              </DetailRow>

              <DetailRow icon={MapPin} label={t("address")}>
                <span className="text-sm text-text-secondary">
                  {company.address ?? "—"}
                </span>
              </DetailRow>

              <DetailRow icon={Phone} label={t("phone")}>
                <span className="text-sm text-text-secondary tabular-nums">
                  {company.phone ?? "—"}
                </span>
              </DetailRow>

              <DetailRow icon={Calendar} label={t("created")}>
                <span className="text-sm text-text-secondary tabular-nums">
                  {new Date(company.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </DetailRow>

              <DetailRow icon={Clock} label={t("lastUpdated")}>
                <span className="text-sm text-text-secondary tabular-nums">
                  {new Date(company.updatedAt).toLocaleDateString("en-US", {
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

      <CompanyForm
        open={editOpen}
        onOpenChange={setEditOpen}
        onSubmit={handleUpdate}
        defaultValues={{
          name: company.name,
          domain: company.domain ?? "",
          industry: company.industry ?? "",
          size: company.size ?? undefined,
          address: company.address ?? "",
          phone: company.phone ?? "",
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

function CompanyDetailSkeleton() {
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
