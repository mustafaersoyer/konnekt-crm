import { and, asc, eq } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import { customFieldDefinitions } from "@konnekt/db";
import type { CreateCustomFieldInput, UpdateCustomFieldInput } from "@konnekt/validators";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

export function createCustomFieldRepository(db: Database) {
  return {
    async findAll(workspaceId: string, entityType?: string) {
      const conditions = [eq(customFieldDefinitions.workspaceId, workspaceId)];
      if (entityType) {
        conditions.push(eq(customFieldDefinitions.entityType, entityType));
      }

      return db
        .select()
        .from(customFieldDefinitions)
        .where(and(...conditions))
        .orderBy(asc(customFieldDefinitions.position), asc(customFieldDefinitions.createdAt));
    },

    async findById(workspaceId: string, id: string) {
      const [row] = await db
        .select()
        .from(customFieldDefinitions)
        .where(
          and(
            eq(customFieldDefinitions.id, id),
            eq(customFieldDefinitions.workspaceId, workspaceId),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async create(workspaceId: string, data: CreateCustomFieldInput) {
      const fieldKey = slugify(data.name) || `field_${Date.now()}`;

      const [row] = await db
        .insert(customFieldDefinitions)
        .values({
          workspaceId,
          entityType: data.entityType,
          name: data.name,
          fieldKey,
          fieldType: data.fieldType,
          isRequired: data.isRequired ?? false,
          options: data.options ?? null,
        })
        .returning();

      return row!;
    },

    async update(workspaceId: string, id: string, data: UpdateCustomFieldInput) {
      const [row] = await db
        .update(customFieldDefinitions)
        .set({
          ...(data.name !== undefined && { name: data.name }),
          ...(data.isRequired !== undefined && { isRequired: data.isRequired }),
          ...(data.options !== undefined && { options: data.options }),
        })
        .where(
          and(
            eq(customFieldDefinitions.id, id),
            eq(customFieldDefinitions.workspaceId, workspaceId),
          ),
        )
        .returning();

      return row ?? null;
    },

    async delete(workspaceId: string, id: string) {
      const [row] = await db
        .delete(customFieldDefinitions)
        .where(
          and(
            eq(customFieldDefinitions.id, id),
            eq(customFieldDefinitions.workspaceId, workspaceId),
          ),
        )
        .returning();

      return row ?? null;
    },
  };
}

export type CustomFieldRepository = ReturnType<typeof createCustomFieldRepository>;
