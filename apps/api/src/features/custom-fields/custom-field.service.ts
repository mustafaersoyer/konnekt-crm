import type { WorkspaceContext } from "@konnekt/types";
import type { CreateCustomFieldInput, UpdateCustomFieldInput } from "@konnekt/validators";
import { NotFoundError } from "../../lib/errors";
import type { CustomFieldRepository } from "./custom-field.repository";

export function createCustomFieldService(repo: CustomFieldRepository) {
  return {
    async list(ctx: WorkspaceContext, entityType?: string) {
      return repo.findAll(ctx.workspaceId, entityType);
    },

    async getById(ctx: WorkspaceContext, id: string) {
      const field = await repo.findById(ctx.workspaceId, id);
      if (!field) {
        throw new NotFoundError("Custom field", id);
      }
      return field;
    },

    async create(ctx: WorkspaceContext, data: CreateCustomFieldInput) {
      return repo.create(ctx.workspaceId, data);
    },

    async update(ctx: WorkspaceContext, id: string, data: UpdateCustomFieldInput) {
      await this.getById(ctx, id);
      const updated = await repo.update(ctx.workspaceId, id, data);
      if (!updated) {
        throw new NotFoundError("Custom field", id);
      }
      return updated;
    },

    async delete(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);
      const deleted = await repo.delete(ctx.workspaceId, id);
      if (!deleted) {
        throw new NotFoundError("Custom field", id);
      }
      return deleted;
    },
  };
}

export type CustomFieldService = ReturnType<typeof createCustomFieldService>;
