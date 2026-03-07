import { and, eq } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import { apiKeys } from "@konnekt/db";
import type { CreateApiKeyInput } from "@konnekt/validators";

export function createApiKeyRepository(db: Database) {
  return {
    async findAll(workspaceId: string) {
      return db
        .select()
        .from(apiKeys)
        .where(eq(apiKeys.workspaceId, workspaceId));
    },

    async findById(workspaceId: string, id: string) {
      const [row] = await db
        .select()
        .from(apiKeys)
        .where(
          and(
            eq(apiKeys.id, id),
            eq(apiKeys.workspaceId, workspaceId),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async findByKeyHash(keyHash: string) {
      const [row] = await db
        .select()
        .from(apiKeys)
        .where(eq(apiKeys.keyHash, keyHash))
        .limit(1);

      return row ?? null;
    },

    async create(
      workspaceId: string,
      createdBy: string,
      data: CreateApiKeyInput,
      keyHash: string,
      keyPrefix: string,
    ) {
      const [row] = await db
        .insert(apiKeys)
        .values({
          workspaceId,
          createdBy,
          name: data.name,
          keyHash,
          keyPrefix,
        })
        .returning();

      return row!;
    },

    async delete(workspaceId: string, id: string) {
      const [row] = await db
        .delete(apiKeys)
        .where(
          and(
            eq(apiKeys.id, id),
            eq(apiKeys.workspaceId, workspaceId),
          ),
        )
        .returning();

      return row ?? null;
    },
  };
}

export type ApiKeyRepository = ReturnType<typeof createApiKeyRepository>;
