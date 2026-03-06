import { z } from "zod";

export const triggerTypeEnum = z.enum([
  "deal_stage_changed",
  "contact_created",
  "ticket_created",
  "task_overdue",
]);

export const conditionOperatorEnum = z.enum([
  "equals",
  "not_equals",
  "contains",
  "not_contains",
  "greater_than",
  "less_than",
  "is_empty",
  "is_not_empty",
]);

export const actionTypeEnum = z.enum([
  "send_email",
  "create_task",
  "update_field",
  "send_webhook",
  "assign_owner",
]);

const conditionSchema = z.object({
  field: z.string(),
  operator: conditionOperatorEnum,
  value: z.string().optional(),
});

const actionSchema = z.object({
  type: actionTypeEnum,
  config: z.record(z.unknown()),
});

const actionFormSchema = z.object({
  type: actionTypeEnum,
  config: z
    .union([z.record(z.unknown()), z.string()])
    .transform((v) =>
      typeof v === "string"
        ? (() => {
            try {
              return v ? (JSON.parse(v) as Record<string, unknown>) : {};
            } catch {
              return {};
            }
          })()
        : v,
    ),
});

export const createAutomationSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  trigger: triggerTypeEnum,
  conditions: z.array(conditionSchema).default([]),
  actions: z.array(actionSchema).min(1),
  isActive: z.boolean().default(true),
});

export const updateAutomationSchema = createAutomationSchema.partial();

export const automationFormSchema = createAutomationSchema.extend({
  actions: z.array(actionFormSchema).min(1),
});

export const evaluateAutomationSchema = z.object({
  trigger: triggerTypeEnum,
  payload: z.record(z.unknown()),
});

export type CreateAutomationInput = z.infer<typeof createAutomationSchema>;
export type UpdateAutomationInput = z.infer<typeof updateAutomationSchema>;
export type EvaluateAutomationInput = z.infer<typeof evaluateAutomationSchema>;
