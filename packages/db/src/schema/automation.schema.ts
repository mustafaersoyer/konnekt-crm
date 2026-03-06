import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./auth.schema.ts";
import { workspaces } from "./workspace.schema.ts";

export const automations = pgTable(
  "automations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    triggerType: varchar("trigger_type", { length: 100 }).notNull(),
    triggerConfig: jsonb("trigger_config").notNull().default({}),
    conditions: jsonb("conditions").notNull().default([]),
    actions: jsonb("actions").notNull().default([]),
    executionCount: integer("execution_count").notNull().default(0),
    lastExecutedAt: timestamp("last_executed_at"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_automations_workspace").on(table.workspaceId, table.isActive),
    index("idx_automations_trigger").on(table.triggerType),
  ],
);

export const automationLogs = pgTable(
  "automation_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    automationId: uuid("automation_id")
      .notNull()
      .references(() => automations.id, { onDelete: "cascade" }),
    triggerEvent: jsonb("trigger_event").notNull(),
    status: varchar("status", { length: 20 }).notNull(),
    actionsResult: jsonb("actions_result").notNull().default([]),
    errorMessage: text("error_message"),
    durationMs: integer("duration_ms"),
    executedAt: timestamp("executed_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_auto_logs_automation").on(
      table.automationId,
      table.executedAt,
    ),
  ],
);
