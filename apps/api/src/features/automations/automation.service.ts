import type { WorkspaceContext } from "@konnekt/types";
import type {
  CreateAutomationInput,
  UpdateAutomationInput,
} from "@konnekt/validators";
import { NotFoundError } from "../../lib/errors";
import type { AutomationRepository } from "./automation.repository";

interface Condition {
  field: string;
  operator: string;
  value?: string;
}

function evaluateCondition(
  condition: Condition,
  payload: Record<string, unknown>,
): boolean {
  const fieldValue = getNestedValue(payload, condition.field);
  const compareValue = condition.value ?? "";

  switch (condition.operator) {
    case "equals":
      return String(fieldValue ?? "") === compareValue;
    case "not_equals":
      return String(fieldValue ?? "") !== compareValue;
    case "contains":
      return String(fieldValue ?? "").toLowerCase().includes(compareValue.toLowerCase());
    case "not_contains":
      return !String(fieldValue ?? "").toLowerCase().includes(compareValue.toLowerCase());
    case "greater_than":
      return Number(fieldValue) > Number(compareValue);
    case "less_than":
      return Number(fieldValue) < Number(compareValue);
    case "is_empty":
      return fieldValue === null || fieldValue === undefined || fieldValue === "";
    case "is_not_empty":
      return fieldValue !== null && fieldValue !== undefined && fieldValue !== "";
    default:
      return false;
  }
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export function createAutomationService(repo: AutomationRepository) {
  return {
    async list(ctx: WorkspaceContext) {
      return repo.findAll(ctx.workspaceId);
    },

    async getById(ctx: WorkspaceContext, id: string) {
      const automation = await repo.findById(ctx.workspaceId, id);
      if (!automation) {
        throw new NotFoundError("Automation", id);
      }
      return automation;
    },

    async create(ctx: WorkspaceContext, data: CreateAutomationInput) {
      return repo.create(ctx.workspaceId, ctx.userId, data);
    },

    async update(ctx: WorkspaceContext, id: string, data: UpdateAutomationInput) {
      await this.getById(ctx, id);
      const updated = await repo.update(ctx.workspaceId, id, data);
      if (!updated) {
        throw new NotFoundError("Automation", id);
      }
      return updated;
    },

    async delete(ctx: WorkspaceContext, id: string) {
      await this.getById(ctx, id);
      const deleted = await repo.delete(ctx.workspaceId, id);
      if (!deleted) {
        throw new NotFoundError("Automation", id);
      }
      return deleted;
    },

    async toggle(ctx: WorkspaceContext, id: string, isActive: boolean) {
      await this.getById(ctx, id);
      const updated = await repo.toggleActive(ctx.workspaceId, id, isActive);
      if (!updated) {
        throw new NotFoundError("Automation", id);
      }
      return updated;
    },

    async getLogs(ctx: WorkspaceContext, id: string, limit?: number) {
      await this.getById(ctx, id);
      return repo.findLogs(id, limit);
    },

    async evaluate(
      ctx: WorkspaceContext,
      trigger: string,
      payload: Record<string, unknown>,
    ) {
      const automations = await repo.findByTrigger(ctx.workspaceId, trigger);
      const results: Array<{
        automationId: string;
        automationName: string;
        matched: boolean;
        actionsExecuted: unknown[];
        error?: string;
      }> = [];

      for (const automation of automations) {
        const startTime = Date.now();
        const conditions = (automation.conditions ?? []) as Condition[];
        const actions = (automation.actions ?? []) as Array<{ type: string; config: Record<string, unknown> }>;

        const matched = conditions.every((c) => evaluateCondition(c, payload));
        const actionsResult: unknown[] = [];

        if (matched) {
          for (const action of actions) {
            actionsResult.push({
              type: action.type,
              config: action.config,
              status: "logged",
              message: "Action queued for worker execution",
            });
          }

          try {
            await repo.incrementExecutionCount(ctx.workspaceId, automation.id);
            await repo.createLog(automation.id, {
              triggerEvent: payload,
              status: "success",
              actionsResult,
              durationMs: Date.now() - startTime,
            });
          } catch (err) {
            await repo.createLog(automation.id, {
              triggerEvent: payload,
              status: "error",
              actionsResult,
              errorMessage: err instanceof Error ? err.message : "Unknown error",
              durationMs: Date.now() - startTime,
            });
            results.push({
              automationId: automation.id,
              automationName: automation.name,
              matched: true,
              actionsExecuted: actionsResult,
              error: err instanceof Error ? err.message : "Unknown error",
            });
            continue;
          }
        }

        results.push({
          automationId: automation.id,
          automationName: automation.name,
          matched,
          actionsExecuted: matched ? actionsResult : [],
        });
      }

      return results;
    },
  };
}

export type AutomationService = ReturnType<typeof createAutomationService>;
