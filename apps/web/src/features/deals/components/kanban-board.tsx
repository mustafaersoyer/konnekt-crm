"use client";

import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, TrendingUp } from "lucide-react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  useSensor,
  useSensors,
  PointerSensor,
  useDroppable,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/layout/header";
import { cn } from "@/lib/utils";
import { useDeals } from "../hooks/use-deals";
import { usePipelines } from "../hooks/use-pipelines";
import { useCreateDeal, useMoveDeal } from "../hooks/use-deal-mutations";
import { DealCard, DraggableDealCard } from "./deal-card";
import { DealForm } from "./deal-form";
import type { DealData } from "../hooks/use-deals";
import type { StageData } from "../hooks/use-pipelines";

function StageDropZone({
  stageId,
  children,
}: {
  stageId: string;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stageId });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-[120px] flex-col gap-2 rounded-lg p-2 transition-colors duration-200",
        isOver
          ? "bg-primary/5 ring-2 ring-primary/20 ring-inset"
          : "bg-surface-elevated/40"
      )}
    >
      {children}
    </div>
  );
}

export function KanbanBoard() {
  const t = useTranslations("deals");
  const [formOpen, setFormOpen] = useState(false);
  const [activeDeal, setActiveDeal] = useState<DealData | null>(null);
  const [pendingMoves, setPendingMoves] = useState<Record<string, string>>({});
  const { data: pipelinesData, isLoading: pipelinesLoading } = usePipelines();
  const { data: dealsData, isLoading: dealsLoading } = useDeals({}, 1);
  const createMutation = useCreateDeal();
  const moveMutation = useMoveDeal();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const pipeline = pipelinesData?.data?.[0];
  const deals = dealsData?.data ?? [];
  const isLoading = pipelinesLoading || dealsLoading;

  const dealsByStage = useMemo(() => {
    const map = new Map<string, DealData[]>();
    for (const deal of deals) {
      const effectiveStageId = pendingMoves[deal.id] ?? deal.stageId;
      const existing = map.get(effectiveStageId) ?? [];
      existing.push({ ...deal, stageId: effectiveStageId });
      map.set(effectiveStageId, existing);
    }
    return map;
  }, [deals, pendingMoves]);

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

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const deal = deals.find((d) => d.id === event.active.id);
      if (deal) setActiveDeal(deal);
    },
    [deals]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveDeal(null);
      const { active, over } = event;
      if (!over) return;

      const dealId = active.id as string;
      const targetStageId = over.id as string;
      const deal = deals.find((d) => d.id === dealId);
      if (!deal || deal.stageId === targetStageId) return;

      setPendingMoves((prev) => ({ ...prev, [dealId]: targetStageId }));

      moveMutation.mutate(
        { id: dealId, stageId: targetStageId },
        {
          onSettled: () => {
            setPendingMoves((prev) => {
              const next = { ...prev };
              delete next[dealId];
              return next;
            });
          },
        }
      );
    },
    [deals, moveMutation]
  );

  const handleDragCancel = useCallback(() => {
    setActiveDeal(null);
  }, []);

  const stageValue = (stageId: string) => {
    const stageDeals = dealsByStage.get(stageId) ?? [];
    return stageDeals.reduce((sum, d) => sum + (d.value ?? 0), 0);
  };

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

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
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

                  <StageDropZone stageId={stage.id}>
                    {stageDeals.map((deal) => (
                      <DraggableDealCard key={deal.id} deal={deal} />
                    ))}
                    {stageDeals.length === 0 && !activeDeal && (
                      <p className="py-8 text-center text-xs text-text-tertiary">
                        {t("noDeals")}
                      </p>
                    )}
                  </StageDropZone>
                </div>
              );
            })}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeDeal ? <DealCard deal={activeDeal} isOverlay /> : null}
        </DragOverlay>
      </DndContext>

      <DealForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}
