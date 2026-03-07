import type { WorkspaceContext } from "@konnekt/types";
import type { CreateTaskInput, UpdateTaskInput, TaskListQuery } from "@konnekt/validators";
import { NotFoundError } from "../../lib/errors";
import type { TaskRepository } from "./task.repository";

export function createTaskService(repo: TaskRepository) {
  return {
    async list(ctx: WorkspaceContext, query: TaskListQuery) {
      return repo.findAll(ctx.workspaceId, query);
    },

    async getById(ctx: WorkspaceContext, id: string) {
      const task = await repo.findById(ctx.workspaceId, id);
      if (!task) {
        throw new NotFoundError("Task", id);
      }
      return task;
    },

    async create(ctx: WorkspaceContext, data: CreateTaskInput) {
      return repo.create(ctx.workspaceId, ctx.userId, data);
    },

    async update(ctx: WorkspaceContext, id: string, data: UpdateTaskInput) {
      await this.getById(ctx, id);

      const updated = await repo.update(ctx.workspaceId, id, data);
      if (!updated) {
        throw new NotFoundError("Task", id);
      }
      return updated;
    },

    async complete(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);

      const completed = await repo.complete(ctx.workspaceId, id);
      if (!completed) {
        throw new NotFoundError("Task", id);
      }
      return completed;
    },

    async delete(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);

      const deleted = await repo.softDelete(ctx.workspaceId, id);
      if (!deleted) {
        throw new NotFoundError("Task", id);
      }
      return deleted;
    },
  };
}

export type TaskService = ReturnType<typeof createTaskService>;
