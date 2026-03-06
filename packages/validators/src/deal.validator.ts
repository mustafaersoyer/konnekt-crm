import { z } from "zod";
import { paginationSchema, searchSchema, sortOrderSchema } from "./common";

export const createDealSchema = z.object({
  title: z.string().min(1).max(200),
  value: z.number().nonnegative().optional(),
  currency: z.string().length(3).default("EUR"),
  pipelineId: z.string().uuid().optional(),
  stageId: z.string().uuid().optional(),
  contactId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional(),
  ownerId: z.string().uuid().optional(),
  expectedCloseDate: z.coerce.date().optional(),
  customFields: z.record(z.unknown()).default({}),
});

export const updateDealSchema = createDealSchema.partial();

export const moveDealSchema = z.object({
  stageId: z.string().uuid(),
  position: z.number().int().nonnegative().optional(),
});

export const dealListQuerySchema = paginationSchema
  .merge(searchSchema)
  .extend({
    pipelineId: z.string().uuid().optional(),
    stageId: z.string().uuid().optional(),
    ownerId: z.string().uuid().optional(),
    contactId: z.string().uuid().optional(),
    status: z.enum(["open", "won", "lost"]).optional(),
    sortBy: z
      .enum(["title", "value", "createdAt", "updatedAt", "expectedCloseDate"])
      .default("createdAt"),
    sortOrder: sortOrderSchema,
  });

export type CreateDealInput = z.infer<typeof createDealSchema>;
export type UpdateDealInput = z.infer<typeof updateDealSchema>;
export type MoveDealInput = z.infer<typeof moveDealSchema>;
export type DealListQuery = z.infer<typeof dealListQuerySchema>;
