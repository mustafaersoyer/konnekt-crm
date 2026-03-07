"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  TrendingUp,
  Pencil,
  Trash2,
  Calendar,
  User,
  Building2,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/layout/header";
import { useDeal } from "../hooks/use-deals";
import { useUpdateDeal, useDeleteDeal, useMarkWon, useMarkLost } from "../hooks/use-deal-mutations";
import { usePipelines } from "../hooks/use-pipelines";
import { DealForm } from "./deal-form";
import { ActivityTimeline } from "@/features/activities/components/activity-timeline";

interface DealDetailProps {
  id: string;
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

export function DealDetail({ id }: DealDetailProps) {
  const t = useTranslations("deals");
  const tc = useTranslations("common");
  const router = useRouter();
  const { data, isLoading } = useDeal(id);
  const { data: pipelinesData } = usePipelines();
  const updateMutation = useUpdateDeal();
  const deleteMutation = useDeleteDeal();
  const markWonMutation = useMarkWon();
  const markLostMutation = useMarkLost();
  const [editOpen, setEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "activities">("overview");

  const deal = data?.data;
  const pipeline = pipelinesData?.data?.find((p) =>
    p.stages.some((s) => s.id === deal?.stageId)
  );
  const stage = pipeline?.stages.find((s) => s.id === deal?.stageId);

  const handleUpdate = useCallback(
    (formData: Record<string, unknown>) => {
      updateMutation.mutate(
        { id, data: formData as Parameters<typeof updateMutation.mutate>[0]["data"] },
        { onSuccess: () => setEditOpen(false) }
      );
    },
    [id, updateMutation]
  );

  const handleDelete = useCallback(() => {
    if (!confirm(t("confirmDeleteDeal"))) return;
    deleteMutation.mutate(id, {
      onSuccess: () => router.push("/deals"),
    });
  }, [id, deleteMutation, router]);

  const handleMarkWon = useCallback(() => {
    markWonMutation.mutate(id, {
      onSuccess: () => router.push("/deals"),
    });
  }, [id, markWonMutation, router]);

  const handleMarkLost = useCallback(() => {
    const reason = prompt(t("lostReasonPrompt"));
    markLostMutation.mutate(
      { id, reason: reason ?? undefined },
      { onSuccess: () => router.push("/deals") }
    );
  }, [id, markLostMutation, router]);

  if (isLoading) {
    return <DealDetailSkeleton />;
  }

  if (!deal) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-lg bg-muted">
          <TrendingUp size={40} strokeWidth={1.2} className="text-text-tertiary" />
        </div>
        <h2 className="text-lg font-semibold text-text-primary">{t("dealNotFound")}</h2>
        <p className="mt-1 text-sm text-text-secondary">
          {t("dealNotFoundDescription")}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-5"
          onClick={() => router.push("/deals")}
        >
          {t("backToDeals")}
        </Button>
      </div>
    );
  }

  const formattedValue =
    deal.value != null
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: deal.currency || "EUR",
          minimumFractionDigits: 0,
        }).format(deal.value)
      : null;

  const isOpen = !deal.wonAt && !deal.lostAt;

  return (
    <div className="flex flex-col">
      <Header
        breadcrumbs={[
          { label: t("title"), href: "/deals" },
          { label: deal.title },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => router.push("/deals")}>
              <ArrowLeft size={14} />
              {tc("back")}
            </Button>
            {isOpen && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditOpen(true)}
                >
                  <Pencil size={14} />
                  {tc("edit")}
                </Button>
                <Button
                  size="sm"
                  onClick={handleMarkWon}
                  disabled={markWonMutation.isPending}
                  className="bg-success text-white hover:bg-success/90"
                >
                  {t("markWon")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkLost}
                  disabled={markLostMutation.isPending}
                  className="text-error hover:bg-error/10"
                >
                  {t("markLost")}
                </Button>
              </>
            )}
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
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex items-start gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-primary/20 to-entity-deals/20">
                <TrendingUp size={24} className="text-entity-deals" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h1 className="text-xl font-semibold text-text-primary">
                  {deal.title}
                </h1>
                {formattedValue && (
                  <p className="tabular-nums text-lg font-semibold text-entity-deals">
                    {formattedValue}
                  </p>
                )}
                {stage && deal.value != null && deal.value > 0 && (
                  <p className="mt-0.5 text-sm text-text-tertiary">
                    {t("weighted")}:{" "}
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: deal.currency || "EUR",
                      minimumFractionDigits: 0,
                    }).format((deal.value * stage.probability) / 100)}
                  </p>
                )}
                {stage && (
                  <div className="mt-2 flex items-center gap-2">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span className="text-sm text-text-secondary">
                      {stage.name}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-surface ">
            <div className="flex gap-1 border-b border-border px-4 pt-1">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={activeTab === "overview"
                  ? "border-b-2 border-primary px-4 pb-3 pt-3 text-sm font-medium text-primary"
                  : "border-b-2 border-transparent px-4 pb-3 pt-3 text-sm font-medium text-text-tertiary transition-colors duration-150 hover:text-text-secondary"
                }
              >
                {t("overview")}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("activities")}
                className={activeTab === "activities"
                  ? "border-b-2 border-primary px-4 pb-3 pt-3 text-sm font-medium text-primary"
                  : "border-b-2 border-transparent px-4 pb-3 pt-3 text-sm font-medium text-text-tertiary transition-colors duration-150 hover:text-text-secondary"
                }
              >
                {t("activities")}
              </button>
            </div>
            <div className="p-4">
              <ActivityTimeline dealId={deal.id} />
            </div>
          </div>
        </div>

        <aside className="w-full shrink-0 lg:w-80">
          <div className="rounded-lg border border-border bg-surface p-4">
            <h3 className="mb-4 text-[13px] font-semibold text-text-primary">
              {t("details")}
            </h3>
            <div className="flex flex-col gap-5">
              <DetailRow icon={Calendar} label={t("closeDate")}>
                <span className="text-sm text-text-secondary">
                  {deal.expectedClose
                    ? new Date(deal.expectedClose).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "—"}
                </span>
              </DetailRow>

              <DetailRow icon={User} label={t("contact")}>
                {deal.contactId ? (
                  <a
                    href={`/contacts/${deal.contactId}`}
                    className="text-sm text-primary transition-colors duration-150 hover:underline"
                  >
                    {t("viewContact")}
                  </a>
                ) : (
                  <span className="text-sm text-text-tertiary">—</span>
                )}
              </DetailRow>

              <DetailRow icon={Building2} label={t("company")}>
                {deal.companyId ? (
                  <a
                    href={`/companies/${deal.companyId}`}
                    className="text-sm text-primary transition-colors duration-150 hover:underline"
                  >
                    {t("viewCompany")}
                  </a>
                ) : (
                  <span className="text-sm text-text-tertiary">—</span>
                )}
              </DetailRow>

              <DetailRow icon={Clock} label={t("created")}>
                <span className="tabular-nums text-sm text-text-secondary">
                  {new Date(deal.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </DetailRow>

              <DetailRow icon={Clock} label={t("lastUpdated")}>
                <span className="tabular-nums text-sm text-text-secondary">
                  {new Date(deal.updatedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </DetailRow>

              {deal.wonAt && (
                <DetailRow icon={TrendingUp} label={t("wonAt")}>
                  <span className="text-sm font-medium text-success">
                    {new Date(deal.wonAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </DetailRow>
              )}

              {deal.lostAt && (
                <DetailRow icon={TrendingUp} label={t("lostAt")}>
                  <span className="text-sm text-text-secondary">
                    {new Date(deal.lostAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  {deal.lostReason && (
                    <p className="mt-1 text-xs text-text-tertiary">
                      {deal.lostReason}
                    </p>
                  )}
                </DetailRow>
              )}
            </div>
          </div>
        </aside>
      </div>

      <DealForm
        open={editOpen}
        onOpenChange={setEditOpen}
        onSubmit={handleUpdate}
        defaultValues={{
          title: deal.title,
          value: deal.value ?? undefined,
          currency: deal.currency || "EUR",
        }}
        isSubmitting={updateMutation.isPending}
        mode="edit"
      />
    </div>
  );
}

function DealDetailSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="flex h-14 items-center border-b border-border px-6">
        <Skeleton className="h-4 w-32 rounded" />
      </div>
      <div className="flex flex-col gap-6 p-4 lg:flex-row">
        <div className="flex-1 space-y-6">
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex items-start gap-5">
              <Skeleton className="h-14 w-14 shrink-0 rounded-lg" />
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-6 w-48 rounded" />
                <Skeleton className="h-4 w-32 rounded" />
                <Skeleton className="h-4 w-24 rounded" />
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
