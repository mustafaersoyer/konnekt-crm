import { and, eq, desc, sql } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import { automations, automationLogs } from "@konnekt/db";
import type { CreateAutomationInput, UpdateAutomationInput } from "@konnekt/validators";

export interface AutomationRow {
  id: string;
  workspaceId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  triggerType: string;
  triggerConfig: Record<string, unknown>;
  conditions: unknown[];
  actions: unknown[];
  executionCount: number;
  lastExecutedAt: Date | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AutomationLogRow {
  id: string;
  automationId: string;
  triggerEvent: Record<string, unknown>;
  status: string;
  actionsResult: unknown[];
  errorMessage: string | null;
  durationMs: number | null;
  executedAt: Date;
}

export function createAutomationRepository(db: Database) {
  return {
    async findAll(workspaceId: string) {
      return db
        .select()
        .from(automations)
        .where(eq(automations.workspaceId, workspaceId))
        .orderBy(desc(automations.updatedAt));
    },

    async findById(workspaceId: string, id: string) {
      const [row] = await db
        .select()
        .from(automations)
        .where(
          and(
            eq(automations.id, id),
            eq(automations.workspaceId, workspaceId),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async findByTrigger(workspaceId: string, trigger: string) {
      return db
        .select()
        .from(automations)
        .where(
          and(
            eq(automations.workspaceId, workspaceId),
            eq(automations.triggerType, trigger),
            eq(automations.isActive, true),
          ),
        );
    },

    async create(workspaceId: string, createdBy: string, data: CreateAutomationInput) {
      const [row] = await db
        .insert(automations)
        .values({
          workspaceId,
          createdBy,
          name: data.name,
          description: data.description ?? null,
          isActive: data.isActive ?? true,
          triggerType: data.trigger,
          triggerConfig: {},
          conditions: data.conditions ?? [],
          actions: data.actions,
        })
        .returning();

      return row!;
    },

    async update(workspaceId: string, id: string, data: UpdateAutomationInput) {
      const updateData: Record<string, unknown> = { updatedAt: new Date() };

      if (data.name !== undefined) updateData.name = data.name;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.isActive !== undefined) updateData.isActive = data.isActive;
      if (data.trigger !== undefined) updateData.triggerType = data.trigger;
      if (data.conditions !== undefined) updateData.conditions = data.conditions;
      if (data.actions !== undefined) updateData.actions = data.actions;

      const [row] = await db
        .update(automations)
        .set(updateData as Record<string, never>)
        .where(
          and(
            eq(automations.id, id),
            eq(automations.workspaceId, workspaceId),
          ),
        )
        .returning();

      return row ?? null;
    },

    async delete(workspaceId: string, id: string) {
      const [row] = await db
        .delete(automations)
        .where(
          and(
            eq(automations.id, id),
            eq(automations.workspaceId, workspaceId),
          ),
        )
        .returning();

      return row ?? null;
    },

    async toggleActive(workspaceId: string, id: string, isActive: boolean) {
      const [row] = await db
        .update(automations)
        .set({ isActive, updatedAt: new Date() })
        .where(
          and(
            eq(automations.id, id),
            eq(automations.workspaceId, workspaceId),
          ),
        )
        .returning();

      return row ?? null;
    },

    async incrementExecutionCount(workspaceId: string, id: string) {
      await db
        .update(automations)
        .set({
          executionCount: sql`${automations.executionCount} + 1`,
          lastExecutedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(automations.id, id),
            eq(automations.workspaceId, workspaceId),
          ),
        );
    },

    async createLog(
      automationId: string,
      data: {
        triggerEvent: Record<string, unknown>;
        status: string;
        actionsResult?: unknown[];
        errorMessage?: string | null;
        durationMs?: number | null;
      },
    ) {
      const [row] = await db
        .insert(automationLogs)
        .values({
          automationId,
          triggerEvent: data.triggerEvent,
          status: data.status,
          actionsResult: data.actionsResult ?? [],
          errorMessage: data.errorMessage ?? null,
          durationMs: data.durationMs ?? null,
        })
        .returning();

      return row!;
    },

    async findLogs(automationId: string, limit = 50) {
      return db
        .select()
        .from(automationLogs)
        .where(eq(automationLogs.automationId, automationId))
        .orderBy(desc(automationLogs.executedAt))
        .limit(limit);
    },
  };
}

export type AutomationRepository = ReturnType<typeof createAutomationRepository>;
