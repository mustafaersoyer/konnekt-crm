import type { WorkspaceContext } from "@konnekt/types";
import type { CreateCompanyInput, UpdateCompanyInput, CompanyListQuery } from "@konnekt/validators";
import { NotFoundError, ConflictError } from "../../lib/errors";
import type { CompanyRepository } from "./company.repository";

export function createCompanyService(repo: CompanyRepository) {
  return {
    async list(ctx: WorkspaceContext, query: CompanyListQuery) {
      return repo.findAll(ctx.workspaceId, query);
    },

    async getById(ctx: WorkspaceContext, id: string) {
      const company = await repo.findById(ctx.workspaceId, id);
      if (!company) throw new NotFoundError("Company", id);
      return company;
    },

    async create(ctx: WorkspaceContext, data: CreateCompanyInput) {
      if (data.domain) {
        const existing = await repo.findByDomain(ctx.workspaceId, data.domain);
        if (existing) throw new ConflictError(`A company with domain '${data.domain}' already exists`);
      }
      return repo.create(ctx.workspaceId, { ...data, ownerId: data.ownerId ?? ctx.userId });
    },

    async update(ctx: WorkspaceContext, id: string, data: UpdateCompanyInput) {
      await this.getById(ctx, id);
      if (data.domain) {
        const existing = await repo.findByDomain(ctx.workspaceId, data.domain);
        if (existing && existing.id !== id) throw new ConflictError(`A company with domain '${data.domain}' already exists`);
      }
      const updated = await repo.update(ctx.workspaceId, id, data);
      if (!updated) throw new NotFoundError("Company", id);
      return updated;
    },

    async delete(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);
      const deleted = await repo.softDelete(ctx.workspaceId, id);
      if (!deleted) throw new NotFoundError("Company", id);
      return deleted;
    },
  };
}

export type CompanyService = ReturnType<typeof createCompanyService>;
