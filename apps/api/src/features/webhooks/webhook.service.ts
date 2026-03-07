import { randomBytes } from "node:crypto";
import type { WorkspaceContext } from "@konnekt/types";
import type {
  CreateWebhookInput,
  UpdateWebhookInput,
} from "@konnekt/validators";
import { NotFoundError } from "../../lib/errors";
import type { WebhookRepository } from "./webhook.repository";

function generateSecret(): string {
  return randomBytes(32).toString("hex");
}

export function createWebhookService(repo: WebhookRepository) {
  return {
    async list(ctx: WorkspaceContext) {
      return repo.findAll(ctx.workspaceId);
    },

    async getById(ctx: WorkspaceContext, id: string) {
      const webhook = await repo.findById(ctx.workspaceId, id);
      if (!webhook) {
        throw new NotFoundError("Webhook", id);
      }
      return webhook;
    },

    async create(ctx: WorkspaceContext, data: CreateWebhookInput) {
      const secret = data.secret ?? generateSecret();
      return repo.create(ctx.workspaceId, ctx.userId, {
        ...data,
        secret,
      });
    },

    async update(ctx: WorkspaceContext, id: string, data: UpdateWebhookInput) {
      await this.getById(ctx, id);
      const updated = await repo.update(ctx.workspaceId, id, data);
      if (!updated) {
        throw new NotFoundError("Webhook", id);
      }
      return updated;
    },

    async delete(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);
      const deleted = await repo.delete(ctx.workspaceId, id);
      if (!deleted) {
        throw new NotFoundError("Webhook", id);
      }
      return deleted;
    },

    async listDeliveries(ctx: WorkspaceContext, webhookId: string, limit?: number) {
      await this.getById(ctx, webhookId);
      return repo.findDeliveriesByWebhookId(webhookId, limit);
    },
  };
}

export type WebhookService = ReturnType<typeof createWebhookService>;
