import type { WorkspaceContext } from "@konnekt/types";
import type { CreateTicketInput, UpdateTicketInput, TicketListQuery } from "@konnekt/validators";
import { NotFoundError } from "../../lib/errors";
import type { TicketRepository } from "./ticket.repository";

export function createTicketService(repo: TicketRepository) {
  return {
    async list(ctx: WorkspaceContext, query: TicketListQuery) {
      return repo.findAll(ctx.workspaceId, query);
    },

    async getById(ctx: WorkspaceContext, id: string) {
      const ticket = await repo.findById(ctx.workspaceId, id);
      if (!ticket) {
        throw new NotFoundError("Ticket", id);
      }
      return ticket;
    },

    async create(ctx: WorkspaceContext, data: CreateTicketInput) {
      return repo.create(ctx.workspaceId, data);
    },

    async update(ctx: WorkspaceContext, id: string, data: UpdateTicketInput) {
      await this.getById(ctx, id);
      const updated = await repo.update(ctx.workspaceId, id, data);
      if (!updated) {
        throw new NotFoundError("Ticket", id);
      }
      return updated;
    },

    async resolve(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);
      const resolved = await repo.resolve(ctx.workspaceId, id);
      if (!resolved) {
        throw new NotFoundError("Ticket", id);
      }
      return resolved;
    },

    async close(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);
      const closed = await repo.close(ctx.workspaceId, id);
      if (!closed) {
        throw new NotFoundError("Ticket", id);
      }
      return closed;
    },

    async delete(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);
      const deleted = await repo.softDelete(ctx.workspaceId, id);
      if (!deleted) {
        throw new NotFoundError("Ticket", id);
      }
      return deleted;
    },

    async addComment(
      ctx: WorkspaceContext,
      ticketId: string,
      body: string,
      isInternal = false,
    ) {
      await this.getById(ctx, ticketId);
      return repo.addComment(ticketId, ctx.userId, body, isInternal);
    },

    async getComments(ctx: WorkspaceContext, ticketId: string) {
      await this.getById(ctx, ticketId);
      return repo.findComments(ticketId);
    },
  };
}

export type TicketService = ReturnType<typeof createTicketService>;
