import { and, desc, eq } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import { webhooks, webhookDeliveries } from "@konnekt/db";
import type {
  CreateWebhookInput,
  UpdateWebhookInput,
} from "@konnekt/validators";

export function createWebhookRepository(db: Database) {
  return {
    async findAll(workspaceId: string) {
      return db
        .select()
        .from(webhooks)
        .where(eq(webhooks.workspaceId, workspaceId));
    },

    async findById(workspaceId: string, id: string) {
      const [row] = await db
        .select()
        .from(webhooks)
        .where(
          and(
            eq(webhooks.id, id),
            eq(webhooks.workspaceId, workspaceId),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async create(workspaceId: string, createdBy: string, data: CreateWebhookInput) {
      const [row] = await db
        .insert(webhooks)
        .values({
          workspaceId,
          createdBy,
          url: data.url,
          events: data.events,
          secret: data.secret ?? "",
          isActive: data.isActive ?? true,
        })
        .returning();

      return row!;
    },

    async update(workspaceId: string, id: string, data: UpdateWebhookInput) {
      const updateData: Record<string, unknown> = { updatedAt: new Date() };
      if (data.url !== undefined) updateData.url = data.url;
      if (data.events !== undefined) updateData.events = data.events;
      if (data.secret !== undefined) updateData.secret = data.secret;
      if (data.isActive !== undefined) updateData.isActive = data.isActive;

      const [row] = await db
        .update(webhooks)
        .set(updateData as Record<string, unknown>)
        .where(
          and(
            eq(webhooks.id, id),
            eq(webhooks.workspaceId, workspaceId),
          ),
        )
        .returning();

      return row ?? null;
    },

    async delete(workspaceId: string, id: string) {
      const [row] = await db
        .delete(webhooks)
        .where(
          and(
            eq(webhooks.id, id),
            eq(webhooks.workspaceId, workspaceId),
          ),
        )
        .returning();

      return row ?? null;
    },

    async findDeliveriesByWebhookId(webhookId: string, limit = 50) {
      return db
        .select()
        .from(webhookDeliveries)
        .where(eq(webhookDeliveries.webhookId, webhookId))
        .orderBy(desc(webhookDeliveries.createdAt))
        .limit(limit);
    },
  };
}

export type WebhookRepository = ReturnType<typeof createWebhookRepository>;
