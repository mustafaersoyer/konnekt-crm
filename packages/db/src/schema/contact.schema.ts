import {
  boolean,
  index,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./auth.schema.ts";
import { workspaces } from "./workspace.schema.ts";

export const contacts = pgTable(
  "contacts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    firstName: varchar("first_name", { length: 255 }).notNull(),
    lastName: varchar("last_name", { length: 255 }),
    email: varchar("email", { length: 255 }),
    phone: varchar("phone", { length: 50 }),
    title: varchar("title", { length: 255 }),
    source: varchar("source", { length: 100 }),
    avatarUrl: text("avatar_url"),
    tags: text("tags")
      .array()
      .default(sql`'{}'`),
    customFields: jsonb("custom_fields").notNull().default({}),
    ownerId: uuid("owner_id").references(() => users.id),
    deletedAt: timestamp("deleted_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_contacts_workspace").on(table.workspaceId),
    index("idx_contacts_email").on(table.workspaceId, table.email),
    index("idx_contacts_owner").on(table.workspaceId, table.ownerId),
  ],
);

export const companies = pgTable(
  "companies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    domain: varchar("domain", { length: 255 }),
    industry: varchar("industry", { length: 100 }),
    size: varchar("size", { length: 50 }),
    address: text("address"),
    phone: varchar("phone", { length: 50 }),
    logoUrl: text("logo_url"),
    tags: text("tags")
      .array()
      .default(sql`'{}'`),
    customFields: jsonb("custom_fields").notNull().default({}),
    ownerId: uuid("owner_id").references(() => users.id),
    deletedAt: timestamp("deleted_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_companies_workspace").on(table.workspaceId),
    index("idx_companies_domain").on(table.workspaceId, table.domain),
  ],
);

export const contactCompanies = pgTable(
  "contact_companies",
  {
    contactId: uuid("contact_id")
      .notNull()
      .references(() => contacts.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    isPrimary: boolean("is_primary").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.contactId, table.companyId] })],
);
