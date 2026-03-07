import { createHash, randomBytes } from "node:crypto";
import type { WorkspaceContext } from "@konnekt/types";
import type { CreateApiKeyInput } from "@konnekt/validators";
import { API_KEY_PREFIX } from "@konnekt/config";
import { NotFoundError } from "../../lib/errors";
import type { ApiKeyRepository } from "./api-key.repository";

function generateKey(): string {
  return API_KEY_PREFIX + randomBytes(24).toString("base64url");
}

function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

function getKeyPrefix(key: string): string {
  return key.slice(-4);
}

export function createApiKeyService(repo: ApiKeyRepository) {
  return {
    async list(ctx: WorkspaceContext) {
      const keys = await repo.findAll(ctx.workspaceId);
      return keys.map((k) => ({
        ...k,
        keyMasked: `${API_KEY_PREFIX}****${k.keyPrefix}`,
      }));
    },

    async getById(ctx: WorkspaceContext, id: string) {
      const key = await repo.findById(ctx.workspaceId, id);
      if (!key) {
        throw new NotFoundError("API key", id);
      }
      return {
        ...key,
        keyMasked: `${API_KEY_PREFIX}****${key.keyPrefix}`,
      };
    },

    async create(ctx: WorkspaceContext, data: CreateApiKeyInput) {
      const rawKey = generateKey();
      const keyHash = hashKey(rawKey);
      const keyPrefix = getKeyPrefix(rawKey);

      const record = await repo.create(
        ctx.workspaceId,
        ctx.userId,
        data,
        keyHash,
        keyPrefix,
      );

      return {
        ...record,
        key: rawKey,
        keyMasked: `${API_KEY_PREFIX}****${keyPrefix}`,
      };
    },

    async revoke(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);
      const deleted = await repo.delete(ctx.workspaceId, id);
      if (!deleted) {
        throw new NotFoundError("API key", id);
      }
      return deleted;
    },

    async validateKey(apiKey: string): Promise<{
      workspaceId: string;
      userId: string;
    } | null> {
      if (!apiKey.startsWith(API_KEY_PREFIX)) {
        return null;
      }
      const keyHash = hashKey(apiKey);
      const record = await repo.findByKeyHash(keyHash);
      if (!record) {
        return null;
      }
      return {
        workspaceId: record.workspaceId,
        userId: record.createdBy,
      };
    },
  };
}

export type ApiKeyService = ReturnType<typeof createApiKeyService>;
