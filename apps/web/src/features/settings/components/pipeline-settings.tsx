"use client";

import { useTranslations } from "next-intl";
import { usePipelines } from "@/features/deals/hooks/use-pipelines";
import { Skeleton } from "@/components/ui/skeleton";

export function PipelineSettings() {
  const t = useTranslations("settings");
  const { data, isLoading } = usePipelines();
  const pipelines = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6">
        <Skeleton className="h-5 w-32 rounded" />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {pipelines.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-6">
          <p className="text-sm text-text-tertiary">No pipelines configured.</p>
        </div>
      ) : (
        pipelines.map((pipeline) => (
          <div
            key={pipeline.id}
            className="rounded-xl border border-border bg-surface p-6"
          >
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-text-primary">{pipeline.name}</h3>
              {pipeline.isDefault && (
                <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                  Default
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-text-tertiary">
              {pipeline.stages.length} {t("stages")}
            </p>

            <div className="mt-4 flex flex-col gap-1">
              {pipeline.stages.map((stage) => (
                <div
                  key={stage.id}
                  className="flex items-center gap-3 rounded-lg border border-border bg-surface-elevated/30 px-4 py-3"
                >
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                  <span className="flex-1 text-[13px] font-medium text-text-primary">
                    {stage.name}
                  </span>
                  <span className="text-[11px] tabular-nums text-text-tertiary">
                    {stage.probability}%
                  </span>
                  {stage.isWon && (
                    <span className="rounded bg-success/10 px-1.5 py-0.5 text-[10px] font-semibold text-success">
                      WON
                    </span>
                  )}
                  {stage.isLost && (
                    <span className="rounded bg-error/10 px-1.5 py-0.5 text-[10px] font-semibold text-error">
                      LOST
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
