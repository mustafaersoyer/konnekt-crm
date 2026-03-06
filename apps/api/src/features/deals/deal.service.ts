import type { WorkspaceContext } from "@relate/types";
import type {
  CreateDealInput,
  UpdateDealInput,
  MoveDealInput,
  DealListQuery,
} from "@relate/validators";
import { NotFoundError } from "../../lib/errors";
import type { DealRepository } from "./deal.repository";

const DEFAULT_STAGES = [
  { name: "Lead", probability: 10, color: "#6B7280" },
  { name: "Qualified", probability: 25, color: "#3B82F6" },
  { name: "Proposal", probability: 50, color: "#8B5CF6" },
  { name: "Negotiation", probability: 75, color: "#F59E0B" },
  { name: "Won", probability: 100, isWon: true, color: "#10B981" },
  { name: "Lost", probability: 0, isLost: true, color: "#EF4444" },
];

export function createDealService(repo: DealRepository) {
  return {
    async list(ctx: WorkspaceContext, query: DealListQuery) {
      return repo.findAll(ctx.workspaceId, query);
    },

    async getById(ctx: WorkspaceContext, id: string) {
      const deal = await repo.findById(ctx.workspaceId, id);
      if (!deal) {
        throw new NotFoundError("Deal", id);
      }
      return deal;
    },

    async create(ctx: WorkspaceContext, data: CreateDealInput) {
      let pipelineId = data.pipelineId;
      let stageId = data.stageId;

      if (!pipelineId || !stageId) {
        const pipelines = await repo.findAllPipelines(ctx.workspaceId);
        const defaultPipeline =
          pipelines.find((p) => p.isDefault) ?? pipelines[0];
        if (!defaultPipeline) {
          throw new NotFoundError("Default pipeline");
        }
        pipelineId = defaultPipeline.id;
        const firstStage = defaultPipeline.stages[0];
        if (!firstStage) {
          throw new NotFoundError("Pipeline has no stages");
        }
        stageId = firstStage.id;
      }

      return repo.create(ctx.workspaceId, {
        ...data,
        pipelineId,
        stageId,
        ownerId: data.ownerId ?? ctx.userId,
      });
    },

    async update(ctx: WorkspaceContext, id: string, data: UpdateDealInput) {
      await this.getById(ctx, id);

      const updated = await repo.update(ctx.workspaceId, id, data);
      if (!updated) {
        throw new NotFoundError("Deal", id);
      }
      return updated;
    },

    async move(ctx: WorkspaceContext, id: string, data: MoveDealInput) {
      await this.getById(ctx, id);

      const stage = await repo.findStageById(data.stageId);
      if (!stage) {
        throw new NotFoundError("Stage", data.stageId);
      }

      const moved = await repo.move(ctx.workspaceId, id, data);
      if (!moved) {
        throw new NotFoundError("Deal", id);
      }
      return moved;
    },

    async markWon(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);

      const deal = await repo.markWon(ctx.workspaceId, id);
      if (!deal) {
        throw new NotFoundError("Deal", id);
      }
      return deal;
    },

    async markLost(ctx: WorkspaceContext, id: string, reason?: string) {
      await this.getById(ctx, id);

      const deal = await repo.markLost(ctx.workspaceId, id, reason);
      if (!deal) {
        throw new NotFoundError("Deal", id);
      }
      return deal;
    },

    async delete(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);

      const deleted = await repo.softDelete(ctx.workspaceId, id);
      if (!deleted) {
        throw new NotFoundError("Deal", id);
      }
      return deleted;
    },

    async listPipelines(ctx: WorkspaceContext) {
      return repo.findAllPipelines(ctx.workspaceId);
    },

    async getPipeline(ctx: WorkspaceContext, id: string) {
      const pipeline = await repo.findPipelineById(ctx.workspaceId, id);
      if (!pipeline) {
        throw new NotFoundError("Pipeline", id);
      }
      return pipeline;
    },

    async createPipelineWithDefaultStages(ctx: WorkspaceContext, name: string) {
      const pipeline = await repo.createPipeline(ctx.workspaceId, name);

      for (let i = 0; i < DEFAULT_STAGES.length; i++) {
        const stage = DEFAULT_STAGES[i]!;
        await repo.createStage(pipeline.id, {
          name: stage.name,
          color: stage.color,
          probability: stage.probability,
          position: i,
          isWon: stage.isWon ?? false,
          isLost: stage.isLost ?? false,
        });
      }

      const created = await repo.findPipelineById(ctx.workspaceId, pipeline.id);
      if (!created) throw new NotFoundError("Pipeline", pipeline.id);
      return created;
    },
  };
}

export type DealService = ReturnType<typeof createDealService>;
