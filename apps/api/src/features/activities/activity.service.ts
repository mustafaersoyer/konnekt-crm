import type { WorkspaceContext } from "@konnekt/types";
import type { CreateActivityInput, ActivityListQuery } from "@konnekt/validators";
import { NotFoundError } from "../../lib/errors";
import type { ActivityRepository } from "./activity.repository";

export function createActivityService(repo: ActivityRepository) {
  return {
    async list(ctx: WorkspaceContext, query: ActivityListQuery) {
      return repo.findAll(ctx.workspaceId, query);
    },

    async getById(ctx: WorkspaceContext, id: string) {
      const activity = await repo.findById(ctx.workspaceId, id);
      if (!activity) {
        throw new NotFoundError("Activity", id);
      }
      return activity;
    },

    async create(ctx: WorkspaceContext, data: CreateActivityInput) {
      return repo.create(ctx.workspaceId, ctx.userId, data);
    },

    async delete(ctx: WorkspaceContext, id: string) {
      const deleted = await repo.delete(ctx.workspaceId, id);
      if (!deleted) {
        throw new NotFoundError("Activity", id);
      }
      return deleted;
    },
  };
}

export type ActivityService = ReturnType<typeof createActivityService>;
