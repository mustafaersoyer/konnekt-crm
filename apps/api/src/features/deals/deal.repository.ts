import { and, eq, isNull, ilike, desc, asc, gt, lt, sql, inArray } from "drizzle-orm";
import type { Database } from "@relate/db";
import { deals, pipelines, pipelineStages } from "@relate/db";
import type {
  DealListQuery,
  CreateDealInput,
  UpdateDealInput,
  MoveDealInput,
} from "@relate/validators";

export interface DealRow {
  id: string;
  workspaceId: string;
  pipelineId: string;
  stageId: string;
  title: string;
  value: string | null;
  currency: string;
  expectedClose: Date | null;
  probability: number | null;
  position: number;
  contactId: string | null;
  companyId: string | null;
  ownerId: string | null;
  wonAt: Date | null;
  lostAt: Date | null;
  lostReason: string | null;
  customFields: Record<string, unknown>;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export function createDealRepository(db: Database) {
  return {
    async findAll(workspaceId: string, query: DealListQuery) {
      const {
        cursor,
        limit,
        q,
        pipelineId,
        stageId,
        ownerId,
        contactId,
        status,
        sortBy,
        sortOrder,
      } = query;
      const fetchLimit = limit + 1;

      const conditions = [
        eq(deals.workspaceId, workspaceId),
        isNull(deals.deletedAt),
      ];

      if (q) {
        conditions.push(ilike(deals.title, `%${q}%`));
      }

      if (pipelineId) {
        conditions.push(eq(deals.pipelineId, pipelineId));
      }

      if (stageId) {
        conditions.push(eq(deals.stageId, stageId));
      }

      if (ownerId) {
        conditions.push(eq(deals.ownerId, ownerId));
      }

      if (contactId) {
        conditions.push(eq(deals.contactId, contactId));
      }

      if (status === "open") {
        conditions.push(isNull(deals.wonAt));
        conditions.push(isNull(deals.lostAt));
      } else if (status === "won") {
        conditions.push(sql`${deals.wonAt} IS NOT NULL`);
      } else if (status === "lost") {
        conditions.push(sql`${deals.lostAt} IS NOT NULL`);
      }

      const sortColumn = {
        title: deals.title,
        value: deals.value,
        createdAt: deals.createdAt,
        updatedAt: deals.updatedAt,
        expectedCloseDate: deals.expectedClose,
      }[sortBy] ?? deals.createdAt;

      const orderFn = sortOrder === "asc" ? asc : desc;

      if (cursor) {
        const direction = sortOrder === "asc" ? gt : lt;
        conditions.push(direction(deals.id, cursor));
      }

      const rows = await db
        .select()
        .from(deals)
        .where(and(...conditions))
        .orderBy(orderFn(sortColumn), desc(deals.id))
        .limit(fetchLimit);

      const hasMore = rows.length > limit;
      const data = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore && data.length > 0 ? data[data.length - 1]!.id : null;

      return { data, nextCursor, hasMore };
    },

    async findById(workspaceId: string, id: string) {
      const [row] = await db
        .select()
        .from(deals)
        .where(
          and(
            eq(deals.id, id),
            eq(deals.workspaceId, workspaceId),
            isNull(deals.deletedAt),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async create(workspaceId: string, data: CreateDealInput) {
      const [row] = await db
        .insert(deals)
        .values({
          workspaceId,
          pipelineId: data.pipelineId!,
          stageId: data.stageId!,
          title: data.title,
          value: data.value?.toString(),
          currency: data.currency ?? "EUR",
          expectedClose: data.expectedCloseDate
            ? data.expectedCloseDate.toISOString().slice(0, 10)
            : null,
          customFields: data.customFields ?? {},
          contactId: data.contactId,
          companyId: data.companyId,
          ownerId: data.ownerId,
        })
        .returning();

      return row!;
    },

    async update(workspaceId: string, id: string, data: UpdateDealInput) {
      const updateData: Record<string, unknown> = {
        updatedAt: new Date(),
      };
      if (data.title !== undefined) updateData.title = data.title;
      if (data.value !== undefined) updateData.value = data.value?.toString();
      if (data.currency !== undefined) updateData.currency = data.currency;
      if (data.expectedCloseDate !== undefined)
        updateData.expectedClose = data.expectedCloseDate
          ? data.expectedCloseDate.toISOString().slice(0, 10)
          : null;
      if (data.pipelineId !== undefined) updateData.pipelineId = data.pipelineId;
      if (data.stageId !== undefined) updateData.stageId = data.stageId;
      if (data.contactId !== undefined) updateData.contactId = data.contactId;
      if (data.companyId !== undefined) updateData.companyId = data.companyId;
      if (data.ownerId !== undefined) updateData.ownerId = data.ownerId;
      if (data.customFields !== undefined)
        updateData.customFields = data.customFields;

      const [row] = await db
        .update(deals)
        .set(updateData)
        .where(
          and(
            eq(deals.id, id),
            eq(deals.workspaceId, workspaceId),
            isNull(deals.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async move(workspaceId: string, id: string, data: MoveDealInput) {
      const updateData: Record<string, unknown> = {
        stageId: data.stageId,
        updatedAt: new Date(),
      };
      if (data.position !== undefined) updateData.position = data.position;

      const [row] = await db
        .update(deals)
        .set(updateData)
        .where(
          and(
            eq(deals.id, id),
            eq(deals.workspaceId, workspaceId),
            isNull(deals.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async markWon(workspaceId: string, id: string) {
      const [row] = await db
        .update(deals)
        .set({ wonAt: new Date(), lostAt: null, lostReason: null, updatedAt: new Date() })
        .where(
          and(
            eq(deals.id, id),
            eq(deals.workspaceId, workspaceId),
            isNull(deals.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async markLost(workspaceId: string, id: string, reason?: string) {
      const [row] = await db
        .update(deals)
        .set({
          lostAt: new Date(),
          wonAt: null,
          lostReason: reason ?? null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(deals.id, id),
            eq(deals.workspaceId, workspaceId),
            isNull(deals.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async softDelete(workspaceId: string, id: string) {
      const [row] = await db
        .update(deals)
        .set({ deletedAt: new Date(), updatedAt: new Date() })
        .where(
          and(
            eq(deals.id, id),
            eq(deals.workspaceId, workspaceId),
            isNull(deals.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async count(workspaceId: string) {
      const [result] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(deals)
        .where(
          and(
            eq(deals.workspaceId, workspaceId),
            isNull(deals.deletedAt),
          ),
        );

      return result?.count ?? 0;
    },

    async findAllPipelines(workspaceId: string) {
      const pipelineRows = await db
        .select()
        .from(pipelines)
        .where(eq(pipelines.workspaceId, workspaceId))
        .orderBy(asc(pipelines.createdAt));

      const pipelineIds = pipelineRows.map((p) => p.id);
      const stages =
        pipelineIds.length > 0
          ? await db
              .select()
              .from(pipelineStages)
              .where(inArray(pipelineStages.pipelineId, pipelineIds))
              .orderBy(asc(pipelineStages.position))
          : [];

      const stagesByPipeline = new Map<string, typeof stages>();
      for (const stage of stages) {
        const list = stagesByPipeline.get(stage.pipelineId) ?? [];
        list.push(stage);
        stagesByPipeline.set(stage.pipelineId, list);
      }

      return pipelineRows.map((p) => ({
        ...p,
        stages: stagesByPipeline.get(p.id) ?? [],
      }));
    },

    async findPipelineById(workspaceId: string, id: string) {
      const [pipeline] = await db
        .select()
        .from(pipelines)
        .where(
          and(eq(pipelines.id, id), eq(pipelines.workspaceId, workspaceId)),
        )
        .limit(1);

      if (!pipeline) return null;

      const stages = await db
        .select()
        .from(pipelineStages)
        .where(eq(pipelineStages.pipelineId, id))
        .orderBy(asc(pipelineStages.position));

      return { ...pipeline, stages };
    },

    async createPipeline(workspaceId: string, name: string) {
      const [row] = await db
        .insert(pipelines)
        .values({ workspaceId, name })
        .returning();

      return row!;
    },

    async createStage(
      pipelineId: string,
      data: {
        name: string;
        color?: string;
        probability?: number;
        position: number;
        isWon?: boolean;
        isLost?: boolean;
      },
    ) {
      const [row] = await db
        .insert(pipelineStages)
        .values({
          pipelineId,
          name: data.name,
          color: data.color ?? "#6B7280",
          probability: data.probability ?? 0,
          position: data.position,
          isWon: data.isWon ?? false,
          isLost: data.isLost ?? false,
        })
        .returning();

      return row!;
    },

    async findStageById(id: string) {
      const [row] = await db
        .select()
        .from(pipelineStages)
        .where(eq(pipelineStages.id, id))
        .limit(1);

      return row ?? null;
    },

    async updateStage(
      id: string,
      data: {
        name?: string;
        color?: string;
        probability?: number;
        position?: number;
        isWon?: boolean;
        isLost?: boolean;
      },
    ) {
      const [row] = await db
        .update(pipelineStages)
        .set(data)
        .where(eq(pipelineStages.id, id))
        .returning();

      return row ?? null;
    },
  };
}

export type DealRepository = ReturnType<typeof createDealRepository>;
