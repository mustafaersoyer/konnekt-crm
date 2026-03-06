import {
  index,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./auth.schema.ts";
import { contacts, companies } from "./contact.schema.ts";
import { deals } from "./deal.schema.ts";
import { tickets } from "./ticket.schema.ts";
import { workspaces } from "./workspace.schema.ts";

export const activityTypeEnum = pgEnum("activity_type", [
  "note",
  "call",
  "email",
  "meeting",
  "task",
  "system",
]);

export const activities = pgTable(
  "activities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    type: activityTypeEnum("type").notNull(),
    title: varchar("title", { length: 500 }),
    body: text("body"),
    metadata: jsonb("metadata").notNull().default({}),
    contactId: uuid("contact_id").references(() => contacts.id),
    companyId: uuid("company_id").references(() => companies.id),
    dealId: uuid("deal_id").references(() => deals.id),
    ticketId: uuid("ticket_id").references(() => tickets.id),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_activities_contact").on(table.contactId, table.createdAt),
    index("idx_activities_company").on(table.companyId, table.createdAt),
    index("idx_activities_deal").on(table.dealId, table.createdAt),
    index("idx_activities_workspace").on(table.workspaceId, table.createdAt),
  ],
);
