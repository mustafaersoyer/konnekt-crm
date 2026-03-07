import { z } from "zod";
import { cursorPaginationSchema, sortOrderSchema } from "./common";

export const createActivitySchema = z.object({
  type: z.enum(["note", "call", "email", "meeting", "task", "system"]),
  title: z.string().max(500).optional(),
  body: z.string().max(10000).optional(),
  metadata: z.record(z.unknown()).default({}),
  contactId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional(),
  dealId: z.string().uuid().optional(),
  ticketId: z.string().uuid().optional(),
});

export const activityListQuerySchema = cursorPaginationSchema.extend({
  contactId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional(),
  dealId: z.string().uuid().optional(),
  ticketId: z.string().uuid().optional(),
  type: z.enum(["note", "call", "email", "meeting", "task", "system"]).optional(),
  sortOrder: sortOrderSchema,
});

export type CreateActivityInput = z.infer<typeof createActivitySchema>;
export type ActivityListQuery = z.infer<typeof activityListQuerySchema>;
