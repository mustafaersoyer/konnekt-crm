"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/layout/header";
import { useDeals } from "../hooks/use-deals";
import { usePipelines } from "../hooks/use-pipelines";
import { useCreateDeal } from "../hooks/use-deal-mutations";
import { DealCard } from "./deal-card";
import { DealForm } from "./deal-form";
import type { DealData } from "../hooks/use-deals";
import type { StageData } from "../hooks/use-pipelines";

export function KanbanBoard() {
  const t = useTranslations("deals");
  const [formOpen, setFormOpen] = useState(false);
  const { data: pipelinesData, isLoading: pipelinesLoading } = usePipelines();
  const { data: dealsData, isLoading: dealsLoading } = useDeals({}, 1);
  const createMutation = useCreateDeal();

  const pipeline = pipelinesData?.data?.[0];
  const deals = dealsData?.data ?? [];
  const isLoading = pipelinesLoading || dealsLoading;

  const handleCreate = (formData: Record<string, unknown>) => {
    if (pipeline) {
      const firstStage = pipeline.stages.find(
        (s: StageData) => !s.isWon && !s.isLost
      );
      createMutation.mutate(
        {
          ...formData,
          pipelineId: pipeline.id,
          stageId: firstStage?.id,
        } as Parameters<typeof createMutation.mutate>[0],
        { onSuccess: () => setFormOpen(false) }
      );
    }
  };

  const dealsByStage = new Map<string, DealData[]>();
  for (const deal of deals) {
    const existing = dealsByStage.get(deal.stageId) ?? [];
    existing.push(deal);
    dealsByStage.set(deal.stageId, existing);
  }

  if (isLoading) {
    return (
      <div className="flex flex-col">
        <Header breadcrumbs={[{ label: t("title") }]} />
        <div className="flex gap-4 overflow-x-auto p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-72 shrink-0">
              <Skeleton className="mb-3 h-8 w-24 rounded" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-20 rounded-lg" />
                <Skeleton className="h-20 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!pipeline) {
    return (
      <div className="flex flex-col">
        <Header breadcrumbs={[{ label: t("title") }]} />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-lg bg-muted text-text-tertiary">
            <TrendingUp size={40} strokeWidth={1.2} />
          </div>
          <h3 className="text-base font-semibold text-text-primary">
            {t("noPipeline")}
          </h3>
          <p className="mt-1.5 text-sm text-text-secondary">
            {t("noPipelineDescription")}
          </p>
        </div>
      </div>
    );
  }

  const stageValue = (stageId: string) => {
    const stageDeals = dealsByStage.get(stageId) ?? [];
    return stageDeals.reduce((sum, d) => sum + (d.value ?? 0), 0);
  };

  return (
    <div className="flex flex-col">
      <Header
        breadcrumbs={[{ label: t("title") }]}
        actions={
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus size={16} />
            {t("addDeal")}
          </Button>
        }
      />

      <div className="flex gap-4 overflow-x-auto p-4">
        {pipeline.stages
          .sort((a: StageData, b: StageData) => a.position - b.position)
          .map((stage: StageData) => {
            const stageDeals = dealsByStage.get(stage.id) ?? [];
            const total = stageValue(stage.id);

            return (
              <div key={stage.id} className="w-72 shrink-0">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span className="text-[13px] font-semibold text-text-primary">
                      {stage.name}
                    </span>
                    <span className="tabular-nums text-[11px] text-text-tertiary">
                      ({stageDeals.length})
                    </span>
                  </div>
                  {total > 0 && (
                    <span className="tabular-nums text-[11px] font-medium text-text-tertiary">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "EUR",
                        minimumFractionDigits: 0,
                      }).format(total)}
                    </span>
                  )}
                </div>

                <div className="flex min-h-[120px] flex-col gap-2 rounded-lg bg-surface-elevated/40 p-2">
                  {stageDeals.map((deal) => (
                    <DealCard key={deal.id} deal={deal} />
                  ))}
                  {stageDeals.length === 0 && (
                    <p className="py-8 text-center text-xs text-text-tertiary">
                      {t("noDeals")}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
      </div>

      <DealForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}
