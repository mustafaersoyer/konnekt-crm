import { z } from "zod";
import { paginationSchema, searchSchema, sortOrderSchema } from "./common";

export const createTicketSchema = z.object({
  subject: z.string().min(1).max(300),
  description: z.string().max(10000).optional(),
  status: z
    .enum(["open", "in_progress", "waiting", "resolved", "closed"])
    .default("open"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  assigneeId: z.string().uuid().optional(),
  contactId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional(),
  tags: z.array(z.string().max(50)).max(20).default([]),
});

export const updateTicketSchema = createTicketSchema.partial();

export const ticketListQuerySchema = paginationSchema
  .merge(searchSchema)
  .extend({
    status: z
      .enum(["open", "in_progress", "waiting", "resolved", "closed"])
      .optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
    assigneeId: z.string().uuid().optional(),
    contactId: z.string().uuid().optional(),
    sortBy: z
      .enum(["subject", "status", "priority", "createdAt", "updatedAt"])
      .default("createdAt"),
    sortOrder: sortOrderSchema,
  });

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type TicketListQuery = z.infer<typeof ticketListQuerySchema>;
