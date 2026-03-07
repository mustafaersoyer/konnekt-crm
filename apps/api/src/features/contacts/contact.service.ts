import type { WorkspaceContext } from "@konnekt/types";
import type { CreateContactInput, UpdateContactInput, ContactListQuery } from "@konnekt/validators";
import { NotFoundError, ConflictError } from "../../lib/errors";
import type { ContactRepository } from "./contact.repository";

export function createContactService(repo: ContactRepository) {
  return {
    async list(ctx: WorkspaceContext, query: ContactListQuery) {
      return repo.findAll(ctx.workspaceId, query);
    },

    async getById(ctx: WorkspaceContext, id: string) {
      const contact = await repo.findById(ctx.workspaceId, id);
      if (!contact) {
        throw new NotFoundError("Contact", id);
      }
      return contact;
    },

    async create(ctx: WorkspaceContext, data: CreateContactInput) {
      if (data.email) {
        const existing = await repo.findByEmail(ctx.workspaceId, data.email);
        if (existing) {
          throw new ConflictError(`A contact with email '${data.email}' already exists`);
        }
      }

      return repo.create(ctx.workspaceId, {
        ...data,
        ownerId: data.ownerId ?? ctx.userId,
      });
    },

    async update(ctx: WorkspaceContext, id: string, data: UpdateContactInput) {
      await this.getById(ctx, id);

      if (data.email) {
        const existing = await repo.findByEmail(ctx.workspaceId, data.email);
        if (existing && existing.id !== id) {
          throw new ConflictError(`A contact with email '${data.email}' already exists`);
        }
      }

      const updated = await repo.update(ctx.workspaceId, id, data);
      if (!updated) {
        throw new NotFoundError("Contact", id);
      }
      return updated;
    },

    async exportCsv(ctx: WorkspaceContext) {
      return repo.findAllForExport(ctx.workspaceId);
    },

    async importCsv(ctx: WorkspaceContext, rows: Array<Record<string, string>>) {
      const errors: string[] = [];
      let imported = 0;

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i]!;
        const rowNum = i + 2;

        const firstName = (row.firstName ?? "").trim();
        const lastName = (row.lastName ?? "").trim();
        if (!firstName || !lastName) {
          errors.push(`Row ${rowNum}: firstName and lastName are required`);
          continue;
        }

        const tags = (row.tags ?? "")
          .split("|")
          .map((t) => t.trim())
          .filter(Boolean);

        try {
          await this.create(ctx, {
            firstName,
            lastName,
            email: (row.email ?? "").trim() || undefined,
            phone: (row.phone ?? "").trim() || undefined,
            title: (row.title ?? "").trim() || undefined,
            source: (row.source ?? "").trim() || undefined,
            tags,
            customFields: {},
          });
          imported++;
        } catch (err) {
          errors.push(
            `Row ${rowNum}: ${err instanceof Error ? err.message : "Failed to create"}`,
          );
        }
      }

      return { imported, errors };
    },

    async delete(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);

      const deleted = await repo.softDelete(ctx.workspaceId, id);
      if (!deleted) {
        throw new NotFoundError("Contact", id);
      }
      return deleted;
    },

    async batch(
      ctx: WorkspaceContext,
      action: "delete" | "update",
      ids: string[],
      data?: Record<string, unknown>,
    ) {
      if (ids.length === 0) {
        return { count: 0 };
      }
      if (action === "delete") {
        const count = await repo.batchSoftDelete(ctx.workspaceId, ids);
        return { count };
      }
      if (action === "update" && data) {
        const count = await repo.batchUpdate(
          ctx.workspaceId,
          ids,
          data as Parameters<typeof repo.batchUpdate>[2],
        );
        return { count };
      }
      return { count: 0 };
    },
  };
}

export type ContactService = ReturnType<typeof createContactService>;
